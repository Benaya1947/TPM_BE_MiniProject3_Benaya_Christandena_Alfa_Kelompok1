import {
  getAllEquipment,
  getEquipmentById,
  getAllCategories,
  addEquipment,
  updateEquipment,
  deleteEquipment,
} from "./api/api.js";

import { validateEquipment } from "./utils/helpers.js";

import {
  renderEquipmentList,
  showToast,
  setLoadingState,
} from "./ui/render.js";

const listView = document.querySelector("#equipment-list-view");
const formView = document.querySelector("#equipment-form-view");

const addButton = document.querySelector("#add-equipment-btn");
const backButton = document.querySelector("#back-to-list-btn");
const cancelButton = document.querySelector("#cancel-form-btn");

const tableBody = document.querySelector("#equipment-table-body");
const listLoadingIndicator = document.querySelector("#list-loading-indicator");

const equipmentForm = document.querySelector("#equipment-form");
const equipmentIdInput = document.querySelector("#equipment-id");

const formTitle = document.querySelector("#form-title");
const submitButton = document.querySelector("#submit-btn");

const nameInput = document.querySelector("#equipment-name");
const categoryInput = document.querySelector("#equipment-category");
const quantityInput = document.querySelector("#equipment-quantity");
const conditionInput = document.querySelector("#equipment-condition");
const locationInput = document.querySelector("#equipment-location");

const errorElements = {
  name: document.querySelector("#name-error"),
  category: document.querySelector("#category-error"),
  quantity: document.querySelector("#quantity-error"),
  condition: document.querySelector("#condition-error"),
  location: document.querySelector("#location-error"),
};

const inputElements = {
  name: nameInput,
  category: categoryInput,
  quantity: quantityInput,
  condition: conditionInput,
  location: locationInput,
};

let equipmentList = [];
let categories = [];

let isSubmitting = false;

function populateCategories() {
  categoryInput.replaceChildren();

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "Select category";

  categoryInput.appendChild(defaultOption);

  categories.forEach((category) => {
    const option = document.createElement("option");

    option.value = category.id;
    option.textContent = category.name;

    categoryInput.appendChild(option);
  });
}

async function loadCategories() {
  const result = await getAllCategories();

  categories = result.data;

  populateCategories();
}

async function loadEquipment() {
  listLoadingIndicator.hidden = false;

  try {
    const result = await getAllEquipment();

    equipmentList = result.data;

    renderEquipmentList(equipmentList);
  } catch (error) {
    console.error("Load Equipment Error:", error);
    showToast(error.message, "error");
  } finally {
    listLoadingIndicator.hidden = true;
  }
}

function clearValidationErrors() {
  Object.values(errorElements).forEach((element) => {
    element.textContent = "";
  });

  Object.values(inputElements).forEach((input) => {
    input.removeAttribute("aria-invalid");
  });
}

function displayValidationErrors(errors) {
  Object.entries(errors).forEach(([field, message]) => {
    const errorElement = errorElements[field];
    const input = inputElements[field];

    if (errorElement && input) {
      errorElement.textContent = message;
      input.setAttribute("aria-invalid", "true");
    }
  });
}

function showListView() {
  listView.hidden = false;
  formView.hidden = true;

  renderEquipmentList(equipmentList);
}

function showFormView() {
  listView.hidden = true;
  formView.hidden = false;

  window.scrollTo(0, 0);
}

function openAddForm() {
  equipmentForm.reset();
  equipmentIdInput.value = "";

  formTitle.textContent = "Add Equipment";
  submitButton.textContent = "Save Equipment";

  clearValidationErrors();
  showFormView();
}

async function openEditForm(id) {
  try {
    const result = await getEquipmentById(id);

    const equipment = result.data;

    if (!equipment) {
      showToast("Equipment not found.", "error");
      return;
    }

    equipmentIdInput.value = equipment.id;

    nameInput.value = equipment.name;
    categoryInput.value = equipment.categoryId;
    quantityInput.value = equipment.quantity;
    conditionInput.value = equipment.condition;
    locationInput.value = equipment.location;

    formTitle.textContent = "Edit Equipment";
    submitButton.textContent = "Update Equipment";

    clearValidationErrors();
    showFormView();
  } catch (error) {
    console.error("Get Equipment Error:", error);
    showToast(error.message, "error");
  }
}

function getFormData() {
  return {
    name: nameInput.value,
    categoryId: categoryInput.value,
    quantity: quantityInput.value,
    condition: conditionInput.value,
    location: locationInput.value,
  };
}

equipmentForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (isSubmitting) {
    return;
  }

  clearValidationErrors();

  const data = getFormData();

  const validation = validateEquipment(data, categories);

  if (!validation.isValid) {
    displayValidationErrors(validation.errors);
    showToast("Please correct the form errors.", "error");
    return;
  }

  const editingId = equipmentIdInput.value;
  const isEditing = editingId !== "";

  const payload = {
    name: data.name.trim(),
    quantity: Number(data.quantity),
    condition: data.condition,
    location: data.location.trim(),
    categoryId: Number(data.categoryId),
  };

  try {
    isSubmitting = true;
    setLoadingState(true);

    let result;

    if (isEditing) {
      result = await updateEquipment(editingId, payload);
    } else {
      result = await addEquipment(payload);
    }

    showToast(result.message);

    equipmentForm.reset();
    equipmentIdInput.value = "";

    clearValidationErrors();

    await loadEquipment();

    showListView();
  } catch (error) {
    console.error("Save Error:", error);

    if (error.details) {
      displayValidationErrors(error.details);
    }

    showToast(error.message, "error");
  } finally {
    isSubmitting = false;
    setLoadingState(false);
  }
});

async function handleDeleteEquipment(id) {
  const equipment = equipmentList.find(
    (item) => String(item.id) === String(id),
  );

  if (!equipment) {
    showToast("Equipment not found.", "error");
    return;
  }

  const confirmed = window.confirm(
    `Are you sure you want to delete ${equipment.name}?`,
  );

  if (!confirmed) {
    return;
  }

  try {
    const result = await deleteEquipment(id);

    showToast(result.message);

    await loadEquipment();
    showListView();
  } catch (error) {
    console.error("Delete Error:", error);
    showToast(error.message, "error");
  }
}

tableBody.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) {
    return;
  }

  const action = button.dataset.action;
  const id = button.dataset.id;

  if (action === "edit") {
    await openEditForm(id);
  } else if (action === "delete") {
    await handleDeleteEquipment(id);
  }
});

addButton.addEventListener("click", () => {
  openAddForm();
});

backButton.addEventListener("click", () => {
  showListView();
});

cancelButton.addEventListener("click", () => {
  showListView();
});

async function initializeApp() {
  try {
    await loadCategories();
    await loadEquipment();

    showListView();
  } catch (error) {
    console.error("Initialization Error:", error);
    showToast("Failed to initialize GearTrack.", "error");
  }
}

initializeApp();
