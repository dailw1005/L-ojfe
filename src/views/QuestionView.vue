<template>
  <div id="questionView">
    <!-- 顶部欢迎/推荐区域 -->
    <div class="welcome-section">
      <!-- 左侧：每日挑战 Banner -->
      <div class="banner-card">
        <div class="banner-badge">
          <Icon icon="mdi:creation" /> 每日挑战
        </div>
        <h1 class="banner-title">开始你的编程之旅</h1>
        <p class="banner-desc">10 道精选算法题目，从基础到进阶，助你成为编程高手</p>
        <div class="banner-actions">
          <button class="action-btn primary" @click="handleStartEasy">
            <Icon icon="mdi:target" /> 从简单开始
          </button>
          <button class="action-btn secondary" @click="handleRandomPick">
            <Icon icon="mdi:lightning-bolt" /> 随机一题
          </button>
        </div>
      </div>

      <!-- 右侧：今日推荐 -->
      <div class="daily-card">
        <div class="daily-header">
          <div class="daily-icon-box">
            <Icon icon="mdi:medal-outline" />
          </div>
          <div class="daily-info">
            <div class="daily-label">今日推荐</div>
            <div class="daily-sub">Daily Challenge</div>
          </div>
        </div>
        
        <div class="daily-content">
          <div class="daily-id">#10</div>
          <div class="daily-title">接雨水</div>
          <div class="daily-meta">
            <span class="daily-diff badge-hard">困难</span>
            <span class="daily-rate">通过率 60.1%</span>
          </div>
        </div>

        <button class="challenge-btn" @click="handleDailyChallenge">
          立即挑战
        </button>
      </div>
    </div>

    <div class="main-layout">
      <!-- 左侧筛选面板 -->
      <aside class="filter-panel">
        <div class="panel-header">
          <Icon icon="mdi:filter-variant" class="panel-icon" />
          <span class="panel-title">筛选条件</span>
        </div>

        <div class="filter-section">
          <div class="section-title">难度</div>
          <div class="difficulty-list">
            <div
              v-for="diff in difficulties"
              :key="diff.value"
              class="difficulty-item"
              :class="{ active: currentDifficulty === diff.value }"
              @click="handleDifficultySelect(diff.value)"
            >
              {{ diff.label }}
            </div>
          </div>
        </div>

        <div class="filter-section">
          <div class="section-title">标签</div>
          <div class="tags-cloud">
            <div
              v-for="tag in commonTags"
              :key="tag"
              class="tag-capsule"
              :class="{ active: searchParams.tags?.includes(tag) }"
              @click="handleTagToggle(tag)"
            >
              {{ tag }}
            </div>
          </div>
        </div>

        <div class="filter-footer">
          <button class="reset-btn" @click="resetFilters">重置筛选</button>
        </div>
      </aside>

      <!-- 右侧内容区域 -->
      <main class="content-area">
        <!-- 搜索框 -->
        <div class="search-bar-wrapper">
          <Icon icon="mdi:magnify" class="search-icon" />
          <input
            v-model="searchText"
            class="search-input"
            placeholder="搜索题目编号或标题..."
            @input="handleSearchInput"
          />
          <Icon v-if="loading" icon="mdi:loading" class="search-loading-icon" />
        </div>

        <!-- 题目列表 -->
        <div class="question-list">
          <Transition name="fade" mode="out-in">
            <div v-if="loading" class="loading-skeleton" key="loading">
              <div v-for="i in 3" :key="i" class="skeleton-item"></div>
            </div>
            
            <div v-else-if="dataList.length > 0" key="list" class="list-container">
              <TransitionGroup name="list">
                <div
                  v-for="question in dataList"
                  :key="question.id"
                  class="question-card"
                  @click="toQuestionPage(question)"
                >
                  <!-- 左侧：题号 -->
                  <div class="card-left">
                    <div class="id-badge">{{ question.id }}</div>
                  </div>

                  <!-- 中间：信息 -->
                  <div class="card-middle">
                    <div class="title-row">
                      <div class="question-title">{{ question.title }}</div>
                      <div class="question-tags">
                        <span
                          v-for="(tag, index) in question.tags"
                          :key="index"
                          class="mini-tag"
                          >{{ tag }}</span
                        >
                      </div>
                    </div>
                    <div class="question-stats">
                      <span class="stat-item">
                        <Icon icon="mdi:chart-line-variant" class="stat-icon" />
                        通过率 {{ calculatePassRate(question) }}%
                      </span>
                      <span class="stat-divider">·</span>
                      <span class="stat-item">
                        <Icon icon="mdi:clock-outline" class="stat-icon" />
                        {{ question.submitNum?.toLocaleString() || 0 }} 次提交
                      </span>
                    </div>
                  </div>

                  <!-- 右侧：难度 -->
                  <div class="card-right">
                    <span class="difficulty-badge" :class="getDifficultyClass(question)">
                      {{ getDifficultyLabel(question) }}
                    </span>
                  </div>
                </div>
              </TransitionGroup>
            </div>

            <!-- 加载状态/空状态 -->
            <div v-else key="empty" class="empty-state">
              <Icon icon="mdi:clipboard-text-off-outline" class="empty-icon" />
              <div class="empty-text">暂无匹配题目</div>
            </div>
          </Transition>
        </div>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <a-pagination
            :total="total"
            :current="searchParams.current"
            :page-size="searchParams.pageSize"
            show-total
            @change="onPageChange"
          />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch, watchEffect } from "vue";
