<template>
  <div class="submission-records-container">
    <!-- Background Elements -->
    <div class="bg-shape shape-1"></div>
    <div class="bg-shape shape-2"></div>

    <div class="page-content">
      <!-- Header -->
      <div class="header-wrapper fade-in-up">
        <div class="header-left">
          <div class="title-badge">
            <Icon icon="mdi:history" class="badge-icon" />
          </div>
          <div>
            <h1 class="page-title">我的提交记录</h1>
            <p class="page-desc">查看和管理您在平台上的所有代码提交历史</p>
          </div>
        </div>
        <div class="header-right">
          <div class="stat-card glass-card">
            <div class="stat-icon-wrapper passed">
              <Icon icon="mdi:trophy-variant" />
            </div>
            <div class="stat-info">
              <div class="stat-num">{{ userAcceptedCount }}</div>
              <div class="stat-label">总通过数</div>
            </div>
          </div>
          <div class="stat-card glass-card">
            <div class="stat-icon-wrapper total">
              <Icon icon="mdi:code-braces-box" />
            </div>
            <div class="stat-info">
              <div class="stat-num">{{ userSubmitCount }}</div>
              <div class="stat-label">总提交数</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="content-wrapper glass-card fade-in-up delay-1">
        <!-- Filter Row -->
        <div class="filter-row">
          <div class="search-box">
            <Icon icon="mdi:magnify" class="search-icon" />
            <input type="text" v-model="searchKeyword" @keyup.enter="onSearch" @blur="onSearch" placeholder="搜索题目编号(ID)..." class="custom-input" />
          </div>
          <div class="filter-dropdowns">
            <a-select class="custom-select" v-model="searchParams.status" placeholder="所有状态" allow-clear>
              <template #prefix>
                <Icon icon="mdi:filter-variant" />
              </template>
              <a-option :value="0">等待中</a-option>
              <a-option :value="1">评测中</a-option>
              <a-option :value="2">通过</a-option>
              <a-option :value="3">答案错误</a-option>
              <a-option :value="4">时间超限</a-option>
              <a-option :value="5">内存超限</a-option>
              <a-option :value="6">运行错误</a-option>
              <a-option :value="7">编译错误</a-option>
              <a-option :value="8">系统错误</a-option>
            </a-select>
            <a-select class="custom-select" v-model="searchParams.language" placeholder="所有语言" allow-clear>
              <template #prefix>
                <Icon icon="mdi:code-tags" />
              </template>
              <a-option value="cpp">C++</a-option>
              <a-option value="java">Java</a-option>
              <a-option value="python">Python</a-option>
              <a-option value="go">Go</a-option>
            </a-select>
          </div>
        </div>

        <!-- Table -->
        <div class="table-container">
          <a-spin :loading="loading" style="width: 100%;">
            <table class="modern-table" v-if="dataList.length > 0">
              <thead>
                <tr>
                  <th>提交 ID</th>
                  <th>提交时间</th>
                  <th>题目 ID</th>
                  <th>状态</th>
                  <th>执行耗时</th>
                  <th>内存消耗</th>
                  <th>语言</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(record, index) in dataList" :key="record.id" class="table-row" :style="{ animationDelay: `${index * 0.05 + 0.2}s` }">
                  <td>
                    <a href="#" class="id-link">
                      <span class="id-hash">#</span>{{ record.id }}
                    </a>
                  </td>
                  <td class="time-cell">{{ formatTime(record.createTime) }}</td>
                  <td class="question-cell">{{ record.questionId }}</td>
                  <td>
                    <div :class="['status-badge', getStatusClass(record.status)]">
                      <div class="status-dot"></div>
                      <Icon :icon="getStatusIcon(record.status)" class="status-icon" />
                      <span>{{ getStatusText(record.status) }}</span>
                    </div>
                  </td>
                  <td class="metric-cell">{{ record.judgeInfo?.timeUsed !== undefined ? `${record.judgeInfo.timeUsed} ms` : '-' }}</td>
                  <td class="metric-cell">{{ formatMemory(record.judgeInfo?.memoryUsed) }}</td>
                  <td>
                    <span class="lang-tag">
                      <span class="lang-dot" :style="{ backgroundColor: getLangColor(record.language) }"></span>
                      {{ record.language }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
            <a-empty v-else-if="!loading" class="empty-state">
              <template #image>
                <Icon icon="mdi:database-search-outline" class="empty-icon" />
              </template>
              暂无提交记录
            </a-empty>
          </a-spin>
        </div>

        <!-- Pagination -->
        <div class="pagination-wrapper" v-if="total > 0">
          <a-pagination
            :total="total"
            :current="searchParams.current"
            :page-size="searchParams.pageSize"
            @change="onPageChange"
            show-total
            class="custom-pagination"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { Icon } from '@iconify/vue';
import { QuestionSubmitControllerService } from '../../generated/services/QuestionSubmitControllerService';
import type { QuestionSubmitQueryRequest } from '../../generated/models/QuestionSubmitQueryRequest';
import type { QuestionSubmitVO } from '../../generated/models/QuestionSubmitVO';
import { Message } from '@arco-design/web-vue';
import dayjs from 'dayjs';

const searchParams = ref<QuestionSubmitQueryRequest>({
  current: 1,
  pageSize: 10,
  questionId: undefined,
  language: '',
  status: undefined,
  sortField: 'createTime',
  sortOrder: 'descend'
});

// 用于绑定的搜索关键字（因为 questionId 必须是数字，我们需要做个转换）
const searchKeyword = ref('');

const dataList = ref<QuestionSubmitVO[]>([]);
const total = ref(0);
const loading = ref(false);

const userSubmitCount = ref(0);
const userAcceptedCount = ref(0);

const loadUserSubmitStats = async () => {
  try {
    const res = await QuestionSubmitControllerService.getUserSubmitAndAcceptedCount();
    if (res.code === 0 && res.data) {
      userSubmitCount.value = res.data.submitCount || 0;
      userAcceptedCount.value = res.data.acceptedCount || 0;
    }
  } catch (error: any) {
    console.error('获取用户提交统计信息失败：', error);
  }
};

const loadData = async () => {
  loading.value = true;
  try {
    // 处理搜索关键词
    if (searchKeyword.value) {
      // 尝试解析为数字作为题目 ID
      const parsedId = parseInt(searchKeyword.value);
      if (!isNaN(parsedId)) {
        searchParams.value.questionId = parsedId;
      } else {
        // 如果不是数字，后端可能不支持按名称搜索提交记录，这里暂时置空或由后端支持
        searchParams.value.questionId = undefined;
      }
    } else {
      searchParams.value.questionId = undefined;
    }

    // 处理状态和语言的空值情况
    const queryParams = { ...searchParams.value };
    if (queryParams.status === undefined || queryParams.status === '') {
      queryParams.status = undefined;
    } else {
      queryParams.status = Number(queryParams.status);
    }
    
    if (queryParams.language === '') {
      queryParams.language = undefined;
    }

    const res = await QuestionSubmitControllerService.listQuestionSubmitByPage(queryParams);
    if (res.code === 0) {
      dataList.value = res.data?.records || [];
      total.value = res.data?.total || 0;
    } else {
      Message.error('加载提交记录失败：' + res.message);
    }
  } catch (error: any) {
    Message.error('加载提交记录失败：' + error.message);
  } finally {
    loading.value = false;
  }
};

// 监听搜索参数变化重新加载
watch(
  () => [searchParams.value.status, searchParams.value.language],
  () => {
    searchParams.value.current = 1;
    loadData();
  }
);

// 搜索框回车或失去焦点时触发
const onSearch = () => {
  searchParams.value.current = 1;
  loadData();
};

const onPageChange = (current: number) => {
  searchParams.value.current = current;
  loadData();
};

onMounted(() => {
  loadData();
  loadUserSubmitStats();
});

const getStatusText = (status?: number) => {
  switch (status) {
    case 0: return '等待中';
    case 1: return '评测中';
    case 2: return '通过';
    case 3: return '答案错误';
    case 4: return '时间超限';
    case 5: return '内存超限';
    case 6: return '运行错误';
    case 7: return '编译错误';
    case 8: return '系统错误';
    default: return '未知状态';
  }
};

const getStatusClass = (status?: number) => {
  switch (status) {
    case 2: return 'status-ac'; // 通过
    case 3: return 'status-wa'; // 答案错误
    case 7: return 'status-ce'; // 编译错误
    case 4: 
    case 5: 
    case 6: 
    case 8: return 'status-tle'; // 各种超限和错误用警告色
    default: return 'status-default'; // 等待中和评测中
  }
};

const getStatusIcon = (status?: number) => {
  switch (status) {
    case 2: return 'mdi:check-circle'; // 通过
    case 3: return 'mdi:close-circle'; // 答案错误
    case 0:
    case 1: return 'mdi:clock'; // 等待中/评测中
    case 4:
    case 5: return 'mdi:timer-sand-empty'; // 时间/内存超限
    case 6:
    case 7:
    case 8: return 'mdi:alert-circle'; // 运行/编译/系统错误
    default: return 'mdi:help-circle';
  }
};

const getLangColor = (lang?: string) => {
  if (!lang) return '#8b949e';
  const colors: Record<string, string> = {
    'cpp': '#00599C',
    'java': '#b07219',
    'python': '#3572A5',
    'go': '#00ADD8'
  };
  return colors[lang.toLowerCase()] || '#8b949e';
};

const formatTime = (timeStr?: string) => {
  if (!timeStr) return '-';
  return dayjs(timeStr).format('YYYY-MM-DD HH:mm:ss');
};

const formatMemory = (bytes?: number) => {
  if (bytes === undefined || bytes === null) return '-';
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

.submission-records-container {
  min-height: 100vh;
  padding: 40px 24px;
  position: relative;
  overflow: hidden;
  background-color: var(--color-bg-1);
  font-family: 'Outfit', -apple-system, BlinkMacSystemFont, sans-serif;
  z-index: 1;
  transition: background-color 0.3s ease;
}

/* Decorative Backgrounds */
.bg-shape {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  z-index: -1;
  opacity: 0.6;
  animation: float 20s ease-in-out infinite alternate;
}

.shape-1 {
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, rgba(99, 102, 241, 0) 70%);
  top: -150px;
  left: -100px;
}

.shape-2 {
  width: 600px;
  height: 600px;
  background: radial-gradient(circle, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0) 70%);
  bottom: -200px;
  right: -150px;
  animation-delay: -10s;
}

