<template>
  <div id="questionSolveView" :class="{ 'dragging': isDragging }">
    <a-split 
      direction="horizontal" 
      :min="splitSize <= 0 ? 0 : '360px'" 
      :max="0.8" 
      v-model:size="splitSize" 
      style="height: 100%"
      @move-start="handleMoveStart"
      @move-end="handleMoveEnd"
    >
      <template #resize-trigger>
        <div class="custom-split-trigger"></div>
      </template>
      
      <template #first>
        <div class="left-panel" v-show="splitSize > 0">
          <!-- Top Header in Left Panel -->
          <div class="panel-header">
            <div class="header-left">
              <a-button type="text" shape="circle" class="nav-btn" @click="goBack">
                <Icon icon="mdi:arrow-left" />
              </a-button>
              <div class="title-wrapper">
                <h2 class="problem-title" v-if="question">
                  <span class="id-prefix">{{ question.id }}.</span> {{ question.title }}
                </h2>
                <a-tag v-if="question" :color="difficultyColor(question.difficulty)" size="small" bordered class="difficulty-badge">
                  {{ question.difficulty }}
                </a-tag>
              </div>
            </div>
            <div class="header-right">
              <a-space size="small">
                <a-button type="primary" status="success" shape="round" size="small" class="action-btn-primary" @click="doRun" :loading="running">
                  <template #icon><Icon icon="mdi:play" /></template>
                  运行
                </a-button>
                <a-button type="primary" shape="round" size="small" class="action-btn-primary" @click="doSubmit" :loading="submitting">
                  <template #icon><Icon icon="mdi:cloud-upload" /></template>
                  提交
                </a-button>
              </a-space>
            </div>
          </div>

          <!-- Tabs -->
          <div class="panel-tabs">
            <a-tabs default-active-key="1" type="text" class="modern-tabs" @change="onTabChange">
              <a-tab-pane key="1">
                <template #title><span class="tab-label"><Icon icon="mdi:file-document-outline" /> 题目描述</span></template>
                <div class="problem-content custom-scroll">
                  <div class="problem-tags" v-if="question">
                    <a-tag 
                      v-for="tag in question.tags" 
                      :key="tag" 
                      color="gray" 
                      class="tag-item"
                    >
                      {{ tag }}
                    </a-tag>
                  </div>
                  
                  <div class="markdown-body">
                    <Viewer :value="question?.content || ''" :plugins="plugins" />
                  </div>
                </div>
              </a-tab-pane>
              <a-tab-pane key="2">
                <template #title><span class="tab-label"><Icon icon="mdi:lightbulb-outline" /> 题解</span></template>
                <div class="tab-list-content custom-scroll">
                  <a-spin :loading="solutionsLoading" style="width:100%">
                    <div v-if="solutions.length === 0 && !solutionsLoading" class="empty-placeholder">
                      <Icon icon="mdi:file-find-outline" class="empty-icon" />
                      <p>暂无题解</p>
                    </div>
                    <div v-else class="solution-list">
                      <template v-for="s in solutions" :key="s.id">
                        <div class="solution-item" :class="{ expanded: expandedSolutionId === s.id }" @click="toggleSolutionDetail(s.id!)">
                          <div class="sol-header">
                            <div class="sol-title-wrap">
                              <span class="sol-badge">题解</span>
                              <span class="sol-title">{{ s.title }}</span>
                            </div>
                            <div class="sol-actions">
                              <span class="sol-thumb"><Icon icon="mdi:thumb-up-outline" /> {{ s.thumbNum ?? 0 }}</span>
                              <span class="sol-toggle">
                                <Icon :icon="expandedSolutionId === s.id ? 'mdi:chevron-up' : 'mdi:chevron-down'" class="sol-expand-icon" />
                              </span>
                            </div>
                          </div>
                          <div class="sol-meta">
                            <span class="sol-author"><Icon icon="mdi:account-circle-outline" /> {{ s.userVO?.username ?? '匿名' }}</span>
                            <span class="sol-time"><Icon icon="mdi:clock-time-four-outline" /> {{ formatSolveTime(s.createTime) }}</span>
                          </div>
                          <!-- Inline expanded detail -->
                          <div v-if="expandedSolutionId === s.id" class="sol-expand" @click.stop>
                            <a-spin :loading="solutionDetailLoading" style="width:100%;min-height:80px">
                              <div v-if="solutionDetail" class="sol-detail-body">
                                <div class="sd-toolbar">
                                  <span class="sd-label">
                                    <Icon icon="mdi:text-box-search-outline" />
                                    题解正文
                                  </span>
                                </div>
                                <div class="sd-content">
                                  <Viewer :value="solutionDetail.content || ''" :plugins="plugins" />
                                </div>
                              </div>
                            </a-spin>
                          </div>
                        </div>
                      </template>
                    </div>
                  </a-spin>
                </div>
              </a-tab-pane>
              <a-tab-pane key="3">
                <template #title><span class="tab-label"><Icon icon="mdi:history" /> 提交记录</span></template>
                <div class="tab-list-content custom-scroll">
                  <a-spin :loading="submissionsLoading" style="width:100%">
                    <div v-if="submissionList.length === 0 && !submissionsLoading" class="empty-placeholder">
                      <Icon icon="mdi:history" class="empty-icon" />
                      <p>暂无提交记录</p>
                    </div>
                    <div v-else class="submission-list">
                      <template v-for="s in submissionList" :key="s.id">
                        <div class="submission-item" :class="{ expanded: expandedSubId === s.id }" @click="toggleSubDetail(s)">
                          <div class="sub-top">
                            <div class="sub-main">
                              <div class="sub-left">
                                <span class="sub-badge">提交</span>
                                <span class="sub-status" :class="subStatusClass(s.status)">{{ statusLabel(s.status) }}</span>
                              </div>
                              <div class="sub-meta">
                                <span class="sub-lang"><Icon icon="mdi:code-tags" /> {{ s.language }}</span>
                                <span class="sub-date"><Icon icon="mdi:clock-time-four-outline" /> {{ formatSolveTime(s.createTime) }}</span>
                              </div>
                            </div>
                            <div class="sub-right">
                              <span class="sub-metric" v-if="s.judgeInfo?.timeUsed">
                                <Icon icon="mdi:timer-sand" />
                                {{ s.judgeInfo.timeUsed }}ms
                              </span>
                              <span class="sub-metric" v-if="s.judgeInfo?.memoryUsed">
                                <Icon icon="mdi:memory" />
                                {{ formatMem(s.judgeInfo.memoryUsed) }}
                              </span>
                              <span class="sub-toggle">
                                <Icon :icon="expandedSubId === s.id ? 'mdi:chevron-up' : 'mdi:chevron-down'" class="sub-expand-icon" />
                              </span>
                            </div>
                          </div>
                          <!-- Expanded Detail -->
                          <div v-if="expandedSubId === s.id" class="sub-detail" @click.stop>
                            <div class="sub-detail-shell">
                            <div class="sub-detail-head">
                              <span class="sub-detail-label">
                                <Icon icon="mdi:file-chart-outline" />
                                评测详情
                              </span>
                            </div>
                            <div class="sub-detail-stats">
                              <div class="sub-stat">
                                <span class="sub-stat-label">状态</span>
                                <span class="sub-stat-value" :class="subStatusClass(s.status)">{{ statusLabel(s.status) }}</span>
                              </div>
                              <div class="sub-stat">
                                <span class="sub-stat-label">耗时</span>
                                <span class="sub-stat-value">{{ s.judgeInfo?.timeUsed ?? '-' }}ms</span>
                              </div>
                              <div class="sub-stat">
                                <span class="sub-stat-label">内存</span>
                                <span class="sub-stat-value">{{ formatMem(s.judgeInfo?.memoryUsed) }}</span>
                              </div>
                              <div class="sub-stat">
                                <span class="sub-stat-label">语言</span>
                                <span class="sub-stat-value">{{ s.language }}</span>
                              </div>
                            </div>
                            <!-- Error message -->
                            <div v-if="s.judgeInfo?.message && s.status !== 2" class="sub-error-msg">
                              <Icon icon="mdi:alert-circle-outline" />
                              <div class="sub-error-content">
                                <span class="sub-error-title">评测信息</span>
                                <span>{{ s.judgeInfo.message }}</span>
                              </div>
                            </div>
                            <!-- Test case results -->
                            <div v-if="s.judgeInfo?.testCaseResults?.length" class="sub-testcases">
                              <div class="stc-title">
                                <Icon icon="mdi:test-tube" />
                                测试用例
                              </div>
                              <div v-for="(tc, idx) in s.judgeInfo.testCaseResults" :key="idx" class="stc-row" :class="{ passed: tc.status === 'Accepted', failed: tc.status !== 'Accepted' }">
                                <span class="stc-idx">#{{ idx + 1 }}</span>
                                <span class="stc-status">
                                  <Icon :icon="tc.status === 'Accepted' ? 'mdi:check-circle' : 'mdi:close-circle'" />
                                  {{ tc.status }}
                                </span>
                                <span class="stc-time" v-if="tc.timeUsed">{{ tc.timeUsed }}ms</span>
                              </div>
                            </div>
                            <!-- Code toggle -->
                            <div class="sub-code-toggle" @click="showSubCode = !showSubCode">
                              <span class="sub-code-toggle-label">
                                <Icon icon="mdi:code-braces" />
                                {{ showSubCode ? '收起代码' : '查看代码' }}
                              </span>
                              <Icon :icon="showSubCode ? 'mdi:chevron-up' : 'mdi:chevron-down'" />
                            </div>
                            <div v-if="showSubCode" class="sub-code-block">
                              <pre><code>{{ s.code }}</code></pre>
                            </div>
                            </div>
                          </div>
                        </div>
                      </template>
                    </div>
                  </a-spin>
                </div>
              </a-tab-pane>
            </a-tabs>
          </div>
        </div>
      </template>
      
      <template #second>
        <div class="right-panel">
          <!-- Editor Header -->
          <div class="editor-header">
            <div class="lang-select-wrapper">
              <a-select v-model="language" size="small" class="lang-select" :trigger-props="{ autoFitPopupMinWidth: true }">
                <template #prefix><Icon icon="mdi:code-tags" /></template>
                <a-option value="java">Java</a-option>
                <a-option value="cpp">C++</a-option>
                <a-option value="python">Python</a-option>
              </a-select>
              
              <transition name="fade">
                <div class="collapsed-actions" v-if="splitSize === 0">
                  <div class="divider-vertical"></div>
                  <a-space size="small">
                    <a-button type="text" status="success" size="small" @click="doRun" :loading="running">
                      <template #icon><Icon icon="mdi:play" /></template>
                    </a-button>
                    <a-button type="text" status="primary" size="small" @click="doSubmit">
                      <template #icon><Icon icon="mdi:cloud-upload" /></template>
                    </a-button>
                  </a-space>
                </div>
              </transition>
            </div>

            <div class="editor-actions">
              <a-tooltip content="重置代码" position="bottom">
                <a-button type="text" shape="circle" size="small" class="icon-btn">
                  <Icon icon="mdi:refresh" />
                </a-button>
              </a-tooltip>
              <a-tooltip content="编辑器设置" position="bottom">
                <a-button type="text" shape="circle" size="small" class="icon-btn">
                  <Icon icon="mdi:cog-outline" />
                </a-button>
              </a-tooltip>
              
              <div class="divider-vertical"></div>
              
              <a-tooltip :content="splitSize === 0 ? '展开题目' : '收起题目'" position="bottom">
                <a-button 
                  type="text" 
                  shape="circle" 
                  size="small" 
                  class="icon-btn toggle-btn"
                  @click="toggleSidebar"
                >
                  <Icon 
                    icon="mdi:dock-left" 
                    :style="{ transform: splitSize > 0 ? 'rotate(180deg)' : 'none' }" 
                  />
                </a-button>
              </a-tooltip>
            </div>
          </div>

          <!-- Code Editor -->
          <div class="editor-main">
            <CodeEditor 
              :value="code" 
              :language="language" 
              :theme="editorTheme"
              :handle-change="onCodeChange" 
            />
          </div>

          <!-- Console -->
          <div class="console-panel" :class="{ 'is-expanded': isConsoleExpanded }">
            <div class="console-header" @click="toggleConsole">
              <div class="console-title">
                <Icon icon="mdi:console" /> 控制台
              </div>
              <div class="console-actions">
                <Icon :icon="isConsoleExpanded ? 'mdi:chevron-down' : 'mdi:chevron-up'" />
              </div>
            </div>
            
            <div class="console-body" v-show="isConsoleExpanded">
              <a-tabs type="text" size="small" class="console-tabs" v-model:active-key="consoleActiveTab">
                <a-tab-pane key="case" title="测试用例">
                  <div class="console-content custom-scroll">
                    <div class="input-label">输入</div>
                    <a-textarea 
                      v-model="inputCase" 
                      :auto-size="{ minRows: 3, maxRows: 6 }"
                      class="console-input"
                      placeholder="请输入测试用例..."
                    />
                  </div>
                </a-tab-pane>
                <a-tab-pane key="result" title="执行结果">
                  <div class="console-content custom-scroll">
                    <div v-if="!executionResult" class="empty-result">
                      <Icon icon="mdi:play-circle-outline" size="24" />
                      <span>点击“运行”查看结果</span>
                    </div>
                    <div v-else class="result-box">
                      <pre>{{ executionResult }}</pre>
                    </div>
                  </div>
                </a-tab-pane>
              </a-tabs>
            </div>
          </div>
        </div>
      </template>
    </a-split>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Icon } from '@iconify/vue';
