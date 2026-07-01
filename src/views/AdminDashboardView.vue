<template>
  <div class="admin-dashboard">
    <!-- Top Navigation -->
    <header class="top-nav">
      <div class="nav-left">
        <a-button class="back-btn" @click="router.push('/')" type="secondary" shape="round">
          <template #icon><Icon icon="mdi:arrow-left" /></template>
          返回首页
        </a-button>
      </div>
      <div class="nav-center">
        <h1 class="page-title">管理后台</h1>
        <p class="page-subtitle">系统数据概览与用户管理</p>
      </div>
      <div class="nav-right">
        <a-button type="primary" shape="round" @click="router.push('/admin/users')">
          <template #icon><Icon icon="mdi:account-group" /></template>
          用户管理
        </a-button>
      </div>
    </header>

    <a-spin :loading="loading" style="width: 100%">
      <!-- Overview Cards -->
      <section class="data-overview">
        <div class="stat-card" v-for="stat in overviewCards" :key="stat.label">
          <div class="stat-icon-wrapper" :style="{ background: stat.bg, color: stat.color }">
            <Icon :icon="stat.icon" width="24" />
          </div>
          <div class="stat-content">
            <div class="stat-label">{{ stat.label }}</div>
            <div class="stat-value">{{ stat.value }}</div>
          </div>
          <div class="stat-decoration" :style="{ background: stat.color }"></div>
        </div>
      </section>

      <!-- Charts Grid -->
      <div class="charts-grid">
        <!-- Submission Trend -->
        <section class="chart-card">
          <div class="chart-header">
            <h3 class="chart-title">提交趋势（近7天）</h3>
          </div>
          <div class="chart-body">
            <v-chart v-if="submissionChartOption" :option="submissionChartOption" autoresize style="height: 300px" />
            <div v-else class="chart-empty">暂无数据</div>
          </div>
        </section>

        <!-- User Trend -->
        <section class="chart-card">
          <div class="chart-header">
            <h3 class="chart-title">新用户趋势（近7天）</h3>
          </div>
          <div class="chart-body">
            <v-chart v-if="userChartOption" :option="userChartOption" autoresize style="height: 300px" />
            <div v-else class="chart-empty">暂无数据</div>
          </div>
        </section>

        <!-- Submission Status Distribution -->
        <section class="chart-card">
          <div class="chart-header">
            <h3 class="chart-title">提交状态分布</h3>
          </div>
          <div class="chart-body">
            <v-chart v-if="statusChartOption" :option="statusChartOption" autoresize style="height: 300px" />
            <div v-else class="chart-empty">暂无数据</div>
          </div>
        </section>

        <!-- User Role Distribution -->
        <section class="chart-card">
          <div class="chart-header">
            <h3 class="chart-title">用户角色分布</h3>
          </div>
          <div class="chart-body">
            <v-chart v-if="roleChartOption" :option="roleChartOption" autoresize style="height: 300px" />
            <div v-else class="chart-empty">暂无数据</div>
          </div>
        </section>
      </div>
    </a-spin>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { Icon } from '@iconify/vue';
import { AdminControllerService } from '../../generated';
import type { DashboardVO } from '../../generated/models/DashboardVO';
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { LineChart, PieChart } from 'echarts/charts';
import { TitleComponent, TooltipComponent, LegendComponent, GridComponent } from 'echarts/components';

use([CanvasRenderer, LineChart, PieChart, TitleComponent, TooltipComponent, LegendComponent, GridComponent]);

const router = useRouter();
const loading = ref(false);
const dashboard = ref<DashboardVO | null>(null);

const overviewCards = computed(() => {
  const o = dashboard.value?.overview;
  return [
    { label: '用户总数', value: o?.totalUsers ?? 0, icon: 'mdi:account-group', color: '#722ED1', bg: 'rgba(114,46,209,0.1)' },
    { label: '题目总数', value: o?.totalQuestions ?? 0, icon: 'mdi:file-document-multiple', color: '#165DFF', bg: 'rgba(22,93,255,0.1)' },
    { label: '提交总数', value: o?.totalSubmissions ?? 0, icon: 'mdi:cloud-upload', color: '#00B42A', bg: 'rgba(0,180,42,0.1)' },
    { label: '题解总数', value: o?.totalSolutions ?? 0, icon: 'mdi:lightbulb-on', color: '#FF7D00', bg: 'rgba(255,125,0,0.1)' },
    { label: '今日新用户', value: o?.todayNewUsers ?? 0, icon: 'mdi:account-plus', color: '#F53F3F', bg: 'rgba(245,63,63,0.1)' },
    { label: '今日提交', value: o?.todaySubmissions ?? 0, icon: 'mdi:clock-check', color: '#D91AD9', bg: 'rgba(217,26,217,0.1)' },
  ];
});