:global(body[arco-theme='dark']) .shape-1 {
  background: radial-gradient(circle, rgba(99, 102, 241, 0.2) 0%, rgba(99, 102, 241, 0) 70%);
}

:global(body[arco-theme='dark']) .shape-2 {
  background: radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, rgba(16, 185, 129, 0) 70%);
}

@keyframes float {
  0% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(30px, 50px) scale(1.05); }
  100% { transform: translate(-20px, 20px) scale(0.95); }
}

/* Glassmorphism Utilities */
.glass-card {
  background: var(--color-bg-2);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--color-border-2);
  box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.05);
}

:global(body[arco-theme='dark']) .glass-card {
  background: var(--color-bg-2);
  border: 1px solid var(--color-border-3);
  box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.3);
}

/* Animations */
.fade-in-up {
  animation: fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  opacity: 0;
  transform: translateY(20px);
}

.delay-1 { animation-delay: 0.1s; }

@keyframes fadeInUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.page-content {
  max-width: 1280px;
  margin: 0 auto;
}

/* Header Styles */
.header-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 32px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.title-badge {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 20px -6px rgba(99, 102, 241, 0.5);
  transform: rotate(-5deg);
  transition: transform 0.3s ease;
}

.header-left:hover .title-badge {
  transform: rotate(0deg) scale(1.05);
}

