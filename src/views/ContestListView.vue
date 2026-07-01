<template>
  <div class="contest-list-page">
    <!-- Hero -->
    <section class="hero">
      <h1 class="hero-title">编程竞赛</h1>
      <p class="hero-desc">参与限时编程比赛，与高手一决高下</p>
      <div class="hero-deco"></div>
    </section>

    <!-- Filter Tabs -->
    <section class="filter-section">
      <div class="filter-tabs">
        <div
          v-for="tab in filterTabs"
          :key="tab.value"
          class="filter-tab"
          :class="{ active: activeFilter === tab.value }"
          @click="handleFilterChange(tab.value)"
        >
          <Icon :icon="tab.icon" class="tab-icon" />
          {{ tab.label }}
        </div>
      </div>
      <div class="filter-right">
        <a-select v-model="sortField" placeholder="排序" style="width:130px" @change="handleSortChange">
          <a-option value="startTime">按开始时间</a-option>
          <a-option value="createTime">按创建时间</a-option>
        </a-select>
        <a-select v-model="typeFilter" placeholder="比赛类型" allow-clear style="width:120px" @change="handleFilterChange(activeFilter)">
          <a-option value="">全部类型</a-option>
          <a-option value="ACM">ACM 模式</a-option>
          <a-option value="OI">OI 模式</a-option>
        </a-select>
        <!-- Create button: admin always, normal users need Lv1+ -->
        <a-tooltip v-if="!isAdmin && userLevel < 1" :content="'需要 Lv1 初出茅庐（当前声望 ' + (userStore.loginUser.reputation ?? 0) + '/50）'">
          <a-button type="primary" shape="round" disabled>
            <template #icon><Icon icon="mdi:plus" /></template>
            创建比赛
          </a-button>
        </a-tooltip>
        <a-button v-else type="primary" shape="round" @click="openCreateModal">
          <template #icon><Icon icon="mdi:plus" /></template>
          创建比赛
        </a-button>
      </div>
    </section>

    <!-- Contest Cards -->
    <a-spin :loading="loading" style="width:100%;min-height:300px">
      <div v-if="contests.length === 0 && !loading" class="empty-state">
        <Icon icon="mdi:trophy-outline" class="empty-icon" />
        <p>暂无比赛</p>
      </div>

      <div v-else class="contest-grid">
        <TransitionGroup name="card">
          <div
            v-for="contest in contests"
            :key="contest.id"
            class="contest-card"
            @click="router.push(`/contest/${contest.id}`)"
          >
            <div class="card-badge" :class="contest.status">
              {{ statusLabel(contest.status) }}
            </div>
            <div class="card-type-tag" :class="contest.type">
              {{ contest.type }}
            </div>

            <h3 class="card-title">{{ contest.title }}</h3>
            <p class="card-desc">{{ contest.description?.substring(0, 100) || '暂无描述' }}</p>

            <div class="card-meta">
              <div class="meta-item">
                <Icon icon="mdi:clock-outline" />
                <span>{{ formatTime(contest.startTime) }} ~ {{ formatTimeShort(contest.endTime) }}</span>
              </div>
              <div class="meta-item meta-extras">
                <span v-if="contest.hasPassword" class="meta-tag">
                  <Icon icon="mdi:lock" /> 加密
                </span>
                <span class="meta-tag" v-if="contest.creator">
                  <Icon icon="mdi:account" /> {{ contest.creator.username }}
                </span>
                <span class="meta-tag meta-time" v-if="contest.createTime">
                  <Icon icon="mdi:calendar-plus" /> {{ formatTimeShort(contest.createTime) }}
                </span>
              </div>
            </div>

            <div class="card-footer">
              <div class="footer-stats">
                <span class="stat"><Icon icon="mdi:account-group" /> {{ contest.participantCount ?? 0 }} 人参赛</span>
                <span class="stat"><Icon icon="mdi:file-document-multiple" /> {{ contest.questionCount ?? 0 }} 题</span>
              </div>
              <div class="footer-right">
                <template v-if="isAdmin">
                  <a-button
                    type="text"
                    size="mini"
                    class="footer-action-btn edit-btn"
                    @click.stop="openEditModal(contest)"
                  >
                    <Icon icon="mdi:pencil" />
                  </a-button>
                  <a-button
                    type="text"
                    size="mini"
                    class="footer-action-btn delete-btn"
                    @click.stop="handleDelete(contest)"
                  >
                    <Icon icon="mdi:delete-outline" />
                  </a-button>
                </template>
                <span class="enter-text">
                  {{ contest.status === 'RUNNING' ? '进入比赛' : contest.status === 'PENDING' ? '查看详情' : '查看结果' }}
                  <Icon icon="mdi:arrow-right" />
                </span>
              </div>
            </div>

            <!-- Decorative glow -->
            <div class="card-glow" :class="contest.status"></div>
          </div>
        </TransitionGroup>
      </div>
    </a-spin>

    <div class="pagination-wrapper" v-if="total > pageSize">
      <a-pagination :total="total" :current="page" :page-size="pageSize" show-total @change="onPageChange" />
    </div>

    <!-- Create Contest Modal -->
    <a-modal v-model:visible="createVisible" title="创建比赛" title-align="start" width="680px" :mask-closable="false"
      @ok="handleCreateSubmit" :ok-loading="createLoading" ok-text="立即创建" cancel-text="取消">
      <a-form :model="createForm" layout="vertical" class="contest-form">
        <a-row :gutter="20">
          <a-col :span="16">
            <a-form-item field="title" label="比赛标题" required>
              <a-input v-model="createForm.title" placeholder="请输入比赛标题" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item field="type" label="评分模式" required>
              <a-select v-model="createForm.type" placeholder="选择模式">
                <a-option value="ACM">ACM</a-option>
                <a-option value="OI">OI</a-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>

        <a-form-item field="description" label="比赛说明">
          <a-textarea v-model="createForm.description" placeholder="支持 Markdown 格式" :auto-size="{ minRows: 3, maxRows: 6 }" allow-clear />
        </a-form-item>

        <a-row :gutter="20">
          <a-col :span="12">
            <a-form-item field="startTime" label="开始时间" required>
              <a-date-picker v-model="createForm.startTime" show-time format="YYYY-MM-DD HH:mm" placeholder="选择开始时间" style="width:100%" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item field="endTime" label="结束时间" required>
              <a-date-picker v-model="createForm.endTime" show-time format="YYYY-MM-DD HH:mm" placeholder="选择结束时间" style="width:100%" />
            </a-form-item>
          </a-col>
        </a-row>

        <a-form-item field="password" label="参赛密码">
          <a-input-password v-model="createForm.password" :placeholder="userLevel < 2 ? 'Lv2 以下只能创建私有比赛，请设置参赛密码' : '留空则为公开比赛，填写则为私有比赛'" allow-clear />
        </a-form-item>
        <div v-if="!isAdmin && userLevel < 2" class="level-hint">
          <Icon icon="mdi:information-outline" />
          当前 Lv{{ userLevel }}，创建的比赛将自动设置为私有，需要填写参赛密码
        </div>

        <a-form-item field="questions" label="比赛题目">
          <a-select v-model="createForm.selectedQuestionIds" placeholder="选择题目（可多选）" multiple allow-search style="width:100%"
            :filter-option="filterQuestionOption">
            <a-option v-for="q in availableQuestions" :key="q.id" :value="q.id">{{ q.id }}. {{ q.title }}</a-option>
          </a-select>
        </a-form-item>

        <!-- OI Score Settings -->
        <div v-if="createForm.type === 'OI' && createForm.selectedQuestionIds.length > 0" class="score-section">
          <div class="score-header">
            <span class="score-title">题目分数设置</span>
            <span class="score-hint">设置每题满分（默认100）</span>
          </div>
          <div v-for="(qid, idx) in createForm.selectedQuestionIds" :key="qid" class="score-row">
            <span class="score-order">{{ String.fromCharCode(65 + idx) }}</span>
            <span class="score-name">{{ getCreateQuestionTitle(qid) }}</span>
            <a-input-number
              :model-value="createQuestionScores[qid] ?? 100"
              @update:model-value="(v: any) => createQuestionScores[qid] = v ?? 100"
              :min="1"
              :max="1000"
              style="width:100px"
              size="mini"
            />
          </div>
        </div>
      </a-form>
    </a-modal>

    <!-- Edit Contest Modal -->
    <a-modal v-model:visible="editVisible" title="编辑比赛" title-align="start" width="680px" :mask-closable="false"
      @ok="handleEditSubmit" :ok-loading="editLoading" ok-text="保存修改" cancel-text="取消">
      <a-form :model="editForm" layout="vertical" class="contest-form">
        <a-row :gutter="20">
          <a-col :span="16">
            <a-form-item field="title" label="比赛标题" required>
              <a-input v-model="editForm.title" placeholder="请输入比赛标题" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item field="type" label="评分模式">
              <a-select v-model="editForm.type" disabled>
                <a-option value="ACM">ACM</a-option>
                <a-option value="OI">OI</a-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>

        <a-form-item field="description" label="比赛说明">
          <a-textarea v-model="editForm.description" placeholder="支持 Markdown 格式" :auto-size="{ minRows: 3, maxRows: 6 }" allow-clear />
        </a-form-item>

        <a-row :gutter="20">
          <a-col :span="12">
            <a-form-item field="startTime" label="开始时间" required>
              <a-date-picker v-model="editForm.startTime" :key="'edit-start-' + editRenderKey" show-time format="YYYY-MM-DD HH:mm" placeholder="选择开始时间" style="width:100%" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item field="endTime" label="结束时间" required>
              <a-date-picker v-model="editForm.endTime" :key="'edit-end-' + editRenderKey" show-time format="YYYY-MM-DD HH:mm" placeholder="选择结束时间" style="width:100%" />
            </a-form-item>
          </a-col>
        </a-row>

        <a-form-item field="password" label="参赛密码">
          <a-input-password v-model="editForm.password" placeholder="留空则不修改密码" allow-clear />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { Icon } from '@iconify/vue';
