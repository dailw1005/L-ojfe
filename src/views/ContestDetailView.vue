<template>
  <div class="contest-detail-page" v-if="contest">
    <!-- Hero Header -->
    <section class="hero" :class="contest.status">
      <div class="hero-layout">
        <div class="hero-left">
          <div class="hero-back-panel">
            <a-button type="text" class="back-btn" @click="router.push('/contests')">
              <Icon icon="mdi:arrow-left" /> 返回比赛列表
            </a-button>
          </div>

          <div class="hero-main">
            <div class="hero-badges">
              <span class="type-badge" :class="contest.type">{{ contest.type }}</span>
              <span class="status-badge" :class="contest.status">{{ statusLabel(contest.status) }}</span>
            </div>
            <h1 class="hero-title">{{ contest.title }}</h1>

            <!-- Countdown -->
            <div class="countdown-row" v-if="contest.status === 'PENDING'">
              <Icon icon="mdi:clock-outline" class="countdown-icon" />
              <span class="countdown-label">距比赛开始</span>
              <div class="countdown-timer">
                <span class="time-block">{{ countdown.days }}<small>天</small></span>
                <span class="time-sep">:</span>
                <span class="time-block">{{ pad(countdown.hours) }}<small>时</small></span>
                <span class="time-sep">:</span>
                <span class="time-block">{{ pad(countdown.minutes) }}<small>分</small></span>
                <span class="time-sep">:</span>
                <span class="time-block">{{ pad(countdown.seconds) }}<small>秒</small></span>
              </div>
            </div>
            <div class="countdown-row running" v-else-if="contest.status === 'RUNNING'">
              <Icon icon="mdi:timer-outline" class="countdown-icon pulse" />
              <span class="countdown-label">距比赛结束</span>
              <div class="countdown-timer">
                <span class="time-block">{{ countdown.days }}<small>天</small></span>
                <span class="time-sep">:</span>
                <span class="time-block">{{ pad(countdown.hours) }}<small>时</small></span>
                <span class="time-sep">:</span>
                <span class="time-block">{{ pad(countdown.minutes) }}<small>分</small></span>
                <span class="time-sep">:</span>
                <span class="time-block">{{ pad(countdown.seconds) }}<small>秒</small></span>
              </div>
            </div>
          </div>
        </div>

        <div class="hero-side">
          <div class="hero-info">
            <div class="info-item info-item-emphasis">
              <Icon icon="mdi:calendar-range" />
              <span>{{ formatFull(contest.startTime) }} — {{ formatFull(contest.endTime) }}</span>
            </div>
            <div class="info-item">
              <Icon icon="mdi:account-group" />
              <span>{{ contest.participantCount ?? 0 }} 人参赛</span>
            </div>
            <div class="info-item" v-if="contest.creator">
              <Icon icon="mdi:account-cog" />
              <span>创建者：{{ contest.creator.username }}</span>
            </div>
          </div>

          <div
            class="hero-actions"
            v-if="contest.status === 'PENDING' || (contest.status === 'RUNNING' && contest.isRegistered) || contest.status === 'ENDED'"
          >
            <a-button
              v-if="contest.status === 'PENDING' && !contest.isRegistered"
              type="primary"
              size="large"
              shape="round"
              class="register-btn hero-action-btn"
              @click="handleRegisterClick"
              :loading="registerLoading"
            >
              <Icon icon="mdi:account-plus" /> 立即报名
            </a-button>
            <a-tag v-else-if="contest.status === 'PENDING'" color="green" size="large" class="registered-tag">
              <Icon icon="mdi:check-circle" /> 已报名
            </a-tag>

            <a-button
              v-if="contest.status === 'RUNNING' && contest.isRegistered"
              type="primary"
              size="large"
              shape="round"
              class="hero-action-btn"
              @click="router.push(`/contest/${contest.id}/ranking`)"
            >
              <Icon icon="mdi:podium-gold" /> 查看排行榜
            </a-button>

            <a-button
              v-if="contest.status === 'ENDED'"
              type="primary"
              size="large"
              shape="round"
              class="hero-action-btn"
              @click="router.push(`/contest/${contest.id}/ranking`)"
            >
              <Icon icon="mdi:podium-gold" /> 查看排行榜
            </a-button>

            <a-button
              v-if="isAdmin && contest.status === 'PENDING'"
              type="outline"
              size="large"
              shape="round"
              class="manage-btn hero-action-btn"
              @click="openQuestionModal"
            >
              <Icon icon="mdi:playlist-edit" /> 管理题目
            </a-button>
          </div>
        </div>
      </div>
    </section>

    <!-- Password Modal -->
    <a-modal v-model:visible="passwordModalVisible" title="输入比赛密码" :footer="false" width="400px" :mask-closable="false">
      <a-form :model="passwordForm" layout="vertical" @submit="doRegister">
        <a-form-item label="比赛需要密码才能报名">
          <a-input-password v-model="passwordForm.password" placeholder="请输入比赛密码" allow-clear />
        </a-form-item>
        <a-button type="primary" html-type="submit" long :loading="registerLoading">确认报名</a-button>
      </a-form>
    </a-modal>

    <!-- Question Management Modal (Admin) -->
    <a-modal v-model:visible="questionModalVisible" title="管理题目" title-align="start" width="680px" :mask-closable="false"
      @ok="handleSaveQuestions" :ok-loading="questionSaving" ok-text="保存" cancel-text="取消">
      <a-form layout="vertical" class="question-form">
        <a-form-item label="选择比赛题目">
          <a-select v-model="selectedQuestionIds" placeholder="选择题目（可多选）" multiple allow-search style="width:100%"
            :filter-option="filterQuestion">
            <a-option v-for="q in allQuestions" :key="q.id" :value="q.id">{{ q.id }}. {{ q.title }}</a-option>
          </a-select>
        </a-form-item>

        <div v-if="selectedQuestionIds.length > 0" class="selected-questions">
          <div class="sq-header">
            <span class="sq-title">已选题目（按选择顺序排列）</span>
            <span class="sq-hint" v-if="contest.type === 'OI'">设置每题满分</span>
          </div>
          <div v-for="(qid, idx) in selectedQuestionIds" :key="qid" class="sq-row">
            <span class="sq-order">{{ String.fromCharCode(65 + idx) }}</span>
            <span class="sq-name">{{ getQuestionTitle(qid) }}</span>
            <a-input-number
              v-if="contest.type === 'OI'"
              :model-value="questionScores[qid] ?? 100"
              @update:model-value="(v: any) => questionScores[qid] = v ?? 100"
              :min="1"
              :max="1000"
              style="width:100px"
              size="mini"
            />
            <a-button type="text" size="mini" status="danger" @click.stop="removeQuestion(qid)">
              <Icon icon="mdi:close" />
            </a-button>
          </div>
        </div>
      </a-form>
    </a-modal>

    <!-- Content Section -->
    <section class="content-section">
      <!-- Description -->
      <div class="card description-card" v-if="contest.description">
        <h3 class="card-title"><Icon icon="mdi:information-outline" /> 比赛说明</h3>
        <div class="description-body">
          <Viewer :value="contest.description || ''" :plugins="plugins" />
        </div>
      </div>

      <!-- Problems Table (RUNNING / ENDED) -->
      <div class="card problems-card" v-if="(contest.status === 'RUNNING' || contest.status === 'ENDED') && contest.questions?.length">
        <h3 class="card-title"><Icon icon="mdi:file-document-multiple" /> 比赛题目</h3>
        <div class="problems-table">
          <div
            v-for="(q, idx) in contest.questions"
            :key="q.questionId"
            class="problem-row"
            :class="{ solved: q.status === 'ACCEPTED', clickable: contest.status === 'RUNNING' && contest.isRegistered }"
            @click="handleProblemClick(q)"
          >
            <span class="problem-order">{{ String.fromCharCode(65 + idx) }}</span>
            <span class="problem-name">{{ q.title }}</span>
            <span class="problem-meta">
              <a-tag :color="diffColor(q.difficulty)" size="small">{{ q.difficulty || '中等' }}</a-tag>
              <span v-if="contest.type === 'OI' && q.score" class="score-badge">{{ q.score }} 分</span>
            </span>
            <span class="problem-status">
              <Icon v-if="q.status === 'ACCEPTED'" icon="mdi:check-circle" class="solved-icon" />
              <Icon v-else-if="contest.status === 'RUNNING'" icon="mdi:chevron-right" class="arrow-icon" />
            </span>
          </div>
        </div>
      </div>

      <!-- My Result (ENDED + registered) -->
      <div class="card result-summary-card" v-if="contest.status === 'ENDED' && contest.isRegistered">
        <h3 class="card-title"><Icon icon="mdi:trophy" /> 我的成绩</h3>
        <template v-if="myRank">
          <div class="result-grid">
            <div class="result-rank-block">
              <div class="rank-num">#{{ myRank.rank }}</div>
              <div class="rank-label">最终排名</div>
            </div>
            <div class="result-stats">
              <span v-if="myRank.solvedCount != null" class="res-stat">
                <Icon icon="mdi:check-circle" class="icon-ok" />
                {{ myRank.solvedCount }} / {{ contest.questions?.length }} 题
              </span>
              <span v-if="myRank.totalScore != null" class="res-stat">
                <Icon icon="mdi:star" class="icon-score" />
                {{ myRank.totalScore }} 分
              </span>
              <span v-if="myRank.penalty != null" class="res-stat">
                <Icon icon="mdi:clock-outline" />
                罚时 {{ formatPenalty(myRank.penalty) }}
              </span>
            </div>
          </div>
          <div class="result-problems" v-if="myRank.problemResults?.length">
            <div v-for="(pr, idx) in myRank.problemResults" :key="idx" class="res-problem-item" :class="{ solved: pr.solved }">
              <span class="rpi-label">{{ String.fromCharCode(65 + idx) }}</span>
              <span class="rpi-status">
                <template v-if="pr.solved">
                  <Icon icon="mdi:check-circle" class="icon-ok" />
                  <span v-if="myRank.solvedCount != null">通过 ({{ pr.tryCount }}次提交)</span>
                  <span v-else>{{ pr.score ?? 0 }} 分</span>
                </template>
                <template v-else-if="(pr.tryCount ?? 0) > 0">
                  <Icon icon="mdi:close-circle" class="icon-fail" />
                  未通过 ({{ pr.tryCount }}次尝试)
                </template>
                <template v-else>
                  <Icon icon="mdi:minus-circle" class="icon-none" />
                  未提交
                </template>
              </span>
            </div>
          </div>
        </template>
        <div v-else-if="myRankLoading" class="result-loading">
          <a-spin :loading="true" :size="20" />
          <span>加载成绩中...</span>
        </div>
        <div v-else class="result-fallback">
          <Icon icon="mdi:podium-gold" class="fallback-icon" />
          <span>暂未获取到个人排名</span>
          <a-button type="primary" size="small" shape="round" @click="router.push(`/contest/${contest.id}/ranking`)">
            查看完整排行榜
          </a-button>
        </div>
      </div>

      <!-- Not Registered Hint (RUNNING) -->
      <div class="card hint-card" v-if="contest.status === 'RUNNING' && !contest.isRegistered">
        <Icon icon="mdi:information-outline" />
        <span>你尚未报名该比赛，无法查看和提交题目</span>
      </div>
    </section>
  </div>

  <a-spin v-else :loading="loading" style="width:100%;min-height:400px;display:flex;justify-content:center;padding-top:120px" />
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Icon } from '@iconify/vue';
import { ContestControllerService, QuestionControllerService } from '../../generated';
import type { ContestDetailVO } from '../../generated/models/ContestDetailVO';
import type { ContestRankingVO } from '../../generated/models/ContestRankingVO';
import type { QuestionVO } from '../../generated/models/QuestionVO';
import { Message } from '@arco-design/web-vue';
import { Viewer } from '@bytemd/vue-next';
import gfm from '@bytemd/plugin-gfm';
import highlight from '@bytemd/plugin-highlight';
import { diffToDuration, formatDateTime, parseDateTime } from '@/lib/datetime';
import { useUserStore } from '@/stores/user';
import 'bytemd/dist/index.css';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const plugins = [gfm(), highlight()];
const loading = ref(false);
const contest = ref<ContestDetailVO | null>(null);
const registerLoading = ref(false);
const passwordModalVisible = ref(false);
const passwordForm = reactive({ password: '' });
const myRank = ref<ContestRankingVO['myRank'] | null>(null);
const myRankLoading = ref(false);
const isAdmin = computed(() => userStore.loginUser?.role === 'admin');