.badge-icon {
  font-size: 28px;
  color: white;
}

.page-title {
  margin: 0;
  font-size: 32px;
  font-weight: 700;
  color: var(--color-text-1);
  letter-spacing: -0.5px;
  line-height: 1.2;
}

.page-desc {
  margin: 6px 0 0;
  color: var(--color-text-3);
  font-size: 15px;
  font-weight: 400;
}

.header-right {
  display: flex;
  gap: 20px;
}

.stat-card {
  border-radius: 16px;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 180px;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 30px -10px rgba(0, 0, 0, 0.08);
}

.stat-icon-wrapper {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.stat-icon-wrapper.passed {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(16, 185, 129, 0.05) 100%);
  color: #10b981;
}

:global(body[arco-theme='dark']) .stat-icon-wrapper.passed {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(16, 185, 129, 0.05) 100%);
  color: #34d399;
}

.stat-icon-wrapper.total {
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(99, 102, 241, 0.05) 100%);
  color: #6366f1;
}

:global(body[arco-theme='dark']) .stat-icon-wrapper.total {
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.25) 0%, rgba(99, 102, 241, 0.05) 100%);
  color: #818cf8;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-num {
  font-size: 28px;
  font-weight: 700;
  color: var(--color-text-1);
  line-height: 1.1;
  font-family: 'Outfit', sans-serif;
}