import { ContestControllerService, QuestionControllerService } from '../../generated';
import type { ContestVO } from '../../generated/models/ContestVO';
import type { QuestionVO } from '../../generated/models/QuestionVO';
import { useUserStore } from '@/stores/user';
import { Message, Modal } from '@arco-design/web-vue';

const router = useRouter();
const userStore = useUserStore();
const loading = ref(false);
const contests = ref<ContestVO[]>([]);
const total = ref(0);
const page = ref(1);
const pageSize = 12;
const activeFilter = ref('');
const typeFilter = ref('');
const sortField = ref('startTime');

const isAdmin = computed(() => userStore.loginUser?.role === 'admin');
const userLevel = computed(() => userStore.loginUser?.level ?? 0);

const filterTabs = [
  { label: '全部比赛', value: '', icon: 'mdi:calendar-multiple' },
  { label: '即将开始', value: 'PENDING', icon: 'mdi:clock-outline' },
  { label: '进行中', value: 'RUNNING', icon: 'mdi:play-circle-outline' },
  { label: '已结束', value: 'ENDED', icon: 'mdi:check-circle-outline' },
];

const statusLabel = (s?: string) => {
  switch (s) { case 'PENDING': return '即将开始'; case 'RUNNING': return '进行中'; case 'ENDED': return '已结束'; default: return s; }
};