import CodeEditor from '@/components/CodeEditor.vue';
import { Viewer } from '@bytemd/vue-next';
import gfm from '@bytemd/plugin-gfm';
import highlight from '@bytemd/plugin-highlight';
import { QuestionControllerService, QuestionTemplateControllerService, QuestionSubmitControllerService, QuestionSolutionControllerService, CodeRunControllerService, type QuestionVO } from '../../generated';
import type { QuestionSubmitVO } from '../../generated/models/QuestionSubmitVO';
import type { QuestionSolutionVO } from '../../generated/models/QuestionSolutionVO';
import { Message } from '@arco-design/web-vue';
import { useAppStore } from "@/stores/app";
import { useUserStore } from '@/stores/user';
import { storeToRefs } from "pinia";

const router = useRouter();
const route = useRoute();
const appStore = useAppStore();
const userStore = useUserStore();
const { theme } = storeToRefs(appStore);
const splitSize = ref(0.5);
const isDragging = ref(false);
const isConsoleExpanded = ref(true);

const editorTheme = computed(() => {
  return theme.value === 'light' ? 'vs' : 'vs-dark';
});

const handleMoveStart = () => {
  isDragging.value = true;
};

const handleMoveEnd = () => {
  isDragging.value = false;
};

const toggleSidebar = () => {
  if (splitSize.value > 0) {
    splitSize.value = 0;
  } else {
    splitSize.value = 0.5;
  }
};

