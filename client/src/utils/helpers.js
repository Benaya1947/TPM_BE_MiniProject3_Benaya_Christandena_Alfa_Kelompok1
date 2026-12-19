const VALID_CONDITIONS = ["Good", "Fair", "Maintenance", "Damaged"];

export function validateEquipment(data, categories = []) {
  const errors = {};

  const name = typeof data?.name === "string" ? data.name.trim() : "";

  if (name === "") {
    errors.name = "Equipment name is required.";
  } else if (name.length > 100) {
    errors.name = "Name must not exceed 100 characters.";
  }

  const categoryId = Number(data?.categoryId);

  if (
    data?.categoryId === "" ||
    !Number.isInteger(categoryId) ||
    !categories.some((category) => category.id === categoryId)
  ) {
    errors.category = "Please select a valid category.";
  }

  const rawQuantity = data?.quantity;

  if (
    rawQuantity === null ||
    rawQuantity === undefined ||
    String(rawQuantity).trim() === ""
  ) {
    errors.quantity = "Quantity is required.";
  } else {
    const quantity = Number(rawQuantity);

    if (!Number.isFinite(quantity)) {
      errors.quantity = "Quantity must be a valid number.";
    } else if (!Number.isInteger(quantity)) {
      errors.quantity = "Quantity must be a whole number.";
    } else if (quantity < 0) {
      errors.quantity = "Quantity cannot be negative.";
    }
  }

  if (!VALID_CONDITIONS.includes(data?.condition)) {
    errors.condition = "Please select a valid condition.";
  }

  const location =
    typeof data?.location === "string" ? data.location.trim() : "";

  if (location === "") {
    errors.location = "Storage location is required.";
  } else if (location.length > 100) {
    errors.location = "Location must not exceed 100 characters.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function getConditionClass(condition) {
  const conditionClasses = {
    Good: "status-good",
    Fair: "status-fair",
    Maintenance: "status-maintenance",
    Damaged: "status-damaged",
  };

  return conditionClasses[condition] || "";
}
