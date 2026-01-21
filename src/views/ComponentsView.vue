<template>
  <div id="componentsView">
    <a-space direction="vertical" size="large" style="width: 100%">
      <a-typography-title :heading="3">组件库示例</a-typography-title>
      <a-space>
        <a-button type="primary">Primary</a-button>
        <a-button type="secondary">Secondary</a-button>
        <a-input placeholder="输入内容" style="width: 240px" />
      </a-space>
      <a-table :columns="columns" :data="data" />
      <a-space>
        <a-button @click="toggleTheme">
          切换主题：{{ app.isDark ? "Dark" : "Light" }}
        </a-button>
      </a-space>

      <a-divider />

      <a-card style="width: 100%" title="Iconify 图标">
        <a-space align="center" size="large">
          <Icon icon="mdi:home" width="22" />
          <Icon icon="mdi:weather-night" width="22" />
          <Icon icon="mdi:rocket-launch" width="22" />
          <Icon icon="mdi:github" width="22" />
        </a-space>
      </a-card>

      <a-card style="width: 100%" title="ECharts 图表">
        <VChart :option="barOption" autoresize style="height: 320px" />
      </a-card>
    </a-space>
  </div>
</template>
<script lang="ts" setup>
import { ref } from "vue";
import { useAppStore } from "@/stores/app";
import { Icon } from "@iconify/vue";
import VChart from "vue-echarts";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { BarChart } from "echarts/charts";
import {
  GridComponent,
  LegendComponent,
  TooltipComponent,
} from "echarts/components";

use([
  CanvasRenderer,
  BarChart,
  GridComponent,
  LegendComponent,
  TooltipComponent,
]);

const app = useAppStore();
const toggleTheme = () => {
  app.setTheme(app.isDark ? "light" : "dark");
};
const columns = [
  { title: "名称", dataIndex: "name" },
  { title: "值", dataIndex: "value" },
];
const data = ref([
  { name: "示例项 A", value: "值 A" },
  { name: "示例项 B", value: "值 B" },
]);

const barOption = ref({
  tooltip: { trigger: "axis" },
  legend: { data: ["提交数"] },
  xAxis: {
    type: "category",
    data: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
  },
  yAxis: { type: "value" },
  grid: { left: 40, right: 20, top: 40, bottom: 30 },
  series: [{ name: "提交数", type: "bar", data: [12, 20, 15, 8, 30, 18, 22] }],
});
</script>
<style scoped>
#componentsView {
  max-width: 1000px;
  margin: 0 auto;
}
</style>
