

import { createContext, useContext, useEffect, useState } from 'react'
import usePersistentState from '../hooks/usePersistentState'
import { useStorageSync } from '../hooks/useStorageSync'
import {
  recipeStorage,
  RECIPES_UPDATED_EVENT
} from '../services/recipeStorage'
import {
  mockUsers,
  mockRecipes,
  mockReviews,
  DEMO_ADMIN,
  RECIPE_STATUS
} from '../data/mockData'
import {
  reviewStorage,
  REVIEWS_UPDATED_EVENT
} from '../services/reviewStorage'
import { adminUsersApi, adminTokenStorage } from '../services/adminUsersApi'
import { recipeApi } from '../services/recipeApi'

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  // Admin authentication
  const [isAdmin, setIsAdmin] = usePersistentState(
    'rs_is_admin',
    false
  );

  // Users remain mock data for the frontend prototype.
  const [users, setUsers] = usePersistentState(
    'rs_admin_users_v2',
    mockUsers
  );

  // After a real admin login the user list comes from the API
  // (GET /api/admin/users); without an admin token the mock users are used.
  const [adminToken, setAdminToken] = useState(() => adminTokenStorage.get());
  const [apiUsers, setApiUsers] = useState(null);
  const [usersError, setUsersError] = useState('');

  useEffect(() => {
    if (!adminToken) return undefined;
    let cancelled = false;

    adminUsersApi
      .listUsers(adminToken)
      .then((list) => {
        if (!cancelled) setApiUsers(list);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401 || err.status === 403) {
          // Expired token or no longer an admin: log in again.
          adminTokenStorage.clear();
          setAdminToken(null);
          setIsAdmin(false);
        } else {
          setUsersError(err.message);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [adminToken, setIsAdmin]);

  const [recipes, setRecipes] = useState([]);
  const [recipesError, setRecipesError] = useState('');

  useEffect(() => {
    setRecipes([]);
    setRecipesError('');
    if (!adminToken) return;

    let active = true;

    recipeApi.getAdminRecipes(adminToken)
      .then(data => {
        if (active) setRecipes(data);
      })
      .catch(err => {
        if (active) setRecipesError(err.message);
      });

    return () => { active = false; };
  }, [adminToken]);

  // Reviews remain mock data for now.
  const [reviews, setReviews] = useState(() =>
    reviewStorage.initialize(mockReviews)
  )

  useStorageSync([REVIEWS_UPDATED_EVENT], () => {
    setReviews(reviewStorage.getAll())
  })

  // Admin login with a real admin account (POST /api/auth/login).
  // If the API is not running, the demo account still opens the prototype.
  // Returns { ok, message }.
  const login = async (email, password) => {
    try {
      const { token } = await adminUsersApi.login(email, password);
      adminTokenStorage.set(token);
      setAdminToken(token);
      setIsAdmin(true);
      return { ok: true };
    } catch (err) {
      const isDemo =
        email.trim().toLowerCase() === DEMO_ADMIN.email &&
        password === DEMO_ADMIN.password;

      if (err.status === 0 && isDemo) {
        setIsAdmin(true);
        return { ok: true };
      }

      return { ok: false, message: err.message };
    }
  };

  const logout = () => {
    adminTokenStorage.clear();
    setAdminToken(null);
    setApiUsers(null);
    setUsersError('');
    setIsAdmin(false);
  };

  // Users
  const toggleUserStatus = async (userId) => {
    // Real accounts: PATCH /api/admin/users/:id/status
    if (adminToken && apiUsers) {
      const user = apiUsers.find((u) => u.id === userId);
      if (!user) return;

      setUsersError('');
      try {
        const updated = await adminUsersApi.setUserStatus(
          adminToken,
          userId,
          user.status === 'active' ? 'suspended' : 'active'
        );
        setApiUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
      } catch (err) {
        setUsersError(err.message);
      }
      return;
    }

    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
            ...u,
            status:
              u.status === 'active' ? 'suspended' : 'active'
          }
          : u
      )
    );
  };

  // Recipes
  const toggleRecipeVisibility = async (recipeId) => {
    const recipe = recipes.find(r => r.id === recipeId);
    if (!recipe) return;

    const newStatus = recipe.status === RECIPE_STATUS.HIDDEN
      ? RECIPE_STATUS.PUBLISHED
      : RECIPE_STATUS.HIDDEN;

    try {
      setRecipesError('');
      await recipeApi.updateStatus(recipeId, newStatus, adminToken);
      setRecipes(prev => prev.map(r =>
        r.id === recipeId ? { ...r, status: newStatus } : r
      ));
    } catch (err) {
      setRecipesError(err.message);
    }
  };

  const deleteRecipe = async (recipeId) => {
    try {
      setRecipesError('');
      await recipeApi.adminDelete(recipeId, adminToken);
      setRecipes(prev => prev.filter(r => r.id !== recipeId));
    } catch (err) {
      setRecipesError(err.message);
    }
  };

  // Reviews
  // ---- Reviews ----
  const deleteReview = (reviewId) => {
    reviewStorage.delete(reviewId)
    setReviews(reviewStorage.getAll())
  }

  const dismissFlag = (reviewId) => {
    reviewStorage.update(reviewId, { flagged: false })
    setReviews(reviewStorage.getAll())
  }

  const value = {
    isAdmin,
    login,
    logout,

    users: apiUsers ?? users,
    usersError,
    toggleUserStatus,

    recipes,
    recipesError,
    toggleRecipeVisibility,
    deleteRecipe,

    reviews,
    deleteReview,
    dismissFlag
  };

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);

  if (!ctx) {
    throw new Error('useAdmin must be used inside <AdminProvider>');
  }

  return ctx;
}
