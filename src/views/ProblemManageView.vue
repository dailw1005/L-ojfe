<template>
  <div class="manage-container">
    <!-- Top Navigation Bar -->
    <header class="top-nav">
      <div class="nav-left">
        <a-button class="back-btn" @click="goBack" type="secondary" shape="round">
          <template #icon>
            <Icon icon="mdi:arrow-left" />
          </template>
          返回题库
        </a-button>
      </div>
      <div class="nav-center">
        <h1 class="page-title">题目管理中心</h1>
        <p class="page-subtitle">创建、编辑和管理所有算法题目</p>
      </div>
      <div class="nav-right">
        <a-button type="primary" class="add-btn" shape="round" size="large" @click="openAddModal">
          <template #icon>
            <Icon icon="mdi:plus" />
          </template>
          新增题目
        </a-button>
      </div>
    </header>

    <!-- Data Overview Cards -->
    <section class="data-overview">
      <div class="stat-card" v-for="(stat, index) in stats" :key="index">
        <div class="stat-icon-wrapper" :style="{ background: stat.bg, color: stat.color }">
          <Icon :icon="stat.icon" width="24" />
        </div>
        <div class="stat-content">
          <div class="stat-label">{{ stat.label }}</div>
          <div class="stat-value">
            {{ stat.value }}
            <span v-if="stat.suffix" class="stat-suffix">{{ stat.suffix }}</span>
          </div>
        </div>
        <!-- Decorative background shape -->
        <div class="stat-decoration" :style="{ background: stat.color }"></div>
      </div>
    </section>

    <!-- Filter & Search Bar -->
    <section class="filter-bar">
      <div class="search-wrapper">
        <a-input-search
          v-model="searchText"
          placeholder="搜索题目编号或标题..."
          size="large"
          allow-clear
          class="custom-search-input"
          @search="handleSearch"
          @press-enter="handleSearch"
        >
          <template #prefix>
            <Icon icon="mdi:magnify" class="search-icon" />
          </template>
        </a-input-search>
      </div>
      
      <div class="filter-groups">
        <div 
          v-for="filter in filters" 
          :key="filter.value"
          class="filter-tab"
          :class="{ active: currentFilter === filter.value }"
          @click="handleFilterChange(filter.value)"
        >
          {{ filter.label }}
        </div>
      </div>

      <div class="view-actions">
        <a-tooltip content="列表视图">
          <a-button 
            class="icon-btn" 
            :class="{ active: viewMode === 'list' }"
            type="text" 
            shape="circle"
            @click="viewMode = 'list'"
          >
            <template #icon><Icon icon="mdi:view-list" width="20" /></template>
          </a-button>
        </a-tooltip>
        <a-tooltip content="网格视图">
          <a-button 
            class="icon-btn" 
            :class="{ active: viewMode === 'grid' }"
            type="text" 
            shape="circle"
            @click="viewMode = 'grid'"
          >
             <template #icon><Icon icon="mdi:view-grid" width="20" /></template>
          </a-button>
        </a-tooltip>
      </div>
    </section>
    
    <div class="result-count">
      找到 <span class="count-num">{{ total }}</span> 道题目
    </div>

    <!-- Content Area with Loading Spin -->
    <a-spin :loading="loading" tip="加载中..." style="width: 100%; min-height: 400px;">
      <!-- Problem Grid -->
      <div v-if="viewMode === 'grid'" class="problem-grid">
        <TransitionGroup name="list">
          <div class="problem-card" v-for="problem in problems" :key="problem.id">
            <!-- Card Header -->
            <div class="card-header">
              <div class="problem-id">#{{ problem.id }}</div>
              <a-tag :color="getDifficultyColor(getDifficultyLabel(problem))" bordered class="difficulty-tag">
                {{ getDifficultyLabel(problem) }}
              </a-tag>
            </div>
            
            <div class="card-body">
              <h3 class="problem-title">{{ problem.title }}</h3>

              <!-- Tags -->
              <div class="card-tags">
                <a-tag 
                  v-for="tag in problem.tags" 
                  :key="tag" 
                  size="small" 
                  class="tag-item"
                >
                  {{ tag }}
                </a-tag>
              </div>

              <!-- Data Area -->
              <div class="card-metrics">
                <div class="metric-item">
                  <div class="metric-label">通过率</div>
                  <div class="metric-value green">{{ calculatePassRate(problem) }}%</div>
                </div>
                <div class="metric-divider"></div>
                <div class="metric-item">
                  <div class="metric-label">提交数</div>
                  <div class="metric-value blue">{{ problem.submitNum }}</div>
                </div>
              </div>

              <!-- Limits -->
              <div class="card-limits">
                <span class="limit-item">
                  <Icon icon="mdi:clock-outline" class="limit-icon warning" /> {{ problem.judgeConfig?.timeLimit ?? 0 }}ms
                </span>
                <span class="limit-item">
                  <Icon icon="mdi:memory" class="limit-icon purple" /> {{ problem.judgeConfig?.memoryLimit ?? 0 }}KB
                </span>
              </div>
            </div>

            <!-- Actions -->
            <div class="card-actions">
              <a-button class="action-btn" type="text" status="warning" size="small" @click="handleViewTemplate(problem)">
                <template #icon><Icon icon="mdi:file-document-outline" /></template>
                题目模板
              </a-button>
              <a-button class="action-btn" type="text" size="small">
                <template #icon><Icon icon="mdi:eye-outline" /></template>
                查看
              </a-button>
              <a-button class="action-btn" type="text" status="success" size="small" @click="handleEdit(problem)">
                <template #icon><Icon icon="mdi:pencil-outline" /></template>
                编辑
              </a-button>
              <a-button class="action-btn" type="text" status="danger" size="small" @click="handleDelete(problem)">
                <template #icon><Icon icon="mdi:delete-outline" /></template>
                删除
              </a-button>
            </div>
          </div>
        </TransitionGroup>
      </div>

      <!-- Problem List (Table View) -->
      <div v-else class="problem-list">
        <a-table 
          :data="problems" 
          :bordered="false"
          :pagination="false"
          row-key="id"
          class="custom-table"
        >
          <template #columns>
            <a-table-column title="ID" data-index="id" :width="80">
               <template #cell="{ record }">
                 <span class="table-id">#{{ record.id }}</span>
               </template>
            </a-table-column>
            <a-table-column title="题目名称" data-index="title">
               <template #cell="{ record }">
                 <span class="table-title">{{ record.title }}</span>
               </template>
            </a-table-column>
            <a-table-column title="难度" :width="100">
               <template #cell="{ record }">
                  <a-tag :color="getDifficultyColor(getDifficultyLabel(record))" bordered size="small">
                    {{ getDifficultyLabel(record) }}
                  </a-tag>
               </template>
            </a-table-column>
            <a-table-column title="标签" data-index="tags">
               <template #cell="{ record }">
                 <div class="table-tags">
                   <a-tag v-for="tag in record.tags" :key="tag" size="small" class="tag-item">{{ tag }}</a-tag>
                 </div>
               </template>
            </a-table-column>
            <a-table-column title="通过率" :width="120">
               <template #cell="{ record }">
                 <span class="table-value green">{{ calculatePassRate(record) }}%</span>
               </template>
            </a-table-column>
             <a-table-column title="提交数" data-index="submitNum" :width="120">
               <template #cell="{ record }">
                 <span class="table-value blue">{{ record.submitNum }}</span>
               </template>
            </a-table-column>
            <a-table-column title="限制" :width="180">
              <template #cell="{ record }">
                <div class="table-limits">
                   <span class="limit-item" title="时间限制">
                      <Icon icon="mdi:clock-outline" class="limit-icon warning" /> {{ record.judgeConfig?.timeLimit ?? 0 }}ms
                   </span>
                   <span class="limit-item" title="内存限制">
                      <Icon icon="mdi:memory" class="limit-icon purple" /> {{ record.judgeConfig?.memoryLimit ?? 0 }}KB
                   </span>
                </div>
              </template>
            </a-table-column>
            <a-table-column title="操作" :width="220" align="center">
              <template #cell="{ record }">
                <a-space>
                  <a-button type="text" status="warning" size="small" @click="handleViewTemplate(record)" title="题目模板">
                    <template #icon><Icon icon="mdi:file-document-outline" /></template>
                  </a-button>
                  <a-button type="text" size="small">
                    <template #icon><Icon icon="mdi:eye-outline" /></template>
                  </a-button>
                  <a-button type="text" status="success" size="small" @click="handleEdit(record)">
                    <template #icon><Icon icon="mdi:pencil-outline" /></template>
                  </a-button>
                  <a-button type="text" status="danger" size="small" @click="handleDelete(record)">
                    <template #icon><Icon icon="mdi:delete-outline" /></template>
                  </a-button>
                </a-space>
              </template>
            </a-table-column>
          </template>
        </a-table>
      </div>

      <!-- Pagination -->
      <div class="pagination-wrapper">
        <a-pagination
          :total="total"
          :current="searchParams.current"
          :page-size="searchParams.pageSize"
          show-total
          @change="onPageChange"
        />
      </div>
    </a-spin>

    <!-- Add / Edit Question Modal -->
    <a-modal 
      v-model:visible="addVisible" 
      :title="isEditMode ? '编辑题目' : '创建新题目'" 
      title-align="start"
      width="800px"
      :mask-closable="false"
      @ok="handleAddSubmit"
      :ok-loading="addLoading"
      :ok-text="isEditMode ? '保存修改' : '立即创建'"
      cancel-text="取消"
      modal-class="modern-modal"
    >
      <a-form :model="form" layout="vertical" class="add-form">
        <div class="form-section-title">基本信息</div>
        <a-row :gutter="24">
          <a-col :span="16">
            <a-form-item field="title" label="题目标题" required>
              <a-input v-model="form.title" placeholder="请输入题目标题" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item field="difficulty" label="难度" required>
              <a-select v-model="form.difficulty" placeholder="选择难度">
                <a-option value="简单" class="option-easy">简单</a-option>
                <a-option value="中等" class="option-medium">中等</a-option>
                <a-option value="困难" class="option-hard">困难</a-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        
        <a-form-item field="tags" label="标签" required>
          <a-input-tag v-model="form.tags" placeholder="输入标签后按回车添加" allow-clear />
        </a-form-item>

        <div class="form-section-title">题目详情</div>
        <a-form-item field="content" label="题目描述" required>
          <a-textarea 
            v-model="form.content" 
            placeholder="支持 Markdown 格式" 
            :auto-size="{ minRows: 4, maxRows: 8 }" 
            allow-clear 
          />
        </a-form-item>
        
        <a-form-item field="answer" label="参考答案" required>
          <a-textarea 
            v-model="form.answer" 
            placeholder="请输入参考答案代码" 
            :auto-size="{ minRows: 3, maxRows: 6 }" 
            allow-clear 
          />
        </a-form-item>

        <div class="form-section-title">判题配置</div>
        <a-row :gutter="24">
          <a-col :span="8">
            <a-form-item field="judgeConfig.timeLimit" label="时间限制 (ms)" required>
              <a-input-number v-model="form.judgeConfig.timeLimit" :min="0" placeholder="1000" mode="button" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item field="judgeConfig.memoryLimit" label="内存限制 (KB)" required>
              <a-input-number v-model="form.judgeConfig.memoryLimit" :min="0" placeholder="128" mode="button" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item field="judgeConfig.stackLimit" label="堆栈限制 (KB)" required>
              <a-input-number v-model="form.judgeConfig.stackLimit" :min="0" placeholder="128" mode="button" />
            </a-form-item>
          </a-col>
        </a-row>

        <div class="form-section-title">
          测试用例
          <a-button type="text" size="mini" status="primary" @click="addJudgeCase">
            <template #icon><Icon icon="mdi:plus" /></template> 添加用例
          </a-button>
        </div>
        
        <div class="judge-cases-list">
          <div v-for="(item, index) in form.judgeCase" :key="index" class="judge-case-item">
            <div class="case-index">#{{ index + 1 }}</div>
            <div class="case-inputs">
              <a-textarea v-model="item.input" placeholder="输入用例" :auto-size="{minRows: 1, maxRows: 3}" />
              <Icon icon="mdi:arrow-right" class="arrow-icon" />
              <a-textarea v-model="item.output" placeholder="预期输出" :auto-size="{minRows: 1, maxRows: 3}" />
            </div>
            <a-button type="text" status="danger" class="delete-case-btn" @click="removeJudgeCase(index)">
              <Icon icon="mdi:delete-outline" />
            </a-button>
          </div>
          <div v-if="form.judgeCase.length === 0" class="empty-cases">
            暂无测试用例，请添加至少一个
          </div>
        </div>

      </a-form>
    </a-modal>

    <!-- View Templates Modal -->
    <a-modal 
      v-model:visible="viewTemplatesVisible" 
      title=""
      width="720px"
      :footer="false"
      modal-class="modern-modal template-modal"
    >
      <div style="padding: 0 4px;">
        <!-- Header Section -->
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; padding-bottom: 16px; border-bottom: 1px solid var(--color-border-2);">
          <div style="display: flex; align-items: center; gap: 8px;">
            <div style="width: 4px; height: 16px; background-color: rgb(var(--primary-6)); border-radius: 2px;"></div>
            <span style="font-size: 18px; font-weight: 600; color: var(--color-text-1);">题目模板：{{ currentQuestion?.title }}</span>
          </div>
          <a-button 
            type="primary" 
            size="small" 
            style="border-radius: 6px; box-shadow: 0 2px 4px rgba(var(--primary-6), 0.2); transition: all 0.2s;"
            @click="handleAddTemplate"
          >
            <template #icon><Icon icon="mdi:plus" style="font-size: 14px;" /></template>
            新增模板
          </a-button>
        </div>
        
        <!-- Content Section -->
        <div style="height: 55vh; overflow-y: auto; padding-right: 4px;">
          <a-spin :loading="loadingTemplates" style="width: 100%;">
            <div v-if="currentTemplates.length === 0" style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 40px 0; color: var(--color-text-3); background: var(--color-fill-1); border-radius: 8px; margin-top: 16px;">
              <Icon icon="mdi:file-document-outline" style="font-size: 48px; margin-bottom: 12px; color: var(--color-text-4);" />
              <span style="font-size: 14px;">该题目暂无模板代码</span>
            </div>
            <div v-else style="display: flex; flex-direction: column; gap: 16px; margin-top: 16px;">
               <div v-for="t in currentTemplates" :key="t.id" style="border: 1px solid var(--color-border-2); border-radius: 8px; overflow: hidden; transition: all 0.2s; box-shadow: 0 2px 5px rgba(0,0,0,0.02);">
                 <div 
                   style="display: flex; align-items: center; justify-content: space-between; padding: 10px 16px; background: var(--color-fill-2); border-bottom: 1px solid var(--color-border-2); cursor: pointer;"
                   @click="toggleTemplateExpand(t.id)"
                 >
                   <div style="display: flex; align-items: center; gap: 12px;">
                     <Icon 
                       :icon="expandedTemplateIds.includes(t.id) ? 'mdi:chevron-down' : 'mdi:chevron-right'" 
                       style="font-size: 20px; color: var(--color-text-3); transition: transform 0.2s;" 
                     />
                     <span style="font-size: 13px; color: var(--color-text-3); background: var(--color-fill-3); padding: 2px 6px; border-radius: 4px;">ID: {{ t.id }}</span>
                     <div style="display: flex; align-items: center; gap: 6px;">
                       <Icon icon="mdi:code-tags" style="color: rgb(var(--primary-6)); font-size: 16px;" />
                       <span style="font-weight: 600; color: var(--color-text-1); font-size: 14px;">{{ t.language.toUpperCase() }}</span>
                     </div>
                   </div>
                   <div style="display: flex; gap: 8px;" @click.stop>
                     <a-button type="text" size="small" @click="handleEditTemplate(t)">
                       <template #icon><Icon icon="mdi:pencil-outline" /></template>
                       编辑
                     </a-button>
                     <a-button type="text" status="danger" size="small" @click="handleDeleteTemplate(t)">
                       <template #icon><Icon icon="mdi:delete-outline" /></template>
                       删除
                     </a-button>
                   </div>
                 </div>
                 <div v-show="expandedTemplateIds.includes(t.id)" style="border-top: 1px solid var(--color-border-2);">
                    <pre style="background: var(--color-bg-2); padding: 16px; margin: 0; overflow-x: auto; font-family: 'JetBrains Mono', Consolas, monospace; font-size: 13px; line-height: 1.5; color: var(--color-text-2);">{{ t.code }}</pre>
                  </div>
               </div>
             </div>
          </a-spin>
        </div>
      </div>
    </a-modal>

    <!-- Add/Edit Question Template Modal -->
    <a-modal 
      v-model:visible="templateModalVisible" 
      :title="isEditTemplateMode ? '编辑题目模板' : '新增题目模板'" 
      title-align="start"
      width="600px"
      :mask-closable="false"
      @ok="handleTemplateSubmit"
      :ok-loading="templateLoading"
      :ok-text="isEditTemplateMode ? '确认修改' : '确认新增'"
      cancel-text="取消"
      modal-class="modern-modal"
    >
      <a-form :model="templateForm" layout="vertical" class="add-form">
        <a-form-item field="language" label="编程语言" required>
          <a-select v-model="templateForm.language" placeholder="请选择编程语言">
            <a-option value="java">Java</a-option>
            <a-option value="cpp">C++</a-option>
            <a-option value="go">Go</a-option>
            <a-option value="c">C</a-option>
            <a-option value="python">Python</a-option>
          </a-select>
        </a-form-item>
        
        <a-form-item field="code" label="代码模板" required>
          <a-textarea 
            v-model="templateForm.code" 
            placeholder="请输入题目模板代码" 
            :auto-size="{ minRows: 6, maxRows: 12 }" 
            allow-clear 
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive, h } from 'vue';
import { useRouter } from 'vue-router';
import { Icon } from '@iconify/vue';
import { QuestionControllerService, type QuestionQueryRequest, type QuestionVO, type QuestionAddRequest, type QuestionUpdateRequest } from '../../generated';
import { QuestionTemplateControllerService } from '../../generated/services/QuestionTemplateControllerService';
import { Message, Modal } from '@arco-design/web-vue';

