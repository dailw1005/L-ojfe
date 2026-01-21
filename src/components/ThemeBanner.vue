<template>
  <div class="theme-banner" :class="{ 'is-dark': appStore.isDark }">
    <!-- 背景层 -->
    <div class="banner-bg"></div>

    <!-- 装饰层 -->
    <div class="banner-content">
      <!-- 浅色模式元素 -->
      <div class="light-elements" v-show="!appStore.isDark">
        <div class="sun">
          <Icon icon="mdi:white-balance-sunny" width="60" height="60" />
        </div>
        <div class="clouds">
          <div class="cloud cloud-1">
            <Icon icon="mdi:cloud" width="80" color="rgba(255,255,255,0.8)" />
          </div>
          <div class="cloud cloud-2">
            <Icon icon="mdi:cloud" width="60" color="rgba(255,255,255,0.6)" />
          </div>
          <div class="cloud cloud-3">
            <Icon icon="mdi:cloud" width="100" color="rgba(255,255,255,0.7)" />
          </div>
        </div>
      </div>

      <!-- 深色模式元素 -->
      <div class="dark-elements" v-show="appStore.isDark">
        <div class="moon">
          <Icon icon="mdi:moon-waning-crescent" width="50" height="50" color="#E0E0E0" />
        </div>
        <div class="stars">
          <div
            v-for="i in 30"
            :key="i"
            class="star"
            :style="getStarStyle(i)"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useAppStore } from "@/stores/app";
import { Icon } from "@iconify/vue";
import { onMounted, ref } from "vue";

const appStore = useAppStore();

// 生成随机星星样式的辅助函数
const getStarStyle = (index: number) => {
  // 使用伪随机数生成固定的位置，避免 hydration mismatch
  const random = (seed: number) => {
    const x = Math.sin(seed * 1000) * 10000;
    return x - Math.floor(x);
  };

  const top = random(index) * 100;
  const left = random(index + 100) * 100;
  const delay = random(index + 200) * 3;
  const size = 2 + random(index + 300) * 3;
  const opacity = 0.3 + random(index + 400) * 0.7;

  return {
    top: `${top}%`,
    left: `${left}%`,
    animationDelay: `${delay}s`,
    width: `${size}px`,
    height: `${size}px`,
    opacity: opacity,
  };
};
</script>

<style scoped>
.theme-banner {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  /* 默认浅色渐变 */
  --bg-gradient-light: linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%);
  --bg-gradient-dark: linear-gradient(to bottom, #0f2027, #203a43, #2c5364);
  background: var(--bg-gradient-light);
  transition: background 0.5s ease;
}

.theme-banner.is-dark {
  background: var(--bg-gradient-dark);
}

.banner-content {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none; /* 让事件穿透 */
}

/* --- 浅色模式动画 --- */
.sun {
  position: absolute;
  top: 20px;
  right: 40px;
  color: #ffeb3b;
  filter: drop-shadow(0 0 10px rgba(255, 235, 59, 0.6));
  animation: sun-spin 20s linear infinite;
  z-index: 2;
}

@keyframes sun-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.cloud {
  position: absolute;
  opacity: 0.9;
  animation: cloud-float 20s linear infinite;
}

.cloud-1 {
  top: 40px;
  left: 10%;
  animation-duration: 25s;
}

.cloud-2 {
  top: 80px;
  left: 60%;
  animation-duration: 30s;
  animation-delay: -5s;
}

.cloud-3 {
  top: 20px;
  left: 80%;
  animation-duration: 40s;
  animation-delay: -10s;
}

@keyframes cloud-float {
  0% { transform: translateX(-20px); }
  50% { transform: translateX(20px); }
  100% { transform: translateX(-20px); }
}

/* --- 深色模式动画 --- */
.moon {
  position: absolute;
  top: 30px;
  left: 40px;
  filter: drop-shadow(0 0 8px rgba(224, 224, 224, 0.4));
  z-index: 2;
}

.star {
  position: absolute;
  background-color: white;
  border-radius: 50%;
  animation: star-twinkle 3s ease-in-out infinite;
}

@keyframes star-twinkle {
  0%, 100% { opacity: 0.3; transform: scale(0.8); }
  50% { opacity: 1; transform: scale(1.2); }
}

/* 过渡动画 */
.light-elements, .dark-elements {
  transition: opacity 0.5s ease;
}
</style>
