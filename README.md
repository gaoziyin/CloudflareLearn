# 🌐 Cloudflare 技术栈完整学习路线

> 从入门到精通，系统掌握 Cloudflare 全套技术栈  
> 📅 更新日期: 2026年1月 | 包含 2025 年最新功能

## 📚 学习路线概览

本学习路线涵盖 Cloudflare 的 **12大核心技术模块**，从基础概念到高级应用，循序渐进地帮助你成为 Cloudflare 技术专家。

---

## 🆕 2025年重要新功能速览

| 新功能 | 发布时间 | 所属模块 |
|:------|:-------:|:-------:|
| **Cloudflare Containers** - 完整容器支持 | 2025.06 | Workers |
| **Workers VPC** - 全局私有网络 | 2025.04 | Workers |
| **Workflows** - 持久多步骤任务 (GA) | 2025.04 | Workers |
| **RealtimeKit** - 实时音视频SDK | 2025.04 | Workers |
| **D1 全球读取复制** - 低延迟数据访问 | 2025.04 | 存储服务 |
| **AutoRAG** - 托管式RAG服务 | 2025.04 | AI |
| **AI Labyrinth** - 反AI爬虫陷阱 | 2025.03 | 安全 |
| **Firewall for AI** - LLM应用防护 | 2025.03 | 安全 |
| **Adaptive DDoS Protection** - 自适应防护 | 2025 | 安全 |
| **Post-Quantum Cryptography** - 后量子加密 | 2025 | 安全 |
| **Cloudflare Secrets Store** - 密钥安全存储 | 2025.04 | Workers |
| **MCP (Multi-Cloud Protocol)** - AI代理协议 | 2025.04 | AI |
| **VibeSDK** - AI开发工具 | 2025.09 | AI |
| **Cap'n Web** - 新RPC系统 | 2025.09 | 高级 |
| **Rust 核心网络栈** - 性能提升20% | 2025.09 | 基础 |

---

## 🗂️ 目录结构