const router = useRouter();

const goBack = () => {
  router.push('/questions');
};

const handleDelete = (question: QuestionVO) => {
  Modal.warning({
    title: '确认删除',
    content: () => h('div', { style: 'text-align: center; font-size: 16px; line-height: 1.6;' }, [
      h('span', null, '确定要删除题目 '),
      h('span', { style: 'color: rgb(var(--primary-6)); font-weight: bold; font-size: 18px;' }, `"${question.title}"`),
      h('span', null, ' 吗？'),
      h('div', { style: 'color: rgb(var(--danger-6)); font-size: 14px; margin-top: 12px; font-weight: 500;' }, '⚠️ 此操作不可恢复，请谨慎操作！')
    ]),
    okText: '确认删除',
    cancelText: '取消',
    hideCancel: false,
    onOk: async () => {
      try {
        const res = await QuestionControllerService.deleteQuestion({ id: question.id });
        if (res.code === 0) {
          Message.success('删除成功');
          loadData();
        } else {
          Message.error('删除失败，' + res.message);
        }
      } catch (e: any) {
        Message.error('删除失败，' + e.message);
      }
    }
  });
};

// Add/Edit Template State
const templateModalVisible = ref(false);
const isEditTemplateMode = ref(false);
const templateLoading = ref(false);
const templateForm = reactive({
  id: undefined as number | undefined,
  questionId: undefined as number | undefined,
  language: '',
  code: ''
});

