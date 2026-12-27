import axios from "axios";

export const API = "http://localhost:5000/api";

export const api = axios.create({
  baseURL: API,
});

api.interceptors.request.use((config) => {
  const token =
    localStorage.getItem("campusChartToken") ||
    sessionStorage.getItem("campusChartToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const imageUrl = (imagePath) => {
  if (!imagePath) return "";

  if (
    imagePath.startsWith("http://") ||
    imagePath.startsWith("https://") ||
    imagePath.startsWith("data:")
  ) {
    return imagePath;
  }

  return `http://localhost:5000${imagePath}`;
};