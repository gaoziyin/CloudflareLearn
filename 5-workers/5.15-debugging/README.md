# 5.15 调试与日志：把“线上不可复现”变成可定位

本章目标：用最少概念掌握 Workers 的调试基本功：
- 写出**结构化日志**（可检索、可聚合）
- 用 **requestId** 把一次请求的所有日志串起来
- 对敏感信息做**脱敏**（避免把 secret/cookie 打进日志）
- 让错误返回一致、日志可读、问题可追踪

> 由于你环境里 wrangler 可能不可用，本章提供 Node 本地模拟器来跑通“日志 + 错误 + 追踪”的链路；线上再把同样的思想迁移到 `wrangler tail`/Dashboard Logs。

---

## 1. 为什么 Worker 的调试更“依赖日志”

在边缘环境：
- 你无法像本地进程那样随时 attach 调试器
- 同一个 URL 的请求可能落在不同边缘节点
- 实例是短生命周期，内存与调用栈很快就消失

所以最可靠的方式是：
- 结构化日志 + requestId + 可观测指标（后续 5.16）

---

## 2. 结构化日志（推荐）

不要输出：
- `console.log("something happened")`（信息碎片化、难检索）

建议输出：

```js
console.log(JSON.stringify({
  level: "info",
  msg: "proxy upstream",
  requestId,
  path: "/api/foo",
  ms: 32
}))
```

好处：
- 可以按 `requestId` 聚合
- 可以按 `level` 过滤
- 可以按 `ms` 做慢请求排查

---

## 3. requestId：把一条请求的日志串起来

最小规则：
- 如果客户端带 `x-request-id`，就沿用
- 否则 Worker 自己生成一个
- 每条日志都带 `requestId`
- 响应头回写 `x-request-id`（方便客户端/网关关联）

---

## 4. 脱敏：日志里永远不要出现秘密

必须脱敏的典型字段：
- `Authorization`
- `Cookie`
- `Set-Cookie`
- 任意 token / API key / session id

本章示例会把这些头打印为 `[redacted]`。

---

## 5. 错误处理：对外一致，对内可追踪

好的错误返回一般满足：
- 客户端拿到一致结构：`{error, code, requestId}`
- Worker 日志里有完整上下文（但已脱敏）

---

## 6. 本章示例（本地可跑）

- `examples/logger.mjs`
  - 结构化日志封装 + URL/headers 脱敏

- `examples/debug-worker.mjs`
  - Worker 风格 fetch handler：
    - `/ok` 正常返回
    - `/echo` 回显关键信息（已脱敏）
    - `/error` 抛出异常，演示统一错误返回
    - `/slow?ms=...` 演示慢请求日志

- `examples/local-sim.mjs`
  - Node 本地调用 worker.fetch
  - 观察 console 输出的结构化日志与响应头 `x-request-id`

运行：

```bash
node .\5-workers\5.15-debugging\examples\local-sim.mjs
```

---

## 图解：调试与日志

### 图 1：requestId 贯穿链路

```mermaid
sequenceDiagram
  participant C as Client
  participant W as Worker
  participant O as Origin

  C->>W: Request (maybe x-request-id)
  W->>W: ensure requestId
  W->>O: fetch (propagate requestId)
  O-->>W: Response
  W-->>C: Response (x-request-id)

  Note over W: all logs include requestId
```

### 图 2：统一错误返回（对外一致）

```mermaid
flowchart TD
  IN[Request] --> TRY[Try handle]
  TRY -->|ok| OK[Return 200]
  TRY -->|throw| ERR[Catch error]
  ERR --> LOG[Log error with requestId]
  LOG --> OUT[Return JSON error + requestId]
```

### 图 3：日志脱敏

```mermaid
flowchart LR
  REQ[Request] --> REDACT[Redact headers and url]
  REDACT --> LOG2[Write structured log]
  LOG2 --> SAFE[No secrets printed]
```

## 7. 小结

- 在边缘环境，调试的第一抓手是：结构化日志 + requestId。
- 第二抓手是：脱敏与一致错误返回（既安全又可排障）。
- 下一章（5.16）会把这些日志与指标进一步“产品化”为可观测性体系。
