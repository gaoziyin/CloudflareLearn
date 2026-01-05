# 5.8 使用 Fetch API：把 Worker 变成边缘网关（代理/聚合/超时）

> 目标：你能在 Worker 里正确使用 `fetch()` 调上游：带 headers、处理 JSON、并发请求、设置超时（AbortController），并把上游响应转换成“对外稳定”的 API。

## 1) Worker 里的 fetch 是什么？

在 Workers 里，`fetch()` 用于：

- 调你的源站（origin）
- 调第三方 API（上游）
- 做聚合：多个上游请求合并成一个响应

最小例子：

```js
const res = await fetch('https://api.example.com/user/1');
const data = await res.json();
return Response.json(data);
```

---

## 2) 什么时候应该在边缘调用上游？

适合：

- 入口层鉴权/签名校验后再转发
- 统一 header/参数/日志
- 多上游聚合（减少客户端多次往返）
- 对可缓存内容做边缘缓存

不适合：

- 长时间大计算
- 大文件、巨量并发下的“无控制转发”（要配合限流/缓存/超时）

---

## 3) Fetch 的 4 个关键工程点

### 3.1 Header 改写

- 转发时保留必要头（如 `accept`）
- 添加网关头（例如 `x-edge-gw`）
- 敏感头要谨慎（如 `authorization`）

### 3.2 超时（非常重要）

上游慢会拖垮你的边缘入口。

Worker 里通常用：

- `AbortController` + `setTimeout()`

原则：

- 上游必须有超时
- 超时错误要返回可读、可观测的错误结构

### 3.3 并发聚合

如果你要同时请求多个上游：

- 用 `Promise.all()` 并发
- 每个上游都要有独立超时/失败处理

### 3.4 错误处理

不要把上游的内部错误原样透出。

建议：

- 对外返回统一错误结构 `{ error, code }`
- 把上游状态码/耗时记录到日志/指标（本章用响应 JSON 模拟）

---

## 4) 代码示范：本地上游 + Worker 代理/并发/超时

本章提供 3 个文件：

- `examples/upstream-server.js`：本地上游服务（模拟第三方 API）
- `examples/fetch-worker.mjs`：Worker（代理、并发聚合、超时 abort）
- `examples/local-sim.js`：本地模拟器（启动上游后，构造 Request 调 Worker）

运行：

```bash
node .\5-workers\5.8-fetch-api\examples\local-sim.js
```

你会看到：

- `/api/proxy`：代理上游 `/hello`
- `/api/parallel`：并发请求 `/a` 和 `/b` 并合并
- `/api/timeout`：上游延迟时触发超时，返回 504

---

## 图解：Fetch API

### 图 1：边缘网关代理

```mermaid
flowchart LR
  U[Client] --> W[Worker]
  W --> F[fetch upstream]
  F --> UP[Upstream API]
  UP --> F
  F --> W
  W --> U
```

### 图 2：并发聚合（Promise.all）

```mermaid
flowchart TD
  W[Worker] --> A[fetch A]
  W --> B[fetch B]
  A --> JOIN[Promise.all join]
  B --> JOIN
  JOIN --> RES[Return combined response]
```

### 图 3：超时与中止（Abort）

```mermaid
flowchart TD
  REQ[Request] --> START[Start fetch]
  START --> T[Start timer]
  T -->|timeout| ABORT[AbortController abort]
  START -->|upstream ok| OK[Return 200]
  ABORT --> ERR[Return 504 timeout]
```

## 小结

- `fetch()` 让 Worker 成为边缘网关：转发、聚合、统一治理。
- 工程上最重要三件事：超时、并发控制、错误统一。
- 本章先在本地把思路跑通，后续结合 Wrangler/真实上游再落地。
