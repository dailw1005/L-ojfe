<template>
  <div class="contest-solve">
    <!-- Contest Header -->
    <header class="contest-header">
      <div class="header-left">
        <a-button type="text" shape="circle" @click="router.push(`/contest/${contestId}`)">
          <Icon icon="mdi:arrow-left" />
        </a-button>
        <span class="contest-name" @click="router.push(`/contest/${contestId}`)">{{ contestTitle }}</span>
        <span class="sep">|</span>
        <span class="problem-label">{{ currentLabel }}. {{ question?.title }}</span>
      </div>
      <div class="header-center">
        <div class="countdown-badge" :class="{ urgent: countdownMs < 300000 }">
          <Icon icon="mdi:timer-outline" />
          {{ countdownText }}
        </div>
      </div>
      <div class="header-right">
        <div class="problem-nav">
          <a-button
            v-for="(q, idx) in questions"
            :key="q.questionId"
            size="mini"
            :type="q.questionId === questionId ? 'primary' : 'default'"
            :status="q.status === 'ACCEPTED' ? 'success' : undefined"
            shape="circle"
            @click="switchProblem(q.questionId!)"
          >
            {{ String.fromCharCode(65 + idx) }}
          </a-button>
        </div>
      </div>
    </header>

    <!-- Main Split View -->
    <div class="main-area">
      <!-- Left: Problem Description -->
      <div class="left-panel custom-scroll">
        <!-- Status Tags -->
        <div class="problem-tags" v-if="question">
          <a-tag :color="diffColor(question.difficulty)" size="small">{{ question.difficulty || '中等' }}</a-tag>
          <a-tag v-for="tag in questionTags" :key="tag" size="small" class="tag-item">{{ tag }}</a-tag>
        </div>

        <h2 class="problem-title">{{ question?.title }}</h2>
        <div class="problem-content">
          <Viewer :value="question?.content || ''" :plugins="plugins" />
        </div>
      </div>

      <!-- Right: Editor -->
      <div class="right-panel">
        <div class="editor-toolbar">
          <a-select v-model="language" size="small" style="width:120px">
            <a-option value="java">Java</a-option>
            <a-option value="cpp">C++</a-option>
            <a-option value="python">Python</a-option>
            <a-option value="c">C</a-option>
            <a-option value="go">Go</a-option>
          </a-select>
          <a-space size="small">
            <a-button type="primary" shape="round" size="small" @click="doSubmit" :loading="submitting">
              <template #icon><Icon icon="mdi:cloud-upload" /></template>
              提交
            </a-button>
          </a-space>
        </div>

        <div class="editor-wrapper">
          <CodeEditor :value="code" :language="language" :handle-change="onCodeChange" />
        </div>

        <!-- Bottom Panel: Result + Submissions -->
        <div class="bottom-panel" v-if="submitResult || submissions.length">
          <div class="panel-tabs">
            <div class="panel-tab" :class="{ active: activeTab === 'result' }" @click="activeTab = 'result'">
              判题结果
            </div>
            <div class="panel-tab" :class="{ active: activeTab === 'submissions' }" @click="activeTab = 'submissions'">
              提交记录 ({{ submissions.length }})
            </div>
          </div>

          <div class="panel-content" v-if="activeTab === 'result' && submitResult">
            <div class="result-panel" :class="submitResult.status === 2 ? 'accepted' : 'failed'">
              <div class="result-header">
                <Icon :icon="submitResult.status === 2 ? 'mdi:check-circle' : 'mdi:close-circle'" />
                <span>{{ submitResult.status === 2 ? 'Accepted' : statusLabel(submitResult.status) }}</span>
                <span class="result-time">{{ submitResult.judgeInfo?.timeUsed ?? 0 }}ms | {{ formatMemory(submitResult.judgeInfo?.memoryUsed) }}</span>
              </div>
            </div>
          </div>

          <div class="panel-content custom-scroll submissions-list" v-if="activeTab === 'submissions'">
            <div v-for="s in submissions" :key="s.id" class="submission-row" @click="activeTab = 'result'; submitResult = s;">
              <div class="sub-left">
                <span class="sub-status" :class="statusClass(s.status)">
                  {{ statusLabel(s.status) }}
                </span>
                <span class="sub-lang">{{ s.language }}</span>
              </div>
              <div class="sub-right">
                <span class="sub-time" v-if="s.judgeInfo?.timeUsed">{{ s.judgeInfo.timeUsed }}ms</span>
                <span class="sub-mem" v-if="s.judgeInfo?.memoryUsed">{{ formatMemory(s.judgeInfo.memoryUsed) }}</span>
                <span class="sub-date">{{ formatSubTime(s.createTime) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Icon } from '@iconify/vue';
import { ContestControllerService, QuestionControllerService } from '../../generated';
import CodeEditor from '@/components/CodeEditor.vue';
import type { ContestDetailVO } from '../../generated/models/ContestDetailVO';
import type { QuestionVO } from '../../generated/models/QuestionVO';
import type { QuestionSubmitVO } from '../../generated/models/QuestionSubmitVO';
import { Message } from '@arco-design/web-vue';
import { Viewer } from '@bytemd/vue-next';
import gfm from '@bytemd/plugin-gfm';
import highlight from '@bytemd/plugin-highlight';
import { diffToDuration, parseDateTime } from '@/lib/datetime';
import { useUserStore } from '@/stores/user';
import 'bytemd/dist/index.css';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const contestId = Number(route.params.id);
const questionId = ref(Number(route.params.questionId));

const contestTitle = ref('');
const questions = ref<ContestDetailVO['questions']>([]);
const question = ref<QuestionVO | null>(null);
const questionTags = ref<string[]>([]);
const language = ref('java');
const code = ref('');
const submitting = ref(false);
const submitResult = ref<QuestionSubmitVO | null>(null);
const submissions = ref<QuestionSubmitVO[]>([]);
const activeTab = ref<'result' | 'submissions'>('result');
let pollTimer: ReturnType<typeof setTimeout> | null = null;
let pollCancelled = false;

const countdownMs = ref(0);
const contestEnd = ref('');
let timer: ReturnType<typeof setInterval> | null = null;

const currentLabel = computed(() => {
  const idx = questions.value?.findIndex(q => q.questionId === questionId.value);
  return idx >= 0 ? String.fromCharCode(65 + idx) : '?';
});

const countdownText = computed(() => {
  if (countdownMs.value <= 0) return '已结束';
  const { days, hours, minutes, seconds } = diffToDuration(Date.now() + countdownMs.value, Date.now());
  const dayText = days > 0 ? `${days}天 ` : '';
  return `${dayText}${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
});

const plugins = [gfm(), highlight()];
const diffColor = (d?: string) => d === '简单' ? 'green' : d === '中等' ? 'orange' : 'red';
const statusLabel = (s?: number) => {
  const map: Record<number, string> = { 0: 'Pending', 1: 'Judging', 2: 'Accepted', 3: 'Wrong Answer', 4: 'TLE', 5: 'MLE', 6: 'Runtime Error', 7: 'Compile Error', 8: 'System Error' };
  return map[s ?? 0] || 'Unknown';
};
const formatMemory = (bytes?: number) => {
  if (!bytes) return '0KB';
  return bytes > 1048576 ? `${(bytes/1048576).toFixed(1)}MB` : `${Math.round(bytes/1024)}KB`;
};
const formatSubTime = (t?: string) => t ? t.substring(11, 19) : '-';
const statusClass = (s?: number) => {
  if (s === 2) return 'accepted';
  if (s === 0 || s === 1) return 'pending';
  return 'failed';
};

const onCodeChange = (v: string) => { code.value = v; };

const loadContestInfo = async () => {
  const res = await ContestControllerService.getContestDetail(contestId);
  if (res.code === 0 && res.data) {
    contestTitle.value = res.data.title ?? '';
    questions.value = res.data.questions ?? [];
    contestEnd.value = res.data.endTime ?? '';
  }
};

const loadQuestion = async () => {
  const res = await QuestionControllerService.queryQuestionVoById(questionId.value);
  if (res.code === 0 && res.data) {
    question.value = res.data;
    questionTags.value = typeof res.data.tags === 'string' ? JSON.parse(res.data.tags) : (res.data.tags ?? []);
  }
  loadSubmissions();
};

const loadSubmissions = async () => {
  try {
    const res = await ContestControllerService.getMySubmissions(contestId, questionId.value);
    if (res.code === 0 && res.data) {
      submissions.value = res.data;
    }
  } catch (_) { /* ignore */ }
};

const switchProblem = (qid: number) => {
  questionId.value = qid;
  submitResult.value = null;
  pollCancelled = true;
  if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
  router.replace(`/contest/${contestId}/problem/${qid}`);
  loadQuestion();
};

const doSubmit = async () => {
  if (!code.value.trim()) { Message.warning('请输入代码'); return; }
  submitting.value = true;
  try {
    const res = await ContestControllerService.submitCode(contestId, {
      questionId: questionId.value,
      language: language.value,
      code: code.value,
    });
    if (res.code === 0) {
      Message.success('提交成功，等待判题');
      // Poll for result
      pollResult(res.data!);
    } else {
      Message.error(res.message || '提交失败');
    }
  } catch (e: any) { Message.error(e.message || '提交失败'); }
  finally { submitting.value = false; }
};

const MAX_POLL_RETRIES = 30;
const POLL_INITIAL_MS = 1500;
const POLL_BACKOFF_MS = 500;
const POLL_MAX_INTERVAL_MS = 5000;

const pollResult = (submitId: number) => {
  pollCancelled = false;
  let retries = 0;

  const check = async () => {
    if (pollCancelled) return;
    if (retries >= MAX_POLL_RETRIES) {
      Message.warning('判题超时，请刷新提交记录查看结果');
      return;
    }

    try {
      const res = await ContestControllerService.getMySubmissions(contestId, questionId.value);
      if (res.code === 0 && res.data) {
        const found = res.data.find((s: any) => s.id === submitId);
        if (found && found.status !== 0 && found.status !== 1) {
          submitResult.value = found;
          if (found.status === 2) {
            const item = questions.value?.find(q => q.questionId === questionId.value);
            if (item) item.status = 'ACCEPTED';
            userStore.fetchLoginUser();
          }
          return;
        }
      }
    } catch (_) { /* ignore poll errors, retry */ }

    retries++;
    const delay = Math.min(POLL_INITIAL_MS + retries * POLL_BACKOFF_MS, POLL_MAX_INTERVAL_MS);
    pollTimer = setTimeout(check, delay);
  };

  pollTimer = setTimeout(check, POLL_INITIAL_MS);
};

const updateCountdown = () => {
  if (!contestEnd.value) return;
  const target = parseDateTime(contestEnd.value)?.getTime();
  countdownMs.value = target ? Math.max(0, target - Date.now()) : 0;
  if (countdownMs.value <= 0 && timer) { clearInterval(timer); timer = null; }
};

watch(() => route.params.questionId, (n) => {
  if (n) { questionId.value = Number(n); loadQuestion(); submitResult.value = null; }
});

onMounted(async () => {
  await loadContestInfo();
  await loadQuestion();
  updateCountdown();
  timer = setInterval(updateCountdown, 1000);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
  pollCancelled = true;
  if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
});
</script>

<style scoped>
.contest-solve {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--color-bg-1);
}

.contest-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 16px;
  background: var(--color-bg-2);
  border-bottom: 1px solid var(--color-border);
  z-index: 10;
}
.header-left { display: flex; align-items: center; gap: 8px; }
.contest-name { font-weight: 600; color: rgb(var(--primary-6)); font-size: 14px; cursor: pointer; }
.sep { color: var(--color-text-4); }
.problem-label { font-size: 14px; font-weight: 500; color: var(--color-text-1); }
.countdown-badge {
  display: flex; align-items: center; gap: 4px;
  padding: 4px 12px; border-radius: 20px;
  font-size: 13px; font-weight: 600; font-family: 'DIN Alternate', monospace;
  background: rgba(var(--primary-6), 0.08); color: rgb(var(--primary-6));
}
.countdown-badge.urgent {
  background: rgba(var(--danger-6), 0.08); color: rgb(var(--danger-6));
  animation: pulse 1.5s infinite;
}
@keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
.problem-nav { display: flex; gap: 4px; }

.main-area {
  flex: 1;
  display: flex;
  overflow: hidden;
}
.left-panel {
  width: 45%;
  padding: 20px 24px;
  overflow-y: auto;
  border-right: 1px solid var(--color-border);
}
.problem-tags { display: flex; gap: 6px; margin-bottom: 12px; flex-wrap: wrap; }
.problem-title { font-size: 20px; font-weight: 700; color: var(--color-text-1); margin: 0 0 16px; }
.problem-content { font-size: 14px; line-height: 1.7; color: var(--color-text-2); }
.problem-content :deep(p) { margin: 0 0 10px; }
.problem-content :deep(pre) { background: var(--color-fill-2); padding: 12px; border-radius: 8px; overflow-x: auto; }
.problem-content :deep(code) { font-size: 13px; }

.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.editor-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-bg-2);
}
.editor-wrapper { flex: 1; overflow: hidden; }

.bottom-panel {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--color-border);
  max-height: 200px;
}
.panel-tabs {
  display: flex;
  gap: 0;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-bg-2);
}
.panel-tab {
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-3);
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
}
.panel-tab:hover { color: var(--color-text-2); }
.panel-tab.active {
  color: rgb(var(--primary-6));
  border-bottom-color: rgb(var(--primary-6));
}
.panel-content { flex: 1; overflow-y: auto; }

.result-panel {
  margin: 8px 12px;
  border-radius: 10px;
  padding: 12px 16px;
  font-size: 14px;
}
.result-panel.accepted {
  background: rgba(var(--success-6), 0.08);
  border: 1px solid rgba(var(--success-6), 0.2);
}
.result-panel.failed {
  background: rgba(var(--danger-6), 0.06);
  border: 1px solid rgba(var(--danger-6), 0.15);
}
.result-header { display: flex; align-items: center; gap: 8px; font-weight: 600; }
.accepted .result-header { color: rgb(var(--success-6)); }
.failed .result-header { color: rgb(var(--danger-6)); }
.result-time { margin-left: auto; font-weight: 400; font-size: 12px; color: var(--color-text-3); }

.submissions-list { padding: 4px 0; }
.submission-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  cursor: pointer;
  transition: background 0.15s;
  border-bottom: 1px solid var(--color-border);
}
.submission-row:hover { background: var(--color-fill-1); }
.submission-row:last-child { border-bottom: none; }
.sub-left { display: flex; align-items: center; gap: 10px; }
.sub-status {
  font-size: 13px; font-weight: 600;
  padding: 2px 8px; border-radius: 4px;
}
.sub-status.accepted { color: rgb(var(--success-6)); background: rgba(var(--success-6), 0.08); }
.sub-status.pending { color: rgb(var(--warning-6)); background: rgba(var(--warning-6), 0.08); }
.sub-status.failed { color: rgb(var(--danger-6)); background: rgba(var(--danger-6), 0.06); }
.sub-lang { font-size: 12px; color: var(--color-text-3); }
.sub-right { display: flex; gap: 12px; align-items: center; }
.sub-time, .sub-mem, .sub-date { font-size: 12px; color: var(--color-text-4); }

.custom-scroll::-webkit-scrollbar { width: 6px; }
.custom-scroll::-webkit-scrollbar-thumb { background: var(--color-fill-3); border-radius: 3px; }
</style>
