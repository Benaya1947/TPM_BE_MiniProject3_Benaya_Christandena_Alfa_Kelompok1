import { getConditionClass } from "../utils/helpers.js";

const ITEMS_PER_PAGE = 5;

let currentPage = 1;
let currentEquipmentList = [];

export function renderEquipmentList(equipmentList) {
  const tableBody = document.querySelector("#equipment-table-body");
  const emptyState = document.querySelector("#empty-state");
  const paginationControls = document.querySelector("#pagination-controls");

  currentEquipmentList = equipmentList;

  tableBody.replaceChildren();
  paginationControls.replaceChildren();

  if (equipmentList.length === 0) {
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;

  const totalPages = Math.ceil(equipmentList.length / ITEMS_PER_PAGE);

  currentPage = Math.min(currentPage, totalPages);

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;

  const currentItems = equipmentList.slice(startIndex, endIndex);

  currentItems.forEach((equipment) => {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = equipment.name;

    const categoryCell = document.createElement("td");
    categoryCell.textContent = equipment.category?.name || "-";

    const quantityCell = document.createElement("td");
    quantityCell.textContent = String(equipment.quantity);

    const conditionCell = document.createElement("td");

    const conditionBadge = document.createElement("span");
    conditionBadge.className = `status-badge ${getConditionClass(
      equipment.condition,
    )}`;

    conditionBadge.textContent = equipment.condition;
    conditionCell.appendChild(conditionBadge);

    const locationCell = document.createElement("td");
    locationCell.textContent = equipment.location;

    const actionCell = document.createElement("td");

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "btn-icon btn-edit";
    editButton.textContent = "Edit";
    editButton.dataset.action = "edit";
    editButton.dataset.id = equipment.id;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn-icon btn-delete";
    deleteButton.textContent = "Delete";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = equipment.id;

    actionCell.append(editButton, deleteButton);

    row.append(
      nameCell,
      categoryCell,
      quantityCell,
      conditionCell,
      locationCell,
      actionCell,
    );

    tableBody.appendChild(row);
  });

  renderPagination(totalPages, startIndex, currentItems.length);
}

function renderPagination(totalPages, startIndex, displayedCount) {
  const paginationControls = document.querySelector("#pagination-controls");

  paginationControls.replaceChildren();

  const paginationInfo = document.createElement("span");
  paginationInfo.className = "pagination-info";

  paginationInfo.textContent =
    `Showing ${startIndex + 1} - ${startIndex + displayedCount} ` +
    `of ${currentEquipmentList.length} equipment`;

  const buttonContainer = document.createElement("div");
  buttonContainer.className = "pagination-buttons";

  const previousButton = document.createElement("button");
  previousButton.type = "button";
  previousButton.className = "pagination-btn";
  previousButton.textContent = "Previous";
  previousButton.dataset.page = currentPage - 1;
  previousButton.disabled = currentPage === 1;

  buttonContainer.appendChild(previousButton);

  for (let page = 1; page <= totalPages; page++) {
    const pageButton = document.createElement("button");

    pageButton.type = "button";
    pageButton.className = "pagination-btn";
    pageButton.textContent = page;
    pageButton.dataset.page = page;

    if (page === currentPage) {
      pageButton.classList.add("active");
      pageButton.setAttribute("aria-current", "page");
    }

    buttonContainer.appendChild(pageButton);
  }

  const nextButton = document.createElement("button");
  nextButton.type = "button";
  nextButton.className = "pagination-btn";
  nextButton.textContent = "Next";
  nextButton.dataset.page = currentPage + 1;
  nextButton.disabled = currentPage === totalPages;

  buttonContainer.appendChild(nextButton);

  paginationControls.append(paginationInfo, buttonContainer);
}

document
  .querySelector("#pagination-controls")
  .addEventListener("click", (event) => {
    const button = event.target.closest("button[data-page]");

    if (!button || button.disabled) {
      return;
    }

    currentPage = Number(button.dataset.page);

    renderEquipmentList(currentEquipmentList);

    document.querySelector(".equipment-section").scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  });

export function showToast(message, type = "success") {
  const toastContainer = document.querySelector("#toast-container");

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

export function setLoadingState(isLoading) {
  const loadingIndicator = document.querySelector("#loading-indicator");
  const submitButton = document.querySelector("#submit-btn");

  loadingIndicator.hidden = !isLoading;
  submitButton.disabled = isLoading;
}
