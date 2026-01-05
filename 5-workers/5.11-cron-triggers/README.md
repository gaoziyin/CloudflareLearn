# 5.11 Cron Triggers：让 Worker 按时“自己跑起来”

本章目标：用最少的概念把 **Cron 触发器**讲清楚，并给出一个“本地可跑”的模拟器，帮助你在没有 wrangler 的情况下也能把 scheduled handler 跑通。

你将学到：
- Cron Trigger 是什么、适合做什么
- Worker 里的 `scheduled(controller, env, ctx)` 怎么写
- 为什么定时任务必须做 **幂等** 与 **重试友好**
- 如何在本地计算“未来 N 次触发时间”做验证

---

## 1. Cron Trigger 是什么

Cron Trigger 让 Cloudflare 平台在某个时间规则下触发你的 Worker：
- 不需要外部请求
- 适合：定期清理、定期同步、定时报表、定期探活、批处理任务

与普通 HTTP Worker 的区别：
- HTTP：有人请求才触发
- Cron：平台定时触发

---

## 2. Cron 表达式（最小理解）

常见的 cron 形式（5 段）：

`minute hour day-of-month month day-of-week`

例子：
- `*/5 * * * *`：每 5 分钟
- `0 * * * *`：每小时的 0 分触发
- `30 2 * * *`：每天 02:30
- `0 9 * * 1-5`：工作日 09:00

本章重点：你能读懂、能写出常用表达式，并能用脚本算出下一次触发时间来验证。

---

## 3. Worker 里的 scheduled handler（关键接口）

在 Cloudflare Workers 中，定时触发的入口是：

```js
export default {
  async scheduled(controller, env, ctx) {
    // controller.scheduledTime: 触发时间
    // controller.cron: 触发的 cron 表达式
    // ctx.waitUntil(promise): 把异步任务挂到事件生命周期
  }
}
```

### 工程要点：ctx.waitUntil
- 定时任务经常要做 IO（请求上游、写存储、发消息）
- 用 `ctx.waitUntil()` 把耗时工作挂起来

---

## 4. 为什么一定要幂等（Idempotency）

现实里你必须默认：
- 任务可能会重试
- 可能发生超时
- 可能出现“同一时间片触发两次”（或你自己部署/回滚造成的重复执行）

所以正确姿势是：
- 为每次计划执行生成一个 **run key**（例如按分钟：`YYYY-MM-DDTHH:mmZ`）
- 在持久存储里记录“这个 key 已执行”
- 再次触发时直接跳过

本章示例会用内存 Map 做演示（便于本地跑通）；生产中一般用 KV / D1 / Durable Objects 做去重。

---

## 5. 本章示例（无需 wrangler）

- `examples/cron-worker.mjs`
  - Worker 风格的 `scheduled()`
  - 演示：生成 run key、去重、用 `waitUntil` 执行任务

- `examples/cron-next-runs.js`
  - 计算某个 cron 表达式未来 N 次触发时间

- `examples/local-sim.js`
  - Node 本地模拟 scheduled 调用
  - 运行两次相同的 scheduledTime，看到“去重”效果

运行：

```bash
node .\5-workers\5.11-cron-triggers\examples\cron-next-runs.js "*/5 * * * *" 5
node .\5-workers\5.11-cron-triggers\examples\local-sim.js
```

---

## 图解：Cron Triggers

### 图 1：Cron 触发基本链路

```mermaid
flowchart LR
  CF[Cloudflare Scheduler] --> W[Worker scheduled handler]
  W --> JOB[Run job logic]
  JOB --> EXT[External API or Storage]
```

### 图 2：幂等去重（run key）

```mermaid
flowchart TD
  T[Trigger scheduled] --> K[Compute run key]
  K --> CHECK[Check run key in store]
  CHECK -->|exists| SKIP[Skip duplicate]
  CHECK -->|missing| DO[Do work]
  DO --> MARK[Mark run key done]
  MARK --> DONE[Finish]
```

### 图 3：scheduled + waitUntil 的思路

```mermaid
sequenceDiagram
  participant CF as Scheduler
  participant W as Worker
  participant S as Store

  CF->>W: scheduled event
  W->>S: check run key
  S-->>W: missing
  W->>W: ctx.waitUntil(doWork)
  W-->>CF: return quickly
  W->>S: mark done
```

## 6. 小结

- Cron Trigger 用于“按计划触发”，入口是 `scheduled(controller, env, ctx)`。
- 定时任务的第一原则：**幂等 + 重试友好**。
- 用“算未来触发时间”的脚本验证 cron，是最稳的自检方式。
