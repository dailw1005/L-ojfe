<template>
  <div class="admin-users">
    <!-- Top Navigation -->
    <header class="top-nav">
      <div class="nav-left">
        <a-button class="back-btn" @click="router.push('/admin')" type="secondary" shape="round">
          <template #icon><Icon icon="mdi:arrow-left" /></template>
          返回仪表盘
        </a-button>
      </div>
      <div class="nav-center">
        <h1 class="page-title">用户管理</h1>
        <p class="page-subtitle">查看和管理所有用户</p>
      </div>
      <div class="nav-right"></div>
    </header>

    <!-- Filter Bar -->
    <section class="filter-bar">
      <div class="search-wrapper">
        <a-input-search
          v-model="searchText"
          placeholder="搜索用户名..."
          size="large"
          allow-clear
          @search="handleSearch"
          @press-enter="handleSearch"
        >
          <template #prefix><Icon icon="mdi:magnify" /></template>
        </a-input-search>
      </div>
      <a-select v-model="filterRole" placeholder="角色筛选" allow-clear style="width: 140px" @change="handleFilterChange">
        <a-option value="admin">管理员</a-option>
        <a-option value="user">普通用户</a-option>
        <a-option value="ban">已封禁</a-option>
      </a-select>
      <a-select v-model="filterStatus" placeholder="状态筛选" allow-clear style="width: 140px" @change="handleFilterChange">
        <a-option :value="0">已禁用</a-option>
        <a-option :value="1">正常</a-option>
        <a-option :value="2">已锁定</a-option>
      </a-select>
    </section>

    <a-spin :loading="loading" style="width: 100%">
      <div class="result-count">
        共 <span class="count-num">{{ total }}</span> 位用户
      </div>

      <!-- User Table -->
      <div class="table-wrapper">
        <a-table :data="users" :bordered="false" :pagination="false" row-key="id" class="custom-table">
          <template #columns>
            <a-table-column title="ID" data-index="id" :width="70">
              <template #cell="{ record }"><span class="cell-id">#{{ record.id }}</span></template>
            </a-table-column>
            <a-table-column title="用户名" data-index="username" :width="130">
              <template #cell="{ record }"><span class="cell-username">{{ record.username }}</span></template>
            </a-table-column>
            <a-table-column title="邮箱" data-index="email" :width="200" ellipsis />
            <a-table-column title="角色" :width="100">
              <template #cell="{ record }">
                <a-tag :color="roleColor(record.role)" size="small">{{ roleLabel(record.role) }}</a-tag>
              </template>
            </a-table-column>
            <a-table-column title="等级" :width="90">
              <template #cell="{ record }">
                <span class="cell-level">Lv.{{ record.level ?? 0 }}</span>
              </template>
            </a-table-column>
            <a-table-column title="声望" data-index="reputation" :width="80" />
            <a-table-column title="状态" :width="100">
              <template #cell="{ record }">
                <a-tag :color="statusColor(record.status)" size="small">{{ statusLabel(record.status) }}</a-tag>
              </template>
            </a-table-column>
            <a-table-column title="登录次数" data-index="loginCount" :width="90" />
            <a-table-column title="最后登录" data-index="lastLoginTime" :width="170">
              <template #cell="{ record }">{{ record.lastLoginTime?.substring(0, 16) }}</template>
            </a-table-column>
            <a-table-column title="注册时间" data-index="createTime" :width="170">
              <template #cell="{ record }">{{ record.createTime?.substring(0, 16) }}</template>
            </a-table-column>
            <a-table-column title="操作" :width="200" align="center">
              <template #cell="{ record }">
                <a-space>
                  <a-dropdown trigger="click" @select="(val: string) => handleChangeRole(record, val)">
                    <a-button type="text" size="small" status="warning">
                      <template #icon><Icon icon="mdi:account-edit" /></template>
                      改角色
                    </a-button>
                    <template #content>
                      <a-doption value="admin">设为管理员</a-doption>
                      <a-doption value="user">设为普通用户</a-doption>
                      <a-doption value="ban">封禁用户</a-doption>
                    </template>
                  </a-dropdown>
                  <a-dropdown trigger="click" @select="(val: string) => handleChangeStatus(record, parseInt(val))">
                    <a-button type="text" size="small" status="danger">
                      <template #icon><Icon icon="mdi:shield-account" /></template>
                      改状态
                    </a-button>
                    <template #content>
                      <a-doption value="1">启用</a-doption>
                      <a-doption value="0">禁用</a-doption>
                      <a-doption value="2">锁定</a-doption>
                    </template>
                  </a-dropdown>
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
          :current="page.current"
          :page-size="page.pageSize"
          show-total
          @change="onPageChange"
        />
      </div>
    </a-spin>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { Icon } from '@iconify/vue';
import { AdminControllerService } from '../../generated';
import type { UserVO } from '../../generated/models/UserVO';
import { Message, Modal } from '@arco-design/web-vue';

