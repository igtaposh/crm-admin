import axios from "axios";
// Only the server contacts Express. Browser requests stay on this origin.
export const api = axios.create({
  baseURL: "/api/admin",
  withCredentials: true,
  timeout: 30000,
  headers: { "X-Control-Center": "admin" },
});
api.interceptors.response.use(
  (r) => r,
  (error) => {
    if (
      error.response?.status === 401 &&
      !["/login", "/reset"].includes(location.pathname)
    )
      location.replace("/login");
    return Promise.reject(error);
  },
);
export function message(error: unknown) {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "Connection interrupted. Please try again.";
    if (error.response.status < 500)
      return error.response.data?.message || "Request declined.";
  }
  return "The CRM service is unavailable. Please try again shortly.";
}
