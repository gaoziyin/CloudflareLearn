# 📝 6.1 练习题 - Cloudflare Pages 平台介绍

完成这些练习，巩固你对 Pages 核心概念的理解。

---

## 💡 理论题

### 1. 概念理解（10分）

**问题**: 用自己的话解释什么是 Cloudflare Pages，以及它与传统静态网站托管服务（如 AWS S3）的主要区别。

<details>
<summary>💡 参考答案</summary>

Cloudflare Pages 是一个 JAMstack 平台，专为前端开发者设计，集成了：
- **Git 自动部署**：推送代码即部署
- **全球 CDN**：自动分发到 330+ 数据中心
- **边缘计算**：通过 Pages Functions 处理动态逻辑
- **零配置**：无需手动设置 CDN、SSL 等

与传统托管的区别：
1. **部署方式**：Pages 自动化 vs S3 手动上传
2. **CDN 集成**：Pages 内置 vs S3 需配置 CloudFront
3. **成本**：Pages 无流量费 vs S3 按流量计费
4. **开发体验**：Pages 预览部署 vs S3 需自建 CI/CD

</details>

---

### 2. 架构分析（15分）

**问题**: 画出 Pages 的三层架构图（用户层、边缘层、存储层），并说明每层的作用。

<details>
<summary>💡 参考答案</summary>

```
用户层（Client）
├── 浏览器、移动设备
└── 发起 HTTP/HTTPS 请求

边缘层（Edge Network）
├── CDN 缓存：快速返回静态资源
├── Pages Functions：处理动态逻辑
├── DDoS 防护：拦截恶意流量
└── SSL/TLS 终止：加密通信

存储层（Storage）
├── Pages 对象存储：存放构建产物
├── Workers KV：键值对存储
├── D1 数据库：SQL 数据库
└── R2：对象存储（如图片、视频）
```

**作用说明**：
- **用户层**：终端用户发起请求
- **边缘层**：在 330+ 节点就近处理请求，减少延迟
- **存储层**：持久化存储数据和静态资源

</details>

---

### 3. 流程理解（15分）

**问题**: 描述从 Git 推送代码到用户访问网站的完整流程（至少 8 个步骤）。

<details>
<summary>💡 参考答案</summary>

1. 开发者执行 `git push` 推送代码到 GitHub
2. GitHub 通过 Webhook 通知 Cloudflare Pages
3. Pages 触发构建任务，分配构建环境
4. 构建环境安装依赖（如 `npm install`）
5. 执行构建命令（如 `npm run build`）
6. 构建成功后，上传产物到 Pages 对象存储
7. Pages 将资源分发到全球 330+ 边缘节点
8. 用户访问域名，DNS 解析到最近的边缘节点
9. 边缘节点返回缓存的静态资源或执行 Functions
10. 响应返回给用户浏览器

</details>

---

### 4. 对比分析（20分）

**问题**: 完成以下对比表格：

| 对比维度 | Cloudflare Pages | Cloudflare Workers |
|:--------|:----------------|:------------------|
| 主要用途 | ? | ? |
| 部署方式 | ? | ? |
| 静态资源处理 | ? | ? |
| 适用场景 | ? | ? |

<details>
<summary>💡 参考答案</summary>

| 对比维度 | Cloudflare Pages | Cloudflare Workers |
|:--------|:----------------|:------------------|
| **主要用途** | 托管静态网站 + 轻量级动态逻辑 | 纯边缘计算，构建 API/中间件 |
| **部署方式** | Git 集成，自动部署 | Wrangler CLI 手动部署 |
| **静态资源处理** | ✅ 优化处理，自动缓存 | ❌ 需手动管理 |
| **适用场景** | 前端应用、博客、文档站点 | API 网关、中间件、复杂业务逻辑 |

**关键理解**：Pages Functions 本质上是特殊的 Workers，集成在 Pages 项目中。

</details>

---

### 5. 定价计算（15分）

**问题**: 假设你的网站每月有以下数据：
- 100 次代码更新（构建）
- 500 万次页面访问
- 2TB 流量
- 20 万次 Pages Functions 请求

计算使用 Cloudflare Pages 免费计划是否足够？如果不够，需要升级到付费计划吗？

<details>
<summary>💡 参考答案</summary>

**免费计划限制检查**：
- ✅ 构建次数：100 < 500（免费额度）
- ✅ 页面访问：无限制
- ✅ 流量：无限制
- ✅ Functions 请求：200,000 < 100,000/天 × 30天 = 3,000,000

