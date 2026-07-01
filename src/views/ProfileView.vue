<template>
  <div class="profile-view">
    <!-- 顶部 Banner -->
    <div class="profile-banner">
      <ThemeBanner />
    </div>

    <div class="profile-container">
      <a-row :gutter="24" class="profile-row">
        <!-- 左侧：个人简介卡片 -->
        <a-col :xs="24" :md="8" :lg="7" class="profile-col">
          <a-card class="profile-card user-card" :bordered="false">
            <div class="user-card-header">
              <a-avatar
                :size="84"
                :image-url="userAvatar"
                class="user-avatar"
                style="background-color: #3370ff"
              >
                <Icon v-if="!userAvatar" icon="mdi:account" style="font-size: 40px" />
              </a-avatar>
              <div class="user-info">
                <h2 class="nickname">
                  {{ userStore.loginUser.nickname || userStore.loginUser.username || "未设置昵称" }}
                </h2>
                <div class="role-badge">
                  <a-tag color="arcoblue" size="small" bordered>
                    <template #icon><Icon icon="mdi:shield-account" /></template>
                    {{ userStore.loginUser.role || "普通用户" }}
                  </a-tag>
                </div>
              </div>
            </div>

            <a-divider style="margin: 16px 0" />

            <div class="action-buttons">
              <a-button type="primary" long shape="round" @click="openEditModal">
                <template #icon><Icon icon="mdi:pencil" /></template>
                编辑资料
              </a-button>
              <a-button long shape="round" @click="triggerFileInput">
                <template #icon><Icon icon="mdi:camera" /></template>
                修改头像
              </a-button>
              <a-button long shape="round" style="margin-top: 12px">
                <template #icon><Icon icon="mdi:share-variant" /></template>
                分享主页
              </a-button>
              <!-- 隐藏的文件输入框 -->
              <input
                type="file"
                ref="fileInputRef"
                accept="image/jpeg,image/png,image/gif"
                style="display: none"
                @change="handleFileChange"
              />
            </div>
          </a-card>

          <!-- Level & Reputation Card -->
          <a-card class="profile-card level-card" :bordered="false">
            <div class="level-card-header">
              <span class="level-card-badge" :class="'lv' + (userStore.loginUser.level ?? 0)">
                {{ levelTitle(userStore.loginUser.level) }}
              </span>
              <span class="level-card-label">Lv.{{ userStore.loginUser.level ?? 0 }}</span>
            </div>
            <div class="level-card-progress">
              <div class="level-progress-bar">
                <div class="level-progress-fill" :style="{ width: progressPercent + '%' }" />
              </div>
              <span class="level-progress-text">
                {{ userStore.loginUser.reputation ?? 0 }} / {{ nextLevelRep }}
                <template v-if="nextLevelRep < 99999">（还需 {{ needRep }} 声望升级）</template>
                <template v-else>（已达最高等级）</template>
              </span>
            </div>
            <a-divider style="margin: 12px 0" />
            <div class="level-perks">
              <div class="perk-item" :class="{ unlocked: (userStore.loginUser.level ?? 0) >= 1 }">
                <Icon :icon="(userStore.loginUser.level ?? 0) >= 1 ? 'mdi:check-circle' : 'mdi:lock'" />
                <span>Lv1 创建私有比赛</span>
              </div>
              <div class="perk-item" :class="{ unlocked: (userStore.loginUser.level ?? 0) >= 2 }">
                <Icon :icon="(userStore.loginUser.level ?? 0) >= 2 ? 'mdi:check-circle' : 'mdi:lock'" />
                <span>Lv2 创建公开比赛</span>
              </div>
              <div class="perk-item" :class="{ unlocked: (userStore.loginUser.level ?? 0) >= 3 }">
                <Icon :icon="(userStore.loginUser.level ?? 0) >= 3 ? 'mdi:check-circle' : 'mdi:lock'" />
                <span>Lv3 比赛优先展示</span>
              </div>
            </div>
          </a-card>
        </a-col>

        <!-- 右侧：详细信息 -->
        <a-col :xs="24" :md="16" :lg="17" class="profile-col">
          <a-card class="profile-card content-card" :bordered="false">
            <a-tabs default-active-key="about" size="large" animation>
              <!-- 选项卡 1: 基本资料 -->
              <a-tab-pane key="about">
                <template #title>
                  <span class="tab-title"><Icon icon="mdi:card-account-details-outline" /> 基本资料</span>
                </template>
                <div class="tab-content">
                  <a-descriptions :data="profileData" :column="{ xs: 1, md: 2 }" size="large" class="custom-descriptions">
                    <template #label="{ label }">
                      <span class="desc-label">{{ label }}</span>
                    </template>
                  </a-descriptions>
                </div>
              </a-tab-pane>

              <!-- 选项卡 2: 账号安全 -->
              <a-tab-pane key="security">
                <template #title>
                  <span class="tab-title"><Icon icon="mdi:shield-lock-outline" /> 账号安全</span>
                </template>
                <div class="tab-content">
                  <a-list :bordered="false">
                    <a-list-item>
                      <a-list-item-meta title="登录密码" description="已设置。定期修改密码可以保护账号安全。">
                        <template #avatar>
                          <div class="security-icon"><Icon icon="mdi:lock-check" /></div>
                        </template>
                      </a-list-item-meta>
                      <template #actions>
                        <a-button type="text" @click="openPasswordModal">修改</a-button>
                      </template>
                    </a-list-item>
                    <a-list-item>
                      <a-list-item-meta title="绑定邮箱" :description="userStore.loginUser.email ? `已绑定：${userStore.loginUser.email}` : '未绑定邮箱'">
                        <template #avatar>
                          <div class="security-icon"><Icon icon="mdi:email-check" /></div>
                        </template>
                      </a-list-item-meta>
                      <template #actions>
                        <a-button type="text">{{ userStore.loginUser.email ? '修改' : '绑定' }}</a-button>
                      </template>
                    </a-list-item>
                    <a-list-item>
                      <a-list-item-meta title="绑定手机" :description="userStore.loginUser.phone ? `已绑定：${userStore.loginUser.phone}` : '未绑定手机'">
                        <template #avatar>
                          <div class="security-icon"><Icon icon="mdi:cellphone-check" /></div>
                        </template>
                      </a-list-item-meta>
                      <template #actions>
                        <a-button type="text">{{ userStore.loginUser.phone ? '修改' : '绑定' }}</a-button>
                      </template>
                    </a-list-item>
                  </a-list>
                </div>
              </a-tab-pane>

              <!-- 选项卡 3: 登录日志 -->
              <a-tab-pane key="activity">
                <template #title>
                  <span class="tab-title"><Icon icon="mdi:history" /> 登录日志</span>
                </template>
                <div class="tab-content">
                  <a-timeline>
                    <a-timeline-item :dot-color="'#00b42a'">
                      <div class="log-content">
                        <div class="log-title">最近一次登录</div>
                        <div class="log-time">{{ formatDate(userStore.loginUser.lastLoginTime) }}</div>
                        <div class="log-ip" v-if="userStore.loginUser.lastLoginIp">
                           IP: {{ userStore.loginUser.lastLoginIp }}
                        </div>
                      </div>
                    </a-timeline-item>
                    <a-timeline-item label="2023-10-01" v-if="userStore.loginUser.createTime">
                      注册时间: {{ formatDate(userStore.loginUser.createTime) }}
                    </a-timeline-item>
                  </a-timeline>
                </div>
              </a-tab-pane>
            </a-tabs>
          </a-card>
        </a-col>
      </a-row>
    </div>

    <!-- 编辑资料模态框 -->
    <a-modal
      v-model:visible="editModalVisible"
      title="编辑个人资料"
      @ok="handleEditSubmit"
      @cancel="handleCancel"
    >
      <a-form :model="editForm" ref="editFormRef" layout="vertical">
        <a-form-item
          field="nickname"
          label="昵称"
          :rules="[{ required: true, message: '请输入昵称' }, { maxLength: 32, message: '昵称不能超过32个字符' }]"
        >
          <a-input v-model="editForm.nickname" placeholder="请输入昵称" :max-length="32" show-word-limit />
        </a-form-item>
        <a-form-item field="gender" label="性别">
          <a-radio-group v-model="editForm.gender">
            <a-radio :value="1">男</a-radio>
            <a-radio :value="2">女</a-radio>
            <a-radio :value="0">其他</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item
          field="birthday"
          label="生日"
        >
          <a-date-picker
            v-model="editForm.birthday"
            style="width: 100%"
            value-format="YYYY-MM-DD"
            :disabled-date="(current) => dayjs(current).isAfter(dayjs()) || dayjs(current).isBefore('1900-01-01')"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 修改密码模态框 -->
    <a-modal
      v-model:visible="passwordModalVisible"
      title="修改登录密码"
      @ok="handlePasswordSubmit"
      @cancel="handlePasswordCancel"
    >
      <a-form :model="passwordForm" ref="passwordFormRef" layout="vertical">
        <a-form-item
          field="oldPassword"
          label="旧密码"
          :rules="[{ required: true, message: '请输入旧密码' }]"
        >
          <a-input-password v-model="passwordForm.oldPassword" placeholder="请输入当前密码" />
        </a-form-item>
        <a-form-item
          field="newPassword"
          label="新密码"
          :rules="[{ required: true, message: '请输入新密码' }, { minLength: 8, message: '密码长度至少8位' }]"
        >
          <a-input-password v-model="passwordForm.newPassword" placeholder="请输入新密码（至少8位）" />
        </a-form-item>
        <a-form-item
          field="confirmPassword"
          label="确认密码"
          :rules="[
            { required: true, message: '请再次输入新密码' },
            {
              validator: (value, callback) => {
                if (value !== passwordForm.newPassword) {
                  callback('两次输入的密码不一致');
                } else {
                  callback();
                }
              }
            }
          ]"
        >
          <a-input-password v-model="passwordForm.confirmPassword" placeholder="请再次输入新密码" />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 头像上传预览模态框 -->
    <a-modal
      v-model:visible="uploadModalVisible"
      title="头像上传预览"
      @ok="handleUploadAvatar"
      @cancel="closeUploadModal"
      :ok-loading="uploadLoading"
      width="600px"
    >
      <div class="avatar-preview-container">
        <div class="cropper-wrapper">
          <vue-cropper
            ref="cropperRef"
            :img="previewImage"
            :output-size="1"
            :output-type="'png'"
            :info="true"
            :full="false"
            :can-move="true"
            :can-move-box="true"
            :fixed-box="false"
            :original="false"
            :auto-crop="true"
            :auto-crop-width="200"
            :auto-crop-height="200"
            :center-box="true"
            :high="true"
            :fixed="true"
            :fixed-number="[1, 1]"
          ></vue-cropper>
        </div>
        <p class="preview-tip">请拖拽方框裁剪头像，确认后上传</p>
      </div>
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref, reactive } from "vue";
import { useUserStore } from "@/stores/user";
import { Icon } from "@iconify/vue";
import { OpenAPI } from "../../generated/core/OpenAPI";
import dayjs from "dayjs";
import ThemeBanner from "@/components/ThemeBanner.vue";
import { Message } from "@arco-design/web-vue";
import { UserControllerService } from "../../generated/services/UserControllerService";
import type { UserUpdateRequest } from "../../generated/models/UserUpdateRequest";
import type { ChangePasswordRequest } from "../../generated/models/ChangePasswordRequest";
import { useRouter } from "vue-router";
import "vue-cropper/dist/index.css";
import { VueCropper }  from "vue-cropper";

