<template>
  <div id="loginView">
    <div class="login-container">
      <div class="login-left">
        <div class="login-carousel">
          <a-carousel
            :auto-play="true"
            animation-name="fade"
            style="width: 100%; height: 100%"
          >
            <a-carousel-item v-for="(image, idx) in carouselImages" :key="idx">
              <img
                :src="image"
                style="width: 100%; height: 100%; object-fit: cover"
              />
            </a-carousel-item>
          </a-carousel>
          <div class="carousel-overlay">
            <div class="carousel-text">
              <h2>探索无限可能</h2>
              <p>加入我们的社区，开启您的创意之旅</p>
            </div>
          </div>
        </div>
      </div>
      <div class="login-right">
        <a-button class="back-home-btn" type="text" shape="circle" @click="goHome">
          <template #icon>
            <Icon icon="mdi:arrow-left" width="24" />
          </template>
        </a-button>
        <a-card :bordered="false" class="card">
          <div class="brand">
            <img alt="logo" class="logo" src="@/assets/web-logo.png" />
            <div class="brand-text">
              <div class="title">欢迎回来</div>
              <div class="subtitle">登录您的账户以继续</div>
            </div>
          </div>
          <a-space direction="vertical" size="large" style="width: 100%">
            <a-form :model="form" layout="vertical" style="width: 100%">
              <a-form-item field="username" hide-label>
                <a-input
                  v-model="form.username"
                  placeholder="用户名 / 邮箱"
                  size="large"
                >
                  <template #prefix>
                    <Icon icon="mdi:account-outline" width="20" color="#86909c" />
                  </template>
                </a-input>
              </a-form-item>
              <a-form-item field="password" hide-label>
                <a-input-password
                  v-model="form.password"
                  placeholder="密码"
                  size="large"
                >
                  <template #prefix>
                    <Icon icon="mdi:lock-outline" width="20" color="#86909c" />
                  </template>
                </a-input-password>
              </a-form-item>
              <div class="actions">
                <a-checkbox v-model="remember">记住我</a-checkbox>
                <a-link href="javascript:void(0)" class="forgot-pwd"
                  >忘记密码？</a-link
                >
              </div>
              <a-button
                type="primary"
                long
                size="large"
                shape="round"
                class="login-btn"
                @click="handleSubmit"
                >立即登录</a-button
              >
              <a-divider orientation="center" class="divider-text"
                >或通过以下方式登录</a-divider
              >
              <div class="socials">
                <a-button shape="circle" class="social-btn">
                  <Icon icon="mdi:github" width="20" />
                </a-button>
                <a-button shape="circle" class="social-btn">
                  <Icon icon="mdi:wechat" width="20" />
                </a-button>
                <a-button shape="circle" class="social-btn">
                  <Icon icon="mdi:qqchat" width="20" />
                </a-button>
              </div>
              <div class="register">
                还没有账号？
                <a-link @click="toRegister" class="register-link"
                  >立即注册</a-link
                >
              </div>
            </a-form>
          </a-space>
        </a-card>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref } from "vue";
import { Icon } from "@iconify/vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/stores/user";
import { Message } from "@arco-design/web-vue";

const router = useRouter();
const userStore = useUserStore();
const form = reactive({ username: "", password: "" });
const remember = ref(true);

const handleSubmit = async () => {
  if (!form.username || !form.password) {
    Message.error("请输入用户名和密码");
    return;
  }
  try {
    const res = await userStore.userLogin(form);
    if (res.code === 0) {
      Message.success("登录成功");
      router.push("/");
    } else {
      Message.error(res.message || "登录失败");
    }
  } catch (error) {
    Message.error("登录失败，请稍后重试");
  }
};

const toRegister = () => {
  router.push("/register");
};

const goHome = () => {
  router.push("/");
};

const carouselImages = [
  "https://images.unsplash.com/photo-1518770660439-4636190af475?ixlib=rb-4.0.3&auto=format&fit=crop&w=1740&q=80",
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1744&q=80",
  "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1740&q=80",
];
</script>

<style scoped>
#loginView {
  width: 100%;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: var(--color-bg-1);
}

.login-container {
  display: flex;
  width: 1000px;
  height: 600px;
  background: var(--color-bg-2);
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.login-left {
  flex: 1;
  position: relative;
  display: none;
}

.login-right {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
  position: relative;
}

.back-home-btn {
  position: absolute;
  top: 20px;
  left: 20px;
  color: var(--color-text-3);
  transition: all 0.3s;
}

.back-home-btn:hover {
  color: var(--color-text-1);
  background-color: var(--color-fill-2);
}

.login-carousel {
  width: 100%;
  height: 100%;
  position: relative;
}

.carousel-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: none;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 40px;
  color: white;
  pointer-events: none;
}

.carousel-text h2 {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 12px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.carousel-text p {
  font-size: 16px;
  opacity: 0.9;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.card {
  width: 100%;
  max-width: 360px;
  background: transparent;
}

.brand {
  margin-bottom: 32px;
  text-align: left;
}

.logo {
  height: 48px;
  width: 48px;
  border-radius: 12px;
  margin-bottom: 16px;
  box-shadow: 0 4px 12px rgba(var(--primary-6), 0.3);
}

.title {
  font-weight: 700;
  font-size: 24px;
  color: var(--color-text-1);
  margin-bottom: 4px;
}

.subtitle {
  font-size: 14px;
  color: var(--color-text-3);
}

.actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.forgot-pwd {
  font-size: 13px;
  color: var(--color-text-3);
}

.forgot-pwd:hover {
  color: rgb(var(--primary-6));
}

.login-btn {
  font-weight: 600;
  letter-spacing: 1px;
  margin-top: 16px;
  box-shadow: 0 4px 12px rgba(var(--primary-6), 0.4);
  transition: all 0.3s;
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(var(--primary-6), 0.5);
}

.divider-text {
  color: var(--color-text-4);
  font-size: 12px;
  margin: 24px 0;
}

.socials {
  display: flex;
  gap: 16px;
  justify-content: center;
  margin-bottom: 24px;
}

.social-btn {
  color: var(--color-text-3);
  transition: all 0.3s;
}

.social-btn:hover {
  color: rgb(var(--primary-6));
  background: var(--color-fill-2);
  transform: scale(1.1);
}

.register {
  text-align: center;
  color: var(--color-text-3);
  font-size: 13px;
}

.register-link {
  font-weight: 600;
  margin-left: 4px;
}

@media (min-width: 768px) {
  .login-left {
    display: block;
  }
}

@media (max-width: 768px) {
  .login-container {
    width: 90%;
    height: auto;
    min-height: 500px;
  }
}
</style>