import {
  QuestionControllerService,
  type QuestionQueryRequest,
  type QuestionVO,
} from "../../generated";
import { Message } from "@arco-design/web-vue";
import { useRouter } from "vue-router";
import { Icon } from "@iconify/vue";
import dayjs from "dayjs";

const router = useRouter();
const dataList = ref<QuestionVO[]>([]);
const total = ref(0);
const loading = ref(false);
const currentDifficulty = ref("全部");
const searchText = ref("");

const searchParams = ref<QuestionQueryRequest>({
  pageSize: 10,
  current: 1,
  title: "",
  tags: [],
  difficulty: "",
});

// 模拟的常用标签
const commonTags = [
  "二叉树", "分治", "动态规划", "单调栈", "双指针", "哈希表",
  "回溯", "堆 (优先队列)", "字符串", "广度优先搜索",
  "归并排序", "排序", "数学", "数组", "栈", "树",
  "深度优先搜索", "滑动窗口", "递归", "链表"
];

const difficulties = [
  { label: "全部", value: "全部" },
  { label: "简单", value: "简单" },
  { label: "中等", value: "中等" },
  { label: "困难", value: "困难" },
];

// 防抖函数
const debounce = (fn: Function, delay: number) => {
  let timer: any = null;
  return (...args: any[]) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn(...args);
    }, delay);
  };
};

const executeSearch = () => {
  console.log("Executing search with title:", searchText.value);
  searchParams.value.title = searchText.value;
  searchParams.value.current = 1;
};

const debouncedSearch = debounce(executeSearch, 500);

const handleSearchInput = () => {
  const val = searchText.value.trim();
  
  if (!val) {
    // 空值：清空筛选条件，展示全部
    searchParams.value.title = "";
    searchParams.value.current = 1;
    return;
  }
  
  if (val.length < 2) {
    // 输入字符数 < 2，不触发搜索，保持原有列表（或者这里也可以清空title以展示全部，取决于具体需求，
    // 按需求描述“不触发搜索...仍展示全部列表”，理解为不执行新的带条件搜索，但如果之前是全部列表状态则维持）
    // 为了严格符合“仍展示全部列表”，如果之前有搜索条件，这里应该清空
    if (searchParams.value.title) {
       searchParams.value.title = "";
       searchParams.value.current = 1;
    }
    return;
  }
  
  // ≥2 个有效字符，触发防抖搜索
  console.log("Triggering debounced search for:", val);
  debouncedSearch();
};

