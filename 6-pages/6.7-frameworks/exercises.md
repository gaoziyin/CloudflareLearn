# 📝 练习作业 (Exercises)

通过以下练习，熟悉将主流框架部署到 Pages 的流程。

## 练习 1: 配置 Astro 项目 (模拟)
假设你正在使用 Astro 开发一个博客。
1. 创建一个新的 `astro.config.mjs` 文件（参考示例）。
2. 在文件中导入 `@astrojs/cloudflare` 适配器。
3. 将 `output` 设置为 `server` (SSR模式) 或 `hybrid` (混合模式)。
4. 配置 `adapter` 字段。
5. *思考*: 如果不添加适配器，直接部署 Astro 项目到 Pages，会发生什么？(提示：只能作为静态站点运行，无法使用 SSR 功能)。

## 练习 2: Next.js 构建命令
Next.js 部署到 Cloudflare Pages 需要使用 `@cloudflare/next-on-pages` 工具。
1. 在你的 `package.json` `scripts` 中添加一个新的命令：
   `"pages:build": "npx @cloudflare/next-on-pages"`
2. 登录 Cloudflare Pages Dashboard，创建一个新项目。
3. 在构建配置 (Build configuration) 中：
   - **Framework preset**: 选择 `Next.js` (注意观察默认命令，有些旧预设可能还是 `next export`)。
   - **Build command**: 修改为 `npm run pages:build`。
   - **Build output directory**: 设置为 `.vercel/output/static`。

## 练习 3: 环境变量的使用
在使用框架时，读取环境变量的方式可能不同。
- **React/Next.js (Client)**: `process.env.NEXT_PUBLIC_API_URL`
- **Vite/Vue (Client)**: `import.meta.env.VITE_API_URL`
- **Sever Side (Workers)**: 通常通过 `context.env` 或 `process.env` (如果适配器支持)。

请查阅你所选框架的文档，找出如何在 **服务端代码** (如 Next.js API Routes 或 Astro Endpoints) 中读取 Cloudflare 绑定的 KV 或 D1 数据库。

## 💡 挑战任务
创建一个最小化的 Remix 项目 (使用 Cloudflare 模板)，并在本地运行 `npm run dev` (通常会启动 Wrangler 模拟环境)。观察控制台输出，确认它是运行在 Miniflare/Workerd 环境中，而不是 Node.js 环境中。
