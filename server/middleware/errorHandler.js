// Any /api request that did not match a route.
export const notFound = (req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`
  })
}

// Last middleware in app.js. Express only treats it as an error
// handler because it takes four arguments, so _next has to stay.
export const errorHandler = (err, req, res, _next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body is not valid JSON' })
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body is too large' })
  }

  console.error(err)
  res.status(500).json({ message: 'Something went wrong on the server' })
}