**结论**：完全在免费额度内，无需升级！

**成本对比**：
- Pages 成本：$0
- 如果用 AWS S3 + CloudFront：
  - S3 存储：~$5
  - CloudFront 流量：2TB × $0.085 = $170
  - Lambda@Edge：20万 × $0.0000002 = $0.04
  - **总计：~$175/月**

**节省：$175/月！**

</details>

---

## 💻 实践题

### 6. 代码阅读（25分）

**问题**: 阅读以下 Pages Function 代码，回答问题：

```javascript
// functions/api/weather.js
export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const city = url.searchParams.get('city') || 'Beijing';
  
  const apiKey = env.WEATHER_API_KEY;
  const response = await fetch(
    `https://api.weather.com/v1/${city}?key=${apiKey}`
  );
  
  const data = await response.json();
  
  return new Response(JSON.stringify(data), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=600'
    }
  });
}
```

**问题**：
1. 这个 Function 的访问路径是什么？
2. `env.WEATHER_API_KEY` 是什么？在哪里配置？
3. `Cache-Control: max-age=600` 的作用是什么？
4. 如果不传 `city` 参数，默认查询哪个城市？

<details>
<summary>💡 参考答案</summary>

1. **访问路径**：`https://your-project.pages.dev/api/weather?city=Shanghai`
   - 文件路径 `functions/api/weather.js` 对应 URL `/api/weather`

2. **环境变量**：
   - `env.WEATHER_API_KEY` 是环境变量
   - 在 Pages 控制台的"设置 > 环境变量"中配置
   - 用于安全存储 API 密钥，不暴露在代码中

3. **缓存控制**：
   - `max-age=600` 表示缓存 10 分钟
   - 浏览器和 CDN 会缓存响应 10 分钟
   - 减少 API 调用次数，节省成本

4. **默认值**：`Beijing`（北京）
   - `url.searchParams.get('city') || 'Beijing'` 使用了短路运算符

</details>

---

### 7. 错误排查（20分）

**问题**: 某同学部署 Pages 项目后，访问网站显示 404 错误。以下是他的项目结构：

```
my-project/
├── src/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── package.json
└── README.md
```

构建配置：
- 构建命令：`npm run build`
- 输出目录：`dist`

但项目没有构建过程，直接使用纯静态文件。可能的问题是什么？如何修复？

<details>
<summary>💡 参考答案</summary>

**问题诊断**：
1. ❌ 输出目录设置为 `dist`，但文件在 `src/` 目录
2. ❌ 设置了构建命令，但项目不需要构建

**解决方案**：

**方案1：调整输出目录**
- 构建命令：留空或删除
- 输出目录：改为 `src`

**方案2：调整项目结构**
- 将 `src/` 中的文件移到根目录
- 输出目录：改为 `/`

**方案3：添加真实构建过程**
```json
// package.json
{
  "scripts": {
    "build": "cp -r src dist"
  }
}
```

**最佳实践**：对于纯静态项目，输出目录设为实际文件所在目录。

</details>

---

### 8. 场景设计（30分）

**问题**: 设计一个使用 Pages 的博客系统，需求如下：
- 文章内容存储在 Markdown 文件
- 支持动态路由（如 `/post/[slug]`）
- 需要文章浏览量统计
- 需要评论功能

请说明：
1. 选择什么框架/工具？
2. 如何实现浏览量统计？
3. 如何实现评论功能？
4. 需要使用哪些 Cloudflare 服务？

<details>
<summary>💡 参考答案</summary>

**技术选型**：

**1. 框架选择**：
- **Astro** 或 **Next.js**
- 理由：支持 Markdown、SSG、动态路由

**2. 浏览量统计实现**：
```javascript
// functions/api/views/[slug].js
export async function onRequestPost(context) {
  const { params, env } = context;
  const slug = params.slug;
  
  // 使用 Workers KV 存储浏览量
  const key = `views:${slug}`;
  const current = await env.VIEWS_KV.get(key) || '0';
  const newCount = parseInt(current) + 1;
  await env.VIEWS_KV.put(key, newCount.toString());
  
  return new Response(JSON.stringify({ views: newCount }), {
    headers: { 'Content-Type': 'application/json' }
  });
}
```

