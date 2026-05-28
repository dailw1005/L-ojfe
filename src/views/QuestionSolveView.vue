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
                <a-button type="primary" status="success" shape="round" size="small" class="action-btn-primary" @click="doRun">
                  <template #icon><Icon icon="mdi:play" /></template>
                  运行
                </a-button>
                <a-button type="primary" shape="round" size="small" class="action-btn-primary" @click="doSubmit">
                  <template #icon><Icon icon="mdi:cloud-upload" /></template>
                  提交
                </a-button>
              </a-space>
            </div>
          </div>

          <!-- Tabs -->
          <div class="panel-tabs">
            <a-tabs default-active-key="1" type="text" class="modern-tabs">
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
                <div class="empty-placeholder">
                  <Icon icon="mdi:file-find-outline" class="empty-icon" />
                  <p>暂无题解</p>
                </div>
              </a-tab-pane>
              <a-tab-pane key="3">
                <template #title><span class="tab-label"><Icon icon="mdi:history" /> 提交记录</span></template>
                <div class="empty-placeholder">
                  <Icon icon="mdi:history" class="empty-icon" />
                  <p>暂无提交记录</p>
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
                    <a-button type="text" status="success" size="small" @click="doRun">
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
              <a-tabs type="text" size="small" class="console-tabs">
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
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Icon } from '@iconify/vue';
import CodeEditor from '@/components/CodeEditor.vue';
import { Viewer } from '@bytemd/vue-next';
import gfm from '@bytemd/plugin-gfm';
import highlight from '@bytemd/plugin-highlight';
import { QuestionControllerService, QuestionTemplateControllerService, QuestionSubmitControllerService, type QuestionVO } from '../../generated';
import { Message } from '@arco-design/web-vue';
import { useAppStore } from "@/stores/app";
import { storeToRefs } from "pinia";

const router = useRouter();
const route = useRoute();
const appStore = useAppStore();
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
    const res = await QuestionControllerService.queryQuestionById(Number(id));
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

const doRun = () => {
  if (!isConsoleExpanded.value) isConsoleExpanded.value = true;
  executionResult.value = "正在运行...\n（此处应调用后端判题接口）";
  setTimeout(() => {
     executionResult.value = "运行成功\n输出: Hello World";
  }, 1000);
};

const doSubmit = async () => {
  if (!question.value?.id) {
    return;
  }
  
  try {
    const res = await QuestionSubmitControllerService.doQuestionSubmit({
      questionId: question.value.id,
      language: language.value,
      code: code.value,
    });
    
    if (res.code === 0) {
      Message.success("提交成功！");
      router.push('/submissions');
    } else {
      Message.error("提交失败：" + res.message);
    }
  } catch (e: any) {
    Message.error("提交异常：" + e.message);
  }
};

onMounted(() => {
  loadData();
  loadQuestionTemplate();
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