const formatTime = (t?: string) => t ? t.substring(0, 16).replace('T', ' ') : '-';
const formatTimeShort = (t?: string) => t ? t.substring(5, 16).replace('T', ' ') : '-';

const loadContests = async () => {
  loading.value = true;
  try {
    const res = await ContestControllerService.listContests({
      current: page.value,
      pageSize,
      status: activeFilter.value || undefined,
      type: typeFilter.value || undefined,
      sortField: sortField.value,
      sortOrder: 'descend',
    });
    if (res.code === 0 && res.data) {
      contests.value = res.data.records ?? [];
      total.value = res.data.total ?? 0;
    }
  } catch (e) { console.error(e); }
  finally { loading.value = false; }
};

const handleFilterChange = (val: string) => { activeFilter.value = val; page.value = 1; loadContests(); };
const handleSortChange = () => { page.value = 1; loadContests(); };
const onPageChange = (p: number) => { page.value = p; loadContests(); };

// ============ Create Contest ============
const createVisible = ref(false);
const createLoading = ref(false);
const availableQuestions = ref<QuestionVO[]>([]);
const createForm = reactive({
  title: '',
  type: 'ACM' as string,
  description: '',
  startTime: '',
  endTime: '',
  password: '',
  selectedQuestionIds: [] as number[],
});
const createQuestionScores = reactive<Record<number, number>>({});

