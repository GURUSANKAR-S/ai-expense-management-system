import axios from "axios";

const API_URL = "/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

// Auth API
export const authAPI = {
  register: (data: { email: string; password: string; name: string }) =>
    api.post("/auth/register", data),
  login: (data: { email: string; password: string }) =>
    api.post("/auth/login", data),
  getMe: () => api.get("/auth/me"),
};

// Expenses API
export const expensesAPI = {
  getAll: (params?: {
    category?: string;
    startDate?: string;
    endDate?: string;
    minAmount?: number;
    maxAmount?: number;
    search?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: string;
  }) => api.get("/expenses", { params }),
  getById: (id: number) => api.get(`/expenses/${id}`),
  create: (data: {
    amount: number;
    category: string;
    description?: string;
    merchant?: string;
    date: string;
    payment_method?: string;
  }) => api.post("/expenses", data),
  update: (
    id: number,
    data: {
      amount?: number;
      category?: string;
      description?: string;
      merchant?: string;
      date?: string;
      payment_method?: string;
    },
  ) => api.put(`/expenses/${id}`, data),
  delete: (id: number) => api.delete(`/expenses/${id}`),
  bulkDelete: (ids: number[]) =>
    api.delete("/expenses/bulk/delete", { data: { ids } }),
};

// Categories API
export const categoriesAPI = {
  getAll: () => api.get("/categories"),
};

// Budgets API
export const budgetsAPI = {
  getAll: () => api.get("/budgets"),
  create: (data: { category?: string; amount: number; period?: string }) =>
    api.post("/budgets", data),
  update: (id: number, data: { amount?: number; period?: string }) =>
    api.put(`/budgets/${id}`, data),
  delete: (id: number) => api.delete(`/budgets/${id}`),
};

// Analytics API
export const analyticsAPI = {
  getSummary: () => api.get("/analytics/summary"),
  getByCategory: (params?: { startDate?: string; endDate?: string }) =>
    api.get("/analytics/by-category", { params }),
  getByMonth: (params?: { months?: number }) =>
    api.get("/analytics/by-month", { params }),
  getTrends: () => api.get("/analytics/trends"),
  getRecent: (limit?: number) =>
    api.get("/analytics/recent", { params: { limit } }),
  getBudgetStatus: () => api.get("/analytics/budget-status"),
};

// Chat API
export const chatAPI = {
  sendMessage: (message: string, context?: { lastExpenseId?: number }) =>
    api.post("/chat/message", { message, context }),
  parseExpense: (text: string, date?: string) =>
    api.post("/chat/parse-expense", { text, date }),
};

export default api;