// Question Management
const questionModalVisible = ref(false);
const questionSaving = ref(false);
const allQuestions = ref<QuestionVO[]>([]);
const selectedQuestionIds = ref<number[]>([]);
const questionScores = reactive<Record<number, number>>({});

const getQuestionTitle = (qid: number) => allQuestions.value.find(q => q.id === qid)?.title ?? `题目#${qid}`;

const filterQuestion = (inputValue: string, option: any) => {
  return option.label?.toLowerCase().includes(inputValue.toLowerCase());
};

const openQuestionModal = async () => {
  try {
    let list: QuestionVO[] = [];
    let p = 1;
    while (true) {
      const res = await QuestionControllerService.queryQuestion({ current: p, pageSize: 20 });
      if (res.code === 0 && res.data?.records?.length) {
        list = list.concat(res.data.records);
        if (res.data.records.length < 20 || (res.data.total && list.length >= res.data.total)) break;
        p++;
      } else break;
    }
    allQuestions.value = list;
  } catch (e) { console.error('加载题目列表失败', e); }

  // Pre-fill from existing contest questions
  selectedQuestionIds.value = [];
  Object.keys(questionScores).forEach(k => delete questionScores[Number(k)]);
  if (contest.value?.questions) {
    selectedQuestionIds.value = contest.value.questions.map(q => q.questionId!);
    for (const q of contest.value.questions) {
      if (q.questionId != null && q.score != null) {
        questionScores[q.questionId] = q.score;
      }
    }
  }
  questionModalVisible.value = true;
};