| 模块编号 | 技术栈名称 | 难度等级 | 预计学时 |
|:-------:|:---------|:-------:|:-------:|
| 1 | [Cloudflare 基础入门](#1-cloudflare-基础入门) | ⭐ | 8h |
| 2 | [DNS 与域名管理](#2-dns-与域名管理) | ⭐⭐ | 10h |
| 3 | [CDN 与性能优化](#3-cdn-与性能优化) | ⭐⭐ | 12h |
| 4 | [安全防护体系](#4-安全防护体系) | ⭐⭐⭐ | 18h |
| 5 | [Workers 边缘计算](#5-workers-边缘计算) | ⭐⭐⭐ | 25h |
| 6 | [Pages 静态网站部署](#6-pages-静态网站部署) | ⭐⭐ | 10h |
| 7 | [存储服务 (R2/KV/D1)](#7-存储服务-r2kvd1) | ⭐⭐⭐ | 20h |
| 8 | [Durable Objects 状态管理](#8-durable-objects-状态管理) | ⭐⭐⭐⭐ | 15h |
| 9 | [Containers 容器服务](#9-containers-容器服务) | ⭐⭐⭐⭐ | 12h |
| 10 | [Zero Trust 零信任安全](#10-zero-trust-零信任安全) | ⭐⭐⭐⭐ | 20h |
| 11 | [AI 与机器学习](#11-ai-与机器学习) | ⭐⭐⭐⭐⭐ | 28h |
| 12 | [高级功能与实战](#12-高级功能与实战) | ⭐⭐⭐⭐⭐ | 20h |

---

## 📖 详细章节规划

### 1. Cloudflare 基础入门
> 文件夹: `1-cloudflare-basics/`

| 章节 | 内容 | 文件 |
|:---:|:-----|:-----|
| 1.1 | Cloudflare 简介与核心概念 | `1.1-introduction/` |
| 1.2 | 注册账户与控制台导航 | `1.2-account-setup/` |
| 1.3 | 添加第一个网站 | `1.3-first-website/` |
| 1.4 | 理解代理模式(橙云/灰云) | `1.4-proxy-modes/` |
| 1.5 | 套餐计划对比与选择 | `1.5-plans-comparison/` |
| 1.6 | 🆕 全局网络架构(Rust核心) | `1.6-network-architecture/` |

---

### 2. DNS 与域名管理
> 文件夹: `2-dns-domain/`

| 章节 | 内容 | 文件 |
|:---:|:-----|:-----|
| 2.1 | DNS 基础知识回顾 | `2.1-dns-fundamentals/` |
| 2.2 | Cloudflare DNS 配置详解 | `2.2-dns-configuration/` |
| 2.3 | 常用DNS记录类型(A/AAAA/CNAME/MX/TXT) | `2.3-record-types/` |
| 2.4 | DNSSEC 安全扩展 | `2.4-dnssec/` |
| 2.5 | 域名注册与转入 | `2.5-domain-registration/` |
| 2.6 | DNS over HTTPS (DoH) | `2.6-dns-over-https/` |

---

### 3. CDN 与性能优化
> 文件夹: `3-cdn-performance/`

| 章节 | 内容 | 文件 |
|:---:|:-----|:-----|
| 3.1 | CDN 工作原理 | `3.1-cdn-basics/` |
| 3.2 | 缓存策略配置 | `3.2-cache-rules/` |
| 3.3 | Page Rules 页面规则 | `3.3-page-rules/` |
| 3.4 | 图片优化(Polish/Mirage) | `3.4-image-optimization/` |
| 3.5 | 压缩与Minify | `3.5-compression/` |
| 3.6 | Argo Smart Routing | `3.6-argo-routing/` |
| 3.7 | Speed Brain 与 Instant Purge | `3.7-speed-brain/` |
| 3.8 | 性能分析与监控 | `3.8-analytics/` |

---

### 4. 安全防护体系
> 文件夹: `4-security/`

| 章节 | 内容 | 文件 |
|:---:|:-----|:-----|
| 4.1 | SSL/TLS 证书配置 | `4.1-ssl-tls/` |
| 4.2 | DDoS 防护机制 | `4.2-ddos-protection/` |
| 4.3 | 🆕 Adaptive DDoS 自适应防护 | `4.3-adaptive-ddos/` |
| 4.4 | Web 应用防火墙(WAF) | `4.4-waf/` |
| 4.5 | 防火墙规则配置 | `4.5-firewall-rules/` |
| 4.6 | 速率限制(Rate Limiting) | `4.6-rate-limiting/` |
| 4.7 | Bot 管理与防护 | `4.7-bot-management/` |
| 4.8 | 🆕 AI Labyrinth 反爬虫陷阱 | `4.8-ai-labyrinth/` |
| 4.9 | API 安全防护 | `4.9-api-security/` |
| 4.10 | Page Shield 客户端安全 | `4.10-page-shield/` |
| 4.11 | 🆕 Post-Quantum 后量子加密 | `4.11-post-quantum/` |

---

### 5. Workers 边缘计算
> 文件夹: `5-workers/`

| 章节 | 内容 | 文件 |
|:---:|:-----|:-----|
| 5.1 | Workers 概念与架构 | `5.1-workers-intro/` |
| 5.2 | 开发环境搭建(Wrangler CLI) | `5.2-wrangler-setup/` |
| 5.3 | 第一个Worker应用 | `5.3-first-worker/` |
| 5.4 | 请求与响应处理 | `5.4-request-response/` |
| 5.5 | 路由与触发器 | `5.5-routes-triggers/` |
| 5.6 | 环境变量与Secrets | `5.6-env-secrets/` |
| 5.7 | 🆕 Secrets Store 密钥存储 | `5.7-secrets-store/` |
| 5.8 | 使用 Fetch API | `5.8-fetch-api/` |
| 5.9 | WebSocket 支持 | `5.9-websocket/` |
| 5.10 | 🆕 RealtimeKit 实时音视频 | `5.10-realtimekit/` |
| 5.11 | Cron Triggers 定时任务 | `5.11-cron-triggers/` |
| 5.12 | 🆕 Workflows 持久多步骤任务 | `5.12-workflows/` |
| 5.13 | 🆕 Workers VPC 私有网络 | `5.13-workers-vpc/` |
| 5.14 | 🆕 Snippets 流量修改 | `5.14-snippets/` |
| 5.15 | 调试与日志 | `5.15-debugging/` |
| 5.16 | 🆕 Workers Observability | `5.16-observability/` |
| 5.17 | Workers 性能优化 | `5.17-optimization/` |
| 5.18 | 实战项目：API网关 | `5.18-project-api-gateway/` |

---

### 6. Pages 静态网站部署
> 文件夹: `6-pages/`

| 章节 | 内容 | 文件 |
|:---:|:-----|:-----|
| 6.1 | Pages 平台介绍 | `6.1-pages-intro/` |
| 6.2 | Git 集成与自动部署 | `6.2-git-integration/` |
| 6.3 | 构建配置与环境变量 | `6.3-build-config/` |
| 6.4 | 预览部署与分支部署 | `6.4-preview-deploy/` |
| 6.5 | 自定义域名绑定 | `6.5-custom-domain/` |
| 6.6 | Pages Functions | `6.6-pages-functions/` |
| 6.7 | 🆕 框架支持(Next.js 15/Nuxt/Astro/Vue/Svelte) | `6.7-frameworks/` |
| 6.8 | 🆕 Vite 插件集成 | `6.8-vite-plugin/` |
| 6.9 | 实战项目：博客网站 | `6.9-project-blog/` |

---

### 7. 存储服务 (R2/KV/D1)
> 文件夹: `7-storage/`

| 章节 | 内容 | 文件 |
|:---:|:-----|:-----|
| 7.1 | 存储服务概览与选型 | `7.1-storage-overview/` |
| 7.2 | Workers KV 入门 | `7.2-kv-basics/` |
| 7.3 | KV 高级用法与最佳实践 | `7.3-kv-advanced/` |
| 7.4 | R2 对象存储入门 | `7.4-r2-basics/` |
| 7.5 | R2 S3 兼容API | `7.5-r2-s3-api/` |
| 7.6 | R2 公开访问与CDN集成 | `7.6-r2-public-access/` |
| 7.7 | D1 数据库入门 | `7.7-d1-basics/` |
| 7.8 | D1 SQL 操作与迁移 | `7.8-d1-sql/` |
| 7.9 | 🆕 D1 全球读取复制 | `7.9-d1-global-replication/` |
| 7.10 | D1 与 ORM 集成 | `7.10-d1-orm/` |
| 7.11 | Hyperdrive 数据库加速 | `7.11-hyperdrive/` |
| 7.12 | Queues 消息队列 | `7.12-queues/` |
| 7.13 | 实战项目：文件存储服务 | `7.13-project-file-storage/` |

---

### 8. Durable Objects 状态管理
> 文件夹: `8-durable-objects/`

| 章节 | 内容 | 文件 |
|:---:|:-----|:-----|
| 8.1 | Durable Objects 概念 | `8.1-do-concepts/` |
| 8.2 | 创建第一个Durable Object | `8.2-first-do/` |
| 8.3 | 状态持久化与存储API | `8.3-storage-api/` |
| 8.4 | WebSocket 实时通信 | `8.4-websocket-realtime/` |
| 8.5 | Alarms API 定时器 | `8.5-alarms-api/` |
| 8.6 | 事务与强一致性 | `8.6-transactions/` |
| 8.7 | SQLite 内置数据库 | `8.7-sqlite/` |
| 8.8 | 🆕 自动休眠功能 | `8.8-hibernation/` |
| 8.9 | 实战项目：实时聊天室 | `8.9-project-chat/` |

---

### 9. Containers 容器服务 🆕
> 文件夹: `9-containers/`

| 章节 | 内容 | 文件 |
|:---:|:-----|:-----|
| 9.1 | Cloudflare Containers 介绍 | `9.1-containers-intro/` |
| 9.2 | 容器部署基础 | `9.2-deploy-basics/` |
| 9.3 | 完整 Linux 支持 | `9.3-linux-support/` |
| 9.4 | Workers 与容器编排 | `9.4-workers-orchestration/` |
| 9.5 | 多核心与内存配置 | `9.5-resources-config/` |
| 9.6 | 机器学习工作负载 | `9.6-ml-workloads/` |
| 9.7 | 媒体处理应用 | `9.7-media-processing/` |
| 9.8 | 实战项目：容器化应用 | `9.8-project-container-app/` |

---

### 10. Zero Trust 零信任安全
> 文件夹: `10-zero-trust/`

| 章节 | 内容 | 文件 |
|:---:|:-----|:-----|
| 10.1 | 零信任安全模型介绍 | `10.1-zero-trust-intro/` |
| 10.2 | Cloudflare Access 配置 | `10.2-access/` |
| 10.3 | 身份提供商集成 | `10.3-identity-providers/` |
| 10.4 | 🆕 SCIM 身份同步 | `10.4-scim/` |
| 10.5 | 应用访问策略 | `10.5-access-policies/` |
| 10.6 | Cloudflare Tunnel | `10.6-tunnel/` |
| 10.7 | Gateway DNS 过滤 | `10.7-gateway-dns/` |
| 10.8 | Gateway HTTP 策略 | `10.8-gateway-http/` |
| 10.9 | WARP 客户端部署 | `10.9-warp-client/` |
| 10.10 | 设备姿态检查 | `10.10-device-posture/` |
| 10.11 | 🆕 DLP 数据防泄露 | `10.11-dlp/` |
| 10.12 | 🆕 CASB 云访问安全代理 | `10.12-casb/` |
| 10.13 | 日志与审计 | `10.13-logs-audit/` |
| 10.14 | 实战项目：企业内网安全 | `10.14-project-enterprise/` |

---

### 11. AI 与机器学习
> 文件夹: `11-ai-ml/`

| 章节 | 内容 | 文件 |
|:---:|:-----|:-----|
| 11.1 | Workers AI 平台概览 | `11.1-workers-ai-intro/` |
| 11.2 | AI 模型运行入门 | `11.2-ai-models-basics/` |
| 11.3 | 文本生成与LLM | `11.3-text-generation/` |
| 11.4 | 图像处理与生成 | `11.4-image-ai/` |
| 11.5 | 🆕 Leonardo.Ai 模型集成 | `11.5-leonardo-ai/` |
| 11.6 | 🆕 Deepgram 语音模型 | `11.6-deepgram/` |
| 11.7 | 向量数据库 Vectorize | `11.7-vectorize/` |
| 11.8 | 🆕 AutoRAG 托管RAG服务 | `11.8-autorag/` |
| 11.9 | AI Gateway 网关 | `11.9-ai-gateway/` |
| 11.10 | 🆕 MCP 多云协议 | `11.10-mcp/` |
| 11.11 | 🆕 Firewall for AI | `11.11-firewall-ai/` |
| 11.12 | 🆕 AI Audit 审计分析 | `11.12-ai-audit/` |
| 11.13 | 🆕 VibeSDK 开发工具 | `11.13-vibesdk/` |
| 11.14 | Constellation ML推理 | `11.14-constellation/` |
| 11.15 | 实战项目：AI聊天机器人 | `11.15-project-ai-chatbot/` |

---

### 12. 高级功能与实战
> 文件夹: `12-advanced/`

| 章节 | 内容 | 文件 |
|:---:|:-----|:-----|
| 12.1 | Stream 视频服务 | `12.1-stream/` |
| 12.2 | 🆕 WebRTC 实时视频流 | `12.2-webrtc-stream/` |
| 12.3 | Images 图片服务 | `12.3-images/` |
| 12.4 | Analytics Engine | `12.4-analytics-engine/` |
| 12.5 | Pub/Sub 消息发布 | `12.5-pubsub/` |
| 12.6 | 🆕 Cap'n Web RPC系统 | `12.6-capn-web/` |
| 12.7 | Cloudflare Radar 分析 | `12.7-radar/` |
| 12.8 | 🆕 Cloudforce One 威胁情报 | `12.8-cloudforce-one/` |
| 12.9 | API 与 Terraform 自动化 | `12.9-api-terraform/` |
| 12.10 | 多账户与组织管理 | `12.10-organizations/` |
| 12.11 | 实战项目：全栈SaaS应用 | `12.11-project-saas/` |

---

## 🎯 学习建议

### 学习路径推荐

```
初学者路径 (约40小时):
模块1 → 模块2 → 模块3 → 模块6

中级开发者路径 (约90小时):
模块1 → 模块2 → 模块3 → 模块4 → 模块5 → 模块6 → 模块7

高级开发者路径 (约200小时):
全部模块按顺序学习

全栈AI开发路径 (约80小时):
模块1 → 模块5 → 模块7 → 模块8 → 模块11

企业安全方向 (约60小时):
模块1 → 模块2 → 模块4 → 模块10

容器化应用路径 (约50小时):
模块1 → 模块5 → 模块9 → 模块7
```

### 前置知识要求

- **基础**: HTML/CSS/JavaScript 基础
- **推荐**: Node.js 基础、HTTP 协议理解
- **高级模块**: TypeScript、SQL 基础
- **容器模块**: Docker 基础知识
- **AI模块**: Python 基础、机器学习概念

---

## 🔗 官方资源

- [Cloudflare 官方文档](https://developers.cloudflare.com/)
- [Cloudflare 博客](https://blog.cloudflare.com/)
- [Cloudflare Workers 示例](https://workers.cloudflare.com/works)
- [Cloudflare Discord 社区](https://discord.gg/cloudflaredev)
- [Cloudflare TV](https://cloudflare.tv/)
- [Cloudflare Radar](https://radar.cloudflare.com/)

---

## 📊 学习进度追踪

| 模块 | 状态 | 完成日期 |
|:---:|:----:|:-------:|
| 1. 基础入门 | ⬜ 未开始 | - |
| 2. DNS域名管理 | ⬜ 未开始 | - |
| 3. CDN性能优化 | ⬜ 未开始 | - |
| 4. 安全防护 | ⬜ 未开始 | - |
| 5. Workers | ⬜ 未开始 | - |
| 6. Pages | ⬜ 未开始 | - |
| 7. 存储服务 | ⬜ 未开始 | - |
| 8. Durable Objects | ✅ 已完成 | 2026-01-05 |
| 9. Containers 🆕 | ✅ 已完成 | 2026-01-05 |
| 10. Zero Trust | ✅ 已完成 | 2026-01-05 |
| 11. AI与机器学习 | ✅ 已完成 | 2026-01-05 |
| 12. 高级功能 | ✅ 已完成 | 2026-01-05 |

---

> 💡 **提示**: 每个章节文件夹将包含 `README.md` 说明文档、示例代码和练习项目。  
> 🆕 标记表示 2025 年新增或重大更新的功能。

**祝你学习愉快！** 🚀
