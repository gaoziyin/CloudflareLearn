# 6.1 Cloudflare Pages 平台介绍

> **学习目标**  
> - 理解 Cloudflare Pages 的核心概念和工作原理
> - 掌握 Pages 与传统托管服务的区别
> - 了解 Pages 的核心优势和适用场景
> - 熟悉 Pages 的定价模式和限制

---

## 📚 什么是 Cloudflare Pages？

**Cloudflare Pages** 是一个为前端开发者设计的 **JAMstack 平台**，用于快速部署和托管静态网站与全栈应用。它将静态托管、边缘计算（Pages Functions）、全球CDN和持续部署完美结合。

### 核心特点

| 特性 | 说明 |
|:-----|:-----|
| 🚀 **闪电般的部署** | Git 推送后自动构建和部署，平均 < 2 分钟 |
| 🌍 **全球CDN** | 自动分发到 Cloudflare 的 330+ 个数据中心 |
| 🔒 **自动HTTPS** | 免费 SSL 证书，支持自定义域名 |
| 🔄 **Git 原生集成** | 支持 GitHub、GitLab 直接连接 |
| ⚡ **边缘计算** | 通过 Pages Functions 实现服务端逻辑 |
| 💰 **慷慨免费额度** | 每月 500 次构建，无限带宽 |

---

## 🏗️ Pages 的工作原理

Cloudflare Pages 的部署流程可以分为以下几个阶段：

```mermaid
flowchart TD
    A[开发者推送代码到 Git] --> B[Cloudflare 检测到变更]
    B --> C[触发自动构建]
    C --> D{构建成功?}
    D -->|是| E[生成静态资源]
    D -->|否| F[发送失败通知]
    E --> G[部署到全球边缘网络]
    G --> H[自动分发到 330+ 数据中心]
    H --> I[用户访问 pages.dev 或自定义域名]
    I --> J[边缘节点返回内容]
    
    style A fill:#e1f5ff
    style G fill:#d4edda
    style J fill:#fff3cd
```

### 详细流程说明

1. **代码推送阶段**
   - 开发者将代码推送到 GitHub/GitLab 仓库
   - Cloudflare 通过 Webhook 监听仓库变更

2. **构建阶段**
   - 在隔离的构建环境中执行构建命令
   - 支持 Node.js、Python、Go 等运行时
   - 可自定义构建命令和环境变量

3. **部署阶段**
   - 构建产物上传到 Cloudflare 的分布式存储
   - 自动生成唯一的部署 URL（如 `abc123.project.pages.dev`）
   - 分发到全球边缘节点（通常 < 30 秒）

4. **访问阶段**
   - 用户请求被路由到最近的数据中心
   - 边缘节点返回缓存的静态资源
   - 动态内容通过 Pages Functions 处理

---

## 🆚 Pages vs 传统托管服务

| 对比维度 | Cloudflare Pages | Netlify/Vercel | 传统主机 (如 AWS S3) |
|:--------|:----------------|:---------------|:-------------------|
| **部署速度** | ⚡ < 2分钟 | 🟢 2-5分钟 | 🔴 手动，5-30分钟 |
| **全球CDN** | ✅ 330+ 节点 | ✅ 可用 | ❌ 需额外配置 |
| **自动构建** | ✅ 内置 | ✅ 内置 | ❌ 需CI/CD |
| **边缘计算** | ✅ Pages Functions | ✅ Edge Functions | ❌ 需 Lambda@Edge |
| **免费额度** | 🎁 500次构建/月 | 🎁 300分钟/月 | 💸 按流量计费 |
| **自定义域名** | ✅ 免费 HTTPS | ✅ 免费 HTTPS | 🟡 需配置证书 |
| **DDoS 防护** | ✅ 免费无限 | 🟡 基础防护 | ❌ 需额外购买 |

---

## 💡 Pages 的核心优势

### 1. **零配置的全球分发**
传统方式部署静态网站需要：
- 配置 S3 存储桶
- 设置 CloudFront CDN
- 配置 SSL 证书
- 设置缓存策略

**Pages 只需连接 Git 仓库，所有配置自动完成！**

### 2. **无限带宽，无流量费用**
```python
# 传统AWS成本计算示例
monthly_traffic = 1_000_000  # 100万次访问
avg_page_size = 2  # 每页平均 2MB

data_transfer = monthly_traffic * avg_page_size  # 2TB
aws_cost = data_transfer * 0.09  # $0.09/GB

print(f"AWS 月成本: ${aws_cost:.2f}")  # 输出: AWS 月成本: $184.32

# Cloudflare Pages 成本
pages_cost = 0  # 免费！
```