const removeQuestion = (qid: number) => {
  const idx = selectedQuestionIds.value.indexOf(qid);
  if (idx >= 0) selectedQuestionIds.value.splice(idx, 1);
};

const handleSaveQuestions = async () => {
  if (!contest.value?.id) return;
  questionSaving.value = true;
  try {
    const questions = selectedQuestionIds.value.map((qid, idx) => ({
      questionId: qid,
      displayOrder: idx + 1,
      score: contest.value?.type === 'OI' ? (questionScores[qid] ?? 100) : undefined,
    }));
    const res = await ContestControllerService.setQuestions({
      contestId: contest.value.id,
      questions,
    });
    if (res.code === 0) {
      Message.success('题目已更新');
      questionModalVisible.value = false;
      // Reload detail to refresh questions
      const id = Number(route.params.id);
      const detailRes = await ContestControllerService.getContestDetail(id);
      if (detailRes.code === 0 && detailRes.data) contest.value = detailRes.data;
    } else {
      Message.error(res.message || '保存失败');
    }
  } catch (e: any) { Message.error(e.message || '保存失败'); }
  finally { questionSaving.value = false; }
};

const statusLabel = (s: string) => ({ PENDING: '即将开始', RUNNING: '进行中', ENDED: '已结束' }[s] || s);
const formatFull = (t?: string) => formatDateTime(t);
const pad = (n: number) => String(n).padStart(2, '0');
const diffColor = (d?: string) => d === '简单' ? 'green' : d === '中等' ? 'orange' : d === '困难' ? 'red' : 'gray';
const formatPenalty = (seconds?: number) => {
  if (!seconds) return '-';
  const m = Math.floor(seconds / 60);
  const h = Math.floor(m / 60);
  return h > 0 ? `${h}h${m % 60}min` : `${m}min`;
};