const loadData = async () => {
  loading.value = true;
  console.log("Loading data with params:", searchParams.value);
  try {
    const res = await QuestionControllerService.queryQuestion(searchParams.value);
    console.log("queryQuestion raw response:", res);
    // 兼容后端 code 为字符串的情况
    if (res.code == 0) {
      const records = res.data?.records ?? [];
      // 处理 tags，如果是 JSON 字符串则解析
      dataList.value = records.map(record => {
        if (typeof record.tags === 'string') {
          try {
            record.tags = JSON.parse(record.tags);
          } catch (e) {
            console.error('Parse tags failed:', e);
            record.tags = [];
          }
        }
        return record;
      });
      total.value = res.data?.total ?? 0;
    } else {
      if (res.message?.includes('Authorization') || res.code === 40100 || res.code === 40101) {
        Message.error('用户未登录，请先登录');
      } else {
        Message.error('加载失败，' + res.message);
      }
    }
  } catch (e: any) {
    console.error("queryQuestion error:", e);
    if (e.message?.includes('Authorization') || e.code === 40100 || e.code === 40101 || e.response?.data?.code === 40100) {
      Message.error('用户未登录，请先登录');
    } else {
      Message.error('加载失败，' + e.message);
    }
  } finally {
    loading.value = false;
  }
};

// 监听搜索参数变化，使用 deep: true 确保对象内部变化也能监听到
watch(
  searchParams,
  () => {
    loadData();
  },
  { deep: true, immediate: true }
);

// 处理难度选择
const handleDifficultySelect = (diff: string) => {
  currentDifficulty.value = diff;
  // 如果不是"全部"，设置新的难度
  if (diff !== "全部") {
    searchParams.value.difficulty = diff;
  } else {
    searchParams.value.difficulty = undefined;
  }
  
  searchParams.value.current = 1;
};

// 处理标签点击
const handleTagToggle = (tag: string) => {
  const tags = searchParams.value.tags || [];
  const index = tags.indexOf(tag);
  if (index > -1) {
    tags.splice(index, 1);
  } else {
    tags.push(tag);
  }
  searchParams.value.tags = tags;
  searchParams.value.current = 1;
};

// 顶部卡片交互逻辑
const handleStartEasy = () => {
  handleDifficultySelect("简单");
};

const handleRandomPick = async () => {
  // 随机逻辑：先按当前条件查一页，然后随机跳
  // 这里简化处理：直接跳转到 ID 为 1 的题目（实际应调用随机接口）
  try {
     const res = await QuestionControllerService.queryQuestion({ pageSize: 1, current: 1 });
     if (res.code == 0 && res.data?.records && res.data.records.length > 0) {
        // 简单随机一个ID（演示用，实际后端应提供随机接口）
        const randomId = res.data.records[0].id; 
        toQuestionPage({ id: randomId } as QuestionVO);
     }
  } catch (e) {
     console.error(e);
  }
};

const handleDailyChallenge = () => {
  // 假定今日题目ID为 10
  toQuestionPage({ id: 10 } as QuestionVO);
};

// 重置筛选
const resetFilters = () => {
  currentDifficulty.value = "全部";
  // 不清除搜索框内容
  // searchText.value = "";
  
  // 仅重置标签和分页，保留搜索标题
  searchParams.value.tags = [];
  searchParams.value.current = 1;
  // searchParams.value.title 保持不变，或者显式确保它等于当前的 searchText（防止未同步）
  searchParams.value.title = searchText.value;
};

const onPageChange = (page: number) => {
  searchParams.value.current = page;
};

const toQuestionPage = (question: QuestionVO) => {
  router.push({
    path: `/question/${question.id}`,
  });
};

const calculatePassRate = (question: QuestionVO) => {
  if (!question.submitNum || question.submitNum === 0) return "0.00";
  return ((question.acceptedNum! / question.submitNum) * 100).toFixed(1);
};

// 获取难度显示标签
const getDifficultyLabel = (question: QuestionVO) => {
  if (question.difficulty) return question.difficulty;
  const tags = question.tags || [];
  if (tags.includes("困难")) return "困难";
  if (tags.includes("中等")) return "中等";
  return "简单"; // 默认简单
};

