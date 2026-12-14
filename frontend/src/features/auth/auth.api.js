
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

// Let Axios/browser set the correct Content-Type for FormData.
API.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }

  return config;
});

// Admin login
export const loginAdmin = async (email, password) => {
  const response = await API.post("/auth/login", { email, password });
  return response.data;
};

// Get current logged-in admin
export const getCurrentAdmin = async () => {
  const response = await API.get("/auth/me");
  return response.data;
};

// Admin logout
export const logoutAdmin = async () => {
  const response = await API.post("/auth/logout");
  return response.data;
};

export default API;