// View Templates State
const viewTemplatesVisible = ref(false);
const currentQuestion = ref<QuestionVO | null>(null);
const currentTemplates = ref<any[]>([]);
const loadingTemplates = ref(false);

const handleAddTemplate = () => {
  if (!currentQuestion.value) return;
  isEditTemplateMode.value = false;
  templateForm.id = undefined;
  templateForm.questionId = currentQuestion.value.id;
  templateForm.language = '';
  templateForm.code = '';
  templateModalVisible.value = true;
};

const handleEditTemplate = (template: any) => {
  isEditTemplateMode.value = true;
  templateForm.id = template.id;
  templateForm.questionId = template.questionId;
  templateForm.language = template.language;
  templateForm.code = template.code;
  templateModalVisible.value = true;
};

const handleDeleteTemplate = (template: any) => {
  Modal.warning({
    title: '确认删除',
    content: `确定要删除 ${template.language.toUpperCase()} 语言的模板吗？`,
    okText: '确认删除',
    cancelText: '取消',
    hideCancel: false,
    onOk: async () => {
      try {
        const res = await QuestionTemplateControllerService.deleteQuestionTemplate({ id: template.id });
        if (res.code === 0) {
          Message.success('删除成功');
          // Reload templates
          if (currentQuestion.value) {
            await fetchTemplates(currentQuestion.value.id!);
          }
        } else {
          Message.error('删除失败，' + res.message);
        }
      } catch (e: any) {
        Message.error('删除失败，' + e.message);
      }
    }
  });
};

