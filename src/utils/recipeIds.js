// Sample recipes use number ids (1, 2, 3); recipes from the API use MongoDB
// ObjectId strings. These helpers store and compare both kinds the same way,
// so "5", 5 and " 5 " are one recipe and an ObjectId is never turned into NaN.

const OBJECT_ID = /^[a-f\d]{24}$/i

export const isServerRecipeId = (id) => OBJECT_ID.test(String(id ?? '').trim())

export function toRecipeId(id) {
  if (id === undefined || id === null) return null
  const str = String(id).trim()
  if (!str) return null
  if (OBJECT_ID.test(str)) return str.toLowerCase()
  const num = Number(str)
  return Number.isNaN(num) ? str : num
}

export function isSameRecipeId(a, b) {
  const left = toRecipeId(a)
  return left !== null && left === toRecipeId(b)
}
