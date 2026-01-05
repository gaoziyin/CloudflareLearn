# 5.12 Workflows：把“多步骤任务”做成可恢复的流程

本章目标：用工程视角理解 Cloudflare Workflows：
- 什么时候该用 Workflows
- 它和 Cron/Queues/Durable Objects 的边界
- 为什么说它解决的是“长流程 + 可恢复 + 可观测”的问题

> 你当前环境可能没有 wrangler。本章提供：
> - “Worker 风格”的工作流定义（概念对齐）
> - 一个 **Node 本地工作流引擎模拟器**（可运行、自检、可恢复）

---

## 1. Workflows 解决什么问题

很多业务不是“一次请求就结束”，而是：
- 分多步（Step1 → Step2 → Step3）
- 每一步可能要等外部系统（支付、邮件、审批、回调）
- 可能失败，需要重试
- 可能需要几分钟/几小时才跑完

如果你用普通 Worker 直接写：
- 一旦实例结束，内存就没了
- 中途失败很难“从上次进度继续”

Workflows 的核心价值：
- **把任务进度持久化**
- **每一步可重试**
- **可以恢复继续跑**

一句话：Workflows 把“长流程”变成可管理、可恢复的状态机。

---

## 2. 最小心智模型：工作流实例 + 步骤

你可以把一个 workflow 想成：
- 有一个 **workflow instance id**（某个用户/订单对应一次实例）
- 实例里有很多 **step**
- 每个 step 有：
  - 输入
  - 输出（成功结果）
  - 错误（失败原因）
  - 重试策略

一个最小例子（概念化）：

1) 校验订单
2) 扣库存
3) 发通知

任何一步失败：
- 根据策略重试（比如指数退避）
- 或标记失败，等待人工处理

---

## 3. 和 Cron / Queues 的区别（很重要）

- Cron：
  - 触发“开始做某件事”
  - 适合周期性任务
  - 但不天然管理“多步骤进度”

- Queues：
  - 适合把大量事件排队、异步消费
  - 适合“很多独立的小任务”
  - 但一个消息失败重试不等于“复杂流程的可恢复编排”

- Workflows：
  - 适合“一个任务很长、很多步骤、要恢复继续跑”
  - 更像托管版的“可靠状态机/编排器”

---

## 4. 工程原则：幂等（Idempotency）

工作流会重试，所以你必须把每一步设计成：
- 重复执行不会造成重复副作用

典型做法：
- 每一步带一个 `idempotencyKey`
- 对外部请求把这个 key 传过去（或在你自己的存储里记录）

例如“发送邮件”这一步：
- 失败重试时，不应重复发 10 封

---

## 5. 本章示例（本地可跑）

我们用一个“订单处理流程”做示例（不涉及真实支付）：

- Step1：validate（校验输入）
- Step2：reserveInventory（模拟外部系统，偶尔失败）
- Step3：sendNotification（模拟通知）

示例特性：
- 每个 step 的状态会写入本地 JSON 文件（模拟持久化）
- 支持“中途崩溃后恢复继续跑”
- 支持重试与指数退避

运行：

```bash
node .\5-workers\5.12-workflows\examples\local-sim.js
```

---

## 图解：Workflows

### 图 1：工作流实例与步骤状态

```mermaid
flowchart TD
  START[Start instance] --> S1[Step1 validate]
  S1 -->|ok| S2[Step2 reserve inventory]
  S2 -->|ok| S3[Step3 send notification]
  S3 --> DONE[Completed]

  S2 -->|fail| RETRY[Retry with backoff]
  RETRY --> S2
  S2 -->|give up| FAIL[Failed]
```

### 图 2：持久化与恢复

```mermaid
sequenceDiagram
  participant R as Runner
  participant E as Workflow Engine
  participant ST as State Store

  R->>E: run instance
  E->>ST: load state
  ST-->>E: state
  E->>ST: save step result
  E-->>R: done or waiting

  Note over R,E: crash or restart

  R->>E: resume instance
  E->>ST: load state
  ST-->>E: last completed step
  E->>E: continue next step
```

### 图 3：幂等的外部调用

```mermaid
flowchart LR
  STEP[Step: send email] --> KEY[Compute idempotency key]
  KEY --> EXT[External API]
  EXT -->|ok| STORE[Persist result]
  EXT -->|retry| STEP
```

## 6. 小结

- Workflows 用来做：长流程、多步骤、可恢复的任务编排。
- 你的关键责任：每一步 **幂等**、可重试、可观测。
- 本章的本地模拟器帮你把“状态持久化 + 恢复继续跑”这条链路跑通。
