import { defineStore } from "pinia";
import { ref } from "vue";
import { UserControllerService } from "../../generated/services/UserControllerService";
import { OpenAPI } from "../../generated/core/OpenAPI";
import type { UserLoginRequest } from "../../generated/models/UserLoginRequest";
import type { UserVO } from "../../generated/models/UserVO";

export const useUserStore = defineStore("user", () => {
  const loginUser = ref<UserVO>({});
  const token = ref<string>("");
  const refreshToken = ref<string>("");

  const setLoginUser = (user: UserVO) => {
    loginUser.value = user;
  };

  const setToken = (newToken: string, newRefreshToken?: string) => {
    token.value = newToken;
    OpenAPI.TOKEN = newToken;
    localStorage.setItem("token", newToken);
    if (newRefreshToken) {
      refreshToken.value = newRefreshToken;
      localStorage.setItem("refreshToken", newRefreshToken);
    }
  };

  const loadToken = async () => {
    const storedToken = localStorage.getItem("token");
    const storedRefreshToken = localStorage.getItem("refreshToken");

    if (storedRefreshToken) {
      refreshToken.value = storedRefreshToken;
    }

    if (storedToken) {
      token.value = storedToken;
      OpenAPI.TOKEN = storedToken;
      await fetchLoginUser();
    }
  };

  const userLogin = async (userLoginRequest: UserLoginRequest) => {
    const res = await UserControllerService.login(userLoginRequest);
    if (res.code === 0 && res.data) {
      if (res.data.accessToken) {
        setToken(res.data.accessToken, res.data.refreshToken);
      }
      // 如果登录返回中包含用户信息则直接使用，否则重新获取
      if (res.data.user) {
        setLoginUser(res.data.user);
      } else {
        await fetchLoginUser();
      }
    }
    return res;
  };

  const fetchLoginUser = async () => {
    const res = await UserControllerService.getCurrentUser();
    if (res.code === 0 && res.data) {
      setLoginUser(res.data);
    }
    return res;
  };

  const logout = () => {
    loginUser.value = {};
    token.value = "";
    refreshToken.value = "";
    OpenAPI.TOKEN = undefined;
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
  };

  return {
    loginUser,
    token,
    refreshToken,
    setLoginUser,
    setToken,
    loadToken,
    userLogin,
    fetchLoginUser,
    logout,
  };
});
