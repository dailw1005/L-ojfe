<template>
  <div id="homeView">
    <a-space direction="vertical" size="large">
      <a-typography-title :heading="2">Vue3 初始化模板</a-typography-title>
      <a-typography-paragraph
        >快速开始你的前端项目开发。
      </a-typography-paragraph>
      <a-space>
        <a-button type="primary" @click="to('/questions')">浏览题目</a-button>
        <a-button @click="to('/solutions')">题解社区</a-button>
      </a-space>
    </a-space>
  </div>
</template>
<script lang="ts" setup>
import { useRouter } from "vue-router";

const router = useRouter();
const to = (path: string) => {
  router.push({ path });
};
</script>
<style scoped>
#homeView {
  max-width: 1000px;
  margin: 0 auto;
}
</style>
