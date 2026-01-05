# 5.5 路由与触发器：什么请求会进入你的 Worker？

> 目标：你能把“Worker 代码写好”与“哪些请求会触发它”区分开来；能理解 Routes（路由规则）与 Triggers（触发器）的关系；并会写出最常见的路由模式与定时触发（Cron）思路。

## 1) 先分清两个概念：代码 vs 触发

- **Worker（代码）**：你写的 `fetch(request, env, ctx)` / `scheduled(event, env, ctx)`
- **触发器（Trigger）**：什么事件会让 Worker 被执行

同一个 Worker，如果没有绑定路由/触发器，就像“函数写好了但没人调用”。

---

## 2) Routes：哪些 URL 进 Worker？

Routes 的本质是一个匹配规则：

- Host（域名）
- Path（路径）

你可以把它理解成“入口分流器”：

- 符合规则 → 进入 Worker
- 不符合 → 走默认的站点/源站流程

### 2.1 常见路由模式（心智模型）

（不同产品/配置界面在细节上可能略有差异，但学习上记住这 3 种就够用了）

1) **整站接管**

- `example.com/*`

2) **只接管 API**

- `example.com/api/*`

3) **子域只接管某段路径**

- `api.example.com/v1/*`

### 2.2 多个路由怎么处理？

最简单的原则：

- **越具体的路由越应该优先**（例如 `/api/*` 比 `/*` 更具体）

实际平台会有自己的优先级规则，但学习阶段你先记住：

- 不要让路由“互相打架”
- 写规则时从具体到泛化

---

## 3) Triggers：除了 HTTP，请求之外还有什么能触发？

Workers 并不只有 HTTP 触发。

常见触发类型：

- **HTTP Routes**：浏览器/客户端请求触发（最常见）
- **Cron Triggers（定时触发）**：例如每 5 分钟跑一次
- （后续章节会学到）Queues / Durable Objects / WebSocket / Tail 等

本章重点：HTTP routes + cron。

---

## 4) Cron（定时触发）怎么理解？

你可以把它当成：

- Cloudflare 定时给你的 Worker 发送一个“scheduled 事件”

Worker 里会写类似：

```js
export default {
  async scheduled(event, env, ctx) {
    // 定时任务：拉取数据、刷新缓存、对账、定期清理
  }
}
```

典型用途：

- 刷新缓存/预热
- 周期性拉取上游数据并写入 KV/R2/D1
- 定期报表

注意：Cron 不是用来做“长时间大计算”的（要控制耗时与资源）。

---

## 5) 配置通常写在哪里？（学习用最小认知）

你经常会在项目配置里看到：

- 路由：绑定到哪个域名/路径
- 触发器：cron 表达式

本章不强依赖 Wrangler 可用（你当前环境可能缺 `npx`），所以我们用本地脚本先理解规则。

---

## 6) 代码示范：本地路由匹配 + Cron 触发模拟

示例脚本：`examples/route-trigger-sim.js`

它会：

- 定义一组 routes（如 `example.com/api/*`、`example.com/*`）
- 输入若干 URL，模拟“会命中哪个 Worker”
- 输入 cron 表达式（如 `*/5 * * * *`），输出接下来几次触发时间（教学版简化解析）

运行：

```bash
node .\5-workers\5.5-routes-triggers\examples\route-trigger-sim.js
```

---

## 图解：Routes 与 Triggers

### 图 1：HTTP Route 触发 Worker

```mermaid
flowchart LR
  U[User Request] --> E[Cloudflare Edge]
  E --> M{Route match?}
  M -->|yes| W[Worker fetch]
  M -->|no| S[Static/Origin flow]
  W --> E
  S --> E
  E --> U
```

### 图 2：多个路由的“更具体优先”直觉

```mermaid
flowchart TD
  R[Request: example.com/api/users] --> A[Match example.com/api/*]
  R --> B[Also matches example.com/*]
  A --> P[Prefer more specific route]
  P --> W[Dispatch to API Worker]
```

### 图 3：Cron Trigger 触发 scheduled

```mermaid
sequenceDiagram
  participant Scheduler
  participant Worker
  Scheduler->>Worker: scheduled event (cron)
  Worker-->>Scheduler: done
```

## 小结

- Worker 是代码；Routes/Triggers 决定“谁来调用它”。
- Routes 解决 HTTP 请求分流：整站、路径前缀、子域等。
- Cron 解决定时任务：周期性刷新与维护类工作。
- 学习建议：先用本章脚本把“匹配规则”想明白，再去上 Wrangler/控制台做真实绑定。
