<template>
  <div class="ranking-page">
    <header class="top-bar">
      <a-button type="text" @click="router.push(`/contest/${contestId}`)">
        <Icon icon="mdi:arrow-left" /> 返回比赛
      </a-button>
      <h1 class="page-title">实时排行榜</h1>
      <a-button type="outline" shape="round" size="small" @click="loadRanking" :loading="loading">
        <Icon icon="mdi:refresh" /> 刷新
      </a-button>
    </header>

    <a-spin :loading="loading" style="width:100%">
      <!-- My Rank -->
      <div class="my-rank-card" v-if="data?.myRank">
        <div class="my-rank-badge">你的排名</div>
        <div class="my-rank-info">
          <span class="my-rank-num">#{{ data.myRank.rank }}</span>
          <span class="my-rank-name">{{ data.myRank.username }}</span>
          <span v-if="data.myRank.solvedCount != null" class="my-rank-stat">
            <Icon icon="mdi:check-circle" class="icon-solved" /> {{ data.myRank.solvedCount }} 题
          </span>
          <span v-if="data.myRank.penalty != null" class="my-rank-stat">
            <Icon icon="mdi:clock-outline" /> {{ formatPenalty(data.myRank.penalty) }}
          </span>
          <span v-if="data.myRank.totalScore != null" class="my-rank-stat">
            <Icon icon="mdi:star" class="icon-score" /> {{ data.myRank.totalScore }} 分
          </span>
        </div>
      </div>

      <!-- Empty -->
      <div v-if="!data?.rankings?.length && !loading" class="empty-state">
        <Icon icon="mdi:trophy-outline" class="empty-icon" />
        <p>暂无排名数据</p>
      </div>

      <!-- Ranking Table -->
      <div class="table-wrapper" v-else>
        <table class="ranking-table">
          <thead>
            <tr>
              <th class="col-rank">#</th>
              <th class="col-user">选手</th>
              <th v-for="i in problemCount" :key="i" class="col-problem">{{ String.fromCharCode(64 + i) }}</th>
              <th v-if="isAcm" class="col-stat">解题数</th>
              <th v-if="isAcm" class="col-stat">罚时</th>
              <th v-if="!isAcm" class="col-stat">总分</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in data?.rankings" :key="item.userId" :class="{ 'my-row': item.userId === data?.myRank?.userId }">
              <td class="col-rank">
                <span class="rank-badge" :class="medalClass(item.rank)">{{ item.rank }}</span>
              </td>
              <td class="col-user">
                <a-avatar :size="28" :style="{ backgroundColor: '#3370ff' }" v-if="item.avatar">
                  <img :src="item.avatar" />
                </a-avatar>
                <span class="username">{{ item.username }}</span>
              </td>
              <td v-for="(pr, pi) in item.problemResults" :key="pi" class="col-problem">
                <div class="problem-cell" :class="{ solved: pr.solved, failed: !pr.solved && (pr.tryCount ?? 0) > 0 }">
                  <template v-if="isAcm">
                    <span class="cell-icon">{{ pr.solved ? '✓' : (pr.tryCount ?? 0) > 0 ? '✗' : '-' }}</span>
                    <span class="cell-detail" v-if="pr.solved || (pr.tryCount ?? 0) > 0">
                      {{ pr.tryCount }}次
                      <span v-if="pr.solved && pr.penaltyTime != null" class="cell-penalty">
                        {{ formatPenalty(pr.penaltyTime) }}
                      </span>
                    </span>
                  </template>
                  <template v-else>
                    <span class="cell-score">{{ pr.score ?? 0 }}</span>
                  </template>
                </div>
              </td>
              <td v-if="isAcm" class="col-stat"><strong>{{ item.solvedCount }}</strong></td>
              <td v-if="isAcm" class="col-stat penalty">{{ item.penalty != null ? formatPenalty(item.penalty) : '-' }}</td>
              <td v-if="!isAcm" class="col-stat score"><strong>{{ item.totalScore }}</strong></td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="pagination-wrapper" v-if="(data?.totalParticipants ?? 0) > pageSize">
        <a-pagination :total="data?.totalParticipants ?? 0" :current="page" :page-size="pageSize"
          show-total @change="onPageChange" />
      </div>
    </a-spin>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Icon } from '@iconify/vue';
import { ContestControllerService } from '../../generated';
import type { ContestRankingVO } from '../../generated/models/ContestRankingVO';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const data = ref<ContestRankingVO | null>(null);
const contestId = Number(route.params.id);
const page = ref(1);
const pageSize = 50;

const isAcm = computed(() => {
  const first = data.value?.rankings?.[0];
  return first?.solvedCount != null;
});

