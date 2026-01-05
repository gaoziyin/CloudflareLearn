# Module 12: Advanced Features 高级功能

> **学习目标**：探索 Cloudflare 生态系统中那些鲜为人知但极为强大的“黑科技”，如数据库加速、实时消息、WebRTC 音视频等。

## 📖 简介

在掌握了 Workers, KV, D1, AI, Zero Trust 之后，你已经是一个合格的 Cloudflare 开发者了。但要成为**大师**，你还需要掌握这一章的内容。

这些工具解决特定的、棘手的分布式系统问题：
*   **Hyperdrive**: 解决 "Serverless 连接传统数据库太慢" 的问题。
*   **Pub/Sub**: 解决 "如何构建百万级并发的即时通讯" 的问题。
*   **Calls**: 解决 "构建即时音视频会议成本极高" 的问题。
*   **Turnstile**: 解决 "验证码太烦人" 的问题。

## 🗺️ 章节概览

| 章节 | 名称 | 描述 |
|:---:|:---|:---|
| 12.1 | [Hyperdrive 数据库加速](./12.1-hyperdrive/) | 让位于美国的 Postgres 数据库在全球都像本地一样快 |
| 12.2 | [Pub/Sub (MQTT)](./12.2-pubsub/) | 边缘原生的 MQTT 消息代理，适合 IoT 和聊天 |
| 12.3 | [Cloudflare Calls](./12.3-calls/) | WebRTC SFU，构建 Zoom/Google Meet 克隆版 |
| 12.4 | [Zaraz 第三方工具管理](./12.4-zaraz/) | 在边缘加载 Google Analytics，不拖慢前端 |
| 12.5 | [Turnstile 智能验证码](./12.5-turnstile/) | 替代 reCAPTCHA 的隐私友好方案 |
| 12.6 | [Email Routing](./12.6-email-routing/) | 在 Worker 中接收和处理入站邮件 |
| 12.7 | [Snippets & Rules](./12.7-snippets/) | 比 Worker 更轻量的自定义逻辑 |
| 12.8 | [Trace & 可观测性](./12.8-trace/) | 调试复杂的边缘请求路径 |
| 12.9 | [实战：终极协作应用](./12.9-project-ultimate/) | 综合运用 Hyperdrive, Pub/Sub, Turnstile |

## 🛠️ 前置准备

*   **外部数据库**: 为了测试 Hyperdrive，你需要一个外部的 Postgres 数据库 (推荐 Neon 或 Supabase)。
*   **MQTT 客户端**: 为了测试 Pub/Sub，推荐使用 MQTTX。

---

> 💡 **大师的理解**: 这一章的每个工具，单独拿出来都可以支撑一个初创公司的核心业务。Cloudflare 把它们变成简单的 API，让你能把精力集中在业务创新上。