const handleTemplateSubmit = async () => {
  if (!templateForm.questionId || !templateForm.language || !templateForm.code) {
    Message.error('请填写完整信息');
    return;
  }
  templateLoading.value = true;
  try {
    let res;
    if (isEditTemplateMode.value) {
      res = await QuestionTemplateControllerService.updateQuestionTemplate({
        id: templateForm.id,
        questionId: templateForm.questionId,
        language: templateForm.language,
        code: templateForm.code
      });
    } else {
      res = await QuestionTemplateControllerService.addQuestionTemplate({
        questionId: templateForm.questionId,
        language: templateForm.language,
        code: templateForm.code
      });
    }

    if (res.code === 0) {
      Message.success(isEditTemplateMode.value ? '修改成功' : '新增成功');
      templateModalVisible.value = false;
      // Reload templates
      if (currentQuestion.value) {
        await fetchTemplates(currentQuestion.value.id!);
      }
    } else {
      Message.error((isEditTemplateMode.value ? '修改失败：' : '新增失败：') + res.message);
    }
  } catch (e: any) {
    Message.error((isEditTemplateMode.value ? '修改失败：' : '新增失败：') + e.message);
  } finally {
    templateLoading.value = false;
  }
};

const fetchTemplates = async (questionId: number) => {
  loadingTemplates.value = true;
  try {
    const res = await QuestionTemplateControllerService.listQuestionTemplateByQuestionId(questionId);
    if (res.code === 0) {
      currentTemplates.value = res.data || [];
    } else {
      Message.error('获取题目模板失败：' + res.message);
    }
  } catch (e: any) {
    Message.error('获取题目模板失败：' + e.message);
  } finally {
    loadingTemplates.value = false;
  }
};

