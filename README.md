# yuoj-frontend

## 根据后台生成代码

```shell
openapi --input http://localhost:8121/api/v2/api-docs --output ./generated --client axios
```
# Vue 3 初始化模板

一个基于 Vue 3 + TypeScript 的通用前端项目模板，使用 Vite 构建，集成 Vue Router、Pinia、Arco Design、Axios 等。适合作为新业务的起步脚手架。

## 技术栈
- 框架：`Vue 3`
- 构建：`Vite`
- 路由：`Vue Router 4`
- 状态：`Pinia`
- UI：`@arco-design/web-vue`
- 网络：`Axios`（最小封装）
- 可选组件：`monaco-editor`（代码编辑器，懒加载）

## 快速开始
- 安装依赖：`npm install`
- 开发启动：`npm run dev`
- 生产构建：`npm run build`
- 本地预览：`npm run preview`

## 目录结构
- `index.html`：Vite 入口模板
- `vite.config.ts`：Vite 配置，`@` 指向 `src`
- `src/`
  - `assets/`：静态资源
  - `components/`：通用组件（如 `GlobalHeader.vue`、`CodeEditor.vue`）
  - `layouts/`：布局（`BasicLayout.vue`）
  - `lib/`：工具与封装（`http.ts` 最小 Axios 封装）
  - `router/`：路由（基础示例路由）
  - `stores/`：Pinia 示例（`app.ts`）
  - `views/`：页面（`HomeView.vue`、`ComponentsView.vue`、`NotFoundView.vue`）
  - `App.vue`：根组件
  - `main.ts`：应用入口（注册 Arco、Pinia、Router）
- `.env.example`：环境变量示例

## 路由说明
- 基础路由：
  - `/` 首页（欢迎页）
  - `/components` 组件示例页
  - `/:pathMatch(.*)*` 404 页面
- 导航菜单来源：路由项 `meta.nav === true` 会出现在头部导航（见 `GlobalHeader.vue`）

## 状态管理
- 使用 Pinia（取代 Vuex）
- 示例：`src/stores/app.ts`（主题、语言设置）
- 使用示例：
  - 引入：`import { useAppStore } from "@/stores/app";`
  - 使用：`const app = useAppStore(); app.setTheme("dark");`

## 网络请求
- 位置：`src/lib/http.ts`
- 基础地址：`import.meta.env.VITE_API_BASE_URL`
- 使用示例：
  - `import http from "@/lib/http";`
  - `const res = await http.get("/api/demo");`

## 环境变量
- 在项目根目录创建 `.env.local`：
```
VITE_API_BASE_URL=http://localhost:3000
```

## UI 组件（Arco）
- 已在 `main.ts` 全局注册，可直接使用：
  - 示例：`<a-button type="primary">Primary</a-button>`
- 文档：https://arco.design/vue/docs/start

## 代码编辑器（可选）
- 组件：`src/components/CodeEditor.vue`
- 动态导入 `monaco-editor`，减少初始包体：
  - 在挂载时 `import("monaco-editor")` 后创建实例

## 别名与导入
- 别名：`@` 指向 `/src`（见 `vite.config.ts`）
- 建议引入 `.vue` 文件时显式写扩展名：`import Foo from "@/components/Foo.vue"`

## 定制指南
- 新增页面
  - 在 `src/views/` 新建页面组件
  - 在 `src/router/index.ts` 增加路由项（如需显示在导航，添加 `meta.nav: true`）
- 新增状态
  - 在 `src/stores/` 新建 Pinia Store 并在页面中引入使用
- 新增接口
  - 在 `src/lib/http.ts` 使用 Axios 实例进行调用，必要时建立 service 层

## 迁移说明
- 本模板由一个 OJ 业务前端重构而来，移除了：
  - 后端 SDK：`generated/`
  - 权限系统：`src/access/`
  - OJ 相关视图与布局：题目、用户、Admin、NoAuth 等
  - Vue CLI 配置与入口页面：改为 Vite
- 保留与优化：
  - Arco UI、全局布局与头部导航
  - 路由与页面结构（示例化）
  - 代码编辑器组件（懒加载）

## 常见问题
- `@` 别名不生效
  - 请确认 `vite.config.ts` 中 `resolve.alias["@"] = "/src"`
  - 引入 `.vue` 文件时显式扩展名通常更稳定
- 图标 404
  - 若需要 `favicon.ico`，将图标放置项目根或修改 `index.html` 中的引用
- 组件样式报错
  - 初版 OJ 项目使用了 `bytemd`，本模板默认不包含；如需 Markdown，请按需安装

## 许可证
- 自由使用与修改；如需开源许可，可根据你的团队规范添加 `LICENSE` 文件。