const getCreateQuestionTitle = (qid: number) =>
  availableQuestions.value.find(q => q.id === qid)?.title ?? `题目#${qid}`;

const openCreateModal = async () => {
  createForm.title = '';
  createForm.type = 'ACM';
  createForm.description = '';
  createForm.startTime = '';
  createForm.endTime = '';
  createForm.password = '';
  createForm.selectedQuestionIds = [];
  Object.keys(createQuestionScores).forEach(k => delete createQuestionScores[Number(k)]);
  try {
    let allQuestions: QuestionVO[] = [];
    let page = 1;
    while (true) {
      const res = await QuestionControllerService.queryQuestion({ current: page, pageSize: 20 });
      if (res.code === 0 && res.data?.records?.length) {
        allQuestions = allQuestions.concat(res.data.records);
        if ((res.data.records.length < 20) || (res.data.total && allQuestions.length >= res.data.total)) break;
        page++;
      } else {
        break;
      }
    }
    availableQuestions.value = allQuestions;
  } catch (e) { console.error('加载题目列表失败', e); }
  createVisible.value = true;
};

const filterQuestionOption = (inputValue: string, option: any) => {
  return option.label?.toLowerCase().includes(inputValue.toLowerCase());
};

const toIsoWithOffset = (val: string) => {
  const t = val.replace(' ', 'T');
  const parts = t.split(':');
  const normalized = parts.length >= 3 ? t : t + ':00';
  return normalized + '+08:00';
};

const toIsoFromDate = (d: Date) => {
  const pad2 = (n: number) => String(n).padStart(2, '0');
  const y = d.getFullYear();
  const m = pad2(d.getMonth() + 1);
  const day = pad2(d.getDate());
  const h = pad2(d.getHours());
  const min = pad2(d.getMinutes());
  return `${y}-${m}-${day}T${h}:${min}:00+08:00`;
};

const handleCreateSubmit = async () => {
  if (!createForm.title || !createForm.type || !createForm.startTime || !createForm.endTime) {
    Message.warning('请填写必填字段');
    return;
  }
  // Enforce password for Lv1 users
  if (!isAdmin.value && userLevel.value < 2 && !createForm.password) {
    Message.warning('当前等级只能创建私有比赛，请设置参赛密码');
    return;
  }
  createLoading.value = true;
  try {
    const questions = createForm.selectedQuestionIds.map((qid, idx) => ({
      questionId: qid,
      displayOrder: idx + 1,
      score: createForm.type === 'OI' ? (createQuestionScores[qid] ?? 100) : undefined,
    }));
    const res = await ContestControllerService.createContest({
      title: createForm.title,
      type: createForm.type,
      description: createForm.description || undefined,
      startTime: toIsoWithOffset(createForm.startTime),
      endTime: toIsoWithOffset(createForm.endTime),
      password: createForm.password || undefined,
      questions: questions.length > 0 ? questions : undefined,
    });
    if (res.code === 0) {
      Message.success('比赛创建成功');
      createVisible.value = false;
      loadContests();
    } else {
      Message.error(res.message || '创建失败');
    }
  } catch (e: any) { Message.error(e.message || '创建失败'); }
  finally { createLoading.value = false; }
};

// ============ Edit Contest ============
const editVisible = ref(false);
const editLoading = ref(false);
const editRenderKey = ref(0);
const editingContestId = ref<number | null>(null);
const editForm = reactive({
  title: '',
  type: '',
  description: '',
  startTime: '',
  endTime: '',
  password: '',
});