**3. 评论功能实现**：
```javascript
// functions/api/comments/[slug].js
export async function onRequestGet(context) {
  const { params, env } = context;
  const slug = params.slug;
  
  // 从 D1 数据库查询评论
  const { results } = await env.DB.prepare(
    'SELECT * FROM comments WHERE slug = ? ORDER BY created_at DESC'
  ).bind(slug).all();
  
  return new Response(JSON.stringify(results), {
    headers: { 'Content-Type': 'application/json' }
  });
}

export async function onRequestPost(context) {
  const { params, request, env } = context;
  const slug = params.slug;
  const { author, content } = await request.json();
  
  // 插入评论到 D1
  await env.DB.prepare(
    'INSERT INTO comments (slug, author, content, created_at) VALUES (?, ?, ?, ?)'
  ).bind(slug, author, content, new Date().toISOString()).run();
  
  return new Response(JSON.stringify({ success: true }), {
    headers: { 'Content-Type': 'application/json' }
  });
}
```

**4. 所需 Cloudflare 服务**：
- **Pages**：托管网站
- **Pages Functions**：处理 API 请求
- **Workers KV**：存储浏览量（简单键值）
- **D1 数据库**：存储评论（结构化数据）
- **R2**（可选）：存储文章图片

**架构图**：
```
用户浏览器
    ↓
Pages (静态博客页面)
    ↓
Pages Functions
    ├→ Workers KV (浏览量)
    └→ D1 Database (评论)
```

</details>

---

## 🎯 挑战题

### 9. 性能优化（40分）

**问题**: 你的 Pages 网站首页加载时间为 3 秒，需要优化到 < 1 秒。已知：
- 首页大小：5MB
- 包含 20 张未压缩图片（每张 200KB）
- 使用了多个第三方 JavaScript 库
- CSS 文件未压缩

请提出至少 5 个优化方案，并说明预期效果。

<details>
<summary>💡 参考答案</summary>

**优化方案**：

**1. 图片优化（预期减少 70% 体积）**
```javascript
// 使用 Cloudflare Images 或 R2 + Image Resizing
// 转换为 WebP/AVIF 格式
<img src="/cdn-cgi/image/format=auto,width=800/image.jpg" />
```
- 效果：5MB → 1.5MB

**2. 代码压缩与分割（减少 50% 体积）**
```javascript
// vite.config.js
export default {
  build: {
    minify: 'terser',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom']
        }
      }
    }
  }
}
```

**3. 启用 Brotli 压缩（减少 20-30%）**
- Pages 自动支持 Gzip 和 Brotli
- 确保构建产物没有预压缩

**4. 懒加载非关键资源**
```html
<!-- 图片懒加载 -->
<img loading="lazy" src="image.jpg" />

<!-- JavaScript 动态导入 -->
<script>
  import('/components/heavy.js').then(module => {
    module.init();
  });
</script>
```

**5. 使用 CDN 缓存策略**
```javascript
// functions/_headers
/*
  Cache-Control: public, max-age=31536000, immutable

/*.html
  Cache-Control: public, max-age=300

/api/*
  Cache-Control: no-cache
```

**6. 预加载关键资源**
```html
<link rel="preload" href="/app.css" as="style" />
<link rel="preload" href="/app.js" as="script" />
<link rel="dns-prefetch" href="https://api.example.com" />
```

**7. 使用 HTTP/3**
- Cloudflare 自动支持 HTTP/3 (QUIC)
- 在 Pages 设置中启用

**预期效果**：
- 加载时间：3s → < 1s
- 页面大小：5MB → < 1MB
- 首次内容绘制（FCP）：< 500ms
- 最大内容绘制（LCP）：< 800ms

</details>

---

### 10. 综合应用（50分）

**问题**: 设计一个基于 Pages 的 **多租户 SaaS 平台**，要求：
- 每个客户有独立子域名（如 `customer1.saas.com`）
- 动态加载客户配置（主题、功能）
- 支持自定义域名绑定
- 需要用户认证

请提供：
1. 架构设计图
2. 核心代码示例
3. 所需 Cloudflare 服务清单

<details>
<summary>💡 参考答案</summary>

**1. 架构设计**

```
用户访问: customer1.saas.com
    ↓
Cloudflare DNS (CNAME → saas.com)
    ↓
Pages 边缘节点
    ↓
Pages Functions (_middleware.js)
    ├→ 解析子域名
    ├→ 从 D1 加载客户配置
    └→ 验证用户 JWT (通过 Workers KV)
    ↓
返回定制化页面
```

