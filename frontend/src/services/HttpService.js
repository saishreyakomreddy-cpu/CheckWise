// services/HttpService.js
import axios from "axios";
import { baseUrl } from "../constants/ApiEndpoints";
import { auth } from "../services/Firebase";

class HttpService {
  constructor(baseURL) {
    this.client = axios.create({
      baseURL: baseURL,
      timeout: 60000, // 60 seconds timeout
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Interceptors for requests
    this.client.interceptors.request.use(
      (config) => {
        // Example: Add token to headers if needed
        const user = localStorage.getItem("user");
        if (user) {
          config.headers.Authorization = `Bearer ${auth.currentUser.accessToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Interceptors for responses
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        // Handle errors globally
        if (error.response?.status === 401) {
          // Handle unauthorized errors, e.g., redirect to login
          console.error("Unauthorized! Redirecting to login...");
        }
        return Promise.reject(error);
      }
    );
  }

  // HTTP GET method
  get(url, params = {}) {
    return this.client.get(url, { params });
  }

  // HTTP POST method
  post(url, data) {
    return this.client.post(url, data);
  }

  // HTTP PUT method
  put(url, data) {
    return this.client.put(url, data);
  }

  // HTTP DELETE method
  delete(url) {
    return this.client.delete(url);
  }
}
 // Replace with your API base URL

export const httpService = new HttpService(baseUrl);

export default httpService;