// 获取难度样式类
const getDifficultyClass = (question: QuestionVO) => {
  const difficulty = getDifficultyLabel(question);
  if (difficulty === "困难") return "badge-hard";
  if (difficulty === "中等") return "badge-medium";
  return "badge-easy";
};
</script>

<style scoped>
#questionView {
  max-width: 1440px;
  margin: 0 auto;
  padding: 24px;
  background-color: var(--color-bg-1);
  min-height: calc(100vh - 60px);
  transition: background-color 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.welcome-section {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

/* Banner Card */
.banner-card {
  flex: 1;
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  border-radius: 12px;
  padding: 20px;
  color: #fff;
  position: relative;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(79, 70, 229, 0.2);
}

.banner-card::after {
  content: "";
  position: absolute;
  top: -50%;
  right: -10%;
  width: 300px;
  height: 300px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  filter: blur(60px);
}

.banner-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.2);
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  backdrop-filter: blur(4px);
  margin-bottom: 10px;
}

.banner-title {
  font-size: 20px;
  font-weight: 700;
  margin: 0 0 6px 0;
  line-height: 1.2;
}

.banner-desc {
  font-size: 13px;
  opacity: 0.9;
  margin: 0 0 20px 0;
  max-width: 480px;
}

.banner-actions {
  display: flex;
  gap: 10px;
  position: relative;
  z-index: 1;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.action-btn.primary {
  background: #fff;
  color: #4f46e5;
}

.action-btn.primary:hover {
  background: #f8fafc;
  transform: translateY(-2px);
}

.action-btn.secondary {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  backdrop-filter: blur(4px);
}

.action-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* Daily Card */
.daily-card {
  width: 240px;
  background: var(--color-bg-2);
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border: 1px solid transparent;
  transition: all 0.3s ease;
}

.daily-card:hover {
  border-color: rgba(var(--warning-6), 0.3);
  box-shadow: 0 8px 24px rgba(255, 125, 0, 0.08);
}

.daily-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.daily-icon-box {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #ff9a2e, #ff7d00);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 18px;
  box-shadow: 0 4px 12px rgba(255, 125, 0, 0.2);
}

.daily-info {
  display: flex;
  flex-direction: column;
}

.daily-label {
  font-size: 12px;
  color: var(--color-text-2);
}

.daily-sub {
  font-size: 13px;
  font-weight: 700;
  color: var(--color-text-1);
}

.daily-content {
  margin-bottom: 12px;
}

.daily-id {
  font-size: 12px;
  color: var(--color-text-3);
  margin-bottom: 2px;
}

.daily-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--color-text-1);
  margin-bottom: 6px;
}

.daily-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.daily-rate {
  font-size: 12px;
  color: var(--color-text-3);
}

