<template>
  <div id="app">
    <BasicLayout />
  </div>
</template>

<style>
#app {
  background-color: var(--color-bg-1);
  color: var(--color-text-1);
  min-height: 100vh;
}
</style>
<script lang="ts" setup>
import BasicLayout from "@/layouts/BasicLayout.vue";
import { onMounted } from "vue";

/**
 * 全局初始化函数，有全局单次调用的代码，都可以写到这里
 */
const doInit = () => {
  console.log("hello 欢迎来到我的项目");
};

onMounted(() => {
  doInit();
});
</script>