**2. 核心代码**

```javascript
// functions/_middleware.js
export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  
  // 1. 解析子域名
  const hostname = url.hostname;
  const subdomain = hostname.split('.')[0];
  
  // 2. 从 D1 加载客户配置
  const { results } = await env.DB.prepare(
    'SELECT * FROM tenants WHERE subdomain = ?'
  ).bind(subdomain).first();
  
  if (!results) {
    return new Response('Tenant not found', { status: 404 });
  }
  
  // 3. 验证 JWT
  const token = request.headers.get('Authorization')?.replace('Bearer ', '');
  if (token) {
    const user = await verifyJWT(token, env.JWT_SECRET);
    context.data.user = user;
  }
  
  // 4. 注入客户配置
  context.data.tenant = results;
  
  // 5. 继续处理请求
  const response = await next();
  
  // 6. 添加自定义头
  const newHeaders = new Headers(response.headers);
  newHeaders.set('X-Tenant-ID', results.id);
  
  return new Response(response.body, {
    status: response.status,
    headers: newHeaders
  });
}

// JWT 验证函数
async function verifyJWT(token, secret) {
  // 使用 Web Crypto API 验证 JWT
  // 这里简化处理
  const payload = JSON.parse(atob(token.split('.')[1]));
  return payload;
}
```

```javascript
// functions/api/config.js
export async function onRequest(context) {
  const { data } = context;
  
  return new Response(JSON.stringify({
    tenant: data.tenant,
    user: data.user,
    theme: {
      primaryColor: data.tenant.primary_color,
      logo: data.tenant.logo_url
    },
    features: JSON.parse(data.tenant.features)
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
}
```

**3. 所需服务清单**

| 服务 | 用途 | 配置 |
|:-----|:-----|:-----|
| **Pages** | 托管前端应用 | 主项目 |
| **Pages Functions** | 中间件、API | 处理请求逻辑 |
| **D1 Database** | 存储租户配置 | `tenants` 表 |
| **Workers KV** | 缓存配置、JWT | 提高性能 |
| **R2** | 存储客户上传文件 | 用户头像、文档 |
| **Access** | 认证与授权 | JWT 验证 |

**数据库表设计**

```sql
-- D1 数据库
CREATE TABLE tenants (
  id INTEGER PRIMARY KEY,
  subdomain TEXT UNIQUE NOT NULL,
  custom_domain TEXT,
  primary_color TEXT DEFAULT '#3B82F6',
  logo_url TEXT,
  features TEXT,  -- JSON: ["feature1", "feature2"]
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  tenant_id INTEGER,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT,
  role TEXT DEFAULT 'user',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);
```

**前端配置加载**

```javascript
// app.js
async function loadTenantConfig() {
  const response = await fetch('/api/config');
  const config = await response.json();
  
  // 应用主题
  document.documentElement.style.setProperty(
    '--primary-color',
    config.theme.primaryColor
  );
  
  // 显示 Logo
  document.getElementById('logo').src = config.theme.logo;
  
  // 启用/禁用功能
  if (config.features.includes('analytics')) {
    enableAnalytics();
  }
}

loadTenantConfig();
```

**优势总结**：
- ✅ 无需为每个客户部署独立应用
- ✅ 边缘计算，全球低延迟
- ✅ 自动扩展，无服务器管理
- ✅ 成本极低（免费额度内可支持大量客户）

</details>

---

## 📊 评分标准

| 题型 | 题号 | 分值 | 难度 |
|:-----|:----:|:----:|:----:|
| 理论题 | 1-5 | 75分 | ⭐⭐ |
| 实践题 | 6-8 | 75分 | ⭐⭐⭐ |
| 挑战题 | 9-10 | 90分 | ⭐⭐⭐⭐⭐ |

**总分**: 240分  
**建议用时**: 90-120分钟

---

## 🎯 学习建议

1. **理论题**：确保理解核心概念再做题
2. **实践题**：结合代码示例动手实验
3. **挑战题**：可以查阅文档，重在思路

**通过标准**：
- 理论题：≥ 60分 → 基础扎实
- 实践题：≥ 50分 → 能够应用
- 挑战题：≥ 50分 → 掌握高级技巧

完成练习后，建议实际部署一个 Pages 项目巩固学习！🚀
