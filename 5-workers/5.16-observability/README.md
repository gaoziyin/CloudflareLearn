# 5.16 Workers Observability：把“看不见的边缘”变成可观测

本章目标：用最少概念理解 Observability（可观测性）三件套，并在本地跑通一个“Worker 风格”的观测闭环：
- Logs（日志）：发生了什么
- Metrics（指标）：整体是否健康
- Traces（追踪）：一次请求在链路里花在哪

> 说明：Cloudflare 的真实产品形态可能包含 Dashboard Logs、Logpush、Workers Analytics、Analytics Engine 等。本章用一个 **本地模拟器**把核心方法论跑通：结构化日志 + RED/Golden Signals 指标 + 简化 trace。

---

## 1. 为什么需要可观测性

边缘环境的特点：
- 请求分布在很多节点，复现难
- 单次日志看不出整体趋势
- 只靠“报错截图”很难定位

可观测性解决三个问题：
- **发现问题**：指标告诉你错误率/延迟/流量异常
- **定位范围**：按路由、状态码、上游区分
- **定位原因**：追踪告诉你慢在哪里、失败在哪里

---

## 2. 三件套：Logs / Metrics / Traces

### Logs（日志）
建议：结构化 JSON + requestId（上一章已做）

### Metrics（指标）
建议先掌握两个模型：
- RED（对服务最常用）：
  - Rate：请求量
  - Errors：错误量
  - Duration：延迟
- Golden Signals（更全面）：
  - Latency、Traffic、Errors、Saturation

### Traces（追踪）
核心：为一次请求生成 `traceId`，每个步骤一个 `span`，能看到耗时分布。

---

## 3. 工程原则：避免高基数（High Cardinality）

指标的 label 如果用：
- 用户 ID、IP、完整 URL、requestId

就会产生海量时间序列，成本暴涨、性能变差。

正确方式：
- label 只用“低基数维度”：route、status_class、method、region（少量）
- requestId/traceId 只放在日志与追踪里，不放在指标 label

---

## 4. 本章示例（本地可跑）

- `examples/telemetry.mjs`
  - 一个最小可用的 telemetry 库：
    - 结构化日志
    - counter / histogram / gauge
    - 简化 span（start/end + duration）
    - `/metrics` Prometheus 文本导出

- `examples/observability-worker.mjs`
  - Worker 风格 fetch handler：
    - `/ok` 正常
    - `/slow?ms=...` 慢请求
    - `/error` 触发错误
    - `/metrics` 导出指标

- `examples/local-sim.mjs`
  - 连续打几次请求，然后拉 `/metrics`，你能看到：
    - `http_requests_total{route,status_class}`
    - `http_request_duration_ms_bucket{route}`
    - `worker_errors_total`

运行：

```bash
node .\5-workers\5.16-observability\examples\local-sim.mjs
```

---

## 图解：Workers Observability

### 图 1：三件套的关系

```mermaid
flowchart LR
  REQ[Request] --> W[Worker]
  W --> L[Logs]
  W --> M[Metrics]
  W --> T[Traces]
  L --> OBS[Observability backend]
  M --> OBS
  T --> OBS
```

### 图 2：RED 指标（最常用）

```mermaid
flowchart TD
  R[Rate requests] --> DASH[Dashboard]
  E[Errors] --> DASH
  D[Duration] --> DASH
```

### 图 3：一次请求的简化 trace

```mermaid
sequenceDiagram
  participant C as Client
  participant W as Worker
  participant U as Upstream

  C->>W: request
  W->>W: span parse
  W->>U: span fetch upstream
  U-->>W: response
  W->>W: span build response
  W-->>C: response
```

## 5. 小结

- Logs 用来定位“单次请求”；Metrics 用来发现“整体异常”；Traces 用来解释“慢在哪里”。
- 一定要避免高基数 label。
- 把观测闭环做对后，线上你只需要把同样的结构化数据接到 Cloudflare 的日志/指标产品即可。