const handleViewTemplate = async (question: QuestionVO) => {
  if (!question.id) return;
  currentQuestion.value = question;
  viewTemplatesVisible.value = true;
  expandedTemplateIds.value = []; // Reset expanded state
  await fetchTemplates(question.id);
};

const expandedTemplateIds = ref<number[]>([]);

const toggleTemplateExpand = (templateId: number) => {
  const index = expandedTemplateIds.value.indexOf(templateId);
  if (index > -1) {
    expandedTemplateIds.value.splice(index, 1);
  } else {
    expandedTemplateIds.value.push(templateId);
  }
};

const searchText = ref('');
const currentFilter = ref('全部');
const viewMode = ref('grid');
const loading = ref(false);
const problems = ref<QuestionVO[]>([]);
const total = ref(0);

const searchParams = reactive<QuestionQueryRequest>({
  current: 1,
  pageSize: 12,
  title: '',
  tags: [],
  difficulty: ''
});

// No longer needed
// const addTemplateVisible = ref(false);
// const handleAddTemplateSubmit = ...

const filters = [
  { label: '全部', value: '全部' },
  { label: '简单', value: '简单' },
  { label: '中等', value: '中等' },
  { label: '困难', value: '困难' },
];

const getDifficultyLabel = (question: QuestionVO) => {
  if (question.difficulty) return question.difficulty;
  const tags = question.tags || [];
  if (tags.includes('困难')) return '困难';
  if (tags.includes('中等')) return '中等';
  return '简单';
};

const getDifficultyColor = (diff: string) => {
  switch(diff) {
    case '简单': return 'green';
    case '中等': return 'orange';
    case '困难': return 'red';
    default: return 'gray';
  }
};

const calculatePassRate = (question: QuestionVO) => {
  if (!question.submitNum || question.submitNum === 0) return "0.00";
  return ((question.acceptedNum! / question.submitNum) * 100).toFixed(1);
};