const openEditModal = (contest: ContestVO) => {
  editingContestId.value = contest.id!;
  editForm.title = contest.title ?? '';
  editForm.type = contest.type ?? 'ACM';
  editForm.description = contest.description ?? '';
  // Use Date objects for Arco DatePicker — parse from ISO string
  editForm.startTime = contest.startTime ? new Date(contest.startTime) : ('' as any);
  editForm.endTime = contest.endTime ? new Date(contest.endTime) : ('' as any);
  editForm.password = '';
  editRenderKey.value++;
  editVisible.value = true;
};

const handleEditSubmit = async () => {
  if (!editForm.title || !editForm.startTime || !editForm.endTime) {
    Message.warning('请填写必填字段');
    return;
  }
  const startStr = editForm.startTime instanceof Date ? toIsoFromDate(editForm.startTime) : editForm.startTime;
  const endStr = editForm.endTime instanceof Date ? toIsoFromDate(editForm.endTime) : editForm.endTime;
  if (!startStr || !endStr) {
    Message.warning('请选择比赛时间');
    return;
  }
  if (editingContestId.value == null) return;
  editLoading.value = true;
  try {
    const body: Record<string, any> = {
      id: editingContestId.value,
      title: editForm.title,
      description: editForm.description || '',
      startTime: startStr,
      endTime: endStr,
    };
    // Only send password if user explicitly entered one
    if (editForm.password) {
      body.password = editForm.password;
    }
    const res = await ContestControllerService.updateContest(body as any);
    if (res.code === 0) {
      Message.success('修改保存成功');
      editVisible.value = false;
      loadContests();
    } else {
      Message.error(res.message || '修改失败');
    }
  } catch (e: any) { Message.error(e.message || '修改失败'); }
  finally { editLoading.value = false; }
};