const toggleConsole = () => {
  isConsoleExpanded.value = !isConsoleExpanded.value;
};

const goBack = () => {
  router.push('/questions');
};

const DEFAULT_CODE = 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello World");\n    }\n}';
const language = ref('java');
const code = ref(DEFAULT_CODE);
const inputCase = ref('');
const executionResult = ref('');
const consoleActiveTab = ref('case');
const question = ref<QuestionVO>();
const plugins = [gfm(), highlight()];

const difficultyColor = (diff?: string) => {
  switch(diff) {
    case '简单': return 'green';
    case '中等': return 'orange';
    case '困难': return 'red';
    default: return 'gray';
  }
};

const loadData = async () => {
  const id = route.params.id;
  if (!id) return;
  
  try {
    const res = await QuestionControllerService.queryQuestionVoById(Number(id));
    if (res.code === 0) {
      question.value = res.data;
      if (question.value && typeof question.value.tags === 'string') {
        try {
          question.value.tags = JSON.parse(question.value.tags);
        } catch (e) {
          console.error("Parse tags failed", e);
          question.value.tags = [];
        }
      }
      if (res.data?.judgeCase && res.data.judgeCase.length > 0) {
          try {
             const cases = typeof res.data.judgeCase === 'string' 
                ? JSON.parse(res.data.judgeCase) 
                : res.data.judgeCase;
             if (Array.isArray(cases) && cases.length > 0) {
                inputCase.value = cases[0].input;
             }
          } catch (e) {
             console.error("Parse cases failed", e);
          }
      }
    } else {
      if (res.message?.includes('Authorization') || res.code === 40100 || res.code === 40101) {
        Message.error('用户未登录，请先登录');
      } else {
        Message.error('加载题目失败：' + res.message);
      }
    }
  } catch (e: any) {
    if (e.message?.includes('Authorization') || e.code === 40100 || e.code === 40101 || e.response?.data?.code === 40100) {
      Message.error('用户未登录，请先登录');
    } else {
      Message.error('加载题目失败：' + e.message);
    }
  }
};

