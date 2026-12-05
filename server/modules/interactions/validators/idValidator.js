// A MongoDB ObjectId is 24 hexadecimal characters.
const OBJECT_ID = /^[a-f\d]{24}$/i

export const isObjectId = value =>
  typeof value === 'string' && OBJECT_ID.test(value)

// Route middleware: rejects a bad :id early with 400,
// before any database query runs.
// Usage: router.get('/:id', validateIdParam('id'), handler)
export const validateIdParam = paramName => (req, res, next) => {
  if (!isObjectId(req.params[paramName])) {
    return res.status(400).json({
      message: `Invalid ${paramName}`
    })
  }

  next()
}