const userStore = useUserStore();
const router = useRouter();

// Level helpers
const LEVEL_NAMES = ['新手上路', '初出茅庐', '小有所成', '融会贯通'];
const LEVEL_THRESHOLDS = [0, 50, 200, 500];

const levelTitle = (lv?: number) => {
  if (lv == null) return '新手上路';
  return LEVEL_NAMES[lv] ?? '未知';
};

const progressPercent = computed(() => {
  const rep = userStore.loginUser.reputation ?? 0;
  const lv = userStore.loginUser.level ?? 0;
  const prev = LEVEL_THRESHOLDS[lv] ?? 0;
  const next = LEVEL_THRESHOLDS[lv + 1] ?? 99999;
  if (next === 99999) return 100;
  return Math.min(100, Math.round(((rep - prev) / (next - prev)) * 100));
});

const nextLevelRep = computed(() => {
  const lv = userStore.loginUser.level ?? 0;
  return LEVEL_THRESHOLDS[lv + 1] ?? 99999;
});

const needRep = computed(() => {
  const rep = userStore.loginUser.reputation ?? 0;
  const n = nextLevelRep.value;
  if (n === 99999) return 0;
  return n - rep;
});

// 编辑模态框状态
const editModalVisible = ref(false);
const editFormRef = ref();
const editForm = reactive<UserUpdateRequest>({
  nickname: "",
  gender: 0,
  birthday: "",
});