const loadQuestionTemplate = async () => {
  const id = route.params.id;
  if (!id) return;
  
  try {
    const res = await QuestionTemplateControllerService.getQuestionTemplate(Number(id), language.value);
    if (res.code === 0) {
      if (res.data && res.data.code) {
        code.value = res.data.code;
      } else {
        code.value = DEFAULT_CODE;
      }
    } else {
      Message.warning('加载代码模板失败：' + res.message);
      code.value = DEFAULT_CODE;
    }
  } catch (e: any) {
    Message.error('加载代码模板异常：' + e.message);
    code.value = DEFAULT_CODE;
  }
};

watch(language, () => {
  loadQuestionTemplate();
});

const onCodeChange = (v: string) => {
  code.value = v;
};

const running = ref(false);

const doRun = async () => {
  if (!isConsoleExpanded.value) isConsoleExpanded.value = true;
  consoleActiveTab.value = 'result';
  if (!code.value || code.value.trim() === '') {
    Message.warning('请先编写代码');
    return;
  }
  running.value = true;
  executionResult.value = '';
  try {
    const res = await CodeRunControllerService.doRun({
      questionId: question.value?.id,
      language: language.value,
      sourceCode: code.value,
      inputCase: inputCase.value,
    });
    if (res.code === 0 && res.data) {
      const d = res.data;
      const statusText = runStatusLabel(d.status);
      const timeStr = d.timeUsed != null ? `${d.timeUsed}ms` : '-';
      const memStr = formatMem(d.memoryUsed);
      let text = `状态: ${statusText}\n耗时: ${timeStr} | 内存: ${memStr}`;
      if (d.output) {
        text += `\n\n输出:\n${d.output}`;
      }
      if (d.message) {
        text += `\n\n信息:\n${d.message}`;
      }
      executionResult.value = text;
    } else {
      executionResult.value = '运行失败：' + (res.message || '未知错误');
    }
  } catch (e: any) {
    if (e.response?.data?.code === 40100 || e.response?.data?.code === 40101 || e.response?.data?.code === 40102) {
      executionResult.value = '运行失败：请先登录';
    } else {
      executionResult.value = '运行失败：' + (e.response?.data?.message || e.message || '网络错误，请稍后重试');
    }
  } finally {
    running.value = false;
  }
};

const runStatusLabel = (s?: string) => {
  const map: Record<string, string> = {
    'ACCEPTED': '运行成功',
    'COMPILATION_ERROR': '编译错误',
    'RUNTIME_ERROR': '运行错误',
    'TIME_LIMIT_EXCEEDED': '运行超时',
    'MEMORY_LIMIT_EXCEEDED': '内存超限',
    'SYSTEM_ERROR': '系统错误',
  };
  return map[s ?? ''] || s || '未知';
};

const submitting = ref(false);
const submitResult = ref<QuestionSubmitVO | null>(null);
let pollTimer: ReturnType<typeof setTimeout> | null = null;

const MAX_POLL = 30;
const POLL_START = 1500;
const POLL_BACKOFF = 500;
const POLL_MAX = 5000;

const statusLabel = (s?: number) => {
  const map: Record<number, string> = { 0: 'Pending', 1: 'Judging', 2: 'Accepted', 3: 'Wrong Answer', 4: 'TLE', 5: 'MLE', 6: 'Runtime Error', 7: 'Compile Error', 8: 'System Error' };
  return map[s ?? 0] || 'Unknown';
};

const doSubmit = async () => {
  if (!question.value?.id) return;
  submitResult.value = null;
  if (!isConsoleExpanded.value) isConsoleExpanded.value = true;

  submitting.value = true;
  try {
    const res = await QuestionSubmitControllerService.doQuestionSubmit({
      questionId: question.value.id,
      language: language.value,
      code: code.value,
    });
    if (res.code === 0 && res.data) {
      executionResult.value = '提交成功，正在判题...';
      pollResult(question.value.id);
    } else {
      Message.error('提交失败：' + res.message);
    }
  } catch (e: any) {
    Message.error('提交异常：' + e.message);
  } finally {
    submitting.value = false;
  }
};

