<template>
  <div id="solutionPublishView">
    <a-card class="publish-card" :bordered="false">
      <div class="card-header">
        <h2 class="title">发布题解</h2>
        <p class="subtitle">分享你的解题思路，与社区共同进步</p>
      </div>

      <a-form :model="form" @submit="handleSubmit" layout="vertical" class="publish-form">
        <a-row :gutter="24">
          <a-col :xs="24" :md="12">
            <a-form-item 
              field="questionId" 
              label="关联题目" 
              :rules="[{ required: true, message: '请选择关联的题目' }]"
            >
              <a-select
                v-model="form.questionId"
                placeholder="请输入题目名称进行搜索"
                allow-search
                :filter-option="false"
                @search="handleSearchQuestion"
                size="large"
                dropdown-class-name="animated-dropdown"
              >
                <a-option 
                  v-for="(q, index) in questionList" 
                  :key="q.id" 
                  :value="q.id"
                  class="animated-option"
                  :style="{ animationDelay: `${index * 0.05}s` }"
                >
                  #{{ q.id }} {{ q.title }}
                </a-option>
              </a-select>
            </a-form-item>
          </a-col>

          <a-col :xs="24" :md="12">
            <a-form-item 
              field="tags" 
              label="算法标签"
            >
              <a-input-tag 
                v-model="form.tags" 
                placeholder="输入标签后按回车添加，如：动态规划" 
                allow-clear 
                size="large"
              />
            </a-form-item>
          </a-col>
        </a-row>

        <a-form-item 
          field="title" 
          label="题解标题" 
          :rules="[{ required: true, message: '请输入题解标题' }]"
        >
          <a-input 
            v-model="form.title" 
            placeholder="例如：两数之和 - 哈希表 O(N) 详解" 
            size="large"
            allow-clear
          />
        </a-form-item>

        <a-form-item 
          field="content" 
          label="题解内容" 
          :rules="[{ required: true, message: '请输入题解内容' }]"
        >
          <div class="editor-wrapper">
            <Editor 
              :value="form.content" 
              :plugins="plugins" 
              @change="onEditorChange"
              placeholder="在这里编写你的题解，支持 Markdown 语法..."
            />
          </div>
        </a-form-item>

        <a-form-item>
          <div class="form-actions">
            <a-button @click="handleCancel" class="action-btn cancel-btn">
              取消
            </a-button>
            <a-button 
              type="primary" 
              html-type="submit" 
              class="action-btn publish-btn"
              :loading="submitting"
            >
              <template #icon>
                <icon-send />
              </template>
              发布题解
            </a-button>
          </div>
        </a-form-item>
      </a-form>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Message } from '@arco-design/web-vue';
import { IconSend } from '@arco-design/web-vue/es/icon';
import { Editor } from '@bytemd/vue-next';
import gfm from '@bytemd/plugin-gfm';
import highlight from '@bytemd/plugin-highlight';
import 'bytemd/dist/index.css';

// 导入 API 服务
import { QuestionControllerService, QuestionSolutionControllerService } from '../../generated';
import type { QuestionVO } from '../../generated';

const route = useRoute();
const router = useRouter();

const plugins = [
  gfm(),
  highlight(),
];

const form = reactive({
  questionId: undefined as number | undefined,
  title: '',
  tags: [] as string[],
  content: '',
});

const questionList = ref<QuestionVO[]>([]);
const submitting = ref(false);

let searchTimeout: ReturnType<typeof setTimeout> | null = null;

// 搜索题目
const handleSearchQuestion = (value: string) => {
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }
  
  searchTimeout = setTimeout(async () => {
    try {
      const res = await QuestionControllerService.queryQuestion({
        title: value || undefined,
        current: 1,
        pageSize: 5,
      });
      if (res.code === 0 && res.data) {
        questionList.value = res.data.records || [];
      } else {
        Message.error(res.message || '获取题目列表失败');
      }
    } catch (error) {
      console.error(error);
    }
  }, 300); // 300ms 防抖
};

// 预加载指定题目（如果 URL 中带了 questionId）
const preloadQuestion = async (id: number) => {
  try {
    const res = await QuestionControllerService.queryQuestionVoById(id);
    if (res.code === 0 && res.data) {
      // 为了让 select 能显示选项，我们把这个题目加入到列表里
      questionList.value = [res.data];
      form.questionId = res.data.id;
    }
  } catch (error) {
    console.error('预加载题目失败:', error);
  }
};

const onEditorChange = (v: string) => {
  form.content = v;
};

const handleCancel = () => {
  router.back();
};

const handleSubmit = async ({ errors, values }: any) => {
  if (errors) return;
  
  if (!form.content || form.content.trim() === '') {
    Message.warning('题解内容不能为空');
    return;
  }

  submitting.value = true;
  try {
    const res = await QuestionSolutionControllerService.addQuestionSolution({
      questionId: form.questionId,
      title: form.title,
      tags: form.tags,
      content: form.content,
    });
    
    if (res.code === 0) {
      Message.success('发布成功');
      router.push('/solutions');
    } else {
      Message.error(res.message || '发布失败');
    }
  } catch (error) {
    Message.error('发布失败，请稍后重试');
    console.error(error);
  } finally {
    submitting.value = false;
  }
};

onMounted(() => {
  const queryQuestionId = route.query.questionId;
  if (queryQuestionId) {
    const id = Number(queryQuestionId);
    if (!isNaN(id)) {
      preloadQuestion(id);
    }
  } else {
    handleSearchQuestion('');
  }
});
</script>

