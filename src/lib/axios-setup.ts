import axios from "axios";
import { useUserStore } from "@/stores/user";
import { UserControllerService } from "../../generated/services/UserControllerService";
import router from "@/router";

// Flag to prevent multiple refresh requests
let isRefreshing = false;
// Queue to hold requests while refreshing
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Configure the default axios instance
// This affects the generated OpenAPI client which uses the default axios instance
axios.interceptors.response.use(
  (response) => {
    // Check for business error code 40102 (Token invalid or expired)
    // The backend returns 200 OK with this code in the body
    if (response.data?.code === 40102) {
      const originalRequest = response.config;

      // Prevent infinite loop if the refresh request itself fails with 40102
      if (originalRequest.url?.includes("/user/refresh-token")) {
        const userStore = useUserStore();
        userStore.logout();
        router.push("/user/login");
        return Promise.reject(response.data);
      }

      if (isRefreshing) {
        // If already refreshing, queue this request
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (token) {
              originalRequest.headers["Authorization"] = "Bearer " + token;
            }
            return axios(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      isRefreshing = true;
      const userStore = useUserStore();

      return new Promise(async (resolve, reject) => {
        try {
          // Attempt to refresh the token
          // Note: ensure the userStore has the refreshToken available
          const res = await UserControllerService.refreshToken({
            refreshToken: userStore.refreshToken,
          });

          if (res.code === 0 && res.data && res.data.accessToken) {
            // Update stores with new tokens
            userStore.setToken(res.data.accessToken, res.data.refreshToken);
            
            // Process queued requests with the new token
            processQueue(null, res.data.accessToken);

            // Retry the original request
            originalRequest.headers["Authorization"] =
              "Bearer " + res.data.accessToken;
            resolve(axios(originalRequest));
          } else {
            // Refresh failed (e.g. refresh token also expired)
            processQueue(new Error("Refresh failed"));
            userStore.logout();
            router.push("/user/login");
            reject(response.data);
          }
        } catch (e) {
          // Network or other error during refresh
          processQueue(e);
          userStore.logout();
          router.push("/user/login");
          reject(e);
        } finally {
          isRefreshing = false;
        }
      });
    }

    return response;
  },
  (error) => {
    // Also handle HTTP 401 if the backend changes behavior to return 401 status
    if (error.response?.status === 401) {
        // We could implement similar logic here if needed, 
        // but currently focusing on the business code 40102 as specified.
    }
    return Promise.reject(error);
  }
);
