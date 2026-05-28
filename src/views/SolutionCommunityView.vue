<template>
  <div class="community-container">
    <!-- Modern Banner with Mesh Gradient & Glassmorphism -->
    <div class="banner">
      <div class="banner-bg"></div>
      <div class="banner-content">
        <div class="banner-text">
          <h1>探索优质算法题解</h1>
          <p>与社区开发者一起分享解题思路，学习高效算法技巧</p>
        </div>
        <a-button class="publish-btn" size="large" shape="round" @click="handlePublishClick">
          <template #icon>
            <icon-edit />
          </template>
          发布题解
        </a-button>
      </div>
      <div class="banner-stats glass-panel">
        <div class="stat-item">
          <div class="stat-icon-wrapper"><icon-book /></div>
          <div class="stat-info">
            <span class="stat-num">{{ bannerStats.solutionCount }}</span>
            <span class="stat-label">优质题解</span>
          </div>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <div class="stat-icon-wrapper"><icon-heart /></div>
          <div class="stat-info">
            <span class="stat-num">{{ bannerStats.likeCount }}</span>
            <span class="stat-label">累计点赞</span>
          </div>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <div class="stat-icon-wrapper"><icon-eye /></div>
          <div class="stat-info">
            <span class="stat-num">{{ bannerStats.viewCount }}</span>
            <span class="stat-label">总浏览量</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Sticky Header Area for Search and Filters -->
    <div class="sticky-header" :class="{ 'is-stuck': isSticky }">
      <div class="controls-row">
        <!-- Search Bar -->
        <div class="search-section">
          <a-input-search
            v-model="searchQuery"
            placeholder="搜索题解标题、题目或内容..."
            size="large"
            class="search-input"
            search-button
            @search="resetAndLoad"
            @press-enter="resetAndLoad"
          />
        </div>

        <!-- Sort Tabs -->
        <div class="sort-section">
          <a-radio-group v-model="currentSort" type="button" class="custom-radio-group">
            <a-radio value="hot">
              <icon-fire v-if="currentSort === 'hot'" /> 最热
            </a-radio>
            <a-radio value="new">
              <icon-clock-circle v-if="currentSort === 'new'" /> 最新
            </a-radio>
            <a-radio value="views">
              <icon-eye v-if="currentSort === 'views'" /> 浏览
            </a-radio>
          </a-radio-group>
        </div>
      </div>

      <!-- Filters -->
      <a-card class="filter-card" :bordered="false">
        <div class="filter-row">
          <span class="filter-label">难度</span>
          <div class="filter-options">
            <span 
              class="filter-option" 
              :class="{ active: currentDifficulty === 'all' }"
              @click="currentDifficulty = 'all'"
            >全部</span>
            <span 
              class="filter-option" 
              :class="{ active: currentDifficulty === 'easy' }"
              @click="currentDifficulty = 'easy'"
            >简单</span>
            <span 
              class="filter-option" 
              :class="{ active: currentDifficulty === 'medium' }"
              @click="currentDifficulty = 'medium'"
            >中等</span>
            <span 
              class="filter-option" 
              :class="{ active: currentDifficulty === 'hard' }"
              @click="currentDifficulty = 'hard'"
            >困难</span>
          </div>
        </div>
        <div class="filter-row">
          <span class="filter-label">算法标签</span>
          <div class="filter-options tags-container">
            <span 
              v-for="tag in algorithmTags" 
              :key="tag"
              class="filter-tag"
              :class="{ active: selectedTags.includes(tag) }"
              @click="toggleTag(tag)"
            >
              {{ tag }}
            </span>
          </div>
        </div>
      </a-card>
    </div>

    <!-- List Section -->
    <div class="list-section">
      <div class="list-header">
        <span class="list-count">共找到 {{ totalCount }} 篇题解</span>
      </div>

      <div class="solution-list">
        <a-card
          v-for="solution in solutions"
          :key="solution.id"
          class="solution-card"
          :bordered="false"
          hoverable
          @click="goToDetail(solution.id)"
        >
          <!-- Featured Badge -->
          <div v-if="solution.isFeatured" class="featured-badge">
            <icon-star-fill /> 精选
          </div>

          <div class="card-header">
            <a-space>
              <a-trigger 
                trigger="hover" 
                :popup-translate="[0, 10]"
                position="top"
                show-arrow
                animation-name="zoom-in-fade-out"
                auto-fit-position
              >
                <div class="author-trigger-wrapper">
                  <a-avatar 
                    :size="32" 
                    :image-url="solution.author.avatar" 
                    class="clickable-avatar"
                  />
                  <span class="author-name clickable-name">{{ solution.author.name }}</span>
                </div>
                <template #content>
                  <div class="user-popover-card">
                    <div class="popover-header">
                      <div class="header-left">
                        <a-avatar :size="64" :image-url="solution.author.avatar" />
                        <div class="popover-name">
                          <span class="main-name" :title="solution.author.name">{{ solution.author.name }}</span>
                        </div>
                      </div>
                      <div class="header-right popover-desc">
                        <div class="desc-item">
                          <icon-user /> {{ solution.author.gender }}
                        </div>
                        <div v-if="solution.author.birthday !== '未提供'" class="desc-item">
                          <icon-calendar /> {{ solution.author.birthday }}
                        </div>
                      </div>
                    </div>
                  </div>
                </template>
              </a-trigger>
              <span class="publish-time">· <icon-clock-circle /> {{ solution.time }}</span>
            </a-space>
          </div>

          <div class="card-body">
            <div class="title-row">
              <h3 class="card-title">{{ solution.title }}</h3>
              <div class="question-info">
                <span class="question-name">{{ solution.questionName }}</span>
                <span 
                  v-if="solution.difficulty"
                  class="difficulty-tag" 
                  :class="solution.difficulty"
                >
                  <span class="dot"></span> {{ formatDifficulty(solution.difficulty) }}
                </span>
              </div>
            </div>
            <p class="card-summary">{{ solution.summary }}</p>
          </div>

          <div class="card-footer">
            <div class="card-tags">
              <span v-for="tag in solution.tags" :key="tag" class="tag">{{ tag }}</span>
            </div>
            <div class="card-stats">
              <span class="stat" :class="{ 'is-liked': solution.hasLiked }" @click.stop="handleThumb(solution)">
                <icon-thumb-up /> {{ formatNumber(solution.likes) }}
              </span>
              <span class="stat"><icon-message /> {{ formatNumber(solution.comments) }}</span>
              <span class="stat"><icon-eye /> {{ formatNumber(solution.views) }}</span>
            </div>
          </div>
        </a-card>

        <!-- Skeleton Loaders for Infinite Scroll -->
        <template v-if="loading">
          <a-card v-for="i in 3" :key="'skeleton-'+i" class="solution-card skeleton-card" :bordered="false">
            <a-skeleton :animation="true">
              <a-space direction="vertical" :style="{width: '100%'}" size="large">
                <a-space>
                  <a-skeleton-shape shape="circle" size="small" />
                  <a-skeleton-line :widths="['120px']" :rows="1" />
                </a-space>
                <a-skeleton-line :rows="3" :widths="['60%', '100%', '80%']" />
                <a-space justify="space-between" :style="{width: '100%'}">
                  <a-skeleton-line :widths="['150px']" :rows="1" />
                  <a-skeleton-line :widths="['100px']" :rows="1" />
                </a-space>
              </a-space>
            </a-skeleton>
          </a-card>
        </template>

        <!-- Intersection Observer Target -->
        <div ref="loadMoreTrigger" class="load-more-trigger">
          <span v-if="!hasMore" class="no-more-text">没有更多题解了</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