const loadData = async () => {
  loading.value = true;
  try {
    const res = await QuestionControllerService.queryQuestion(searchParams);
    if (res.code === 0) {
      problems.value = res.data?.records ?? [];
      total.value = res.data?.total ?? 0;
    } else {
      if (res.message?.includes('Authorization') || res.code === 40100 || res.code === 40101) {
        Message.error('用户未登录，请先登录');
      } else {
        Message.error('加载失败，' + res.message);
      }
    }
  } catch (e: any) {
    if (e.message?.includes('Authorization') || e.code === 40100 || e.code === 40101 || e.response?.data?.code === 40100) {
      Message.error('用户未登录，请先登录');
    } else {
      Message.error('加载失败，' + e.message);
    }
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  searchParams.title = searchText.value;
  searchParams.current = 1;
  loadData();
};

const handleFilterChange = (val: string) => {
  currentFilter.value = val;
  searchParams.current = 1;
  const newTags = [...(searchParams.tags || [])];
  
  // Remove existing difficulty tags
  // ['简单', '中等', '困难'].forEach(d => {
  //   const idx = newTags.indexOf(d);
  //   if (idx > -1) newTags.splice(idx, 1);
  // });

  if (val !== '全部') {
    searchParams.difficulty = val;
  } else {
    searchParams.difficulty = undefined;
  }
  
  loadData();
};

const onPageChange = (page: number) => {
  searchParams.current = page;
  loadData();
};

onMounted(() => {
  loadData();
  loadStats();
});

const stats = ref([
  { label: '总题目数', value: '0', icon: 'mdi:chart-bar', color: '#722ED1', bg: 'rgba(114, 46, 209, 0.1)' },
  { label: '简单题目', value: '0', icon: 'mdi:trending-up', color: '#00B42A', bg: 'rgba(0, 180, 42, 0.1)' },
  { label: '中等题目', value: '0', icon: 'mdi:trending-neutral', color: '#FF7D00', bg: 'rgba(255, 125, 0, 0.1)' },
  { label: '困难题目', value: '0', icon: 'mdi:trending-down', color: '#F53F3F', bg: 'rgba(245, 63, 63, 0.1)' },
  { label: '平均通过率', value: '0%', icon: 'mdi:percent', color: '#165DFF', bg: 'rgba(22, 93, 255, 0.1)' },
  { label: '总提交数', value: '0', icon: 'mdi:calendar-check', color: '#D91AD9', bg: 'rgba(217, 26, 217, 0.1)', suffix: '' },
]);

const loadStats = async () => {
  try {
    const res = await QuestionControllerService.getQuestionInfo();
    if (res.code === 0 && res.data) {
      const data = res.data;
      stats.value[0].value = String(data.total ?? 0);
      stats.value[1].value = String(data.easyCount ?? 0);
      stats.value[2].value = String(data.mediumCount ?? 0);
      stats.value[3].value = String(data.hardCount ?? 0);
      // Format pass rate (assuming it comes as a decimal like 0.493 or percentage number)
      // If it's 0.493 -> 49.3%, if it's 49.3 -> 49.3%
      // Let's assume it might need formatting. If it's a raw count, calculation is needed? 
      // QuestionInfoVO has passRate, usually backend calculates it.
      stats.value[4].value = `${(data.passRate ?? 0).toFixed(1)}%`;
      
      // Format large numbers for submit count
      const submitCount = data.submitCount ?? 0;
      let submitVal = String(submitCount);
      if (submitCount > 1000000) {
        submitVal = (submitCount / 1000000).toFixed(1) + 'M';
      } else if (submitCount > 1000) {
        submitVal = (submitCount / 1000).toFixed(1) + 'K';
      }
      stats.value[5].value = submitVal;
    }
  } catch (e) {
    console.error('Failed to load stats', e);
  }
};

// Add / Edit Question Logic
const addVisible = ref(false);
const addLoading = ref(false);
const isEditMode = ref(false);
const currentId = ref<number>();

const form = reactive<QuestionUpdateRequest>({
  id: undefined,
  title: '',
  tags: [],
  answer: '',
  content: '',
  judgeConfig: {
    memoryLimit: 128,
    stackLimit: 128,
    timeLimit: 1000,
  },
  judgeCase: [
    {
      input: '',
      output: ''
    }
  ],
  difficulty: '简单'
});

const openAddModal = () => {
  // Reset form
  isEditMode.value = false;
  currentId.value = undefined;
  form.id = undefined;
  form.title = '';
  form.tags = [];
  form.answer = '';
  form.content = '';
  form.difficulty = '简单';
  form.judgeConfig = {
    memoryLimit: 128,
    stackLimit: 128,
    timeLimit: 1000,
  };
  form.judgeCase = [{ input: '', output: '' }];
  
  addVisible.value = true;
};

const handleEdit = async (question: QuestionVO) => {
  console.log('handleEdit triggered for question:', question);
  if (!question.id) {
    console.warn('handleEdit: question.id is missing');
    return;
  }
  
  addLoading.value = true;
  const loadingMsg = Message.loading({
    content: '加载题目详情中...',
    duration: 3000 // Auto close after 3s as safety net
  });
  
  try {
    console.log('Fetching details for id:', question.id);
    const res = await QuestionControllerService.queryQuestionById(question.id);
    console.log('API Response:', res);

    if (res.code === 0 && res.data) {
      const data = res.data;
      console.log('Data received:', data);
      
      isEditMode.value = true;
      currentId.value = data.id;
      
      form.id = data.id;
      form.title = data.title;
      form.content = data.content;
      form.answer = data.answer;
      form.difficulty = data.difficulty || '简单';
      
      // Parse JSON strings with extra safety
      try {
        if (typeof data.tags === 'string') {
           // Handle potential double escaping or invalid JSON
           try {
             form.tags = JSON.parse(data.tags);
           } catch {
             // Fallback: try to treat it as single tag if simple string, or empty
             form.tags = [];
             console.warn('Failed to parse tags JSON', data.tags);
           }
        } else if (Array.isArray(data.tags)) {
           form.tags = data.tags;
        } else {
           form.tags = [];
        }
      } catch (e) {
        console.error('Error parsing tags:', e);
        form.tags = [];
      }
      
      try {
         if (typeof data.judgeConfig === 'string') {
            form.judgeConfig = JSON.parse(data.judgeConfig);
         } else if (typeof data.judgeConfig === 'object' && data.judgeConfig !== null) {
            form.judgeConfig = data.judgeConfig as any;
         } else {
            form.judgeConfig = { memoryLimit: 128, stackLimit: 128, timeLimit: 1000 };
         }
      } catch (e) {
        console.error('Error parsing judgeConfig:', e);
        form.judgeConfig = { memoryLimit: 128, stackLimit: 128, timeLimit: 1000 };
      }
      
      try {
        if (typeof data.judgeCase === 'string') {
           form.judgeCase = JSON.parse(data.judgeCase);
        } else if (Array.isArray(data.judgeCase)) {
           form.judgeCase = data.judgeCase as any;
        } else {
           form.judgeCase = [];
        }
      } catch (e) {
        console.error('Error parsing judgeCase:', e);
        form.judgeCase = [];
      }
      
      if (!form.judgeCase || form.judgeCase.length === 0) {
        form.judgeCase = [{ input: '', output: '' }];
      }
      
      console.log('Form populated, opening modal');
      addVisible.value = true;
    } else {
      console.error('API Error:', res.message);
      if (res.message?.includes('Authorization') || res.code === 40100 || res.code === 40101) {
        Message.error('用户未登录，请先登录');
      } else {
        Message.error('加载详情失败：' + res.message);
      }
    }
  } catch (e: any) {
    console.error('Exception in handleEdit:', e);
    if (e.message?.includes('Authorization') || e.code === 40100 || e.code === 40101 || e.response?.data?.code === 40100) {
      Message.error('用户未登录，请先登录');
    } else {
      Message.error('加载详情失败：' + e.message);
    }
  } finally {
    console.log('handleEdit finally block executed');
    loadingMsg.close();
    addLoading.value = false;
  }
};

const addJudgeCase = () => {
  if (!form.judgeCase) form.judgeCase = [];
  form.judgeCase.push({
    input: '',
    output: ''
  });
};

const removeJudgeCase = (index: number) => {
  form.judgeCase?.splice(index, 1);
};

const handleAddSubmit = async () => {
  // Basic validation
  if (!form.title || !form.content || !form.answer) {
    Message.warning('请填写完整的题目信息');
    return false; // Prevent modal closing
  }

  if (!form.judgeCase || form.judgeCase.length === 0) {
    Message.warning('请至少添加一个测试用例');
    return false;
  }

  addLoading.value = true;
  try {
    let res;
    if (isEditMode.value) {
      res = await QuestionControllerService.updateQuestion(form);
    } else {
      res = await QuestionControllerService.addQuestion(form as QuestionAddRequest);
    }
    
    if (res.code === 0) {
      Message.success(isEditMode.value ? '修改成功' : '创建成功');
      addVisible.value = false;
      loadData(); // Reload list
    } else {
      Message.error((isEditMode.value ? '修改失败，' : '创建失败，') + res.message);
    }
  } catch (e: any) {
    Message.error((isEditMode.value ? '修改失败，' : '创建失败，') + e.message);
  } finally {
    addLoading.value = false;
  }
};
</script>

<style scoped>
:deep(.template-modal) {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}
:deep(.template-modal .arco-modal-header) {
  display: none;
}
:deep(.template-modal .arco-modal-body) {
  padding: 24px;
}
:deep(.template-modal .arco-modal-footer) {
  padding: 16px 24px;
  border-top: 1px solid var(--color-border-2);
}

.manage-container {
  min-height: 100vh;
  background-color: var(--color-bg-1);
  padding: 24px 40px;
  transition: background-color 0.3s;
}

/* Top Navigation */
.top-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}