.stat-label {
  font-size: 13px;
  color: var(--color-text-3);
  margin-top: 2px;
  font-weight: 500;
}

/* Content Styles */
.content-wrapper {
  border-radius: 20px;
  padding: 32px;
}

/* Filter Row */
.filter-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 24px;
  gap: 16px;
}

.search-box {
  position: relative;
  flex: 1;
  max-width: 360px;
}

.search-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--color-text-3);
  font-size: 18px;
  transition: color 0.3s ease;
}

.custom-input {
  width: 100%;
  height: 44px;
  padding: 0 16px 0 44px;
  border-radius: 12px;
  border: 1px solid var(--color-border-2);
  background: var(--color-fill-2);
  color: var(--color-text-1);
  font-size: 14px;
  font-family: inherit;
  transition: all 0.3s ease;
  outline: none;
}

.custom-input:focus {
  background: var(--color-bg-1);
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

.custom-input:focus + .search-icon {
  color: #6366f1;
}

.filter-dropdowns {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px;
  width: 320px;
  min-width: 320px;
  max-width: 320px;
  height: 44px;
  flex: 0 0 320px;
  border-radius: 12px;
  background: var(--color-fill-2);
  border: 1px solid var(--color-border-2);
  transition: all 0.3s cubic-bezier(0.34, 0.69, 0.1, 1);
}

.filter-dropdowns:hover {
  background: var(--color-fill-3);
  border-color: var(--color-border-3);
}

:global(body[arco-theme='dark']) .filter-dropdowns {
  background: rgba(255, 255, 255, 0.04);
  border-color: rgba(255, 255, 255, 0.08);
}

:global(body[arco-theme='dark']) .filter-dropdowns:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.12);
}

.custom-select {
  flex: 1;
  height: 100%;
}

.custom-select :deep(.arco-select-view) {
  border-radius: 8px;
  background-color: transparent;
  border: 1px solid transparent;
  height: 100%;
  transition: all 0.2s ease;
  color: var(--color-text-2);
}

.custom-select :deep(.arco-select-view:hover) {
  background-color: var(--color-bg-2);
  color: var(--color-text-1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

:global(body[arco-theme='dark']) .custom-select :deep(.arco-select-view:hover) {
  background-color: rgba(255, 255, 255, 0.08);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.custom-select :deep(.arco-select-view.arco-select-view-focus) {
  border-color: transparent;
  background-color: var(--color-bg-1);
  color: rgb(var(--primary-6));
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08), 0 0 0 2px rgba(var(--primary-6), 0.2);
}

:global(body[arco-theme='dark']) .custom-select :deep(.arco-select-view.arco-select-view-focus) {
  background-color: var(--color-bg-2);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.3), 0 0 0 2px rgba(var(--primary-6), 0.3);
}

/* Modern Table */
.table-container {
  overflow-x: auto;
  border-radius: 12px;
}

.modern-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0 8px;
  text-align: left;
}

.modern-table th {
  padding: 0 20px 12px;
  color: var(--color-text-3);
  font-weight: 500;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 1px solid var(--color-border-2);
}

