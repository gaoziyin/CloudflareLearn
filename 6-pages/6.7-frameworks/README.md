# 6.7 框架支持与全栈开发 (Framework Support)

现代 Web 开发离不开各种优秀的框架。Cloudflare Pages 对主流前端和全栈框架提供了极佳的支持，特别是那些支持 Edge Runtime 的元框架 (Meta-frameworks)。

## 1. 概念说明 (Concepts)

### 🧩 渲染模式 (Rendering Modes)
理解框架支持前，先复习三种主要渲染模式：
- **CSR (Client-Side Rendering)**: 传统的 SPA，如 React/Vue。浏览器下载空白 HTML 和 JS，然后在客户端渲染。Pages 完美支持（输出为静态文件）。
- **SSG (Static Site Generation)**: 构建时预渲染所有页面为 HTML。如 Gatsby, Hugo, Next.js (Static Export)。Pages 完美支持。
- **SSR (Server-Side Rendering)**: 用户请求时在服务器动态生成 HTML。如 Next.js, Nuxt, Remix。**需要 Pages Functions 支持**。

### 🔌 适配器 (Adapters)
大多数现代全栈框架（Next.js, SvelteKit, Astro）本身不绑定特定部署平台。它们通过"适配器"模式来对接不同的运行时。
- 将框架的 `Request/Response` 对象转换为 Cloudflare Workers 的 `Fetch API` 对象。
- 将部署产物打包成 Cloudflare 能运行的 `_worker.js` 或 `functions` 目录结构。

---

## 2. 技术原理 (Technical Principles)

### 📦 框架预设 (Framework Presets)
Cloudflare Dashboard 内置了数十种框架的构建预设。
- 选择框架后，系统会自动填充默认的 `Build command` 和 `Output directory`。
- 例如选择 Next.js，命令默认为 `npx @cloudflare/next-on-pages`，输出目录为 `.vercel/output/static`。

### 🚀 Edge Runtime 兼容性
传统的 Node.js 运行时包含许多系统级 API（如 `fs`, `child_process`），这些在边缘环境（Workers）中是不可用的。
- 优秀的框架适配器会在构建阶段检查代码，确保没有调用不支持的 Node.js API。
- 或者利用 Polyfill 模拟部分 Node.js 行为（如 `AsyncLocalStorage`）。

---

## 3. 主流框架配置 (Framework Configuration)

### 3.1 Next.js
Next.js 是目前最流行的 React 框架。
- **工具**: `@cloudflare/next-on-pages`
- **特点**: 支持 App Router, API Routes, Image Optimization (部分)。
- **配置**:
  1. 安装: `npm install -D @cloudflare/next-on-pages`
  2. 修改 `package.json`: `"build": "next-on-pages"` or `"pages:build": "npx @cloudflare/next-on-pages"`
  3. 配置 Pages: Build command: `npm run pages:build`, Output dir: `.vercel/output/static`

### 3.2 Remix
Remix 原生支持 Cloudflare Workers，两者设计理念非常契合（基于 Web Standards）。
- **特点**: 极快的 SSR，优秀的嵌套路由。
- **创建**: `npx create-remix@latest --template remix-run/remix/templates/cloudflare-pages`

### 3.3 Nuxt (Vue)
Nuxt 3 对 Nitro 引擎的支持使其能轻松部署到任何地方。
- **配置**: `nuxt.config.ts`
```typescript
export default defineNuxtConfig({
  nitro: {
    preset: 'cloudflare-pages'
  }
})
```

### 3.4 Astro
以内容为中心的静态站点生成器，也支持 SSR。
- **安装适配器**: `npx astro add cloudflare`
- **配置**: `astro.config.mjs`
```javascript
import cloudflare from '@astrojs/cloudflare';
export default defineConfig({
  output: 'server',
  adapter: cloudflare()
});
```

### 3.5 SvelteKit
- **安装适配器**: `npm install -D @sveltejs/adapter-cloudflare`
- **配置**: `svelte.config.js`
```javascript
import adapter from '@sveltejs/adapter-cloudflare';
export default {
  kit: {
    adapter: adapter()
  }
};
```

---

## 4. 流程图 (Flowchart)

### 框架适配器 (Adapter) 工作原理

此图展示了框架代码是如何通过适配器转换为 Cloudflare Pages 可执行文件的。

```mermaid
graph TD
    subgraph "开发阶段 (Source Code)"
        App[我的应用代码]
        Framework[框架核心<br/>Next.js / Nuxt / SvelteKit]
        Config[配置文件<br/>nuxt.config.ts / astro.config.mjs]
    end

    App --> Framework
    Config --> Framework

    Framework -->|Build| BuildProcess{构建过程}
    
    subgraph "构建转换 (Build & Adapt)"
        BuildProcess --> StaticAssets[静态资源<br/>HTML/CSS/JS/Images]
        BuildProcess --> ServerCode[服务端逻辑<br/>API Routes / SSR Handler]
        
        ServerCode --> Adapter[🔌 Cloudflare Adapter]
        
        Adapter -->|Polyfill & Transform| WorkerScript[Generated Worker Script<br/>_worker.js / functions]
        
        note1[转换 Request/Response 对象]
        note2[移除 Node.js 特定 API]
        Adapter -.-> note1
        Adapter -.-> note2
    end

    StaticAssets --> Deploy[📦 部署到 Cloudflare Pages]
    WorkerScript --> Deploy

    style Adapter fill:#f96,stroke:#333,stroke-width:2px
    style WorkerScript fill:#ff9,stroke:#333
```

### 全栈请求处理流 (SSR)

展示 SSR 应用在边缘节点的执行流程。

```mermaid
sequenceDiagram
    participant User as 👤 用户
    participant Edge as ⚡ Cloudflare Edge
    participant Function as ⚙️ Framework Handler
    participant API as 🔌 Backend API / DB

    User->>Edge: 访问页面 /profile
    Edge->>Function: 调用 _worker.js (SSR)
    
    activate Function
    Function->>Function: 路由匹配 (Remix/Next Router)
    Function->>API: Fetch 数据 (D1/KV/第三方API)
    API-->>Function: 返回 JSON 数据
    Function->>Function: 渲染 HTML (React/Vue Component)
    Function-->>Edge: 返回完整 HTML 字符串
    deactivate Function

    Edge-->>User: 渲染好的页面 (SEO 友好)
```

## 5. 总结 (Summary)

- Cloudflare Pages 不仅能托管静态网站，结合 **Functions** 和 **框架适配器**，它能运行高性能的全栈 SSR 应用。
- **适配器 (Adapter)** 是连接上层框架与底层 Edge Runtime 的桥梁。
- 在选择技术栈时，优先考虑对 Edge Runtime 支持良好的框架（如 Remix, Astro, SvelteKit, Next.js），可以最大化 Cloudflare 的性能优势。

---

## 6. 教学理解 (Teaching Insights)

把框架比作"汽车引擎"，把部署平台（Cloudflare）比作"燃料"。
- 有些引擎（纯静态 HTML/JS）是万能的，给点电（任何静态服务器）就能跑。
- 有些高性能引擎（SSR 框架）比较挑剔，以前只能烧汽油（Node.js 服务器）。
- 但现在有了"转换器"（Adapters），让这些高性能引擎也能高效地燃烧氢能源（Edge Runtime），不仅跑得快（低延迟），还更环保省钱（Serverless 计费）。

---

[⬅️ 上一章: Pages Functions](../6.6-pages-functions/README.md) | [下一章: Vite 插件集成 ➡️](../6.8-vite-plugin/README.md)