### 3. **预览部署与分支部署**
每个分支和 Pull Request 都会生成独立的预览环境：

```bash
# 主分支
https://my-project.pages.dev

# 开发分支
https://dev.my-project.pages.dev

# PR #123 预览
https://123.my-project.pages.dev
```

### 4. **内置边缘计算能力**
通过 Pages Functions 可以在边缘处理动态逻辑：

```javascript
// functions/api/hello.js
export async function onRequest(context) {
  // 这段代码运行在全球 330+ 个边缘节点
  return new Response(JSON.stringify({
    message: "Hello from the edge!",
    location: context.request.cf.city  // 用户所在城市
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
}
```

---

## 🎯 适用场景

### ✅ 非常适合

1. **静态网站**
   - 企业官网、产品落地页
   - 技术博客、文档站点
   - 个人作品集

2. **现代前端框架**
   - React、Vue、Svelte 应用
   - Next.js、Nuxt、Astro 项目
   - Gatsby、Hugo 静态站点生成器

3. **全栈应用**
   - 结合 Pages Functions 处理 API
   - 与 Workers KV/D1/R2 集成存储
   - 实现表单处理、认证等功能

### ❌ 不太适合

1. **传统服务器应用**
   - 需要长时运行的后端服务
   - 复杂的数据库事务（建议用 Workers + D1）

2. **大文件托管**
   - 视频流媒体（单文件 > 25MB）
   - 大型资源库（建议用 R2）

3. **实时性要求极高的应用**
   - 虽然 Pages Functions 支持 WebSocket，但建议用 Durable Objects

---

## 📊 定价与限制（2026年）

### 免费计划 (Free)

| 项目 | 限制 |
|:-----|:-----|
| **构建次数** | 500 次/月 |
| **并发构建** | 1 个 |
| **请求次数** | 无限 |
| **带宽** | 无限 |
| **自定义域名** | 100 个/项目 |
| **Pages Functions** | 100,000 请求/天 |
| **构建时间** | 最长 20 分钟 |

### 付费计划 ($20/月起)

| 项目 | 限制 |
|:-----|:-----|
| **构建次数** | 5,000 次/月 |
| **并发构建** | 5 个 |
| **Pages Functions** | 1,000 万请求/月 |
| **高级功能** | 访问控制、分析、A/B测试 |

---

## 🔍 技术架构深入理解

### Pages 的三层架构

```
┌─────────────────────────────────────────────────┐
│           用户浏览器 (Browser)                   │
└──────────────────┬──────────────────────────────┘
                   │ HTTPS 请求
                   ▼
┌─────────────────────────────────────────────────┐
│     Cloudflare Edge (330+ 数据中心)             │
│  ┌──────────────┐  ┌──────────────────────┐    │
│  │ 静态资源缓存  │  │ Pages Functions      │    │
│  │ (HTML/CSS/JS)│  │ (边缘计算)           │    │
│  └──────────────┘  └──────────────────────┘    │
└──────────────────┬──────────────────────────────┘
                   │ 如需访问源站
                   ▼
┌─────────────────────────────────────────────────┐
│        Pages Origin Storage                     │
│        (分布式对象存储)                          │
└─────────────────────────────────────────────────┘
```

### 缓存策略

Pages 采用**智能缓存策略**：

1. **HTML 文件**：短期缓存（5分钟），支持快速更新
2. **静态资源**：长期缓存（1年），基于文件哈希
3. **动态路由**：Pages Functions 处理，可自定义缓存

```javascript
// 自定义缓存示例
export async function onRequest(context) {
  const response = await fetch("https://api.example.com/data");
  
  // 设置缓存策略
  return new Response(response.body, {
    headers: {
      'Cache-Control': 'public, max-age=3600',  // 缓存1小时
      'CDN-Cache-Control': 'max-age=86400'      // CDN缓存24小时
    }
  });
}
```

---

## 🚀 快速上手步骤

虽然详细操作会在后续章节学习，这里给出一个概览：

```mermaid
flowchart LR
    A[准备项目代码] --> B[推送到 GitHub]
    B --> C[登录 Cloudflare Dashboard]
    C --> D[创建 Pages 项目]
    D --> E[连接 Git 仓库]
    E --> F[配置构建命令]
    F --> G[点击部署]
    G --> H[自动构建和发布]
    
    style A fill:#e3f2fd
    style D fill:#fff3e0
    style H fill:#c8e6c9
```