.table-row {
  background: var(--color-bg-2);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
  transition: transform 0.2s ease, box-shadow 0.2s ease, background-color 0.3s ease;
  animation: rowFadeIn 0.5s ease forwards;
  opacity: 0;
  transform: translateX(-10px);
}

:global(body[arco-theme='dark']) .table-row {
  background: var(--color-bg-2);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

@keyframes rowFadeIn {
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.table-row:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.06);
  background: var(--color-fill-2);
}

:global(body[arco-theme='dark']) .table-row:hover {
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
}

.table-row td {
  padding: 16px 20px;
  font-size: 14px;
}

.table-row td:first-child {
  border-top-left-radius: 12px;
  border-bottom-left-radius: 12px;
}

.table-row td:last-child {
  border-top-right-radius: 12px;
  border-bottom-right-radius: 12px;
}

.id-link {
  color: #6366f1;
  text-decoration: none;
  font-weight: 600;
  font-family: 'JetBrains Mono', monospace;
  display: inline-flex;
  align-items: center;
  transition: color 0.2s;
}

.id-hash {
  color: var(--color-text-4);
  margin-right: 2px;
  font-weight: 400;
}

.id-link:hover {
  color: #4f46e5;
}

.time-cell {
  color: var(--color-text-2);
  font-size: 13px;
}

.question-cell {
  font-weight: 500;
  color: var(--color-text-1);
}

.metric-cell {
  font-family: 'JetBrains Mono', monospace;
  color: var(--color-text-2);
  font-size: 13px;
}

/* Status Badges */
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  position: relative;
  overflow: hidden;
}

.status-badge::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  opacity: 0.1;
  z-index: 0;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  z-index: 1;
}

.status-icon {
  font-size: 16px;
  z-index: 1;
}

.status-badge span {
  z-index: 1;
}

.status-ac {
  color: rgb(0, 180, 42);
}
.status-ac::before { background-color: rgb(0, 180, 42); }
.status-ac .status-dot { background-color: rgb(0, 180, 42); box-shadow: 0 0 8px rgb(0, 180, 42); }

.status-wa {
  color: rgb(245, 63, 63);
}
.status-wa::before { background-color: rgb(245, 63, 63); }
.status-wa .status-dot { background-color: rgb(245, 63, 63); box-shadow: 0 0 8px rgb(245, 63, 63); }

.status-tle {
  color: rgb(255, 125, 0);
}
.status-tle::before { background-color: rgb(255, 125, 0); }
.status-tle .status-dot { background-color: rgb(255, 125, 0); box-shadow: 0 0 8px rgb(255, 125, 0); }

.status-ce {
  color: var(--color-text-3);
}
.status-ce::before { background-color: var(--color-fill-3); opacity: 0.5; }
.status-ce .status-dot { background-color: var(--color-text-4); }

.status-default {
  color: rgb(22, 93, 255);
}
.status-default::before { background-color: rgb(22, 93, 255); }
.status-default .status-dot { background-color: rgb(22, 93, 255); box-shadow: 0 0 8px rgb(22, 93, 255); }

/* Language Tag */
.lang-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  background: var(--color-fill-2);
  border: 1px solid var(--color-border-1);
  color: var(--color-text-2);
  border-radius: 6px;
  font-size: 13px;
  font-family: 'JetBrains Mono', monospace;
  font-weight: 500;
}

.lang-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

/* Pagination Styles */
.pagination-wrapper {
  margin-top: 32px;
  display: flex;
  justify-content: flex-end;
}

.custom-pagination :deep(.arco-pagination-item) {
  border-radius: 8px;
  background-color: var(--color-fill-2);
  border: 1px solid transparent;
}

.custom-pagination :deep(.arco-pagination-item.arco-pagination-item-active) {
  background-color: rgba(99, 102, 241, 0.1);
  color: #6366f1;
  border-color: rgba(99, 102, 241, 0.3);
}

/* Empty State */
.empty-state {
  padding: 60px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.empty-icon {
  font-size: 64px;
  color: var(--color-text-4);
  margin-bottom: 16px;
}
</style>