// 修改密码模态框状态
const passwordModalVisible = ref(false);
const passwordFormRef = ref();
const passwordForm = reactive<ChangePasswordRequest>({
  oldPassword: "",
  newPassword: "",
  confirmPassword: "",
});

// 头像上传相关
const fileInputRef = ref<HTMLInputElement>();
const uploadModalVisible = ref(false);
const previewImage = ref("");
const selectedFile = ref<File | null>(null);
const uploadLoading = ref(false);
const cropperRef = ref();

const triggerFileInput = () => {
  fileInputRef.value?.click();
};

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  
  if (!file) return;
  
  // 校验文件类型
  const allowedTypes = ["image/jpeg", "image/png", "image/gif"];
  if (!allowedTypes.includes(file.type)) {
    Message.error("仅支持 JPG/PNG/GIF 格式的图片");
    // 清空选择
    target.value = "";
    return;
  }
  
  // 校验文件大小 (5MB)
  const maxSize = 5 * 1024 * 1024;
  if (file.size > maxSize) {
    Message.error("图片大小不能超过 5MB");
    target.value = "";
    return;
  }
  
  selectedFile.value = file;
  
  // 生成预览
  const reader = new FileReader();
  reader.onload = (e) => {
    previewImage.value = e.target?.result as string;
    uploadModalVisible.value = true;
  };
  reader.readAsDataURL(file);
  
  // 清空 input value，以便下次可以选择同一文件
  target.value = "";
};

