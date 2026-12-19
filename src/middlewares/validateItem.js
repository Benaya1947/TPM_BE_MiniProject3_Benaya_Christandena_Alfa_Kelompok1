import { unlink } from "node:fs/promises";

export async function validateItem(req, res, next) {
  try {
    const { name, quantity, condition, location, categoryId } = req.body || {};

    const parsedQuantity =
      typeof quantity === "string" && /^\d+$/.test(quantity.trim())
        ? Number(quantity.trim())
        : quantity;

    const parsedCategoryId =
      typeof categoryId === "string" && /^\d+$/.test(categoryId.trim())
        ? Number(categoryId.trim())
        : categoryId;

    const errors = {};

    if (typeof name !== "string" || name.trim() === "") {
      errors.name = "Name is required and must be a non-empty string";
    }

    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 0) {
      errors.quantity = "Quantity must be a non-negative integer";
    }

    if (typeof condition !== "string" || condition.trim() === "") {
      errors.condition = "Condition is required";
    }

    if (typeof location !== "string" || location.trim() === "") {
      errors.location = "Location is required";
    }

    if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
      errors.categoryId = "Category ID must be a positive integer";
    }

    if (Object.keys(errors).length > 0) {
      if (req.file?.path) {
        try {
          await unlink(req.file.path);
        } catch (error) {
          if (error.code !== "ENOENT") {
            return next(error);
          }
        }
      }

      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors,
      });
    }

    req.body.quantity = parsedQuantity;
    req.body.categoryId = parsedCategoryId;

    next();
  } catch (error) {
    next(error);
  }
}