// Render description via ByteMD Viewer
// (handled in template)

// Countdown
interface Countdown { days: number; hours: number; minutes: number; seconds: number }
const countdown = ref<Countdown>({ days: 0, hours: 0, minutes: 0, seconds: 0 });
let timer: ReturnType<typeof setInterval> | null = null;

const updateCountdown = () => {
  if (!contest.value) return;
  const targetTime = contest.value.status === 'PENDING' ? contest.value.startTime : contest.value.endTime;
  const target = parseDateTime(targetTime)?.getTime();
  if (!target) {
    countdown.value = { days: 0, hours: 0, minutes: 0, seconds: 0 };
    return;
  }
  countdown.value = diffToDuration(target);
};

const loadDetail = async () => {
  loading.value = true;
  try {
    const id = Number(route.params.id);
    const res = await ContestControllerService.getContestDetail(id);
    if (res.code === 0 && res.data) {
      contest.value = res.data;
      updateCountdown();
      startCountdown();
      // Load personal ranking if contest ended and user is registered
      if (res.data.status === 'ENDED' && res.data.isRegistered) {
        loadMyRank(id);
      }
    }
  } catch (e) { console.error(e); }
  finally { loading.value = false; }
};

const loadMyRank = async (contestId: number) => {
  myRankLoading.value = true;
  try {
    const rankRes = await ContestControllerService.getRanking(contestId, 1, 50);
    if (rankRes.code !== 0 || !rankRes.data) {
      console.warn('getRanking 请求失败: code=%d', rankRes.code);
      return;
    }
    // Prefer myRank from backend
    if (rankRes.data.myRank) {
      myRank.value = rankRes.data.myRank;
      return;
    }
    // Fallback: search rankings list for current user
    const userId = userStore.loginUser?.id;
    if (userId != null && rankRes.data.rankings?.length) {
      const found = rankRes.data.rankings.find(r => r.userId === userId);
      if (found) {
        myRank.value = found;
        return;
      }
    }
    console.warn('无法获取个人排名: myRank为空, userId=%d', userId);
  } catch (e) { console.error('加载个人排名失败:', e); }
  finally { myRankLoading.value = false; }
};

