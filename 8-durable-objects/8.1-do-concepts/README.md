# 8.1 Durable Objects 核心概念

## 1. 什么是 Durable Objects?

Cloudflare Workers 本质上是**无状态**的。当一个请求到达时，Cloudflare 会在最近的数据中心启动一个 Worker 实例，处理完请求后，该实例可能就会被销毁。无法保证下一次请求还会打到同一个实例上，因此很难在内存中保存状态。

**Durable Objects (DO)** 解决了这个问题。它是一种**有状态**的计算单元。

### 核心特性

*   **唯一性 (Uniqueness)**: 每个 Durable Object 都有一个唯一的 ID。对于给定的 ID，全球范围内**同一时间**这只会运行**一个**实例。所有的请求如果指向同一个 ID，它们都会被路由到同一个物理位置的同一个 DO 实例上。
*   **持久性 (Persistence)**: 每个 DO 实例都有自己私有的、持久化的磁盘存储空间。
*   **单线程 (Single-threaded)**: 一个 DO 实例一次只处理一个请求（或者说在单线程事件循环中运行），这使得并发控制变得非常简单，不需要复杂的锁。

## 2. 架构对比

### 普通 Workers (无状态)
```mermaid
graph TD
    UserA[用户 A] --> |请求| Edge1[边缘节点 1 <br> Worker 实例 X]
    UserB[用户 B] --> |请求| Edge2[边缘节点 2 <br> Worker 实例 Y]
    Edge1 --X 无法共享内存 X--> Edge2
    style X fill:#f9f,stroke:#333
    style Y fill:#f9f,stroke:#333
```
*   用户 A 和 B 访问同一个 URL，可能会被路由到不同的节点。
*   实例之间无法直接共享内存状态。

### Durable Objects (有状态)
```mermaid
graph TD
    UserA[用户 A] --> |1. 请求转发| DO_Stub[Worker (Stub)]
    UserB[用户 B] --> |1. 请求转发| DO_Stub2[Worker (Stub)]
    
    DO_Stub --> |2. 路由到唯一实例| DO_Instance((Durable Object <br> 实例 ID: 12345))
    DO_Stub2 --> |2. 路由到唯一实例| DO_Instance
    
    DO_Instance <--> |3. 读写| Disk[(持久化存储)]
    
    style DO_Instance fill:#bbf,stroke:#333,stroke-width:2px,shape:circle
```
*   无论用户在哪里，Worker 都会通过 ID 将请求“隧道”传输到那个特定的 DO 实例。
*   所有请求都在同一个实例中排队处理。

## 3. 适用场景

| 场景 | 为什么适合 DO? |
| :--- | :--- |
| **实时协作** (Google Docs 类应用) | 需要维护一份文档的最新状态，并实时广播给所有在线用户。 |
| **聊天室 / 游戏大厅** | 需要知道谁在线，并转发消息给特定房间的人。 |
| **购物车 / 库存扣减** | 需要强一致性，防止超卖 (Race Conditions)。 |
| **用户 Session 管理** | 集中管理特定用户的会话状态。 |
| **状态机 / 任务协调** | 比如等待 5 个用户即使点击，或者倒计时任务。 |

## 4. 技术原理：Location Hints

虽然 DO 是全球唯一的，但它的**物理位置**在哪里？

*   默认情况下，当你通过 ID **第一次**创建一个 DO 时，Cloudflare 会选择**离当前请求最近**的数据中心来创建它。
*   之后，该 DO 就“定居”在那里了。
*   **Location Hints (位置提示)**: 在创建 ID 时，你可以建议系统将 DO 放置在特定的区域（例如 `wnam` 美西，`eeur` 东欧），以靠近你的目标用户群或符合数据合规要求。

## 5. 总结

Durable Objects 是 Cloudflare 皇冠上的明珠，它填补了 Serverless 领域“有状态”的空白。理解它，关键在于记住：**ID = 实例 = 存储**。

---

[下一节: 8.2 第一个 Durable Object](../8.2-first-do/)