const router = useRouter();
const loading = ref(false);
const users = ref<UserVO[]>([]);
const total = ref(0);

const searchText = ref('');
const filterRole = ref<string | undefined>(undefined);
const filterStatus = ref<number | undefined>(undefined);

const page = reactive({
  current: 1,
  pageSize: 15,
});

const roleColor = (role?: string) => {
  switch (role) {
    case 'admin': return 'red';
    case 'user': return 'blue';
    case 'ban': return 'gray';
    default: return 'gray';
  }
};

const roleLabel = (role?: string) => {
  switch (role) {
    case 'admin': return '管理员';
    case 'user': return '用户';
    case 'ban': return '已封禁';
    default: return role ?? '-';
  }
};

const statusColor = (status?: number) => {
  switch (status) {
    case 0: return 'red';
    case 1: return 'green';
    case 2: return 'orange';
    default: return 'gray';
  }
};

const statusLabel = (status?: number) => {
  switch (status) {
    case 0: return '已禁用';
    case 1: return '正常';
    case 2: return '已锁定';
    default: return String(status ?? '-');
  }
};

const loadUsers = async () => {
  loading.value = true;
  try {
    const res = await AdminControllerService.listUsers({
      current: page.current,
      pageSize: page.pageSize,
      username: searchText.value || undefined,
      role: filterRole.value,
      status: filterStatus.value,
    });
    if (res.code === 0 && res.data) {
      users.value = res.data.records ?? [];
      total.value = res.data.total ?? 0;
    }
  } catch (e: any) {
    Message.error('加载用户列表失败');
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  page.current = 1;
  loadUsers();
};

const handleFilterChange = () => {
  page.current = 1;
  loadUsers();
};

const onPageChange = (p: number) => {
  page.current = p;
  loadUsers();
};

const handleChangeRole = (user: UserVO, newRole: string) => {
  if (user.role === newRole) {
    Message.info('角色未变化');
    return;
  }
  Modal.warning({
    title: '确认修改角色',
    content: `确定要将用户 "${user.username}" 的角色从 "${roleLabel(user.role)}" 改为 "${roleLabel(newRole)}" 吗？`,
    okText: '确认',
    cancelText: '取消',
    hideCancel: false,
    onOk: async () => {
      try {
        const res = await AdminControllerService.updateUserRole({ userId: user.id, role: newRole });
        if (res.code === 0) {
          Message.success('角色修改成功');
          loadUsers();
        } else {
          Message.error(res.message ?? '操作失败');
        }
      } catch (e: any) {
        Message.error('操作失败');
      }
    },
  });
};

const handleChangeStatus = (user: UserVO, newStatus: number) => {
  if (user.status === newStatus) {
    Message.info('状态未变化');
    return;
  }
  Modal.warning({
    title: '确认修改状态',
    content: `确定要将用户 "${user.username}" 的状态从 "${statusLabel(user.status)}" 改为 "${statusLabel(newStatus)}" 吗？`,
    okText: '确认',
    cancelText: '取消',
    hideCancel: false,
    onOk: async () => {
      try {
        const res = await AdminControllerService.updateUserStatus({ userId: user.id, status: newStatus });
        if (res.code === 0) {
          Message.success('状态修改成功');
          loadUsers();
        } else {
          Message.error(res.message ?? '操作失败');
        }
      } catch (e: any) {
        Message.error('操作失败');
      }
    },
  });
};

onMounted(() => {
  loadUsers();
});
</script>

<style scoped>
.admin-users {
  min-height: 100vh;
  background: var(--color-bg-1);
  padding: 24px 40px;
}

.top-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;
}
.nav-center { text-align: center; }
.page-title { font-size: 28px; font-weight: 700; color: var(--color-text-1); margin: 0; }
.page-subtitle { font-size: 14px; color: var(--color-text-3); margin: 4px 0 0; }

.filter-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
  background: var(--color-bg-2);
  padding: 16px 20px;
  border-radius: 16px;
  border: 1px solid var(--color-border);
}
.search-wrapper { flex: 1; max-width: 360px; }

.result-count { font-size: 14px; color: var(--color-text-3); margin-bottom: 16px; }
.count-num { color: var(--color-text-1); font-weight: 700; }

.table-wrapper {
  background: var(--color-bg-2);
  border-radius: 16px;
  padding: 8px 16px;
  border: 1px solid var(--color-border);
}
.custom-table :deep(.arco-table-cell) { padding: 14px 12px; }
.cell-id { font-family: 'DIN Alternate', sans-serif; color: var(--color-text-3); font-weight: 700; }
.cell-username { font-weight: 600; color: var(--color-text-1); }

.pagination-wrapper {
  margin-top: 28px;
  display: flex;
  justify-content: center;
}

@media (max-width: 768px) {
  .admin-users { padding: 16px; }
  .top-nav { flex-direction: column; gap: 12px; }
  .filter-bar { flex-direction: column; }
  .search-wrapper { max-width: none; }
}
</style>