const startCountdown = () => {
  if (timer) clearInterval(timer);
  timer = setInterval(() => { updateCountdown(); }, 1000);
};

const handleRegisterClick = () => {
  if (contest.value?.hasPassword) {
    passwordForm.password = '';
    passwordModalVisible.value = true;
  } else {
    doRegister();
  }
};

const doRegister = async () => {
  registerLoading.value = true;
  try {
    const id = Number(route.params.id);
    const res = await ContestControllerService.register1(id, { password: passwordForm.password || undefined });
    if (res.code === 0) {
      Message.success('报名成功');
      passwordModalVisible.value = false;
      loadDetail();
    } else {
      Message.error(res.message || '报名失败');
    }
  } catch (e: any) { Message.error(e.message || '报名失败'); }
  finally { registerLoading.value = false; }
};

const handleProblemClick = (q: any) => {
  if (contest.value?.status !== 'RUNNING' || !contest.value?.isRegistered) return;
  router.push(`/contest/${contest.value.id}/problem/${q.questionId}`);
};

onMounted(() => loadDetail());
onUnmounted(() => { if (timer) clearInterval(timer); });
</script>

<style scoped>
.contest-detail-page { max-width: 1000px; margin: 0 auto; padding: 24px 20px 60px; }

.hero {
  background:
    radial-gradient(circle at top right, rgba(22, 93, 255, 0.12), transparent 32%),
    radial-gradient(circle at left bottom, rgba(255, 125, 0, 0.1), transparent 30%),
    linear-gradient(180deg, rgba(var(--primary-6), 0.025), transparent 38%),
    var(--color-bg-2);
  border-radius: 24px;
  padding: 22px 24px 24px;
  margin-bottom: 28px;
  border: 1px solid rgba(var(--primary-6), 0.1);
  position: relative;
  overflow: hidden;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.08);
}
.hero::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 4px;
}
.hero::after {
  content: '';
  position: absolute;
  inset: auto -10% -35% auto;
  width: 320px;
  height: 320px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255,255,255,0.14), transparent 68%);
  pointer-events: none;
}
.hero.PENDING::before { background: linear-gradient(90deg, #FF7D00, #F53F3F); }
.hero.RUNNING::before { background: linear-gradient(90deg, #00B42A, #165DFF); }
.hero.ENDED::before { background: #86909C; }

.hero-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 20px;
  align-items: stretch;
  position: relative;
  z-index: 1;
}
.hero-left {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  height: 100%;
}
.hero-back-panel {
  display: flex;
  align-items: center;
  min-height: 52px;
  padding: 0 16px;
  border-radius: 16px;
  background: rgba(255,255,255,0.62);
  border: 1px solid rgba(var(--primary-6), 0.08);
  backdrop-filter: blur(14px);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.45);
}
.back-btn {
  padding: 0;
  color: var(--color-text-3);
  font-weight: 600;
}
.back-btn:hover {
  color: var(--color-text-1);
}
.hero-main {
  display: flex;
  flex-direction: column;
  justify-content: center;
  flex: 1;
  min-width: 0;
  padding: 18px 20px;
  border-radius: 20px;
  background: rgba(255,255,255,0.56);
  border: 1px solid rgba(var(--primary-6), 0.08);
  backdrop-filter: blur(12px);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.45);
}
.hero-badges { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 10px; }
.type-badge {
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.5px;
  backdrop-filter: blur(8px);
}
.type-badge.ACM { background: rgba(22,93,255,0.1); color: #165DFF; }
.type-badge.OI { background: rgba(114,46,209,0.1); color: #722ED1; }
.status-badge {
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  backdrop-filter: blur(8px);
}
.status-badge.PENDING { background: rgba(255,125,0,0.1); color: #FF7D00; }
.status-badge.RUNNING { background: rgba(0,180,42,0.1); color: #00B42A; }
.status-badge.ENDED { background: rgba(134,144,156,0.1); color: #86909C; }

.hero-title {
  font-size: 28px;
  line-height: 1.16;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--color-text-1);
  margin: 0;
  max-width: 760px;
}

.countdown-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
  padding: 10px 14px;
  background: rgba(255,255,255,0.6);
  border: 1px solid rgba(var(--primary-6), 0.08);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.45);
  border-radius: 14px;
  width: fit-content;
  backdrop-filter: blur(14px);
}
.countdown-icon { font-size: 20px; color: rgb(var(--warning-6)); }
.countdown-icon.pulse { animation: pulse 2s infinite; color: rgb(var(--success-6)); }
@keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
.countdown-label { font-size: 13px; color: var(--color-text-3); font-weight: 600; }
.countdown-timer { display: flex; align-items: center; gap: 4px; }
.time-block {
  background: var(--color-bg-2);
  padding: 4px 8px;
  border-radius: 8px;
  font-size: 18px;
  font-weight: 700;
  color: var(--color-text-1);
  font-family: 'DIN Alternate', monospace;
  min-width: 34px;
  text-align: center;
  box-shadow: inset 0 -1px 0 rgba(0,0,0,0.04);
}
.time-block small { font-size: 10px; color: var(--color-text-3); font-weight: 500; margin-left: 2px; }
.time-sep { font-size: 16px; color: var(--color-text-3); font-weight: 700; }

.hero-side {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.hero-info {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px;
  border-radius: 16px;
  background: rgba(255,255,255,0.62);
  border: 1px solid rgba(var(--primary-6), 0.08);
  backdrop-filter: blur(14px);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.45);
}
.info-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--color-text-3);
}
.info-item > :first-child {
  font-size: 18px;
  color: rgb(var(--primary-6));
  margin-top: 1px;
}
.info-item-emphasis {
  color: var(--color-text-2);
  font-weight: 600;
}

.hero-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px;
  border-radius: 16px;
  background: rgba(255,255,255,0.72);
  border: 1px solid rgba(var(--primary-6), 0.08);
  backdrop-filter: blur(16px);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.45);
}
.hero-action-btn {
  width: 100%;
  justify-content: center;
  height: 42px;
  font-size: 14px;
  font-weight: 700;
  box-shadow: 0 10px 20px rgba(var(--primary-6), 0.1);
}
.register-btn { padding: 0 32px; }
.manage-btn {
  border-color: rgba(var(--primary-6), 0.18);
  color: var(--color-text-1);
  background: rgba(var(--primary-6), 0.02);
  box-shadow: none;
}
.registered-tag {
  display: inline-flex;
  justify-content: center;
  width: 100%;
  font-size: 14px;
  font-weight: 700;
  padding: 10px 16px;
  border-radius: 999px;
}

