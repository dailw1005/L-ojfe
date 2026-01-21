<template>
  <div id="notFoundView">
    <a-result status="404" subtitle="请检查访问的地址" title="页面不存在">
      <template #extra>
        <a-button type="primary" @click="to('/')">返回首页</a-button>
      </template>
    </a-result>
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
#notFoundView {
  max-width: 900px;
  margin: 0 auto;
}
</style>
