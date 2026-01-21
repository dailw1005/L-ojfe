import { createApp } from "vue";
import App from "./App.vue";
import ArcoVue from "@arco-design/web-vue";
import "@arco-design/web-vue/dist/arco.css";
import "@/assets/global.css"; // 引入自定义全局样式
import router from "./router";
import { createPinia } from "pinia";
import { useUserStore } from "./stores/user";
import "@/lib/axios-setup"; // 注册 Axios 拦截器

const app = createApp(App);
const pinia = createPinia();

app.use(ArcoVue);
app.use(pinia);
app.use(router);

// 初始化用户状态（恢复Token）
const userStore = useUserStore();
userStore.loadToken();

app.mount("#app");
