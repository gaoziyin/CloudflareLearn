# 6.9 实战项目：Serverless 个人博客 (Project: Blog)

恭喜你！你已经掌握了 Cloudflare Pages 的核心知识。现在，我们将把所学内容综合起来，从零开始搭建一个高性能、全球分发、支持动态内容的 Serverless 个人博客。

## 1. 项目概览 (Project Overview)

### 🎯 目标
构建一个具备以下特性的博客系统：
- **高性能**: 首屏加载速度极快 (Lighthouse 100分)。
- **全球化**: 部署在 Cloudflare 边缘网络。
- **动态化**: 支持服务端渲染 (SSR)，利于 SEO。
- **现代化**: 使用 React 框架 (Remix 或 Next.js) 和 Tailwind CSS。
- **低成本**: 完全免费（使用 Cloudflare Free Plan）。

### 🏗️ 技术栈 (Tech Stack)
- **前端框架**: Remix (v2) - 天生支持 Cloudflare Workers，SSR 性能优异。
- **样式库**: Tailwind CSS - 快速构建美观界面。
- **部署平台**: Cloudflare Pages。
- **数据源**: 本地 Markdown 文件 (模拟 CMS) 或来自 GitHub API。

---

## 2. 系统架构 (System Architecture)

该博客不再是简单的静态 HTML 堆砌，而是一个动态应用。

1. **用户请求**: 访问 `https://blog.example.com/posts/my-first-post`。
2. **边缘计算**: Cloudflare Edge 接收请求，运行 Remix Loader。
3. **数据获取**: Loader 从源（例如 GitHub Raw Content 或 KV）获取 Markdown 内容。
4. **服务端渲染**: Remix 在边缘节点将 Markdown 转换为 HTML。
5. **响应返回**: 完整的 HTML 页面直接发送给浏览器，无需客户端再请求 JSON 渲染。
6. **缓存策略**: 对生成的 HTML 进行缓存（Cache-Control），大幅降低后续访问延迟。

---

## 3. 核心功能实现 (Core Implementation)

### 3.1 路由结构
```text
app/
├── routes/
│   ├── _index.tsx      (首页，文章列表)
│   └── posts/
│       └── $slug.tsx   (文章详情页，动态路由)
└── root.tsx            (全局布局)
```

### 3.2 获取文章数据 (Loader)
在 Remix 中，我们使用 `loader` 函数在服务端获取数据。

```typescript
// app/routes/posts.$slug.tsx
import { json } from "@remix-run/cloudflare";
import { useLoaderData } from "@remix-run/react";
import { marked } from "marked"; // 用于解析 Markdown

export const loader = async ({ params }) => {
  const { slug } = params;
  // 模拟：从 GitHub 获取 Markdown
  const res = await fetch(`https://raw.githubusercontent.com/user/repo/main/posts/${slug}.md`);
  
  if (!res.ok) throw new Response("Not Found", { status: 404 });
  
  const markdown = await res.text();
  const html = marked(markdown);
  
  return json({ slug, html });
};

export default function Post() {
  const { html } = useLoaderData<typeof loader>();
  return <article dangerouslySetInnerHTML={{ __html: html }} />;
}
```

### 3.3 缓存控制 (Headers)
为了极致性能，我们需要加上缓存头。

```typescript
// app/routes/posts.$slug.tsx
export const headers = () => {
  return {
    // 客户端缓存 1 小时，CDN 缓存 1 天
    "Cache-Control": "public, max-age=3600, s-maxage=86400",
  };
};
```

---

## 4. 流程图 (Flowchart)

### 博客请求处理流程 (Remix SSR)

此图展示了用户访问一篇博客文章时，Cloudflare Pages 背后的处理逻辑。

```mermaid
sequenceDiagram
    participant User as 👤 访客
    participant Edge as ⚡ Cloudflare CDN
    participant Worker as ⚙️ Remix Handler (SSR)
    participant Source as 🐙 GitHub / CMS (Markdown)

    User->>Edge: GET /posts/hello-world
    
    Edge->>Edge: 检查缓存 (Cache-Control)
    
    alt 缓存命中 (Hit)
    Edge-->>User: 返回缓存的 HTML (🚀 极速)
    else 缓存未命中 (Miss)
    Edge->>Worker: 调用 SSR 函数
    
    activate Worker
    Worker->>Source: fetch('content/hello-world.md')
    Source-->>Worker: 返回 Markdown 文本
    Worker->>Worker: Markdown -> HTML 解析
    Worker-->>Edge: 返回完整 HTML (带缓存头)
    deactivate Worker
    
    Edge->>Edge: 存入缓存
    Edge-->>User: 返回新生成的 HTML
    end
```

### CI/CD 自动化构建流程

展示从你写完一篇文章推送到 GitHub，到新内容上线的流程。

```mermaid
graph LR
    Dev[✍️ 写作/编码] -->|Git Push| Repo[GitHub 仓库]
    Repo -->|Trigger| Build[Pages 构建系统]
    
    subgraph "构建阶段"
        Build --> Install[npm install]
        Install --> BuildApp[npm run build<br/>(Remix Build)]
    end
    
    BuildApp --> Deploy[📦 部署到 Cloudflare]
    Deploy --> URL[✅ blog.pages.dev]
    
    style Deploy fill:#f96,stroke:#333
```

## 5. 项目总结 (Project Summary)

通过这个项目，我们实践了：
1. **Pages 基础**: 项目创建与 GitHub 集成。
2. **框架集成**: Remix on Cloudflare Pages。
3. **动态路由**: 处理 `/posts/:slug`。
4. **边缘渲染**: 真正的 Serverless SSR。
5. **性能优化**: 利用 Cache-Control 实现边缘缓存。

这不仅是一个博客，更是一个现代 Web 应用开发的标准模板。你可以在此基础上扩展更多功能，如评论系统（结合 D1 数据库）、访问统计（结合 Workers Analytics）等。

---

## 6. 教学理解 (Teaching Insights)

在这个项目中，最大的转变是从"写死文件"到"动态生成"。
- 以前：写 Markdown -> 编译工具 -> HTML 文件 -> 上传。修改一个字要全量重构建。
- 现在：写 Markdown -> 推送。用户访问时 -> 边缘节点读取 -> 实时生成 HTML。
这种**即时性**和**动态性**是 Serverless 给我们带来的最大红利。同时，因为运行在边缘（离用户只有 50ms），这种动态生成的延迟几乎可以忽略不计，兼顾了灵活性与速度。

---

[⬅️ 上一章: 框架支持与全栈开发](../6.7-frameworks/README.md) | [下一模块: 存储服务 (R2/KV/D1) ➡️](../../7-storage/README.md)