.content-section { display: flex; flex-direction: column; gap: 20px; }
.card {
  background: var(--color-bg-2);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid var(--color-border);
}
.card-title { font-size: 17px; font-weight: 700; color: var(--color-text-1); margin: 0 0 16px; display: flex; align-items: center; gap: 8px; }
.description-body { font-size: 14px; line-height: 1.7; color: var(--color-text-2); }
.description-body :deep(p) { margin: 0 0 8px; }
.description-body :deep(strong) { color: var(--color-text-1); }

.problems-table { display: flex; flex-direction: column; gap: 6px; }
.problem-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 16px;
  border-radius: 10px;
  background: var(--color-fill-1);
  transition: all 0.2s;
}
.problem-row.clickable { cursor: pointer; }
.problem-row.clickable:hover { background: var(--color-fill-2); transform: translateX(4px); }
.problem-row.solved { border-left: 3px solid rgb(var(--success-6)); }
.problem-order {
  width: 32px; height: 32px;
  border-radius: 8px;
  background: var(--color-fill-3);
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 14px; color: var(--color-text-2);
}
.problem-name { flex: 1; font-size: 15px; font-weight: 500; color: var(--color-text-1); }
.problem-meta { display: flex; gap: 8px; align-items: center; }
.score-badge { font-size: 12px; color: rgb(var(--primary-6)); font-weight: 600; background: rgba(var(--primary-6),0.08); padding: 2px 8px; border-radius: 4px; }
.solved-icon { color: rgb(var(--success-6)); font-size: 20px; }
.arrow-icon { color: var(--color-text-4); }

