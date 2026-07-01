<template>
  <div class="global-header-shell" :class="{ 'is-dark': app.isDark }">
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
            class="header-menu header-menu--desktop"
            :selected-keys="selectedKeys"
            mode="horizontal"
            @menu-item-click="doMenuClick"
          >
            <a-menu-item
              v-for="item in visibleRoutes"
              :key="item.path"
              :class="{ 'menu-item-ai': item.path === '/' }"
            >
              <span class="menu-item-content">
                <span>{{ item.name }}</span>
              </span>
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
              <span class="level-badge" :class="'lv' + (userStore.loginUser.level ?? 0)">
                {{ levelTitle(userStore.loginUser.level) }}
              </span>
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
                  <div class="dropdown-reputation">
                    <div class="dr-level">
                      <span class="dr-level-badge" :class="'lv' + (userStore.loginUser.level ?? 0)">
                        {{ levelTitle(userStore.loginUser.level) }}
                      </span>
                      <span class="dr-level-label">Lv.{{ userStore.loginUser.level ?? 0 }}</span>
                    </div>
                    <div class="dr-progress">
                      <div class="dr-progress-bar">
                        <div
                          class="dr-progress-fill"
                          :style="{ width: progressPercent + '%' }"
                        />
                      </div>
                      <span class="dr-progress-text">
                        {{ userStore.loginUser.reputation ?? 0 }} / {{ nextLevelRep }}
                        <template v-if="nextLevelRep < 99999">（还需 {{ needRep }}）</template>
                      </span>
                    </div>
                  </div>
                  <a-doption @click="router.push('/profile')">
                    <template #icon><Icon icon="mdi:account-cog" /></template>
                    个人中心
                  </a-doption>
                  <a-doption v-if="userStore.loginUser.role === 'admin'" @click="router.push('/admin')">
                    <template #icon><Icon icon="mdi:view-dashboard" /></template>
                    管理后台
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
          class="header-menu header-menu--drawer"
          :selected-keys="selectedKeys"
          mode="vertical"
          @menu-item-click="doMobileMenuClick"
        >
          <a-menu-item
            v-for="item in visibleRoutes"
            :key="item.path"
            :class="{ 'menu-item-ai': item.path === '/' }"
          >
            <span class="menu-item-content">
              <span>{{ item.name }}</span>
            </span>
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

// Level helpers
const LEVEL_NAMES = ['新手上路', '初出茅庐', '小有所成', '融会贯通'];
const LEVEL_THRESHOLDS = [0, 50, 200, 500];

const levelTitle = (lv?: number) => {
  if (lv == null) return '新手上路';
  return LEVEL_NAMES[lv] ?? '未知';
};

const progressPercent = computed(() => {
  const rep = userStore.loginUser.reputation ?? 0;
  const lv = userStore.loginUser.level ?? 0;
  const prev = LEVEL_THRESHOLDS[lv] ?? 0;
  const next = LEVEL_THRESHOLDS[lv + 1] ?? 99999;
  if (next === 99999) return 100;
  return Math.min(100, Math.round(((rep - prev) / (next - prev)) * 100));
});

const nextLevelRep = computed(() => {
  const lv = userStore.loginUser.level ?? 0;
  return LEVEL_THRESHOLDS[lv + 1] ?? 99999;
});

const needRep = computed(() => {
  const rep = userStore.loginUser.reputation ?? 0;
  const n = nextLevelRep.value;
  if (n === 99999) return 0;
  return n - rep;
});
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
  --global-header-height: 31px;
  --nav-chip-text: rgba(30, 41, 59, 0.74);
  --nav-chip-hover-text: rgba(15, 23, 42, 0.92);
  --nav-chip-selected-text: #f8fbff;
  --nav-chip-hover-surface: rgba(117, 134, 160, 0.12);
  --nav-chip-grad-start: #5b8cff;
  --nav-chip-grad-mid: #7c67ff;
  --nav-chip-grad-end: #23c8ff;
  --nav-chip-highlight: rgba(255, 255, 255, 0.62);
  --nav-chip-glow: rgba(91, 140, 255, 0.32);
  --nav-chip-glow-strong: rgba(35, 200, 255, 0.28);
}

