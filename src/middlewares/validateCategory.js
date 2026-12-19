export function validateCategory(req, res, next) {
  const { name } = req.body || {};

  const errors = {};

  if (typeof name !== "string" || name.trim() === "") {
    errors.name = "Name is required and must be a non-empty string";
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors,
    });
  }

  next();
}