const pollResult = (qid: number) => {
  if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
  let retries = 0;
  const uid = userStore.loginUser?.id;

  const check = async () => {
    if (retries >= MAX_POLL) {
      executionResult.value = '判题超时，请在提交记录中查看结果';
      return;
    }
    try {
      const res = await QuestionSubmitControllerService.listQuestionSubmitByPage({
        current: 1,
        pageSize: 5,
        questionId: qid,
        userId: uid,
        sortField: 'createTime',
        sortOrder: 'descend',
      });
      if (res.code === 0 && res.data?.records?.length) {
        const latest = res.data.records[0];
        if (latest.status !== 0 && latest.status !== 1) {
          submitResult.value = latest;
          const sb = statusLabel(latest.status);
          executionResult.value = `判题结果: ${sb}\n耗时: ${latest.judgeInfo?.timeUsed ?? 0}ms | 内存: ${formatMem(latest.judgeInfo?.memoryUsed)}`;
          if (latest.status === 2) {
            userStore.fetchLoginUser();
          }
          loadSubmissions();
          return;
        }
      }
    } catch (_) { /* ignore */ }
    retries++;
    const delay = Math.min(POLL_START + retries * POLL_BACKOFF, POLL_MAX);
    pollTimer = setTimeout(check, delay);
  };

  pollTimer = setTimeout(check, POLL_START);
};

const formatMem = (bytes?: number) => {
  if (!bytes) return '0KB';
  return bytes > 1048576 ? `${(bytes / 1048576).toFixed(1)}MB` : `${Math.round(bytes / 1024)}KB`;
};

const onTabChange = (key: string) => {
  if (key === '2') loadSolutions();
  if (key === '3') loadSubmissions();
};

const formatSolveTime = (t?: string) => {
  if (!t) return '-';
  return t.substring(5, 16).replace('T', ' ') + ' ' + t.substring(11, 19);
};

const subStatusClass = (s?: number) => {
  if (s === 2) return 'accepted';
  if (s === 0 || s === 1) return 'pending';
  return 'failed';
};

// Solutions
const solutions = ref<QuestionSolutionVO[]>([]);
const solutionsLoading = ref(false);

const loadSolutions = async () => {
  if (!question.value?.id) return;
  solutionsLoading.value = true;
  try {
    const res = await QuestionSolutionControllerService.listQuestionSolutionByPage({
      current: 1,
      pageSize: 20,
      questionId: question.value.id,
      sortField: 'thumbNum',
      sortOrder: 'descend',
    });
    if (res.code === 0 && res.data?.records) {
      solutions.value = res.data.records;
    }
  } catch (_) { /* ignore */ }
  finally { solutionsLoading.value = false; }
};

// Solution inline expand
const expandedSolutionId = ref<number | null>(null);
const solutionDetail = ref<QuestionSolutionVO | null>(null);
const solutionDetailLoading = ref(false);

const toggleSolutionDetail = async (id: number) => {
  if (expandedSolutionId.value === id) {
    expandedSolutionId.value = null;
    return;
  }
  expandedSolutionId.value = id;
  solutionDetail.value = null;
  solutionDetailLoading.value = true;
  try {
    QuestionSolutionControllerService.viewQuestionSolution(id);
    const res = await QuestionSolutionControllerService.getQuestionSolutionById(id);
    if (res.code === 0 && res.data) {
      solutionDetail.value = res.data;
    }
  } catch (_) { /* ignore */ }
  finally { solutionDetailLoading.value = false; }
};

const thumbSolution = async (id: number) => {
  try {
    const res = await QuestionSolutionControllerService.thumbQuestionSolution(id);
    if (res.code === 0 && solutionDetail.value) {
      solutionDetail.value.hasLiked = !solutionDetail.value.hasLiked;
      solutionDetail.value.thumbNum = (solutionDetail.value.thumbNum ?? 0) + (solutionDetail.value.hasLiked ? 1 : -1);
    }
  } catch (_) { /* ignore */ }
};

// Submissions
const submissionList = ref<QuestionSubmitVO[]>([]);
const submissionsLoading = ref(false);
const expandedSubId = ref<number | null>(null);
const showSubCode = ref(false);

const toggleSubDetail = (s: QuestionSubmitVO) => {
  if (expandedSubId.value === s.id) {
    expandedSubId.value = null;
    return;
  }
  expandedSubId.value = s.id!;
  showSubCode.value = false;
};

const loadSubmissions = async () => {
  if (!question.value?.id) return;
  const uid = userStore.loginUser?.id;
  if (!uid) return;
  submissionsLoading.value = true;
  try {
    const res = await QuestionSubmitControllerService.listQuestionSubmitByPage({
      current: 1,
      pageSize: 20,
      questionId: question.value.id,
      userId: uid,
      sortField: 'createTime',
      sortOrder: 'descend',
    });
    if (res.code === 0 && res.data?.records) {
      submissionList.value = res.data.records;
    }
  } catch (_) { /* ignore */ }
  finally { submissionsLoading.value = false; }
};

onMounted(async () => {
  await loadData();
  loadQuestionTemplate();
  loadSolutions();
  loadSubmissions();
});

onUnmounted(() => {
  if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
});
</script>

