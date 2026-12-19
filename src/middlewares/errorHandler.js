export function errorHandler(err, req, res, next) {
  console.error(err);

  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || 500;
  let message = "Internal server error";

  if (err.code === "P2002") {
    statusCode = 409;
    message = "A record with this value already exists.";
  } else if (err.code === "P2003") {
    statusCode = 400;
    message = "Invalid related record.";
  } else if (err.code === "P2025") {
    statusCode = 404;
    message = "Record not found.";
  } else if (statusCode !== 500) {
    message = err.message || "Request failed";
  }

  res.status(statusCode).json({
    success: false,
    message: message,
  });
}