.global-header-shell.is-dark {
  --nav-chip-text: rgba(241, 245, 249, 0.72);
  --nav-chip-hover-text: rgba(255, 255, 255, 0.96);
  --nav-chip-selected-text: #ffffff;
  --nav-chip-hover-surface: rgba(148, 163, 184, 0.12);
  --nav-chip-grad-start: #4f8dff;
  --nav-chip-grad-mid: #7d6bff;
  --nav-chip-grad-end: #1fd9ff;
  --nav-chip-highlight: rgba(255, 255, 255, 0.18);
  --nav-chip-glow: rgba(79, 141, 255, 0.4);
  --nav-chip-glow-strong: rgba(31, 217, 255, 0.34);
}

.header-spacer {
  height: var(--global-header-height);
}

.header-inner {
  display: flex;
  align-items: center;
  gap: 4px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 5px;
  min-height: var(--global-header-height);
}

.brand {
  display: flex;
  align-items: center;
  gap: 3px;
  text-decoration: none;
  min-width: 148px;
}

.brand-text {
  line-height: 0.9;
}

.title {
  margin-left: 0;
  font-weight: 600;
  font-size: 14px;
  letter-spacing: 0.2px;
  background: linear-gradient(90deg, #1d4ed8, #22c55e);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.subtitle {
  font-size: 9px;
  color: var(--color-text-2);
  letter-spacing: 0.15px;
  margin-top: 0;
  line-height: 0.95;
}

.logo {
  height: 24px;
  width: 24px;
  border-radius: 6px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.08);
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
  padding: 0;
}

:deep(.arco-menu-overflow-wrap) {
  column-gap: 1px;
}

:deep(.header-menu .arco-menu-item) {
  border-radius: 999px;
  transition: color 0.2s ease;
  line-height: 26px;
  height: 26px;
  padding: 0 5px;
  font-size: 13px;
}

:deep(.header-menu .arco-menu-item .menu-item-content) {
  display: inline-flex;
  align-items: center;
}

:deep(.arco-btn) {
  width: 24px;
  height: 24px;
  min-width: 24px;
}

:deep(.arco-space-item) {
  margin-right: 2px !important;
}

:deep(.arco-btn-size-medium) {
  padding: 0;
}

:deep(.header-menu--desktop.arco-menu) {
  overflow: visible;
}

:deep(.header-menu--desktop .arco-menu-overflow-wrap) {
  column-gap: 6px;
  padding: 1px 0;
  overflow: visible;
}

:deep(.header-menu--desktop .arco-menu-item) {
  position: relative;
  z-index: 0;
  overflow: hidden;
  isolation: isolate;
  transform: none;
  height: 30px;
  line-height: 30px;
  padding: 0 14px;
  font-weight: 600;
  letter-spacing: 0.2px;
  color: var(--nav-chip-text);
  transition:
    transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.28s ease,
    box-shadow 0.28s ease,
    background-color 0.28s ease;
}

:deep(.header-menu--desktop .arco-menu-item.menu-item-ai) {
  color: #1e40af;
  border: 1px solid transparent;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.94), rgba(243, 248, 255, 0.9)) padding-box,
    linear-gradient(
      120deg,
      rgba(96, 165, 250, 0.92) 0%,
      rgba(129, 140, 248, 0.94) 28%,
      rgba(192, 132, 252, 0.9) 50%,
      rgba(34, 211, 238, 0.92) 74%,
      rgba(96, 165, 250, 0.92) 100%
    ) border-box;
  background-size: 100% 100%, 180% 100%;
  box-shadow:
    0 0 0 1px rgba(191, 219, 254, 0.28) inset,
    0 0 0 1px rgba(96, 165, 250, 0.18),
    0 0 12px rgba(96, 165, 250, 0.12),
    0 0 18px rgba(167, 139, 250, 0.08);
  animation: ai-menu-border-flow 7.5s linear infinite;
}

.global-header-shell.is-dark :deep(.header-menu--desktop .arco-menu-item.menu-item-ai) {
  color: #e0f2fe;
  border: 1px solid transparent;
  background:
    linear-gradient(180deg, rgba(17, 24, 39, 0.9), rgba(15, 23, 42, 0.96)) padding-box,
    linear-gradient(
      120deg,
      rgba(125, 211, 252, 0.92) 0%,
      rgba(129, 140, 248, 0.92) 30%,
      rgba(196, 181, 253, 0.88) 54%,
      rgba(34, 211, 238, 0.94) 76%,
      rgba(125, 211, 252, 0.92) 100%
    ) border-box;
  background-size: 100% 100%, 180% 100%;
  box-shadow:
    0 0 0 1px rgba(224, 242, 254, 0.14) inset,
    0 0 0 1px rgba(125, 211, 252, 0.22),
    0 0 14px rgba(59, 130, 246, 0.16),
    0 0 22px rgba(168, 85, 247, 0.1);
  animation: ai-menu-border-flow 7.5s linear infinite;
}