<style scoped>
#questionSolveView {
  height: 100vh;
  background-color: var(--color-bg-1);
  color: var(--color-text-1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.dragging {
  user-select: none;
  cursor: col-resize;
}

/* Split Trigger Customization */
:deep(.arco-split-trigger-vertical) {
  width: 1px;
  background-color: var(--color-border);
  transition: all 0.2s;
}

:deep(.arco-split-trigger-vertical:hover),
.dragging :deep(.arco-split-trigger-vertical) {
  background-color: rgb(var(--primary-6));
  width: 2px;
}

.custom-split-trigger {
  width: 100%;
  height: 100%;
  position: relative;
}

.left-panel, .right-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Left Panel Styles */
.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 56px;
  padding: 0 16px;
  background-color: var(--color-bg-2);
  border-bottom: 1px solid var(--color-border);
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 0;
}

.nav-btn {
  color: var(--color-text-2);
  transition: all 0.2s;
}

.nav-btn:hover {
  color: var(--color-text-1);
  background-color: var(--color-fill-2);
}

.title-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
  overflow: hidden;
}

.problem-title {
  margin: 0;
  font-size: 16px;
  color: var(--color-text-1);
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.id-prefix {
  color: var(--color-text-3);
  font-weight: normal;
}

.difficulty-badge {
  flex-shrink: 0;
}

.header-right {
  flex-shrink: 0;
  margin-left: 16px;
}

.action-btn-primary {
  font-weight: 500;
  padding: 0 16px;
}

/* Tabs Styling */
.panel-tabs {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background-color: var(--color-bg-1);
}

.modern-tabs {
  height: 100%;
  display: flex;
  flex-direction: column;
}

:deep(.arco-tabs-nav) {
  background-color: var(--color-bg-2);
  border-bottom: 1px solid var(--color-border);
  padding: 0 8px;
}

:deep(.arco-tabs-nav-tab) {
  height: 40px;
}

:deep(.arco-tabs-tab) {
  margin: 0 4px;
  padding: 8px 12px;
  color: var(--color-text-3);
  transition: all 0.2s;
  border-radius: 4px;
}

:deep(.arco-tabs-tab:hover) {
  color: var(--color-text-1);
  background-color: var(--color-fill-2);
}

:deep(.arco-tabs-tab-active), :deep(.arco-tabs-tab-active:hover) {
  color: rgb(var(--primary-6));
  font-weight: 600;
  background-color: transparent;
}

:deep(.arco-tabs-tab-active::after) {
  bottom: -9px; /* Adjust underline position */
  height: 2px;
  background-color: rgb(var(--primary-6));
}

.tab-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
}

:deep(.arco-tabs-content) {
  flex: 1;
  padding: 0;
  height: 0;
  background-color: var(--color-bg-1);
  overflow-y: auto;
}

.problem-content {
  padding: 24px;
  height: 100%;
  overflow-y: auto;
}

.problem-tags {
  margin-bottom: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-item {
  border-radius: 4px;
  color: var(--color-text-2);
  background-color: var(--color-fill-2);
  border: none;
}

.markdown-body {
  color: var(--color-text-1);
  font-size: 14px;
  line-height: 1.7;
}

/* Right Panel Styles */
.editor-header {
  height: 48px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 16px;
  background-color: var(--color-bg-2);
  border-bottom: 1px solid var(--color-border);
  flex-shrink: 0;
}

.lang-select-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.lang-select {
  width: 130px;
  background-color: transparent;
  border: 1px solid transparent;
}

.lang-select:hover {
  background-color: var(--color-fill-2);
  border-radius: 4px;
}

.collapsed-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.divider-vertical {
  width: 1px;
  height: 16px;
  background-color: var(--color-border);
  margin: 0 8px;
}

.editor-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.icon-btn {
  color: var(--color-text-3);
  transition: all 0.2s;
}

.icon-btn:hover {
  color: var(--color-text-1);
  background-color: var(--color-fill-2);
}

.toggle-btn {
  transition: transform 0.3s ease;
}

.editor-main {
  flex: 1;
  min-height: 200px;
  overflow: hidden;
  position: relative;
}

/* Console Panel */
.console-panel {
  background-color: var(--color-bg-2);
  border-top: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  transition: height 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  height: 40px; /* Collapsed height */
}

.console-panel.is-expanded {
  height: 240px;
}

.console-header {
  height: 40px;
  padding: 0 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  border-bottom: 1px solid transparent;
  transition: background-color 0.2s;
}

.console-header:hover {
  background-color: var(--color-fill-2);
}

.is-expanded .console-header {
  border-bottom-color: var(--color-border);
}

.console-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-2);
  display: flex;
  align-items: center;
  gap: 6px;
}

.console-actions {
  color: var(--color-text-3);
}

.console-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.console-tabs {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.console-tabs :deep(.arco-tabs-nav) {
  padding-left: 12px;
  background-color: var(--color-bg-2);
}

.console-tabs :deep(.arco-tabs-content) {
  flex: 1;
  background-color: var(--color-bg-1);
  padding: 0;
}

.console-content {
  padding: 16px;
  height: 100%;
  overflow-y: auto;
}

.input-label {
  font-size: 12px;
  color: var(--color-text-3);
  margin-bottom: 8px;
  font-weight: 500;
}

.console-input {
  background-color: var(--color-fill-1);
  border: 1px solid transparent;
  border-radius: 4px;
  transition: all 0.2s;
}

.console-input:focus-within {
  background-color: var(--color-bg-1);
  border-color: rgb(var(--primary-6));
}

.empty-result {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--color-text-3);
  gap: 8px;
  font-size: 13px;
}

