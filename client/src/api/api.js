const API_BASE_URL = "http://localhost:3000/api";

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(result.message || "Something went wrong");

    error.status = response.status;
    error.details = result.errors || null;

    throw error;
  }

  return result;
}

export async function getAllEquipment() {
  return apiRequest("/items");
}

export async function getEquipmentById(id) {
  return apiRequest(`/items/${id}`);
}

export async function getAllCategories() {
  return apiRequest("/categories");
}

export async function addEquipment(data) {
  return apiRequest("/items", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateEquipment(id, data) {
  return apiRequest(`/items/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteEquipment(id) {
  return apiRequest(`/items/${id}`, {
    method: "DELETE",
  });
}