const makeLineOption = (title: string, data: Array<{ date?: string; count?: number }>) => ({
  tooltip: { trigger: 'axis' },
  grid: { left: 50, right: 20, top: 20, bottom: 30 },
  xAxis: {
    type: 'category',
    data: data.map(d => d.date ?? ''),
    axisLabel: { rotate: 30, fontSize: 11 },
  },
  yAxis: { type: 'value', minInterval: 1 },
  series: [{
    name: title,
    type: 'line',
    data: data.map(d => d.count ?? 0),
    smooth: true,
    areaStyle: { opacity: 0.15 },
    lineStyle: { width: 2 },
    itemStyle: { color: '#165DFF' },
  }],
});

const submissionChartOption = computed(() => {
  if (!dashboard.value?.submissionTrend?.length) return null;
  return makeLineOption('提交数', dashboard.value.submissionTrend);
});

const userChartOption = computed(() => {
  if (!dashboard.value?.userTrend?.length) return null;
  return makeLineOption('新用户', dashboard.value.userTrend);
});

const statusChartOption = computed(() => {
  const dist = dashboard.value?.submissionStatusDist;
  if (!dist || Object.keys(dist).length === 0) return null;
  const data = Object.entries(dist).map(([name, value]) => ({ name, value }));
  return {
    tooltip: { trigger: 'item' },
    legend: { bottom: 0, textStyle: { fontSize: 11 } },
    series: [{
      type: 'pie',
      radius: ['45%', '72%'],
      center: ['50%', '45%'],
      data,
      label: { formatter: '{b}\n{d}%', fontSize: 11 },
      emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.2)' } },
    }],
  };
});

const roleChartOption = computed(() => {
  const dist = dashboard.value?.userRoleDist;
  if (!dist || Object.keys(dist).length === 0) return null;
  const colors: Record<string, string> = { admin: '#F53F3F', user: '#165DFF', ban: '#86909C' };
  const data = Object.entries(dist).map(([name, value]) => ({
    name: name === 'admin' ? '管理员' : name === 'user' ? '普通用户' : name === 'ban' ? '已封禁' : name,
    value,
    itemStyle: { color: colors[name] },
  }));
  return {
    tooltip: { trigger: 'item' },
    legend: { bottom: 0 },
    series: [{
      type: 'pie',
      radius: ['45%', '72%'],
      center: ['50%', '45%'],
      data,
      label: { formatter: '{b}\n{d}%', fontSize: 11 },
    }],
  };
});

const loadDashboard = async () => {
  loading.value = true;
  try {
    const res = await AdminControllerService.getDashboard();
    if (res.code === 0) {
      dashboard.value = res.data ?? null;
    }
  } catch (e: any) {
    console.error('加载仪表盘失败', e);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadDashboard();
});
</script>

<style scoped>
.admin-dashboard {
  min-height: 100vh;
  background: var(--color-bg-1);
  padding: 24px 40px;
}

.top-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}
.nav-center { text-align: center; }
.page-title { font-size: 28px; font-weight: 700; color: var(--color-text-1); margin: 0; }
.page-subtitle { font-size: 14px; color: var(--color-text-3); margin: 4px 0 0; }

.data-overview {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 20px;
  margin-bottom: 32px;
}
.stat-card {
  background: var(--color-bg-2);
  border-radius: 16px;
  padding: 20px;
  position: relative;
  overflow: hidden;
  border: 1px solid var(--color-border);
  transition: transform 0.3s;
}
.stat-card:hover { transform: translateY(-4px); }
.stat-icon-wrapper {
  width: 48px; height: 48px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center; margin-bottom: 16px;
}
.stat-label { font-size: 13px; color: var(--color-text-3); margin-bottom: 4px; }
.stat-value { font-size: 26px; font-weight: 700; color: var(--color-text-1); font-family: 'DIN Alternate', sans-serif; }
.stat-decoration {
  position: absolute; top: -20px; right: -20px;
  width: 100px; height: 100px; border-radius: 50%; opacity: 0.05; filter: blur(20px);
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}
.chart-card {
  background: var(--color-bg-2);
  border-radius: 16px;
  border: 1px solid var(--color-border);
  padding: 20px;
}
.chart-header { margin-bottom: 8px; }
.chart-title { font-size: 16px; font-weight: 600; color: var(--color-text-1); margin: 0; }
.chart-body { min-height: 300px; display: flex; align-items: center; justify-content: center; }
.chart-empty { color: var(--color-text-4); font-size: 14px; }

@media (max-width: 1400px) {
  .data-overview { grid-template-columns: repeat(3, 1fr); }
}
@media (max-width: 1024px) {
  .charts-grid { grid-template-columns: 1fr; }
  .data-overview { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 768px) {
  .data-overview { grid-template-columns: 1fr; }
  .top-nav { flex-direction: column; gap: 16px; }
}
</style>
