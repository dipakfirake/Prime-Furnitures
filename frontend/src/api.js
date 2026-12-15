import axios from "axios";

// Configure axios instance with base API URL for backend communication
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5001/api"
});

export default api;