.nav-center {
  text-align: center;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: var(--color-text-1);
  margin: 0;
  line-height: 1.4;
  letter-spacing: -0.5px;
}

.page-subtitle {
  font-size: 14px;
  color: var(--color-text-3);
  margin: 4px 0 0;
}

/* Data Overview */
.data-overview {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 20px;
  margin-bottom: 40px;
}

.stat-card {
  background: var(--color-bg-2);
  border-radius: 16px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  border: 1px solid var(--color-border);
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 20px -5px rgba(0, 0, 0, 0.1);
  border-color: transparent;
}

.stat-icon-wrapper {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
  font-size: 24px;
}

.stat-label {
  font-size: 13px;
  color: var(--color-text-3);
  margin-bottom: 4px;
  font-weight: 500;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--color-text-1);
  line-height: 1.2;
  font-family: 'DIN Alternate', 'Roboto', sans-serif;
}

.stat-decoration {
  position: absolute;
  top: -20px;
  right: -20px;
  width: 100px;
  height: 100px;
  border-radius: 50%;
  opacity: 0.05;
  filter: blur(20px);
}

/* Filter Bar */
.filter-bar {
  display: flex;
  align-items: center;
  margin-bottom: 24px;
  background: var(--color-bg-2);
  padding: 12px 16px;
  border-radius: 16px;
  border: 1px solid var(--color-border);
  flex-wrap: wrap;
  gap: 16px;
}

.search-wrapper {
  flex: 1;
  min-width: 240px;
  max-width: 400px;
}

.custom-search-input :deep(.arco-input-wrapper) {
  border-radius: 8px;
  background-color: var(--color-fill-2);
  border: 1px solid transparent;
}

.custom-search-input :deep(.arco-input-wrapper:focus-within) {
  background-color: var(--color-bg-2);
  border-color: rgb(var(--primary-6));
}

.filter-groups {
  display: flex;
  gap: 6px;
  background: var(--color-fill-2);
  padding: 4px;
  border-radius: 10px;
}

.filter-tab {
  padding: 6px 16px;
  border-radius: 8px;
  font-size: 14px;
  color: var(--color-text-2);
  cursor: pointer;
  transition: all 0.2s ease;
  font-weight: 500;
}

.filter-tab:hover {
  color: var(--color-text-1);
}