:deep(.header-menu--desktop .arco-menu-item::before) {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -2;
  border-radius: inherit;
  background:
    linear-gradient(
      135deg,
      var(--nav-chip-grad-start) 0%,
      var(--nav-chip-grad-mid) 52%,
      var(--nav-chip-grad-end) 100%
    );
  background-size: 180% 180%;
  opacity: 0;
  transform: scale(0.88);
  transition:
    opacity 0.32s ease,
    transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

:deep(.header-menu--desktop .arco-menu-item::after) {
  content: "";
  position: absolute;
  inset: 1px;
  z-index: -1;
  border-radius: inherit;
  background:
    linear-gradient(
      120deg,
      transparent 12%,
      transparent 34%,
      var(--nav-chip-highlight) 50%,
      transparent 66%,
      transparent 88%
    );
  opacity: 0;
  transform: translateX(-155%) skewX(-22deg);
}

:deep(.header-menu--desktop .arco-menu-item:hover) {
  color: var(--nav-chip-hover-text);
  background: var(--nav-chip-hover-surface);
  transform: none;
}

:deep(.header-menu--desktop .arco-menu-item.menu-item-ai:hover) {
  color: #0f172a;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.99), rgba(239, 246, 255, 0.98)) padding-box,
    linear-gradient(
      120deg,
      rgba(59, 130, 246, 0.98) 0%,
      rgba(99, 102, 241, 0.96) 28%,
      rgba(168, 85, 247, 0.94) 50%,
      rgba(34, 211, 238, 0.98) 76%,
      rgba(59, 130, 246, 0.98) 100%
    ) border-box;
  box-shadow:
    0 0 0 1px rgba(219, 234, 254, 0.32) inset,
    0 0 0 1px rgba(59, 130, 246, 0.22),
    0 0 14px rgba(59, 130, 246, 0.16),
    0 0 24px rgba(168, 85, 247, 0.12);
}

.global-header-shell.is-dark :deep(.header-menu--desktop .arco-menu-item.menu-item-ai:hover) {
  color: #ffffff;
  background:
    linear-gradient(180deg, rgba(30, 41, 59, 0.92), rgba(8, 47, 73, 0.62)) padding-box,
    linear-gradient(
      120deg,
      rgba(125, 211, 252, 1) 0%,
      rgba(129, 140, 248, 0.96) 28%,
      rgba(196, 181, 253, 0.92) 54%,
      rgba(34, 211, 238, 1) 78%,
      rgba(125, 211, 252, 1) 100%
    ) border-box;
}

:deep(.header-menu--desktop .arco-menu-item.arco-menu-selected) {
  transform: none;
  font-weight: 600;
  color: var(--nav-chip-selected-text);
  background: transparent;
  transition:
    transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.28s ease,
    box-shadow 0.28s ease,
    background-color 0.28s ease;
  box-shadow:
    0 10px 24px -16px var(--nav-chip-glow),
    0 0 0 1px rgba(255, 255, 255, 0.12) inset,
    0 0 28px -18px var(--nav-chip-glow-strong);
}

:deep(.header-menu--desktop .arco-menu-item.menu-item-ai.arco-menu-selected) {
  background:
    linear-gradient(180deg, rgba(248, 250, 252, 0.14), rgba(224, 242, 254, 0.08)) padding-box,
    linear-gradient(
      120deg,
      rgba(96, 165, 250, 1) 0%,
      rgba(99, 102, 241, 0.96) 28%,
      rgba(192, 132, 252, 0.94) 52%,
      rgba(34, 211, 238, 1) 78%,
      rgba(96, 165, 250, 1) 100%
    ) border-box;
  background-size: 100% 100%, 180% 100%;
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.18) inset,
    0 0 0 1px rgba(96, 165, 250, 0.28),
    0 0 16px rgba(59, 130, 246, 0.2),
    0 0 28px rgba(34, 211, 238, 0.14);
  text-shadow: 0 0 10px rgba(255, 255, 255, 0.12);
}