### 简单示例

假设你有一个基础的 HTML 网站：

```html
<!-- index.html -->
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>我的第一个 Pages 网站</title>
</head>
<body>
  <h1>Hello from Cloudflare Pages!</h1>
  <p>部署时间: <span id="time"></span></p>
  
  <script>
    document.getElementById('time').textContent = new Date().toLocaleString();
  </script>
</body>
</html>
```

**部署流程**：
1. 将代码推送到 GitHub
2. 在 Pages 控制台选择该仓库
3. 构建命令留空（纯静态）
4. 输出目录填 `/`
5. 点击"保存并部署"

**几分钟后，你的网站就会在 `https://your-project.pages.dev` 上线！**

---

## 📈 Pages vs Workers 的区别

许多初学者会困惑 Pages 和 Workers 的关系：

| 维度 | Pages | Workers |
|:-----|:------|:--------|
| **主要用途** | 托管静态网站 + 简单动态逻辑 | 纯边缘计算，构建API/中间件 |
| **开发模式** | Git 集成，自动部署 | Wrangler CLI 部署 |
| **静态资源** | ✅ 优化处理 | ❌ 需手动管理 |
| **构建过程** | ✅ 自动构建前端项目 | ❌ 需预编译 |
| **适用场景** | 前端应用、博客、文档 | API网关、中间件、复杂逻辑 |

**关键理解**：
- **Pages = 静态托管 + Pages Functions（基于 Workers）**
- **Workers = 纯边缘计算平台**

Pages Functions 本质上就是特殊的 Workers，只是集成在 Pages 项目中。

---

## 🎓 学习路径建议

```
第1步: 理解 Pages 概念（本章）
   ↓
第2步: 实践 Git 集成部署（6.2）
   ↓
第3步: 学习构建配置（6.3）
   ↓
第4步: 掌握 Pages Functions（6.6）
   ↓
第5步: 框架集成实战（6.7）
   ↓
第6步: 完整项目实战（6.9）
```

---

## 🔑 关键要点总结

1. **Pages 是什么？**
   - JAMstack 平台，用于部署静态网站和全栈应用
   - 集成 Git、CDN、边缘计算于一体

2. **核心优势**
   - 零配置全球分发
   - 无限带宽，慷慨免费额度
   - 预览部署和分支部署
   - 内置边缘计算能力

3. **工作流程**
   ```
   Git 推送 → 自动构建 → 全球部署 → 边缘服务
   ```

4. **适用场景**
   - ✅ 前端应用、博客、文档站点
   - ✅ Next.js、Nuxt 等现代框架
   - ❌ 传统服务器应用、大文件托管

5. **与 Workers 的关系**
   - Pages = 静态托管 + Workers（Pages Functions）
   - Pages 更适合前端开发者
   - Workers 更适合后端逻辑

---

## 🤔 常见问题

### Q1: Pages 能否运行后端代码？
**A**: 可以！通过 **Pages Functions**，你可以在边缘运行服务端逻辑，处理 API 请求、表单提交等。但它是无状态的，不适合传统的有状态后端服务。

### Q2: 免费额度够用吗？
**A**: 对于个人项目和中小型网站，完全够用：
- 500次构建/月 ≈ 每天 16 次部署
- 无限请求和带宽
- 100,000 Pages Functions 请求/天

### Q3: 如何处理动态内容？
**A**: 三种方式：
1. 客户端渲染（CSR）
2. 构建时预渲染（SSG）
3. Pages Functions 边缘渲染（SSR）

### Q4: Pages 支持哪些构建工具？
**A**: 几乎所有现代工具：
- **框架**: Next.js, Nuxt, Astro, SvelteKit, Remix
- **构建工具**: Vite, Webpack, Rollup, esbuild
- **SSG**: Gatsby, Hugo, Jekyll, Eleventy

---

## 📚 延伸阅读

- [官方文档: Cloudflare Pages](https://developers.cloudflare.com/pages/)
- [Pages Functions 完整指南](https://developers.cloudflare.com/pages/functions/)
- [Pages 部署配置参考](https://developers.cloudflare.com/pages/configuration/)

---

## 🎯 下一步

现在你已经理解了 Pages 的核心概念，接下来我们将：
- **6.2**: 实践 Git 集成与自动部署
- **6.3**: 学习构建配置与环境变量
- **6.4**: 掌握预览部署和分支部署策略

准备好开始实践了吗？让我们在下一章节动手部署第一个 Pages 项目！🚀