// ============ Delete Contest ============
const handleDelete = (contest: ContestVO) => {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除比赛「${contest.title}」吗？此操作不可恢复，将同时清理所有报名和排名数据。`,
    okText: '确认删除',
    cancelText: '取消',
    okButtonProps: { status: 'danger' },
    onOk: async () => {
      try {
        const res = await ContestControllerService.deleteContest({ id: contest.id });
        if (res.code === 0) {
          Message.success('比赛已删除');
          loadContests();
        } else {
          Message.error(res.message || '删除失败');
        }
      } catch (e: any) { Message.error(e.message || '删除失败'); }
    },
  });
};

onMounted(() => loadContests());
</script>

<style scoped>
.contest-list-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 20px 60px;
}
.hero {
  text-align: center;
  margin-bottom: 36px;
  position: relative;
}
.hero-title {
  font-size: 36px;
  font-weight: 800;
  background: linear-gradient(135deg, #165DFF, #722ED1);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
}
.hero-desc { color: var(--color-text-3); margin: 8px 0 0; font-size: 15px; }
.hero-deco {
  width: 120px; height: 4px;
  background: linear-gradient(90deg, #165DFF, #722ED1);
  border-radius: 2px; margin: 16px auto 0;
}

.filter-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;
  flex-wrap: wrap;
  gap: 16px;
}
.filter-tabs {
  display: flex;
  gap: 6px;
  background: var(--color-fill-2);
  padding: 4px;
  border-radius: 12px;
}
.filter-tab {
  padding: 8px 20px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  color: var(--color-text-2);
  display: flex;
  align-items: center;
  gap: 6px;
}
.filter-tab:hover { color: var(--color-text-1); background: var(--color-fill-3); }
.filter-tab.active { background: var(--color-bg-2); color: rgb(var(--primary-6)); box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.tab-icon { font-size: 16px; }
.filter-right { display: flex; gap: 10px; align-items: center; }

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80px 0;
  color: var(--color-text-4);
}
.empty-icon { font-size: 56px; margin-bottom: 16px; opacity: 0.4; }

.contest-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}
.contest-card {
  background: var(--color-bg-2);
  border-radius: 16px;
  padding: 24px;
  position: relative;
  overflow: hidden;
  cursor: pointer;
  border: 1px solid var(--color-border);
  transition: all 0.3s cubic-bezier(0.4,0,0.2,1);
}
.contest-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 28px rgba(0,0,0,0.08);
  border-color: rgba(var(--primary-6), 0.3);
}
.card-badge {
  position: absolute;
  top: 16px;
  right: 16px;
  padding: 3px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}
.card-badge.PENDING { background: rgba(var(--warning-6), 0.1); color: rgb(var(--warning-6)); }
.card-badge.RUNNING { background: rgba(var(--success-6), 0.1); color: rgb(var(--success-6)); }
.card-badge.ENDED { background: rgba(134,144,156, 0.1); color: #86909C; }
.card-type-tag {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.5px;
  margin-bottom: 12px;
}
.card-type-tag.ACM { background: rgba(22,93,255,0.1); color: #165DFF; }
.card-type-tag.OI { background: rgba(114,46,209,0.1); color: #722ED1; }

.card-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--color-text-1);
  margin: 0 0 8px;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  padding-right: 70px;
}
.card-desc {
  font-size: 13px;
  color: var(--color-text-3);
  margin: 0 0 16px;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.card-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 16px;
}
.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--color-text-3);
}
.meta-extras {
  gap: 10px;
  flex-wrap: wrap;
}
.meta-tag {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 12px;
  color: var(--color-text-4);
}
.meta-time { font-size: 11px; }
.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 14px;
  border-top: 1px solid var(--color-border);
}
.footer-stats {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: var(--color-text-3);
}
.stat { display: flex; align-items: center; gap: 4px; }
.footer-right {
  display: flex;
  align-items: center;
  gap: 4px;
}
.footer-action-btn {
  width: 26px;
  height: 26px;
  padding: 0;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: var(--color-text-3);
  transition: all 0.15s;
}
.footer-action-btn.edit-btn:hover { color: rgb(var(--primary-6)); background: rgba(var(--primary-6), 0.1); }
.footer-action-btn.delete-btn:hover { color: rgb(var(--danger-6)); background: rgba(var(--danger-6), 0.1); }
.enter-text {
  font-size: 13px;
  font-weight: 600;
  color: rgb(var(--primary-6));
  display: flex;
  align-items: center;
  gap: 4px;
}
.card-glow {
  position: absolute;
  top: -30px;
  right: -30px;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  opacity: 0.04;
  filter: blur(20px);
  pointer-events: none;
}
.card-glow.RUNNING { background: rgb(var(--success-6)); }
.card-glow.PENDING { background: rgb(var(--warning-6)); }
.card-glow.ENDED { background: #86909C; }

.pagination-wrapper { display: flex; justify-content: center; margin-top: 40px; }

.card-move, .card-enter-active, .card-leave-active { transition: all 0.4s ease; }
.card-enter-from, .card-leave-to { opacity: 0; transform: translateY(20px); }

.contest-form {
  padding: 4px 0;
}

/* OI Score Section */
.score-section {
  margin-top: 4px;
  background: var(--color-fill-1);
  border-radius: 10px;
  padding: 12px 16px;
}
.score-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.score-title { font-size: 13px; font-weight: 600; color: var(--color-text-2); }
.score-hint { font-size: 12px; color: var(--color-text-4); }
.score-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  border-bottom: 1px solid var(--color-border);
}
.score-row:last-child { border-bottom: none; }
.score-order {
  width: 26px; height: 26px;
  border-radius: 6px;
  background: var(--color-fill-3);
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 12px; color: var(--color-text-2);
  flex-shrink: 0;
}
.score-name { flex: 1; font-size: 14px; color: var(--color-text-1); }

.level-hint {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: rgba(var(--warning-6), 1);
  background: rgba(var(--warning-6), 0.06);
  padding: 8px 12px;
  border-radius: 8px;
  margin-bottom: 16px;
}

@media (max-width: 1024px) { .contest-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 640px) { .contest-grid { grid-template-columns: 1fr; } }
</style>
