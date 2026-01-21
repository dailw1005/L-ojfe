import {createRouter, createWebHistory, RouteRecordRaw} from "vue-router";
import HomeView from "@/views/HomeView.vue";
import ComponentsView from "@/views/ComponentsView.vue";
import NotFoundView from "@/views/NotFoundView.vue";
import LoginView from "@/views/LoginView.vue";
import RegisterView from "@/views/RegisterView.vue";

const routes: Array<RouteRecordRaw> = [
    {
        path: "/",
        name: "首页",
        component: HomeView,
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
        path: "/components",
        name: "组件示例",
        component: ComponentsView,
        meta: {nav: true},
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

export default router;