const closeUploadModal = () => {
  uploadModalVisible.value = false;
  selectedFile.value = null;
  previewImage.value = "";
};

const handleUploadAvatar = async () => {
  if (!cropperRef.value) {
    Message.error("编辑器初始化失败");
    return;
  }
  
  uploadLoading.value = true;
  
  // 获取裁剪后的 blob
  cropperRef.value.getCropBlob(async (blob: Blob) => {
    if (!blob) {
      uploadLoading.value = false;
      Message.error("裁剪图片失败");
      return;
    }

    try {
      // 将 blob 转换为 File 对象，并指定文件名，解决后端校验文件格式的问题
      const file = new File([blob], "avatar.png", { type: "image/png" });

      // 调用上传接口
      const res = await UserControllerService.uploadAvatar({
        file: file
      });
      
      if (res.code === 0) {
        Message.success("头像上传成功");
        closeUploadModal();
        // 刷新用户信息
        await userStore.fetchLoginUser();
      } else {
        Message.error(res.message || "上传失败");
      }
    } catch (error: any) {
      Message.error(error.message || "上传失败，请稍后重试");
      console.error("Avatar upload error:", error);
    } finally {
      uploadLoading.value = false;
    }
  });
};

const openEditModal = () => {
  editForm.nickname = userStore.loginUser.nickname || "";
  editForm.gender = userStore.loginUser.gender || 0;
  editForm.birthday = userStore.loginUser.birthday || "";
  editModalVisible.value = true;
};

const openPasswordModal = () => {
  passwordForm.oldPassword = "";
  passwordForm.newPassword = "";
  passwordForm.confirmPassword = "";
  passwordModalVisible.value = true;
};

