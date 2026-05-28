<template>
  <div class="detail-container">
    <div class="detail-main">
      <!-- Back Button -->
      <div class="back-row">
        <a-button type="text" @click="goBack">
          <template #icon><icon-left /></template>
          返回题解列表
        </a-button>
      </div>

      <a-spin :loading="loading" style="width: 100%">
        <template v-if="solution">
          <!-- Header -->
          <a-card class="detail-card" :bordered="false">
            <h1 class="detail-title">{{ solution.title }}</h1>

            <div class="detail-meta">
              <a-space>
                <a-avatar :size="40" :image-url="authorAvatar" />
                <div class="author-info">
                  <span class="author-name">{{ authorName }}</span>
                  <span class="publish-time">
                    <icon-clock-circle /> {{ publishTime }}
                  </span>
                </div>
              </a-space>

              <a-space class="meta-right">
                <a-tag v-if="solution.difficulty" :color="difficultyColor" size="small">
                  {{ formatDifficulty(solution.difficulty) }}
                </a-tag>
                <a-tag color="arcoblue" size="small" class="clickable-tag" @click="goToQuestion">
                  <icon-code /> {{ solution.questionTitle || '题目 ' + solution.questionId }}
                </a-tag>
              </a-space>
            </div>

            <!-- Tags -->
            <div v-if="solution.tags && solution.tags.length > 0" class="detail-tags">
              <a-tag v-for="tag in solution.tags" :key="tag" size="small">{{ tag }}</a-tag>
            </div>
          </a-card>

          <!-- Content -->
          <a-card class="content-card" :bordered="false">
            <div class="markdown-body">
              <Viewer :value="solution.content || ''" :plugins="plugins" />
            </div>
          </a-card>

          <!-- Actions Bar -->
          <div class="actions-bar">
            <div class="actions-left">
              <a-button
                class="thumb-btn"
                :class="{ 'is-liked': solution.hasLiked }"
                @click="handleThumb"
                :disabled="thumbLoading"
              >
                <template #icon>
                  <icon-thumb-up />
                </template>
                {{ formatNumber(solution.thumbNum || 0) }}
              </a-button>
            </div>
            <div class="actions-right">
              <span class="action-stat">
                <icon-eye /> {{ formatNumber(solution.viewNum || 0) }} 浏览
              </span>
              <span class="action-stat">
                <icon-message /> 评论
              </span>
            </div>
          </div>
        </template>

        <!-- Not Found -->
        <a-result
          v-if="!loading && !solution"
          status="404"
          title="题解不存在"
          subtitle="该题解可能已被删除或不存在"
        >
          <template #extra>
            <a-button type="primary" @click="goBack">返回题解列表</a-button>
          </template>
        </a-result>
      </a-spin>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  IconLeft, IconClockCircle, IconThumbUp, IconEye, IconMessage,
  IconCode
} from '@arco-design/web-vue/es/icon';
import { Message } from '@arco-design/web-vue';
import { Viewer } from '@bytemd/vue-next';
import gfm from '@bytemd/plugin-gfm';
import highlight from '@bytemd/plugin-highlight';
import 'bytemd/dist/index.css';
import { useUserStore } from '@/stores/user';
import { QuestionSolutionControllerService } from '../../generated';
import { OpenAPI } from '../../generated/core/OpenAPI';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const plugins = [gfm(), highlight()];

const loading = ref(true);
const solution = ref<any>(null);
const thumbLoading = ref(false);

const authorName = computed(() => {
  const user = solution.value?.userVO;
  if (!user) return '匿名用户';
  return user.nickname || '匿名用户';
});

const authorAvatar = computed(() => {
  const avatar = solution.value?.userVO?.avatar;
  if (!avatar) return 'https://p1-arco.byteimg.com/tos-cn-i-uwbnlip3yd/3ee5f13fb09879ecb5185e440cef6eb9.png~tplv-uwbnlip3yd-webp.webp';
  if (avatar.startsWith('http')) return avatar;
  return `${OpenAPI.BASE}/${avatar}`;
});

const publishTime = computed(() => {
  const t = solution.value?.createTime;
  return t ? dayjs(t).fromNow() : '';
});