.result-box {
  background-color: var(--color-fill-1);
  padding: 12px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 13px;
  color: var(--color-text-1);
  white-space: pre-wrap;
}

/* Tab List Content */
.tab-list-content {
  padding: 0 8px;
  height: 100%;
  overflow-y: auto;
}
.empty-placeholder {
  padding: 40px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--color-text-3);
  gap: 8px;
  font-size: 13px;
}
.empty-icon {
  font-size: 36px;
  opacity: 0.3;
}

/* Solution List */
.solution-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px 4px 20px;
}
.solution-item {
  padding: 16px 18px;
  border: 1px solid rgba(var(--primary-6), 0.08);
  border-radius: 18px;
  background:
    linear-gradient(180deg, rgba(var(--primary-6), 0.05), rgba(var(--primary-6), 0.015)),
    var(--color-bg-2);
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease, background 0.2s ease;
}
.solution-item:hover {
  transform: translateY(-2px);
  border-color: rgba(var(--primary-6), 0.18);
  box-shadow: 0 16px 36px rgba(15, 23, 42, 0.08);
}
.sol-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 12px;
}
.sol-title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.sol-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  background: rgba(var(--primary-6), 0.1);
  color: rgb(var(--primary-6));
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
}
.sol-title {
  font-size: 15px;
  line-height: 1.5;
  font-weight: 700;
  color: var(--color-text-1);
  word-break: break-word;
}
.sol-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}
.sol-thumb {
  font-size: 12px;
  color: rgb(var(--primary-6));
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(var(--primary-6), 0.08);
  font-weight: 600;
}
.sol-toggle {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: var(--color-fill-1);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.sol-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  font-size: 12px;
  color: var(--color-text-3);
}
.sol-author,
.sol-time {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

/* Submission List */
.submission-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px 4px 20px;
}
.submission-item {
  padding: 16px 18px;
  border: 1px solid rgba(var(--primary-6), 0.08);
  border-radius: 18px;
  background:
    linear-gradient(180deg, rgba(var(--primary-6), 0.045), rgba(var(--primary-6), 0.012)),
    var(--color-bg-2);
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease, background 0.2s ease;
}
.submission-item:hover {
  transform: translateY(-2px);
  border-color: rgba(var(--primary-6), 0.18);
  box-shadow: 0 16px 36px rgba(15, 23, 42, 0.08);
}
.sub-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}
.sub-main {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}
.sub-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.sub-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  background: rgba(var(--primary-6), 0.1);
  color: rgb(var(--primary-6));
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
}
.sub-status {
  font-size: 13px;
  font-weight: 700;
  padding: 6px 10px;
  border-radius: 999px;
}
.sub-status.accepted { color: rgb(var(--success-6)); background: rgba(var(--success-6), 0.08); }
.sub-status.failed { color: rgb(var(--danger-6)); background: rgba(var(--danger-6), 0.08); }
.sub-status.pending { color: rgb(var(--warning-6)); background: rgba(var(--warning-6), 0.08); }
.sub-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  color: var(--color-text-3);
  font-size: 12px;
}
.sub-lang,
.sub-date {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.sub-lang { color: var(--color-text-3); }
.sub-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}
.sub-metric {
  font-size: 12px;
  color: var(--color-text-2);
  font-family: monospace;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 999px;
  background: var(--color-fill-1);
  font-weight: 600;
}
.sub-date {
  color: var(--color-text-3);
}
.sub-toggle {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: var(--color-fill-1);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* Solution Inline Expand */
.sol-expand-icon {
  font-size: 16px;
  color: var(--color-text-4);
  transition: transform 0.2s ease, color 0.2s ease;
}
.solution-item.expanded {
  border-color: rgba(var(--primary-6), 0.2);
  background:
    linear-gradient(180deg, rgba(var(--primary-6), 0.08), rgba(var(--primary-6), 0.02)),
    var(--color-bg-2);
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.1);
}
.solution-item.expanded .sol-toggle {
  background: rgba(var(--primary-6), 0.1);
}
.solution-item.expanded .sol-expand-icon {
  color: rgb(var(--primary-6));
  transform: rotate(180deg);
}
.sol-expand {
  margin-top: 14px;
  padding-top: 16px;
  border-top: 1px solid rgba(var(--primary-6), 0.1);
}
.sol-detail-body {
  padding: 16px 18px;
  border-radius: 16px;
  background: linear-gradient(180deg, var(--color-bg-1), rgba(var(--primary-6), 0.015));
  border: 1px solid rgba(var(--primary-6), 0.08);
}
.sd-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  color: var(--color-text-3);
  padding-bottom: 12px;
  border-bottom: 1px solid var(--color-border);
  margin-bottom: 14px;
}
.sd-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--color-text-2);
  font-weight: 600;
}
.sd-content {
  color: var(--color-text-2);
}
.sd-content :deep(p) { margin: 0 0 10px; line-height: 1.8; }
.sd-content :deep(pre) {
  background: var(--color-fill-2);
  padding: 14px;
  border-radius: 12px;
  overflow-x: auto;
  font-size: 13px;
}