/* Global style to fix trigger content width issue */
.arco-trigger-content {
  background: transparent !important;
  box-shadow: none !important;
  padding: 0 !important;
}
</style>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useIntersectionObserver } from '@vueuse/core';
import { Message } from '@arco-design/web-vue';
import { useUserStore } from '@/stores/user';
import { 
  IconEdit, IconBook, IconHeart, IconEye, IconFire, 
  IconClockCircle, IconThumbUp, IconMessage, IconStarFill,
  IconEmail, IconUser, IconCalendar
} from '@arco-design/web-vue/es/icon';

import { QuestionSolutionControllerService } from '../../generated';
import { OpenAPI } from '../../generated/core/OpenAPI';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

const router = useRouter();

const userStore = useUserStore();

const handlePublishClick = () => {
  if (!userStore.token) {
    Message.warning('请先登录后再发布题解');
    router.push('/login');
    return;
  }
  router.push('/solution/publish');
};

const searchQuery = ref('');
const currentSort = ref('hot');
const currentDifficulty = ref('all');
const selectedTags = ref<string[]>([]);
const isSticky = ref(false);
const totalCount = ref(8);

const algorithmTags = [
  '哈希表', '数组', '动态规划', '字符串', '双指针', '排序', 
  '贪心', '递归', '树', '深度优先搜索', '栈', '广度优先搜索'
];