.challenge-btn {
  width: 100%;
  padding: 6px;
  background: linear-gradient(90deg, #ff9a2e, #ff7d00);
  border: none;
  border-radius: 8px;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.challenge-btn:hover {
  opacity: 0.9;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(255, 125, 0, 0.3);
}

.main-layout {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

/* 左侧筛选面板 */
.filter-panel {
  width: 280px;
  background: var(--color-bg-2);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
  position: sticky;
  top: 80px;
  flex-shrink: 0;
  transition: all 0.3s ease;
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 24px;
}

.panel-icon {
  font-size: 20px;
  color: rgb(var(--primary-6));
}

.panel-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--color-text-1);
}

.filter-section {
  margin-bottom: 32px;
}

.section-title {
  font-size: 14px;
  color: var(--color-text-3);
  margin-bottom: 12px;
  font-weight: 500;
}

.difficulty-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.difficulty-item {
  padding: 10px 16px;
  border-radius: 8px;
  cursor: pointer;
  color: var(--color-text-2);
  font-size: 14px;
  transition: all 0.2s ease;
}

.difficulty-item:hover {
  background: var(--color-fill-2);
  color: var(--color-text-1);
}

.difficulty-item.active {
  background: rgba(var(--primary-6), 0.1);
  color: rgb(var(--primary-6));
  font-weight: 600;
}

.tags-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-capsule {
  padding: 6px 12px;
  background: var(--color-fill-2);
  border-radius: 20px;
  font-size: 12px;
  color: var(--color-text-2);
  cursor: pointer;
  transition: all 0.2s ease;
}

.tag-capsule:hover {
  background: var(--color-fill-3);
  color: var(--color-text-1);
}

.tag-capsule.active {
  background: var(--color-text-1);
  color: var(--color-bg-2);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.filter-footer {
  margin-top: 24px;
}

.reset-btn {
  width: 100%;
  padding: 10px;
  background: var(--color-fill-2);
  border: none;
  border-radius: 8px;
  color: var(--color-text-2);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.reset-btn:hover {
  background: var(--color-fill-3);
  color: var(--color-text-1);
}

/* 右侧内容区域 */
.content-area {
  flex: 1;
  min-width: 0;
}

.search-bar-wrapper {
  background: var(--color-bg-2);
  border-radius: 16px;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
  margin-bottom: 24px;
  transition: all 0.3s ease;
}

.search-bar-wrapper:focus-within {
  box-shadow: 0 4px 20px rgba(var(--primary-6), 0.1);
}

.search-icon {
  font-size: 20px;
  color: var(--color-text-3);
}

.search-input {
  border: none;
  outline: none;
  width: 100%;
  font-size: 15px;
  color: var(--color-text-1);
  background: transparent;
}

.search-input::placeholder {
  color: var(--color-text-4);
}

.question-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.question-card {
  background: var(--color-bg-2);
  border-radius: 12px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.question-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  border-color: rgba(var(--primary-6), 0.2);
}

.card-left {
  flex-shrink: 0;
}

.id-badge {
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, rgb(var(--primary-6)), #818cf8);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  box-shadow: 0 2px 8px rgba(var(--primary-6), 0.3);
}

.card-middle {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 2px;
}

.question-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-1);
  line-height: 1.4;
}

.question-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.mini-tag {
  background: var(--color-fill-2);
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: var(--color-text-3);
}

.question-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--color-text-3);
  margin-top: 4px;
}

.stat-icon {
  font-size: 14px;
  position: relative;
  top: 1px;
}

.card-right {
  flex-shrink: 0;
  align-self: flex-start;
}

.difficulty-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.badge-easy {
  background: rgba(var(--success-6), 0.1);
  color: rgb(var(--success-6));
}

.badge-medium {
  background: rgba(var(--warning-6), 0.1);
  color: rgb(var(--warning-6));
}

.badge-hard {
  background: rgba(var(--danger-6), 0.1);
  color: rgb(var(--danger-6));
}

.pagination-wrapper {
  margin-top: 40px;
  display: flex;
  justify-content: center;
  padding-bottom: 40px;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: var(--color-text-3);
  font-size: 15px;
}

@media (max-width: 1024px) {
  .main-layout {
    flex-direction: column;
  }
  
  .filter-panel {
    width: 100%;
    position: static;
  }
  
  .difficulty-list {
    flex-direction: row;
    overflow-x: auto;
  }
  
  .difficulty-item {
    white-space: nowrap;
  }
}

/* 骨架屏样式 */
.loading-skeleton {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.skeleton-item {
  height: 100px;
  background: linear-gradient(90deg, var(--color-fill-2) 25%, var(--color-fill-3) 37%, var(--color-fill-2) 63%);
  background-size: 400% 100%;
  border-radius: 12px;
  animation: skeleton-loading 1.4s ease infinite;
}

@keyframes skeleton-loading {
  0% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0 50%;
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  color: var(--color-text-3);
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  color: var(--color-text-4);
}

.empty-text {
  font-size: 15px;
}

/* 动画样式 */
.search-loading-icon {
  color: rgb(var(--primary-6));
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 列表过渡动画 */
.list-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.list-move,
.list-enter-active,
.list-leave-active {
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

.list-leave-active {
  position: absolute;
  width: 100%;
}

/* 状态切换渐变 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