.filter-tab.active {
  background: var(--color-bg-2);
  color: rgb(var(--primary-6));
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.view-actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.icon-btn.active {
  background-color: var(--color-fill-3);
  color: rgb(var(--primary-6));
}

.result-count {
  font-size: 14px;
  color: var(--color-text-3);
  margin-bottom: 20px;
  margin-left: 4px;
}

.count-num {
  color: var(--color-text-1);
  font-weight: 700;
  margin: 0 2px;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 40px;
}

/* Problem Grid */
.problem-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  padding-bottom: 40px;
}

.problem-card {
  background: var(--color-bg-2);
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid var(--color-border);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
}

.problem-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.08);
  border-color: rgba(var(--primary-6), 0.3);
}

.card-header {
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-fill-1);
}

.problem-id {
  font-family: 'DIN Alternate', sans-serif;
  font-weight: 700;
  font-size: 18px;
  color: var(--color-text-3);
  opacity: 0.6;
}

.card-body {
  padding: 20px;
  flex: 1;
}

.problem-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--color-text-1);
  margin: 0 0 12px 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.tag-item {
  background-color: var(--color-fill-2);
  color: var(--color-text-2);
  border: none;
}

.card-metrics {
  display: flex;
  align-items: center;
  background: var(--color-fill-1);
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.metric-item {
  flex: 1;
  text-align: center;
}

.metric-divider {
  width: 1px;
  height: 24px;
  background: var(--color-border);
}

.metric-label {
  font-size: 12px;
  color: var(--color-text-3);
  margin-bottom: 2px;
}

.metric-value {
  font-size: 16px;
  font-weight: 700;
  font-family: 'DIN Alternate', sans-serif;
}

.metric-value.green { color: rgb(var(--success-6)); }
.metric-value.blue { color: rgb(var(--primary-6)); }

.card-limits {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: var(--color-text-3);
}

.limit-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.limit-icon.warning { color: rgb(var(--warning-6)); }
.limit-icon.purple { color: #722ED1; }

.card-actions {
  padding: 12px 20px;
  border-top: 1px solid var(--color-border);
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  background: var(--color-bg-2);
}

.action-btn {
  color: var(--color-text-2);
}

.action-btn:hover {
  background-color: var(--color-fill-2);
}

/* Problem List Table Styles */
.problem-list {
  background: var(--color-bg-2);
  border-radius: 16px;
  padding: 16px;
  border: 1px solid var(--color-border);
}

.custom-table :deep(.arco-table-cell) {
  padding: 16px;
}

.table-id {
  font-family: 'DIN Alternate', sans-serif;
  font-weight: 700;
  color: var(--color-text-3);
}

.table-title {
  font-weight: 500;
  color: var(--color-text-1);
}

.table-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.table-value {
  font-family: 'DIN Alternate', sans-serif;
  font-weight: 700;
}
.table-value.green { color: rgb(var(--success-6)); }
.table-value.blue { color: rgb(var(--primary-6)); }

.table-limits {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: var(--color-text-3);
}

.pagination-wrapper {
  margin-top: 40px;
  display: flex;
  justify-content: center;
  padding-bottom: 40px;
}

/* Animations */
.list-move,
.list-enter-active,
.list-leave-active {
  transition: all 0.5s ease;
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateY(30px);
}

.list-leave-active {
  position: absolute;
}

/* Responsive */
@media (max-width: 1400px) {
  .data-overview {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 1024px) {
  .problem-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .filter-bar {
    flex-direction: column;
    align-items: stretch;
  }
  .search-wrapper, .filter-groups {
    max-width: none;
  }
}

@media (max-width: 768px) {
  .problem-grid {
    grid-template-columns: 1fr;
  }
  .data-overview {
    grid-template-columns: repeat(2, 1fr);
  }
  .top-nav {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  .nav-center {
    text-align: left;
  }
}

/* Add Modal Styles */
:deep(.modern-modal) {
  border-radius: 16px;
  overflow: hidden;
}

:deep(.modern-modal .arco-modal-header) {
  border-bottom: 1px solid var(--color-border);
  padding: 20px 24px;
  height: auto;
}

:deep(.modern-modal .arco-modal-title) {
  font-weight: 700;
  font-size: 18px;
}

:deep(.modern-modal .arco-modal-body) {
  padding: 24px;
  max-height: 70vh;
  overflow-y: auto;
}

:deep(.modern-modal .arco-modal-footer) {
  border-top: 1px solid var(--color-border);
  padding: 16px 24px;
}

.form-section-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--color-text-1);
  margin: 8px 0 16px;
  padding-left: 10px;
  border-left: 3px solid rgb(var(--primary-6));
  line-height: 1.2;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.judge-cases-list {
  background: var(--color-fill-1);
  border-radius: 8px;
  padding: 12px;
}

.judge-case-item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px dashed var(--color-border);
}

.judge-case-item:last-child {
  margin-bottom: 0;
  border-bottom: none;
  padding-bottom: 0;
}

.case-index {
  width: 24px;
  height: 24px;
  background: var(--color-fill-3);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: var(--color-text-3);
  margin-top: 4px;
}

.case-inputs {
  flex: 1;
  display: flex;
  gap: 12px;
}

.empty-cases {
  text-align: center;
  color: var(--color-text-3);
  font-size: 13px;
  padding: 12px;
}

.option-easy { color: rgb(var(--success-6)); }
.option-medium { color: rgb(var(--warning-6)); }
.option-hard { color: rgb(var(--danger-6)); }
</style>