const difficultyColor = computed(() => {
  const map: Record<string, string> = {
    'easy': 'green',
    'medium': 'orange',
    'hard': 'red'
  };
  return map[solution.value?.difficulty] || 'gray';
});

const formatDifficulty = (d: string) => {
  const map: Record<string, string> = {
    'easy': '简单',
    'medium': '中等',
    'hard': '困难'
  };
  return map[d] || d;
};

const formatNumber = (num: number) => {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return String(num);
};

const goBack = () => {
  router.push('/solutions');
};

const goToQuestion = () => {
  if (solution.value?.questionId) {
    router.push(`/question/${solution.value.questionId}`);
  }
};

const handleThumb = async () => {
  if (!userStore.token) {
    Message.warning('请先登录后再点赞');
    router.push('/login');
    return;
  }
  if (!solution.value) return;

  thumbLoading.value = true;
  const prevThumbNum = solution.value.thumbNum;
  const prevHasLiked = solution.value.hasLiked;
  solution.value.hasLiked = !solution.value.hasLiked;
  solution.value.thumbNum += solution.value.hasLiked ? 1 : -1;

  try {
    await QuestionSolutionControllerService.thumbQuestionSolution(solution.value.id);
  } catch {
    solution.value.thumbNum = prevThumbNum;
    solution.value.hasLiked = prevHasLiked;
    Message.error('操作失败');
  } finally {
    thumbLoading.value = false;
  }
};

onMounted(async () => {
  const id = Number(route.params.id);
  if (!id) {
    loading.value = false;
    return;
  }

  try {
    const res = await QuestionSolutionControllerService.getQuestionSolutionById(id);
    if (res.code === 0 && res.data) {
      solution.value = {
        ...res.data,
        tags: res.data.tags || [],
      };
    }
  } catch {
    Message.error('加载题解失败');
  } finally {
    loading.value = false;
  }

  // 触发浏览量 +1
  try {
    await QuestionSolutionControllerService.viewQuestionSolution(id);
  } catch {
    // 静默失败
  }
});
</script>

<style scoped>
.detail-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 24px 16px 60px;
}

.detail-main {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.back-row {
  margin-bottom: 8px;
}

.detail-card {
  border-radius: 12px;
  background-color: var(--color-bg-2);
  border: 1px solid var(--color-border-1);
  padding: 8px;
}

.detail-title {
  margin: 0 0 16px 0;
  font-size: 26px;
  font-weight: 700;
  color: var(--color-text-1);
  line-height: 1.4;
}

.detail-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
}

.author-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.author-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text-1);
}

.publish-time {
  font-size: 12px;
  color: var(--color-text-3);
  display: flex;
  align-items: center;
  gap: 4px;
}

.clickable-tag {
  cursor: pointer;
  transition: opacity 0.2s;
}
.clickable-tag:hover {
  opacity: 0.8;
}

.detail-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 4px;
}

.content-card {
  border-radius: 12px;
  background-color: var(--color-bg-2);
  border: 1px solid var(--color-border-1);
  padding: 8px;
  min-height: 300px;
}

.content-card :deep(.markdown-body) {
  font-size: 15px;
  line-height: 1.8;
  color: var(--color-text-1);
}

.actions-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  border-top: 1px solid var(--color-border-1);
}

.actions-left {
  display: flex;
  gap: 12px;
}

.thumb-btn {
  border-radius: 20px;
  font-weight: 600;
  transition: all 0.25s;
}

.thumb-btn.is-liked {
  color: #7C3AED;
  border-color: #7C3AED;
  background: rgba(124, 58, 237, 0.06);
}

body[arco-theme='dark'] .thumb-btn.is-liked {
  color: #A78BFA;
  border-color: #A78BFA;
  background: rgba(167, 139, 250, 0.1);
}

.thumb-btn:hover.is-liked {
  background: rgba(124, 58, 237, 0.12);
}

.actions-right {
  display: flex;
  gap: 24px;
  color: var(--color-text-3);
  font-size: 14px;
}

.action-stat {
  display: flex;
  align-items: center;
  gap: 6px;
}
</style>
