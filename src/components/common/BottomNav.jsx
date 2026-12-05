import { NavLink, useLocation } from 'react-router-dom'
import './BottomNav.css'

export default function BottomNav() {
  // "/" shows the home page too, so Home is active there as well
  const isHomePath = useLocation().pathname === '/'

  return (
    <nav className="figma-bottom-nav" aria-label="Mobile Navigation">
      <NavLink
        to="/home"
        end
        className={({ isActive }) => `figma-nav-tab ${isActive || isHomePath ? 'active' : ''}`}
      >
        <span className="tab-indicator" />
        <span className="tab-label">Home</span>
      </NavLink>

      <NavLink
        to="/my-recipes"
        className={({ isActive }) => `figma-nav-tab ${isActive ? 'active' : ''}`}
      >
        <span className="tab-indicator" />
        <span className="tab-label">My Recipes</span>
      </NavLink>

      <NavLink
        to="/cookbook"
        className={({ isActive }) => `figma-nav-tab ${isActive ? 'active' : ''}`}
      >
        <span className="tab-indicator" />
        <span className="tab-label">Cookbooks</span>
      </NavLink>

      <NavLink
        to="/meal-planner"
        className={({ isActive }) => `figma-nav-tab ${isActive ? 'active' : ''}`}
      >
        <span className="tab-indicator" />
        <span className="tab-label">Meal Planner</span>
      </NavLink>
    </nav>
  )
}