const problemCount = computed(() => data.value?.rankings?.[0]?.problemResults?.length ?? 0);

const formatPenalty = (seconds?: number) => {
  if (!seconds) return '-';
  const m = Math.floor(seconds / 60);
  const h = Math.floor(m / 60);
  return h > 0 ? `${h}:${String(m % 60).padStart(2, '0')}` : `${m}min`;
};

const medalClass = (rank?: number) => {
  if (rank === 1) return 'gold';
  if (rank === 2) return 'silver';
  if (rank === 3) return 'bronze';
  return '';
};

const loadRanking = async () => {
  loading.value = true;
  try {
    const res = await ContestControllerService.getRanking(contestId, page.value, pageSize);
    if (res.code === 0) data.value = res.data ?? null;
  } catch (e) { console.error(e); }
  finally { loading.value = false; }
};

const onPageChange = (p: number) => { page.value = p; loadRanking(); };

onMounted(() => loadRanking());
</script>

<style scoped>
.ranking-page {
  max-width: 1100px;
  margin: 0 auto;
  padding: 24px 20px 60px;
  overflow-x: auto;
}
.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}
.page-title { font-size: 24px; font-weight: 700; color: var(--color-text-1); margin: 0; }

.my-rank-card {
  background: linear-gradient(135deg, rgba(22,93,255,0.08), rgba(114,46,209,0.06));
  border: 1px solid rgba(22,93,255,0.2);
  border-radius: 14px;
  padding: 14px 20px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
}
.my-rank-badge { font-size: 12px; color: rgb(var(--primary-6)); font-weight: 600; }
.my-rank-info { display: flex; align-items: center; gap: 14px; flex: 1; }
.my-rank-num { font-size: 22px; font-weight: 800; color: rgb(var(--primary-6)); font-family: 'DIN Alternate', monospace; }
.my-rank-name { font-size: 15px; font-weight: 600; color: var(--color-text-1); }
.my-rank-stat { font-size: 13px; color: var(--color-text-3); display: flex; align-items: center; gap: 4px; }
.icon-solved { color: rgb(var(--success-6)); }
.icon-score { color: rgb(var(--warning-6)); }

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80px 0;
  color: var(--color-text-4);
}
.empty-icon { font-size: 56px; margin-bottom: 16px; opacity: 0.4; }

.table-wrapper {
  background: var(--color-bg-2);
  border-radius: 16px;
  overflow-x: auto;
  border: 1px solid var(--color-border);
}
.ranking-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  min-width: 700px;
}
.ranking-table th {
  padding: 14px 12px;
  text-align: center;
  font-weight: 600;
  color: var(--color-text-2);
  background: var(--color-fill-1);
  border-bottom: 2px solid var(--color-border);
  white-space: nowrap;
}
.ranking-table td {
  padding: 12px;
  text-align: center;
  border-bottom: 1px solid var(--color-border);
}
.ranking-table tbody tr:hover { background: var(--color-fill-1); }
.ranking-table .my-row { background: rgba(22,93,255,0.04); }

.col-rank { width: 50px; }
.col-user { text-align: left !important; min-width: 140px; }
.col-user > * { vertical-align: middle; }
.username { margin-left: 8px; font-weight: 500; color: var(--color-text-1); }
.col-problem { width: 70px; }
.col-stat { width: 70px; }
.col-stat.penalty { color: var(--color-text-3); font-size: 13px; }
.col-stat.score { color: rgb(var(--primary-6)); }

.rank-badge {
  display: inline-flex;
  width: 30px; height: 30px;
  border-radius: 8px;
  align-items: center; justify-content: center;
  font-weight: 700; font-size: 14px;
  background: var(--color-fill-2);
  color: var(--color-text-2);
}
.rank-badge.gold { background: #FFF7E6; color: #D4A017; }
.rank-badge.silver { background: #F0F0F0; color: #86909C; }
.rank-badge.bronze { background: #FFF0E6; color: #D4760A; }

.problem-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 4px;
  border-radius: 6px;
}
.problem-cell.solved { background: rgba(0,180,42,0.06); }
.problem-cell.failed { background: rgba(245,63,63,0.04); }
.cell-icon { font-weight: 700; font-size: 15px; }
.problem-cell.solved .cell-icon { color: rgb(var(--success-6)); }
.problem-cell.failed .cell-icon { color: rgb(var(--danger-6)); }
.cell-detail { font-size: 10px; color: var(--color-text-3); }
.cell-penalty { display: block; font-size: 10px; color: var(--color-text-4); }
.cell-score { font-weight: 600; font-size: 15px; color: var(--color-text-1); }

.pagination-wrapper { display: flex; justify-content: center; margin-top: 28px; }
</style>