:deep(.header-menu--desktop .arco-menu-item.arco-menu-selected::before) {
  opacity: 1;
  transform: scale(1);
  animation:
    header-menu-gradient-shift 5s linear infinite,
    header-menu-breathe 2.8s ease-in-out infinite;
}

:deep(.header-menu--desktop .arco-menu-item.arco-menu-selected::after) {
  opacity: 1;
  animation: header-menu-sheen 3.6s cubic-bezier(0.16, 1, 0.3, 1) infinite;
}

:deep(.header-menu--desktop .arco-menu-item.arco-menu-selected .arco-menu-selected-label) {
  display: none;
}

:deep(.header-menu--drawer .arco-menu-item.arco-menu-selected) {
  color: rgb(var(--primary-6));
  background: rgba(var(--primary-6), 0.12);
}

:deep(.header-menu--drawer .arco-menu-item.menu-item-ai) {
  color: rgb(var(--primary-6));
  background: rgba(var(--primary-6), 0.08);
  box-shadow: 0 0 0 1px rgba(var(--primary-6), 0.12) inset;
}

.drawer-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mobile-only {
  display: none;
}

/* Level Badge */
.level-badge {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 10px;
  white-space: nowrap;
  margin-right: 4px;
}
.level-badge.lv0 { background: rgba(134,144,156,0.12); color: #86909C; }
.level-badge.lv1 { background: rgba(0,180,42,0.1); color: #00B42A; }
.level-badge.lv2 { background: rgba(22,93,255,0.1); color: #165DFF; }
.level-badge.lv3 { background: rgba(114,46,209,0.1); color: #722ED1; }

/* Dropdown Reputation */
.dropdown-reputation {
  padding: 12px 16px 8px;
  border-bottom: 1px solid var(--color-border);
  min-width: 200px;
}
.dr-level {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
.dr-level-badge {
  font-size: 12px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 10px;
}
.dr-level-badge.lv0 { background: rgba(134,144,156,0.12); color: #86909C; }
.dr-level-badge.lv1 { background: rgba(0,180,42,0.1); color: #00B42A; }
.dr-level-badge.lv2 { background: rgba(22,93,255,0.1); color: #165DFF; }
.dr-level-badge.lv3 { background: rgba(114,46,209,0.1); color: #722ED1; }
.dr-level-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-1);
}
.dr-progress {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.dr-progress-bar {
  height: 6px;
  border-radius: 3px;
  background: var(--color-fill-2);
  overflow: hidden;
}
.dr-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #165DFF, #722ED1);
  border-radius: 3px;
  transition: width 0.3s;
}
.dr-progress-text {
  font-size: 11px;
  color: var(--color-text-3);
}

@keyframes header-menu-gradient-shift {
  0% {
    background-position: 0% 50%;
  }
  100% {
    background-position: 100% 50%;
  }
}

@keyframes header-menu-breathe {
  0%,
  100% {
    box-shadow:
      0 10px 24px -16px var(--nav-chip-glow),
      0 0 0 1px rgba(255, 255, 255, 0.12) inset,
      0 0 28px -18px var(--nav-chip-glow-strong);
  }
  50% {
    box-shadow:
      0 14px 30px -14px var(--nav-chip-glow),
      0 0 0 1px rgba(255, 255, 255, 0.18) inset,
      0 0 34px -16px var(--nav-chip-glow-strong);
  }
}

@keyframes header-menu-sheen {
  0% {
    transform: translateX(-155%) skewX(-22deg);
  }
  45%,
  100% {
    transform: translateX(165%) skewX(-22deg);
  }
}

@keyframes ai-menu-border-flow {
  0% {
    background-position: 0 0, 0% 50%;
  }
  100% {
    background-position: 0 0, 180% 50%;
  }
}

@media (prefers-reduced-motion: reduce) {
  :deep(.header-menu--desktop .arco-menu-item),
  :deep(.header-menu--desktop .arco-menu-item::before),
  :deep(.header-menu--desktop .arco-menu-item::after) {
    animation: none !important;
    transition: none;
  }

  :deep(.header-menu--desktop .arco-menu-item.menu-item-ai) {
    background-size: 100% 100%, 100% 100%;
  }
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
