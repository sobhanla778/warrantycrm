import client from "./client";

export const authApi = {
  register: (data) => client.post("/auth/register", data),
  login: (data) => client.post("/auth/login", data),
  me: () => client.get("/auth/me"),
};

export const customersApi = {
  list: (params) => client.get("/customers", { params }),
  get: (id) => client.get(`/customers/${id}`),
  create: (data) => client.post("/customers", data),
  update: (id, data) => client.put(`/customers/${id}`, data),
  remove: (id) => client.delete(`/customers/${id}`),
};

export const productsApi = {
  list: () => client.get("/products"),
  get: (id) => client.get(`/products/${id}`),
  create: (data) => client.post("/products", data),
  update: (id, data) => client.put(`/products/${id}`, data),
  remove: (id) => client.delete(`/products/${id}`),
};

export const warrantiesApi = {
  list: (params) => client.get("/warranties", { params }),
  get: (id) => client.get(`/warranties/${id}`),
  create: (data) => client.post("/warranties", data),
  update: (id, data) => client.put(`/warranties/${id}`, data),
  remove: (id) => client.delete(`/warranties/${id}`),
};

export const claimsApi = {
  list: (params) => client.get("/claims", { params }),
  get: (id) => client.get(`/claims/${id}`),
  create: (data) => client.post("/claims", data),
  update: (id, data) => client.put(`/claims/${id}`, data),
  remove: (id) => client.delete(`/claims/${id}`),
};

export const notificationsApi = {
  list: (params) => client.get("/notifications", { params }),
  markRead: (id) => client.put(`/notifications/${id}/read`),
  markAllRead: () => client.put("/notifications/read-all"),
};

export const reportsApi = {
  dashboard: () => client.get("/reports/dashboard"),
};

export const usersApi = {
  list: () => client.get("/users"),
  invite: (data) => client.post("/users/invite", data),
  setActive: (id, isActive) => client.put(`/users/${id}/active`, { isActive }),
};
