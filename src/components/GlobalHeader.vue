<template>
  <div class="global-header-shell">
    <div class="header-spacer" />
    <header id="globalHeader">
      <div class="header-inner">
        <router-link class="brand" to="/">
          <img alt="logo" class="logo" src="../assets/web-logo.png" />
          <div class="brand-text">
            <div class="title">Vue3 Template</div>
            <div class="subtitle">Vite · Vue Router · Pinia · Arco</div>
          </div>
        </router-link>

        <nav class="nav desktop-only">
          <a-menu
            :selected-keys="selectedKeys"
            mode="horizontal"
            @menu-item-click="doMenuClick"
          >
            <a-menu-item v-for="item in visibleRoutes" :key="item.path">
              {{ item.name }}
            </a-menu-item>
          </a-menu>
        </nav>

        <div class="actions">
          <a-space :size="8" align="center">
            <a-tooltip :content="app.isDark ? '切换到浅色' : '切换到深色'">
              <a-button shape="circle" @click="toggleTheme">
                <Icon
                  :icon="app.isDark ? 'mdi:weather-sunny' : 'mdi:weather-night'"
                  width="18"
                />
              </a-button>
            </a-tooltip>

            <a-tooltip content="GitHub">
              <a-button shape="circle" @click="openGithub">
                <Icon icon="mdi:github" width="18" />
              </a-button>
            </a-tooltip>

            <template v-if="userStore.loginUser.id">
              <a-dropdown trigger="hover">
                <a-avatar
                  :size="32"
                  :image-url="userAvatar"
                  style="cursor: pointer; background-color: #3370ff"
                >
                  <Icon
                    v-if="!userAvatar"
                    icon="mdi:account"
                    width="20"
                    color="white"
                  />
                </a-avatar>
                <template #content>
                  <a-doption @click="router.push('/profile')">
                    <template #icon><Icon icon="mdi:account-cog" /></template>
                    个人中心
                  </a-doption>
                  <a-doption v-if="userStore.loginUser.role === 'admin'" @click="router.push('/manage/question')">
                    <template #icon><Icon icon="mdi:file-document-edit-outline" /></template>
                    题目管理
                  </a-doption>
                  <a-doption @click="handleLogout">
                    <template #icon><Icon icon="mdi:logout" /></template>
                    退出登录
                  </a-doption>
                </template>
              </a-dropdown>
            </template>
            <template v-else>
              <a-tooltip content="登录">
                <a-button shape="circle" class="desktop-only" @click="toLogin">
                  <Icon icon="mdi:account-circle" width="18" />
                </a-button>
              </a-tooltip>
            </template>

            <a-button
              class="mobile-only"
              shape="circle"
              @click="drawerVisible = true"
            >
              <Icon icon="mdi:menu" width="18" />
              </a-button>
          </a-space>
        </div>
      </div>

      <a-drawer
        :footer="false"
        :visible="drawerVisible"
        :width="320"
        placement="left"
        @cancel="drawerVisible = false"
      >
        <template #title>
          <div class="drawer-title">
            <Icon icon="mdi:compass-outline" width="18" />
            <span>导航</span>
          </div>
        </template>
        <a-menu
          :selected-keys="selectedKeys"
          mode="vertical"
          @menu-item-click="doMobileMenuClick"
        >
          <a-menu-item v-for="item in visibleRoutes" :key="item.path">
            {{ item.name }}
          </a-menu-item>
        </a-menu>
      </a-drawer>
    </header>
  </div>
</template>

<script lang="ts" setup>
import { useRoute, useRouter } from "vue-router";
import { computed, ref, watchEffect } from "vue";
import { Icon } from "@iconify/vue";
import { useAppStore } from "@/stores/app";
import { useUserStore } from "@/stores/user";
import { OpenAPI } from "../../generated/core/OpenAPI";

const app = useAppStore();
const userStore = useUserStore();
const router = useRouter();
const route = useRoute();

const userAvatar = computed(() => {
  if (userStore.loginUser.avatar) {
    // 假设后端返回的是相对路径，需要拼接 Base URL
    // 如果是绝对路径（http开头），则直接使用
    if (userStore.loginUser.avatar.startsWith("http")) {
      return userStore.loginUser.avatar;
    }
    return `${OpenAPI.BASE}/${userStore.loginUser.avatar}`;
  }
  return "";
});

const handleLogout = () => {
  userStore.logout();
  router.push("/login");
};

const visibleRoutes = computed(() => {
  return router
    .getRoutes()
    .filter((r) => r.meta?.nav)
    .map((r) => ({ path: r.path, name: r.name as string }));
});

const selectedKeys = computed(() => [route.path]);
const drawerVisible = ref(false);

const doMenuClick = (key: string) => {
  router.push({
    path: key,
  });
};

const doMobileMenuClick = (key: string) => {
  drawerVisible.value = false;
  doMenuClick(key);
};

const toggleTheme = () => {
  app.setTheme(app.isDark ? "light" : "dark");
};

watchEffect(() => {
  if (typeof document === "undefined") return;
  if (app.isDark) {
    document.body.setAttribute("arco-theme", "dark");
  } else {
    document.body.removeAttribute("arco-theme");
  }
});

const openGithub = () => {
  window.open("https://github.com/", "_blank", "noopener,noreferrer");
};

const toLogin = () => {
  router.push({ path: "/login" });
};
</script>

<style scoped>
#globalHeader {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  backdrop-filter: saturate(180%) blur(10px);
  background-color: var(--color-bg-2);
  border-bottom: 1px solid var(--color-border);
}

.global-header-shell {
  --global-header-height: 56px;
}

.header-spacer {
  height: var(--global-header-height);
}

.header-inner {
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 1px 16px;
  min-height: var(--global-header-height);
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  min-width: 240px;
}

.title {
  margin-left: 0;
  font-weight: 600;
  font-size: 17px;
  letter-spacing: 0.2px;
  background: linear-gradient(90deg, #1d4ed8, #22c55e);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.subtitle {
  font-size: 11px;
  color: var(--color-text-2);
  letter-spacing: 0.2px;
  margin-top: 1px;
}

.logo {
  height: 36px;
  width: 36px;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

:deep(.arco-menu) {
  background: transparent;
  border: none;
}

.nav {
  flex: 1;
  display: flex;
  justify-content: center;
}

.actions {
  display: flex;
  justify-content: flex-end;
}

:deep(.arco-menu) {
  border-radius: 999px;
  padding: 6px 8px;
}

:deep(.arco-menu-item) {
  border-radius: 999px;
  transition: color 0.2s ease;
}

:deep(.arco-menu-item.arco-menu-selected) {
  color: rgb(var(--primary-6));
}

:deep(.arco-menu-item.arco-menu-selected .arco-menu-selected-label) {
  display: none;
}

.drawer-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mobile-only {
  display: none;
}

@media (max-width: 768px) {
  .desktop-only {
    display: none;
  }

  .mobile-only {
    display: inline-flex;
  }

  .brand {
    min-width: 0;
  }

  .subtitle {
    display: none;
  }
}
</style>
