# Module 8: Durable Objects 状态管理

> **学习目标**：掌握 Durable Objects (DO) 的核心概念与应用，构建强一致性、低延迟的有状态应用。

## 📖 简介

Durable Objects 是 Cloudflare Workers 平台的一项独特能力，它允许你将代码与持久化存储绑定在一起，创建一个**全局唯一**的实例。

不像普通 Workers 是无状态且短暂的，Durable Objects 提供了：
1.  **持久化存储**：自带键值对存储，数据紧挨着计算运行。
2.  **全局唯一性**：对于同一个 ID，全球任何时刻只有一个 DO 实例在运行。
3.  **单线程执行**：自动处理并发，无需复杂的锁机制。
4.  **WebSocket 支持**：非常适合构建聊天室、协作工具、游戏服务器等实时应用。

## 🗺️ 章节概览

| 章节 | 名称 | 描述 |
|:---:|:---|:---|
| 8.1 | [Durable Objects 核心概念](./8.1-do-concepts/) | 理解 DO 的工作原理、架构与适用场景 |
| 8.2 | [第一个 Durable Object](./8.2-first-do/) | 动手编写并部署你的第一个计数器 DO |
| 8.3 | [状态持久化与存储 API](./8.3-storage-api/) | 深入学习 `state.storage` API 的增删改查 |
| 8.4 | [WebSocket 实时通信](./8.4-websocket-realtime/) | 构建高性能的 WebSocket 服务器 |
| 8.5 | [Alarms API 定时器](./8.5-alarms-api/) | 在 DO 内部设置唤醒闹钟，执行定时任务 |
| 8.6 | [事务与强一致性](./8.6-transactions/) | 理解 I/O Gates 与 ACID 事务模型 |
| 8.7 | [SQLite 内置数据库](./8.7-sqlite/) | **(2025 新功能)** 在 DO 中直接使用 SQL 查询 |
| 8.8 | [自动休眠与生命周期](./8.8-hibernation/) | 优化成本，理解 DO 的生灭循环 |
| 8.9 | [实战项目：实时聊天室](./8.9-project-chat/) | 综合运用所学知识构建多人聊天应用 |

## 🛠️ 前置准备

在开始本模块之前，请确保：
*   已安装并配置好 `wrangler` CLI (v3.0+)。
*   拥有 Cloudflare Workers 付费订阅 (Durable Objects 需要付费计划，最低 $5/月)。
*   熟悉 JavaScript/TypeScript 类 (Class) 的写法。

---

> 💡 **提示**: Durable Objects 就像是给你的无服务器函数装上了一个"大脑"，让它们能记住状态并进行协调。