const handleEditSubmit = async () => {
  // 简单的校验
  if (!editForm.nickname) {
    Message.error("昵称不能为空");
    return;
  }
  
  try {
    const res = await UserControllerService.updateUserInfo(editForm);
    if (res) {
      Message.success("修改成功");
      editModalVisible.value = false;
      // 刷新用户信息
      await userStore.fetchLoginUser();
    }
  } catch (error) {
    Message.error("修改失败，请稍后重试");
    console.error(error);
  }
};

const handlePasswordSubmit = async () => {
  // 校验
  if (!passwordForm.oldPassword) {
    Message.error("请输入旧密码");
    return;
  }
  if (!passwordForm.newPassword) {
    Message.error("请输入新密码");
    return;
  }
  if (passwordForm.newPassword.length < 8) {
    Message.error("新密码长度不能少于8位");
    return;
  }
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    Message.error("两次输入的密码不一致");
    return;
  }

  try {
    const res = await UserControllerService.changePassword(passwordForm);
    if (res) {
      Message.success("密码修改成功，请重新登录");
      passwordModalVisible.value = false;
      // 退出登录并跳转
      userStore.logout();
      router.push("/login");
    } else {
      Message.error("密码修改失败");
    }
  } catch (error) {
    Message.error("密码修改失败，请检查旧密码是否正确");
    console.error(error);
  }
};

const handleCancel = () => {
  editModalVisible.value = false;
};

const handlePasswordCancel = () => {
  passwordModalVisible.value = false;
};


onMounted(() => {
  userStore.fetchLoginUser();
});

const userAvatar = computed(() => {
  if (userStore.loginUser.avatar) {
    if (userStore.loginUser.avatar.startsWith("http")) {
      return userStore.loginUser.avatar;
    }
    return `${OpenAPI.BASE}/${userStore.loginUser.avatar}`;
  }
  return "";
});

const formatGender = (gender?: number) => {
  if (gender === 1) return "男";
  if (gender === 2) return "女";
  return "保密";
};

const formatDate = (dateStr?: string) => {
  if (!dateStr) return "-";
  return dayjs(dateStr).format("YYYY-MM-DD HH:mm:ss");
};

const profileData = computed(() => [
  { label: "用户 ID", value: String(userStore.loginUser.id || "-") },
  { label: "用户名", value: userStore.loginUser.username || "-" },
  { label: "昵称", value: userStore.loginUser.nickname || "-" },
  { label: "声望", value: String(userStore.loginUser.reputation ?? 0) },
  { label: "等级", value: levelTitle(userStore.loginUser.level) + ' (Lv.' + (userStore.loginUser.level ?? 0) + ')' },
  { label: "性别", value: formatGender(userStore.loginUser.gender) },
  { label: "手机号", value: userStore.loginUser.phone || "未绑定" },
  { label: "邮箱", value: userStore.loginUser.email || "未绑定" },
  { label: "生日", value: userStore.loginUser.birthday ? dayjs(userStore.loginUser.birthday).format("YYYY年MM月DD日") : "未设置" },
  { label: "注册时间", value: formatDate(userStore.loginUser.createTime) },
]);
</script>

<style scoped>
.profile-view {
  position: relative;
  min-height: calc(100vh - 60px);
  background-color: var(--color-fill-2);
}

.profile-banner {
  height: 200px;
  width: 100%;
  overflow: hidden;
  position: relative;
}

.profile-container {
  max-width: 1200px;
  margin: -60px auto 0;
  padding: 0 16px 40px;
  position: relative;
  z-index: 1;
}

.profile-row {
  align-items: stretch; /* 让子元素等高 */
}

.profile-col {
  display: flex;
  flex-direction: column;
}

.profile-card {
  border-radius: 12px;
  background: var(--color-bg-2);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
  flex: 1; /* 撑满高度 */
  /* overflow: hidden;  <-- 移除此行，防止头像被裁剪 */
}

.user-card {
  text-align: center;
  padding: 50px 20px 30px; /* 增加内边距 */
  position: relative;
  /* margin-bottom: 20px; 移除底部间距，因为 flex 布局下会自动对齐 */
}