/* Submission Inline Expand */
.sub-expand-icon {
  font-size: 16px;
  color: var(--color-text-4);
  transition: transform 0.2s ease, color 0.2s ease;
}
.submission-item.expanded {
  border-color: rgba(var(--primary-6), 0.2);
  background:
    linear-gradient(180deg, rgba(var(--primary-6), 0.08), rgba(var(--primary-6), 0.02)),
    var(--color-bg-2);
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.1);
}
.submission-item.expanded .sub-toggle {
  background: rgba(var(--primary-6), 0.1);
}
.submission-item.expanded .sub-expand-icon {
  color: rgb(var(--primary-6));
  transform: rotate(180deg);
}
.sub-detail {
  margin-top: 14px;
  padding-top: 16px;
  border-top: 1px solid rgba(var(--primary-6), 0.1);
}
.sub-detail-shell {
  padding: 16px 18px;
  border-radius: 16px;
  background: linear-gradient(180deg, var(--color-bg-1), rgba(var(--primary-6), 0.015));
  border: 1px solid rgba(var(--primary-6), 0.08);
}
.sub-detail-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-bottom: 12px;
  margin-bottom: 14px;
  border-bottom: 1px solid var(--color-border);
}
.sub-detail-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--color-text-2);
  font-size: 13px;
  font-weight: 600;
}
.sub-detail-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.sub-stat {
  padding: 14px;
  border-radius: 14px;
  background: var(--color-fill-1);
  border: 1px solid rgba(var(--primary-6), 0.06);
}
.sub-stat-label {
  display: block;
  font-size: 12px;
  color: var(--color-text-4);
  margin-bottom: 8px;
}
.sub-stat-value {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: var(--color-text-1);
  font-weight: 700;
}
.sub-stat-value.accepted { color: rgb(var(--success-6)); }
.sub-stat-value.failed { color: rgb(var(--danger-6)); }
.sub-stat-value.pending { color: rgb(var(--warning-6)); }
.sub-error-msg {
  margin-top: 14px;
  padding: 14px 16px;
  border-radius: 14px;
  background: rgba(var(--danger-6), 0.06);
  border: 1px solid rgba(var(--danger-6), 0.12);
  color: rgb(var(--danger-6));
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.sub-error-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.sub-error-title {
  font-size: 12px;
  font-weight: 700;
}
.sub-testcases {
  margin-top: 16px;
  padding: 16px;
  border-radius: 14px;
  background: var(--color-fill-1);
  border: 1px solid rgba(var(--primary-6), 0.06);
}
.stc-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 700;
  color: var(--color-text-2);
  margin-bottom: 12px;
}
.stc-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--color-bg-2);
  border: 1px solid transparent;
}
.stc-row + .stc-row {
  margin-top: 10px;
}
.stc-row.passed {
  border-color: rgba(var(--success-6), 0.12);
  background: rgba(var(--success-6), 0.04);
}
.stc-row.failed {
  border-color: rgba(var(--danger-6), 0.12);
  background: rgba(var(--danger-6), 0.04);
}
.stc-idx {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--color-fill-1);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 12px;
  color: var(--color-text-2);
  flex-shrink: 0;
}
.stc-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-2);
  flex: 1;
  min-width: 0;
}
.stc-row.passed .stc-status {
  color: rgb(var(--success-6));
}
.stc-row.failed .stc-status {
  color: rgb(var(--danger-6));
}
.stc-time {
  font-size: 12px;
  font-family: monospace;
  color: var(--color-text-3);
  padding: 4px 8px;
  border-radius: 999px;
  background: var(--color-fill-1);
}
.sub-code-toggle {
  margin-top: 16px;
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--color-fill-1);
  border: 1px solid rgba(var(--primary-6), 0.06);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: var(--color-text-2);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease;
}
.sub-code-toggle:hover {
  border-color: rgba(var(--primary-6), 0.14);
  background: rgba(var(--primary-6), 0.05);
}
.sub-code-toggle-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.sub-code-block {
  margin-top: 12px;
  background: #0f172a;
  color: #e5eefc;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(148, 163, 184, 0.16);
}
.sub-code-block pre {
  margin: 0;
  padding: 16px;
  overflow-x: auto;
}
.sub-code-block code {
  font-size: 13px;
  line-height: 1.75;
  font-family: Consolas, 'Courier New', monospace;
}

@media (max-width: 768px) {
  .solution-item {
    padding: 14px;
    border-radius: 16px;
  }

  .sol-header {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .sol-actions {
    justify-content: space-between;
  }

  .sol-title-wrap {
    align-items: flex-start;
  }

  .sol-detail-body {
    padding: 14px;
  }

  .sd-toolbar {
    flex-wrap: wrap;
  }

  .submission-item {
    padding: 14px;
    border-radius: 16px;
  }

  .sub-top {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .sub-right {
    justify-content: space-between;
    flex-wrap: wrap;
  }

  .sub-detail-shell {
    padding: 14px;
  }

  .sub-detail-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .stc-row {
    flex-wrap: wrap;
  }
}

/* Custom Scrollbar */
.custom-scroll::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.custom-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scroll::-webkit-scrollbar-thumb {
  background: var(--color-fill-4);
  border-radius: 3px;
}

.custom-scroll::-webkit-scrollbar-thumb:hover {
  background: var(--color-text-4);
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