.hint-card {
  display: flex; align-items: center; gap: 10px;
  color: var(--color-text-3); font-size: 14px;
}

.result-summary-card { border-color: rgba(var(--warning-6), 0.2); }
.result-grid {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 16px;
  padding: 16px;
  background: var(--color-fill-1);
  border-radius: 12px;
}
.result-rank-block { text-align: center; min-width: 80px; }
.rank-num {
  font-size: 32px; font-weight: 800;
  font-family: 'DIN Alternate', monospace;
  background: linear-gradient(135deg, #FF7D00, #F53F3F);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.rank-label { font-size: 12px; color: var(--color-text-3); margin-top: 2px; }
.result-stats { display: flex; flex-direction: column; gap: 6px; }
.res-stat { font-size: 14px; display: flex; align-items: center; gap: 6px; color: var(--color-text-2); }
.icon-ok { color: rgb(var(--success-6)); }
.icon-score { color: rgb(var(--warning-6)); }
.icon-fail { color: rgb(var(--danger-6)); }
.icon-none { color: var(--color-text-4); }

.result-problems { display: flex; flex-direction: column; gap: 6px; }
.res-problem-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-radius: 8px;
  background: var(--color-fill-1);
  font-size: 14px;
}
.res-problem-item.solved { border-left: 3px solid rgb(var(--success-6)); }
.rpi-label {
  width: 28px; height: 28px;
  border-radius: 6px;
  background: var(--color-fill-3);
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 13px; color: var(--color-text-2);
}
.rpi-status { display: flex; align-items: center; gap: 6px; color: var(--color-text-2); }

.result-loading {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 20px 0;
  color: var(--color-text-3);
  font-size: 14px;
}
.result-fallback {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 24px 0 8px;
  color: var(--color-text-3);
  font-size: 14px;
}
.fallback-icon {
  font-size: 32px;
  opacity: 0.3;
}

/* Question Management Modal */
.question-form {
  padding: 4px 0;
}
.selected-questions {
  margin-top: 16px;
  background: var(--color-fill-1);
  border-radius: 10px;
  padding: 12px 16px;
}
.sq-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.sq-title { font-size: 13px; font-weight: 600; color: var(--color-text-2); }
.sq-hint { font-size: 12px; color: var(--color-text-4); }
.sq-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  border-bottom: 1px solid var(--color-border);
}
.sq-row:last-child { border-bottom: none; }
.sq-order {
  width: 26px; height: 26px;
  border-radius: 6px;
  background: var(--color-fill-3);
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 12px; color: var(--color-text-2);
  flex-shrink: 0;
}
.sq-name { flex: 1; font-size: 14px; color: var(--color-text-1); }

@media (max-width: 640px) {
  .hero {
    padding: 18px 16px 20px;
    border-radius: 20px;
  }
  .hero-layout {
    grid-template-columns: 1fr;
    gap: 14px;
  }
  .hero-left {
    gap: 12px;
  }
  .hero-back-panel {
    min-height: auto;
    padding: 0 14px;
  }
  .hero-main {
    padding: 16px;
    border-radius: 16px;
  }
  .hero-title { font-size: 22px; }
  .countdown-row {
    width: 100%;
    flex-wrap: wrap;
  }
  .countdown-timer { gap: 2px; }
  .time-block { font-size: 16px; min-width: 28px; padding: 3px 6px; }
  .hero-info,
  .hero-actions {
    padding: 14px;
    border-radius: 16px;
  }
}
</style>