<style scoped>
/* 容器与入场动画 */
#solutionPublishView {
  max-width: 1100px;
  margin: 0 auto;
  padding: 24px 16px;
  animation: fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes fadeUp {
  from { 
    opacity: 0; 
    transform: translateY(20px); 
  }
  to { 
    opacity: 1; 
    transform: translateY(0); 
  }
}

/* 卡片整体风格 */
.publish-card {
  border-radius: 16px;
  border: 1px solid var(--color-border-1);
  box-shadow: 0 10px 40px -10px rgba(0, 0, 0, 0.05);
  background-color: var(--color-bg-2);
  overflow: hidden;
  transition: all 0.3s ease;
}

body[arco-theme='dark'] .publish-card {
  box-shadow: 0 10px 40px -10px rgba(0, 0, 0, 0.2);
  border: 1px solid var(--color-border-2);
}

.publish-card :deep(.arco-card-body) {
  padding: 32px 40px;
}

@media (max-width: 768px) {
  .publish-card :deep(.arco-card-body) {
    padding: 24px 20px;
  }
}

/* 头部排版 */
.card-header {
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--color-border-1);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-header .title {
  margin: 0;
  font-size: 32px;
  font-weight: 800;
  background: linear-gradient(135deg, #7C3AED 0%, #3B82F6 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  letter-spacing: -0.5px;
}

.card-header .subtitle {
  margin: 0;
  font-size: 16px;
  color: var(--color-text-3);
  font-weight: 400;
}

/* 表单项基础排版 */
.publish-form :deep(.arco-form-item-label-col) {
  margin-bottom: 10px;
}

.publish-form :deep(.arco-form-item-label) {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-1);
  letter-spacing: 0.2px;
}

/* 输入框、选择器及标签组件美化 */
.publish-form :deep(.arco-input-wrapper),
.publish-form :deep(.arco-select-view),
.publish-form :deep(.arco-input-tag) {
  background-color: var(--color-fill-2);
  border: 1px solid transparent;
  border-radius: 8px;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.publish-form :deep(.arco-input-wrapper:hover),
.publish-form :deep(.arco-select-view:hover),
.publish-form :deep(.arco-input-tag:hover) {
  background-color: var(--color-fill-3);
  border-color: transparent;
}

.publish-form :deep(.arco-input-wrapper.arco-input-focus),
.publish-form :deep(.arco-select-view.arco-select-view-focus),
.publish-form :deep(.arco-input-tag.arco-input-tag-focus) {
  background-color: var(--color-bg-2);
  border-color: #7C3AED;
  box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
}

body[arco-theme='dark'] .publish-form :deep(.arco-input-wrapper.arco-input-focus),
body[arco-theme='dark'] .publish-form :deep(.arco-select-view.arco-select-view-focus),
body[arco-theme='dark'] .publish-form :deep(.arco-input-tag.arco-input-tag-focus) {
  box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.25);
}

/* 编辑器容器美化 */
.editor-wrapper {
  width: 100%;
  border: 1px solid var(--color-border-2);
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  background-color: var(--color-bg-2);
}

.editor-wrapper:hover {
  border-color: var(--color-border-3);
}

.editor-wrapper:focus-within {
  border-color: #7C3AED;
  box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
}

body[arco-theme='dark'] .editor-wrapper:focus-within {
  box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.25);
}

.editor-wrapper :deep(.bytemd) {
  height: 600px;
  border: none;
}

/* ByteMD 深度暗黑模式适配 */
body[arco-theme='dark'] .editor-wrapper :deep(.bytemd) {
  background-color: var(--color-bg-2);
  color: var(--color-text-1);
}
body[arco-theme='dark'] .editor-wrapper :deep(.bytemd-toolbar),
body[arco-theme='dark'] .editor-wrapper :deep(.bytemd-status) {
  background-color: var(--color-bg-2);
  border-color: var(--color-border-2);
}
body[arco-theme='dark'] .editor-wrapper :deep(.bytemd-toolbar-icon:hover) {
  background-color: var(--color-fill-3);
}
body[arco-theme='dark'] .editor-wrapper :deep(.CodeMirror) {
  background-color: var(--color-bg-2);
  color: var(--color-text-1);
}
/* 修复暗黑模式下 markdown 预览区域的文字颜色 */
body[arco-theme='dark'] .editor-wrapper :deep(.markdown-body) {
  color: var(--color-text-1);
}

/* 底部操作区与按钮 */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  width: 100%;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid var(--color-border-1);
}

.action-btn {
  border-radius: 8px;
  padding: 0 32px;
  font-weight: 600;
  height: 44px;
  font-size: 15px;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.cancel-btn {
  background-color: var(--color-fill-2);
  color: var(--color-text-2);
  border: 1px solid transparent;
}

.cancel-btn:hover {
  background-color: var(--color-fill-3);
  color: var(--color-text-1);
}

.publish-btn {
  background: linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%);
  color: #fff;
  border: none;
  box-shadow: 0 4px 12px rgba(124, 58, 237, 0.25);
}

.publish-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(124, 58, 237, 0.35);
}

.publish-btn:active {
  transform: translateY(0);
}
</style>

<style>
/* 下拉框搜索结果动画 */
.animated-dropdown .arco-select-option {
  opacity: 0;
  transform: translateY(10px);
  animation: optionFadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes optionFadeIn {
  0% {
    opacity: 0;
    transform: translateY(10px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>