const toggleTag = (tag: string) => {
  const index = selectedTags.value.indexOf(tag);
  if (index > -1) {
    selectedTags.value.splice(index, 1);
  } else {
    selectedTags.value.push(tag);
  }
};

const formatDifficulty = (difficulty: string) => {
  const map: Record<string, string> = {
    'easy': '简单',
    'medium': '中等',
    'hard': '困难'
  };
  return map[difficulty] || difficulty;
};

const formatNumber = (num: number) => {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return num.toString();
};

const formatBannerNumber = (num: number) => {
  if (!Number.isFinite(num) || num < 0) {
    return '0';
  }
  return Math.floor(num).toLocaleString('en-US');
};

const bannerStats = ref({
  solutionCount: '--',
  likeCount: '--',
  viewCount: '--',
});

const pickStatValue = (
  source: Record<string, number>,
  keys: string[],
  defaultValue = 0
) => {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
  }
  return defaultValue;
};

const loadBannerStats = async () => {
  try {
    const res = await QuestionSolutionControllerService.getTotalSolutionStats();
    if (res.code !== 0 || !res.data) {
      return;
    }

    const stats = res.data as Record<string, number>;
    const solutionCount = pickStatValue(stats, [
      'solutionCount',
      'totalSolutionCount',
      'questionSolutionCount',
      'totalCount',
      'total',
    ]);
    const likeCount = pickStatValue(stats, [
      'thumbCount',
      'likeCount',
      'totalThumbCount',
      'totalLikeCount',
    ]);
    const viewCount = pickStatValue(stats, [
      'viewCount',
      'browseCount',
      'totalViewCount',
      'totalBrowseCount',
      'totalReadCount',
    ]);

    bannerStats.value = {
      solutionCount: formatBannerNumber(solutionCount),
      likeCount: formatBannerNumber(likeCount),
      viewCount: formatBannerNumber(viewCount),
    };
  } catch (error) {
    return;
  }
};

const getAvatarUrl = (avatar?: string) => {
  if (!avatar) return 'https://p1-arco.byteimg.com/tos-cn-i-uwbnlip3yd/3ee5f13fb09879ecb5185e440cef6eb9.png~tplv-uwbnlip3yd-webp.webp';
  if (avatar.startsWith('http')) return avatar;
  return `${OpenAPI.BASE}/${avatar}`;
};

const solutions = ref<any[]>([]);

// Infinite Scroll Logic
const loading = ref(false);
const hasMore = ref(true);
const loadMoreTrigger = ref(null);
const current = ref(1);
const pageSize = ref(10);

const loadMoreData = async () => {
  if (loading.value || !hasMore.value) return;
  loading.value = true;
  
  try {
    // 构造查询参数
    const params: any = {
      current: current.value,
      pageSize: pageSize.value,
      sortOrder: 'descend',
    };
    
    // 处理搜索关键词
    if (searchQuery.value) {
      params.title = searchQuery.value;
    }
    
    // 处理排序
    if (currentSort.value === 'hot') {
      params.sortField = 'thumbNum';
    } else if (currentSort.value === 'new') {
      params.sortField = 'createTime';
    } else if (currentSort.value === 'views') {
      params.sortField = 'viewNum';
    } else {
      params.sortField = 'createTime'; // 默认
    }
    
    // 处理标签与难度
    const submitTags = [...selectedTags.value];
    if (currentDifficulty.value !== 'all') {
      submitTags.push(formatDifficulty(currentDifficulty.value));
    }
    
    if (submitTags.length > 0) {
      params.tags = submitTags;
    }
    
    const res = await QuestionSolutionControllerService.listQuestionSolutionByPage(params);
    
    if (res.code === 0 && res.data) {
      const records = res.data.records || [];
      const newItems = records.map((item: any) => {
        const user = item.userVO || item.user || {};
        let genderStr = '未知';
        if (user.gender === 1) genderStr = '男';
        else if (user.gender === 2) genderStr = '女';

        return {
          id: item.id,
          author: {
            name: user.nickname || user.username || '匿名用户',
            avatar: getAvatarUrl(user.avatar),
            gender: genderStr,
            birthday: user.birthday ? dayjs(user.birthday).format('YYYY-MM-DD') : '未提供',
          },
          time: item.createTime ? dayjs(item.createTime).fromNow() : '未知时间',
          title: item.title || '无标题',
          questionId: item.questionId,
          questionName: item.questionTitle || `题目 ${item.questionId || ''}`,
          difficulty: item.difficulty || '',
          summary: item.content ? item.content.substring(0, 100) + '...' : '暂无摘要',
          tags: item.tags || [],
          likes: item.thumbNum || 0,
          hasLiked: item.hasLiked || false,
          comments: 0,
          views: item.viewNum || 0,
          isFeatured: false
        };
      });
      
      solutions.value.push(...newItems);
      totalCount.value = res.data.total || solutions.value.length;
      
      // 判断是否还有更多数据
      if (solutions.value.length >= (res.data.total || 0) || records.length < pageSize.value) {
        hasMore.value = false;
      } else {
        current.value++;
      }
    } else {
      Message.error('加载失败: ' + res.message);
      hasMore.value = false;
    }
  } catch (error) {
    Message.error('加载出错，请稍后重试');
    hasMore.value = false;
  } finally {
    loading.value = false;
  }
};

