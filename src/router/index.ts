import {createRouter, createWebHistory, RouteRecordRaw} from "vue-router";
import { useUserStore } from "@/stores/user";
import HomeView from "@/views/HomeView.vue";
import NotFoundView from "@/views/NotFoundView.vue";
import LoginView from "@/views/LoginView.vue";
import RegisterView from "@/views/RegisterView.vue";

const routes: Array<RouteRecordRaw> = [
    {
        path: "/",
        name: "AI",
        component: HomeView,
        meta: {nav: true},
    },
    {
        path: "/questions",
        name: "题库",
        component: () => import("@/views/QuestionView.vue"),
        meta: {nav: true},
    },
    {
        path: "/login",
        name: "登录",
        component: LoginView,
        meta: {hideInMenu: true},
    },
    {
        path: "/register",
        name: "注册",
        component: RegisterView,
        meta: {hideInMenu: true},
    },
    {
    path: "/profile",
    name: "个人信息",
    component: () => import("../views/ProfileView.vue"),
    meta: {
      hideInMenu: true,
    },
  },
  {
    path: "/manage/question",
    name: "题目管理",
    component: () => import("@/views/ProblemManageView.vue"),
    meta: {
      hideInMenu: true,
      hideGlobalHeader: true,
      hideFooter: true,
      noPadding: true,
      requiredRole: "admin",
    },
  },
  {
    path: "/admin",
    name: "管理后台",
    component: () => import("@/views/AdminDashboardView.vue"),
    meta: {
      hideInMenu: true,
      hideGlobalHeader: true,
      hideFooter: true,
      noPadding: true,
      requiredRole: "admin",
    },
  },
  {
    path: "/admin/users",
    name: "用户管理",
    component: () => import("@/views/AdminUserManageView.vue"),
    meta: {
      hideInMenu: true,
      hideGlobalHeader: true,
      hideFooter: true,
      noPadding: true,
      requiredRole: "admin",
    },
  },
  {
    path: "/submissions",
    name: "做题记录",
    component: () => import("@/views/SubmissionRecordsView.vue"),
    meta: {nav: true},
  },
  {
    path: "/solutions",
    name: "题解社区",
    component: () => import("@/views/SolutionCommunityView.vue"),
    meta: {nav: true},
  },
  {
    path: "/solution/publish",
    name: "发布题解",
    component: () => import("@/views/SolutionPublishView.vue"),
    meta: {
      hideInMenu: true,
      requiresAuth: true, // 使用 requiresAuth 标记需要登录
    },
  },
  {
    path: "/contests",
    name: "编程竞赛",
    component: () => import("@/views/ContestListView.vue"),
    meta: { nav: true },
  },
  {
    path: "/contest/:id",
    name: "比赛详情",
    component: () => import("@/views/ContestDetailView.vue"),
    meta: { hideInMenu: true, requiresAuth: true },
  },
  {
    path: "/contest/:id/ranking",
    name: "比赛排行榜",
    component: () => import("@/views/ContestRankingView.vue"),
    meta: { hideInMenu: true },
  },
  {
    path: "/contest/:id/problem/:questionId",
    name: "比赛做题",
    component: () => import("@/views/ContestSolveView.vue"),
    meta: {
      hideInMenu: true,
      hideGlobalHeader: true,
      hideFooter: true,
      noPadding: true,
      requiresAuth: true,
    },
  },
  {
    path: "/solution/:id",
    name: "题解详情",
    component: () => import("@/views/SolutionDetailView.vue"),
    meta: {
      hideInMenu: true,
    },
  },
  {
    path: "/question/:id",
    name: "做题",
    component: () => import("@/views/QuestionSolveView.vue"),
    meta: {
      hideInMenu: true,
      hideGlobalHeader: true,
      hideFooter: true,
      noPadding: true,
    },
  },
  {
    path: "/:pathMatch(.*)*",
        name: "未找到",
        component: NotFoundView,
        meta: {hideInMenu: true},
    },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore();

  // 检查是否需要登录（无论角色）
  if (to.meta?.requiresAuth || to.meta?.requiredRole) {
    if (!userStore.token) {
      next("/login");
      return;
    }

    if (!userStore.loginUser.role) {
      await userStore.fetchLoginUser();
    }

    // 如果还需要特定角色权限
    if (to.meta?.requiredRole && userStore.loginUser.role !== to.meta.requiredRole) {
      next("/");
      return;
    }
  }
  next();
});

export default router;
