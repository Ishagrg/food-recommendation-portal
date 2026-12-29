// An error with a status code and a message that is safe to show to the user.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function notFound(req, res) {
  res.status(404).json({ message: "Not found" });
}

// Express sends every error here. Express knows it is an error handler
// because it has four arguments.
export function errorHandler(err, req, res, next) {
  if (err.name === "MulterError") {
    const tooBig = err.code === "LIMIT_FILE_SIZE";
    return res.status(400).json({ message: tooBig ? "The photo must be smaller than 5 MB" : "The photo could not be read" });
  }
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ message: err.message });
  }
  if (err.status === 503) {
    return res.status(503).json({ message: err.message });
  }
  // Unknown errors: log the details, but do not show them to the visitor.
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server" });
}