const goToDetail = (id: number) => {
  router.push(`/solution/${id}`);
};

const handleThumb = async (solution: any) => {
  if (!userStore.token) {
    Message.warning('请先登录后再点赞');
    router.push('/login');
    return;
  }

  const prevLikes = solution.likes;
  const prevHasLiked = solution.hasLiked;
  solution.hasLiked = !solution.hasLiked;
  solution.likes += solution.hasLiked ? 1 : -1;

  try {
    await QuestionSolutionControllerService.thumbQuestionSolution(solution.id);
  } catch {
    solution.likes = prevLikes;
    solution.hasLiked = prevHasLiked;
    Message.error('操作失败');
  }
};

const resetAndLoad = () => {
  solutions.value = [];
  current.value = 1;
  hasMore.value = true;
  totalCount.value = 0;
  loadMoreData();
};

watch([currentSort, currentDifficulty, selectedTags], () => {
  resetAndLoad();
}, { deep: true });

useIntersectionObserver(
  loadMoreTrigger,
  ([{ isIntersecting }]) => {
    if (isIntersecting) {
      loadMoreData();
    }
  },
  { threshold: 0.1 }
);

// Sticky Header Logic
const handleScroll = () => {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  // 当滚动超过 banner 高度时触发吸顶
  isSticky.value = scrollTop > 220;
};

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true });
  void loadBannerStats();
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});
</script>

<style scoped>
.community-container {
  max-width: 1040px;
  margin: 0 auto;
  padding-bottom: 60px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Modern Banner */
.banner {
  position: relative;
  border-radius: 16px;
  padding: 40px 48px;
  color: white;
  display: flex;
  flex-direction: column;
  gap: 36px;
  overflow: hidden;
  box-shadow: 0 20px 40px -15px rgba(99, 102, 241, 0.3);
}

.banner-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    radial-gradient(circle at 15% 50%, rgba(124, 58, 237, 1) 0%, transparent 50%),
    radial-gradient(circle at 85% 30%, rgba(79, 70, 229, 1) 0%, transparent 50%),
    radial-gradient(circle at 50% 120%, rgba(236, 72, 153, 0.8) 0%, transparent 50%);
  background-color: #1E1B4B;
  z-index: 0;
}

.banner-content, .banner-stats {
  position: relative;
  z-index: 1;
}

.banner-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.banner-text h1 {
  margin: 0 0 12px 0;
  font-size: 32px;
  font-weight: 700;
  letter-spacing: 1px;
  text-shadow: 0 2px 10px rgba(0,0,0,0.2);
}

.banner-text p {
  margin: 0;
  font-size: 15px;
  opacity: 0.9;
  font-weight: 400;
}

.publish-btn {
  background-color: white;
  color: #6D28D9;
  font-weight: 600;
  border: none;
  padding: 0 24px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}
.publish-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0,0,0,0.15);
  color: #5B21B6;
}

.glass-panel {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  padding: 20px 32px;
}

.banner-stats {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
  justify-content: center;
}

