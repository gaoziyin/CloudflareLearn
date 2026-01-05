# 7.6 R2 公开访问与 CDN 集成

在企业级开发中，R2 不仅仅是一个存文件的硬盘，更是全球内容分发网络（CDN）的源站。本章将深入探讨如何正确地暴露 R2 数据，使其能够利用 Cloudflare 庞大的边缘网络进行加速。

## 1. 访问模型详解 (Access Models)

### ⛔ 私有访问 (Private Access)
- **默认状态**: 所有 Bucket 创建时都是私有的。
- **适用**: 仅供 Worker 内部调用、日志归档、备份。
- **机制**: 必须通过签名 (Signed) 的 S3 API 或 Worker Binding 访问。

### 🌏 公开访问 (Public Access via Custom Domain)
- **核心机制**: 将 **自定义域名** (如 `assets.example.com`) CNAME 到 R2 Bucket。
- **架构优势**: 
  - **Zero Egress Fees**: 即使流量达到 PB 级，只要通过 Cloudflare CDN 分发，流出流量费为 **0**。
  - **Global CDN**: R2 自动部署在 Cloudflare 边缘背后，享受 Anycast 加速。
  - **TLS/SSL**: 自动签发证书，支持 HTTP/2 和 HTTP/3。

### 🚧 调试访问 (R2.dev)
- Cloudflare 会分配类似 `pub-xxx.r2.dev` 的域名。
- **大师忠告**: **切勿在生产环境使用**。它有严格的速率限制 (Rate Limiting)，且无法自定义缓存策略，仅供开发测试。

---

## 2. CDN 集成与缓存策略 (CDN & Caching)

这里的关键在于理解：**R2 是源站，CDN 是缓存层**。

### 2.1 缓存控制头 (Cache-Control)
当 CDN 节点向 R2 请求文件时，R2 返回的 `Cache-Control` 头决定了 CDN 会缓存多久，以及浏览器会缓存多久。

在上传文件时（PUT），你应该根据文件类型设置 Metadata：

| 文件类型 | 推荐 Cache-Control | 理由 |
|:---|:---|:---|
| **带 Hash 的静态资源** <br> (e.g. `logo.a1b2c.png`) | `public, max-age=31536000, immutable` | 内容永远不会变，缓存一年，浏览器甚至不需要发请求确认。 |
| **可变资源** <br> (e.g. `avatar.jpg`) | `public, max-age=3600, must-revalidate` | 缓存一小时，过期后必须回源验证 ETag。 |
| **HTML 文件** | `no-cache` | 每次都要回源确认是否有更新。 |

### 2.2 强制覆盖 (Cache Rules)
如果你无法控制上传时的 Header，可以在 Cloudflare Dashboard 的 **Cache Rules** 中，针对该域名配置强制缓存规则（Edge Cache TTL）。

---

## 3. 生产环境最佳实践 (Production Best Practices)

### ✅ 不要用 R2 托管整站
虽然 R2 能返回 HTML，但它缺乏**路由重写** (SPA Rewrite)、**预渲染**构建流等现代前端部署必备功能。
*   **Web 应用 (React/Vue)**: 请使用 **Cloudflare Pages**。
*   **静态资源 (图片/视频/PDF)**: 请使用 **R2**。

### ✅ 开启 CORS
如果你在 `www.example.com` 引用 `assets.example.com` 的字体或通过 JS 加载图片，必须在 Bucket 设置中配置 CORS 允许 `www.example.com`。

### ✅ 访问控制 (WAF & Access)
R2 绑定自定义域名后，它就处于 Cloudflare 防护伞下。你可以：
*   使用 **WAF** 拦截恶意爬虫。
*   使用 **Cloudflare Access** 限制只有公司员工能访问内部文档 Bucket。

---

## 4. 流程图 (Flowchart)

### R2 公开访问架构 (Architecture)

此图展示了生产环境中标准的 R2 访问链路。注意请求是如何被 CDN 拦截并缓存的。

```mermaid
flowchart TD
    User["👤 用户"]
    WAF["🛡️ WAF / Firewall"]
    CDN["⚡ Cloudflare Edge Cache"]
    R2["🪣 R2 Bucket (Origin)"]

    User --"GET https://assets.site.com/img.png"--> WAF
    WAF --"Pass"--> CDN
    
    CDN --"Check Cache"--> CacheResult{Hit?}
    
    CacheResult --"Yes (Hit)"--> User
    
    CacheResult --"No (Miss)"--> R2
    R2 --"Return File + Cache-Control"--> CDN
    CDN --"Store in Edge"--> User

    style CDN fill:#9f9,stroke:#333,stroke-width:2px
    style R2 fill:#ddd,stroke:#333
```

### 缓存策略决策树 (Cache Strategy)

如何决定给资源设置什么样的缓存头？

```mermaid
graph TD
    Start[上传文件] --> Q1{文件内容会变化吗?}
    
    Q1 --"不会 (Hash文件名)"--> C1[Immutable / Max-Age 1年]
    Q1 --"会 (固定文件名)"--> Q2{更新频率高吗?}
    
    Q2 --"高 (HTML/Config)"--> C2[No-Cache (每次验证)]
    Q2 --"低 (Avatar/Banner)"--> C3[Max-Age 1小时 + Must-Revalidate]
    
    style C1 fill:#bbf
    style C2 fill:#fbb
    style C3 fill:#bfb
```

---

## 5. 总结 (Summary)

- **R2 + Custom Domain = 免费的全球 CDN 对象存储**。这是 Cloudflare 体系中最具性价比的组合。
- **区分场景**: 
  - R2 是**库房** (Storage)，擅长存放大件物品（静态资源）。
  - Pages 是**展厅** (Hosting)，擅长展示精美装修（Web 页面）。
- **控制缓存**: 正确的缓存头设置能让你的 R2 调用次数减少 99%，进一步降低成本（Class B 操作费）。

---

[⬅️ 上一章: R2 S3 兼容 API](../7.5-r2-s3-api/README.md) | [下一模块: 数据库服务 (D1) ➡️](../../8-database/README.md)