.user-card-header {
  margin-bottom: 24px;
  position: relative;
}

.user-avatar {
  position: absolute;
  top: -92px; /* 调整上浮距离 */
  left: 50%;
  transform: translateX(-50%);
  border: 4px solid var(--color-bg-2);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s;
  z-index: 10; /* 确保层级 */
}

.user-avatar:hover {
  transform: translateX(-50%) scale(1.05);
}

.user-info {
  margin-top: 20px;
}

.nickname {
  margin: 0 0 8px;
  font-size: 22px; /* 加大字体 */
  font-weight: 600;
  color: var(--color-text-1);
}

.role-badge {
  margin-bottom: 16px;
}

.user-bio {
  color: var(--color-text-3);
  font-size: 14px;
  line-height: 1.6;
  margin-top: 16px;
}

.user-stats {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 10px 0;
  margin: 10px 0; /* 增加外边距 */
}

.stat-item {
  flex: 1;
  cursor: pointer;
  transition: opacity 0.2s;
  padding: 8px 0;
}

.stat-item:hover {
  background-color: var(--color-fill-1); /* 增加 hover 背景 */
  border-radius: 8px;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px; /* 使用 gap 控制间距 */
}

/* 移除原有的 margin-top，改用 flex gap */
.action-buttons .arco-btn {
  margin-top: 0 !important;
}

.content-card {
  min-height: 500px; /* 增加最小高度 */
  padding: 20px; /* 增加内边距 */
}

.tab-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tab-content {
  padding: 20px 0;
}

.custom-descriptions :deep(.arco-descriptions-item-label) {
  color: var(--color-text-3);
}

.custom-descriptions :deep(.arco-descriptions-item-value) {
  color: var(--color-text-1);
  font-weight: 500;
}

.security-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: var(--color-fill-2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: rgb(var(--primary-6));
}

.log-content {
  margin-top: -4px;
}

.log-title {
  font-weight: 500;
  color: var(--color-text-1);
  margin-bottom: 4px;
}

.log-time, .log-ip {
  font-size: 12px;
  color: var(--color-text-3);
}

/* 响应式调整 */
@media (max-width: 768px) {
  .profile-container {
    margin-top: -40px;
  }
  
  .user-card {
    padding-top: 30px;
    margin-bottom: 20px; /* 移动端恢复间距 */
  }
  
  .user-avatar {
    width: 72px !important;
    height: 72px !important;
    top: -66px;
  }
}

.avatar-preview-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.cropper-wrapper {
  width: 100%;
  height: 400px;
  margin-bottom: 20px;
  background-color: var(--color-fill-2);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: inset 0 0 0 1px var(--color-border-2);
}

.preview-tip {
  color: var(--color-text-3);
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.preview-tip::before {
  content: "";
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: rgb(var(--primary-6));
}

/* Level Card */
.level-card {
  margin-top: 16px;
}
.level-card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
}
.level-card-badge {
  font-size: 13px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 12px;
}
.level-card-badge.lv0 { background: rgba(134,144,156,0.12); color: #86909C; }
.level-card-badge.lv1 { background: rgba(0,180,42,0.1); color: #00B42A; }
.level-card-badge.lv2 { background: rgba(22,93,255,0.1); color: #165DFF; }
.level-card-badge.lv3 { background: rgba(114,46,209,0.1); color: #722ED1; }
.level-card-label {
  font-size: 15px;
  font-weight: 700;
  color: var(--color-text-1);
}
.level-card-progress {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 4px;
}
.level-progress-bar {
  height: 8px;
  border-radius: 4px;
  background: var(--color-fill-2);
  overflow: hidden;
}
.level-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #165DFF, #722ED1);
  border-radius: 4px;
  transition: width 0.4s;
}
.level-progress-text {
  font-size: 12px;
  color: var(--color-text-3);
}
.level-perks {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.perk-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--color-text-4);
}
.perk-item.unlocked {
  color: var(--color-text-2);
}
.perk-item.unlocked :first-child {
  color: rgb(var(--success-6));
}
</style>