.stat-divider {
  width: 1px;
  height: 40px;
  background: rgba(255, 255, 255, 0.2);
}

.stat-icon-wrapper {
  background: rgba(255, 255, 255, 0.15);
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  box-shadow: inset 0 2px 5px rgba(255,255,255,0.1);
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-num {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.2;
}

.stat-label {
  font-size: 13px;
  opacity: 0.8;
  margin-top: 2px;
}

/* Sticky Header Area */
.sticky-header {
  position: sticky;
  top: 60px; /* Adjust based on global header height */
  z-index: 100;
  background-color: var(--color-bg-1);
  padding: 16px 0;
  margin: -16px 0;
  transition: box-shadow 0.3s, background-color 0.3s;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.sticky-header.is-stuck {
  box-shadow: 0 10px 20px -10px var(--color-border);
  padding: 16px 20px;
  margin: -16px -20px;
  border-radius: 0 0 12px 12px;
  background-color: var(--color-bg-2);
}

.controls-row {
  display: flex;
  gap: 16px;
  align-items: center;
}

.search-section {
  flex: 1;
}

.search-input {
  border-radius: 12px !important;
  background-color: var(--color-fill-2);
  border: 1px solid transparent;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  padding: 4px;
}

.search-input:hover, .search-input:focus-within {
  background-color: var(--color-bg-2);
  border-color: rgba(124, 58, 237, 0.4);
  box-shadow: 0 8px 20px -6px rgba(124, 58, 237, 0.2);
}

.search-input :deep(.arco-input-wrapper) {
  background-color: transparent !important;
  border: none !important;
  box-shadow: none !important;
  padding-left: 12px;
}

.search-input :deep(.arco-input-search-btn) {
  background-color: #7C3AED !important;
  color: white !important;
  border-radius: 8px !important;
  height: 36px !important;
  width: 44px !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: none !important;
}

.search-input :deep(.arco-input-search-btn:hover) {
  background-color: #6D28D9 !important;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(109, 40, 217, 0.3);
}

.search-input :deep(.arco-input-search-btn:active) {
  transform: translateY(0);
}

.sort-section {
  background-color: var(--color-fill-2);
  border-radius: 10px;
  padding: 4px;
}

.custom-radio-group {
  background: transparent;
}

.custom-radio-group :deep(.arco-radio-button-content) {
  border-radius: 8px;
  border: none !important;
  background: transparent;
  padding: 0 20px;
  color: var(--color-text-2);
  font-weight: 500;
  height: 34px;
  line-height: 34px;
}

.custom-radio-group :deep(.arco-radio-button.arco-radio-checked .arco-radio-button-content) {
  background-color: var(--color-bg-2) !important;
  color: #6D28D9 !important;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

body[arco-theme='dark'] .custom-radio-group :deep(.arco-radio-button.arco-radio-checked .arco-radio-button-content) {
  color: #A78BFA !important;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}

/* Filters */
.filter-card {
  border-radius: 12px;
  background-color: var(--color-fill-1);
}

.filter-row {
  display: flex;
  margin-bottom: 16px;
}
.filter-row:last-child {
  margin-bottom: 0;
}

.filter-label {
  width: 80px;
  color: var(--color-text-3);
  font-size: 14px;
  font-weight: 500;
  flex-shrink: 0;
  padding-top: 6px;
}

.filter-options {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.filter-option {
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 14px;
  color: var(--color-text-2);
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
}

.filter-option:hover {
  color: var(--color-text-1);
  background-color: var(--color-fill-3);
}

.filter-option.active {
  background-color: var(--color-text-1);
  color: var(--color-bg-1);
}

.filter-tag {
  padding: 6px 14px;
  border-radius: 6px;
  background-color: var(--color-fill-2);
  color: var(--color-text-2);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-tag:hover {
  background-color: var(--color-fill-3);
  color: var(--color-text-1);
}

.filter-tag.active {
  background-color: #EDE9FE;
  color: #6D28D9;
  font-weight: 600;
}

body[arco-theme='dark'] .filter-tag.active {
  background-color: rgba(109, 40, 217, 0.2);
  color: #C4B5FD;
}

/* List */
.list-header {
  margin-bottom: 16px;
  padding: 0 4px;
}

.list-count {
  color: var(--color-text-3);
  font-size: 14px;
  font-weight: 500;
}

.solution-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.solution-card {
  border-radius: 12px;
  background-color: var(--color-bg-2);
  border: 1px solid var(--color-border-1);
  box-shadow: 0 2px 8px rgba(0,0,0,0.02);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  padding: 16px;
  cursor: pointer;
}

.solution-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0,0,0,0.06);
  border-color: var(--color-border-3);
}

body[arco-theme='dark'] .solution-card:hover {
  box-shadow: 0 8px 16px rgba(0,0,0,0.2);
}

.featured-badge {
  position: absolute;
  top: 16px;
  right: -24px;
  background: linear-gradient(90deg, #F59E0B, #D97706);
  color: white;
  padding: 4px 28px 4px 12px;
  font-size: 11px;
  font-weight: 600;
  border-radius: 12px 0 0 12px;
  display: flex;
  align-items: center;
  gap: 4px;
  box-shadow: 0 2px 6px rgba(217, 119, 6, 0.4);
}

.card-header {
  margin-bottom: 12px;
}

.author-name {
  color: var(--color-text-1);
  font-weight: 600;
  font-size: 14px;
}

.publish-time {
  color: var(--color-text-3);
  font-size: 12px;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.card-title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--color-text-1);
  line-height: 1.4;
  cursor: pointer;
  transition: color 0.2s;
}

.card-title:hover {
  color: #7C3AED;
}

.question-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.question-name {
  color: var(--color-text-2);
  background-color: var(--color-fill-2);
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.difficulty-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 4px;
  background-color: var(--color-fill-1);
}

.dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
}

.difficulty-tag.hard { color: #F53F3F; }
.difficulty-tag.hard .dot { background-color: #F53F3F; box-shadow: 0 0 4px #F53F3F; }

.difficulty-tag.medium { color: #FF7D00; }
.difficulty-tag.medium .dot { background-color: #FF7D00; box-shadow: 0 0 4px #FF7D00; }

.difficulty-tag.easy { color: #00B42A; }
.difficulty-tag.easy .dot { background-color: #00B42A; box-shadow: 0 0 4px #00B42A; }

.card-summary {
  color: var(--color-text-2);
  font-size: 14px;
  line-height: 1.5;
  margin: 0 0 12px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid var(--color-border-1);
}

.card-tags {
  display: flex;
  gap: 6px;
}

.tag {
  background-color: var(--color-fill-2);
  color: var(--color-text-3);
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.card-stats {
  display: flex;
  gap: 20px;
  color: var(--color-text-3);
}

.stat {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
}

.stat:hover {
  color: #7C3AED;
  transform: scale(1.05);
}

.stat.is-liked {
  color: #7C3AED;
}

body[arco-theme='dark'] .stat.is-liked {
  color: #A78BFA;
}

.load-more-trigger {
  height: 60px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.no-more-text {
  color: var(--color-text-4);
  font-size: 14px;
}

.author-trigger-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.clickable-avatar, .clickable-name {
  cursor: pointer;
}

.clickable-name {
  transition: color 0.2s;
}

.clickable-name:hover {
  color: #7C3AED;
}

/* User Popover Styles */
.user-popover-card {
  width: 240px;
  background-color: var(--color-bg-2);
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  border: 1px solid var(--color-border-2);
  overflow: hidden;
}

.popover-header {
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 16px;
  background: transparent;
}

.header-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
  width: 80px;
}

.header-right {
  flex: 1;
  min-width: 0; /* Important for text truncation */
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.popover-name {
  margin: 0;
  text-align: center;
  width: 100%;
}

.main-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text-1);
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.popover-desc {
  color: var(--color-text-2);
  font-size: 13px;
  line-height: 1.5;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.desc-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}

.desc-text-content {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.desc-item .arco-icon {
  color: var(--color-text-3);
  font-size: 16px;
  flex-shrink: 0;
}

/* Mobile Adaptation */
@media (max-width: 768px) {
  .banner {
    padding: 24px;
  }
  
  .banner-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }
  
  .banner-stats {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }
  
  .stat-item {
    justify-content: flex-start;
  }
  
  .stat-divider {
    width: 100%;
    height: 1px;
  }

  .controls-row {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-row {
    flex-direction: column;
    gap: 12px;
  }
  
  .filter-label {
    padding-top: 0;
  }
  
  .card-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .card-stats {
    width: 100%;
    justify-content: space-between;
  }
}
</style>
