# 5.18 实战项目：API 网关（Worker Gateway）

本章目标：把前面 5.x 学到的能力组合成一个“最小但正确”的 API 网关：
- 统一入口（路由/转发）
- 统一鉴权
- 统一超时与错误结构
- 简单限流（防止滥用）
- 可观测（requestId 贯穿 + 关键日志）
- （可选）短 TTL 缓存

> 环境说明：你机器上可能没有 wrangler，所以本章提供完整的本地模拟：
> - 两个本地上游服务（users/orders）
> - 一个 Worker 风格的 gateway（`export default { fetch() }`）
> - 一个 `local-sim` 一键跑通并打印关键输出

---

## 1. 网关做什么（最小正确理解）

把 API 网关理解成“边缘的门口”：
- 外部流量先到网关
- 网关负责：鉴权、校验、路由、限流、观测
- 网关再去调用内部服务（上游）

你会得到三个好处：
- 内部服务更简单（只做业务）
- 安全策略集中（不散落到每个服务）
- 排障更快（requestId、统一日志与错误结构）

---

## 2. 本章实现的最小功能

### 2.1 路由转发
- `/api/users` -> users 上游 `/users`
- `/api/orders` -> orders 上游 `/orders`

### 2.2 并发聚合
- `/api/aggregate` -> 并发请求 users + orders，合并后返回

### 2.3 统一鉴权
- 对 `/api/*` 要求 `Authorization: Bearer demo`

### 2.4 统一超时
- 上游调用超过阈值，返回 `504` + 统一错误结构

### 2.5 简单限流（本地内存模拟）
- 使用 `x-client-id` 作为识别维度
- 每个 client 在窗口内最多 N 次请求（教学用）

### 2.6 可观测（最小版）
- `x-request-id` 贯穿：
  - 客户端带就沿用
  - 否则生成
- 响应头回写 `x-request-id`
- 关键节点输出结构化日志（不输出敏感信息）

---

## 3. 运行（本地自检）

```bash
node .\5-workers\5.18-project-api-gateway\examples\local-sim.mjs
```

你会看到：
- 未授权请求返回 401
- 正常转发返回 200
- 聚合接口返回 users + orders
- 限流触发返回 429
- 上游超时返回 504

---

## 图解：API 网关

### 图 1：网关在链路中的位置

```mermaid
flowchart LR
  C[Client] --> G[Worker Gateway]
  G --> U[Users service]
  G --> O[Orders service]
  G --> A[Auth and Rate Limit]
```

### 图 2：聚合接口（并发调用）

```mermaid
sequenceDiagram
  participant C as Client
  participant G as Gateway
  participant U as Users
  participant O as Orders

  C->>G: GET /api/aggregate
  par fetch users
    G->>U: GET /users
    U-->>G: users JSON
  and fetch orders
    G->>O: GET /orders
    O-->>G: orders JSON
  end
  G-->>C: combined JSON
```

### 图 3：统一错误与超时

```mermaid
flowchart TD
  IN[Request] --> AUTH[Check auth]
  AUTH -->|fail| E1[401 UNAUTHORIZED]
  AUTH -->|ok| RL[Rate limit]
  RL -->|fail| E2[429 RATE_LIMITED]
  RL -->|ok| UP[Fetch upstream with timeout]
  UP -->|timeout| E3[504 UPSTREAM_TIMEOUT]
  UP -->|bad| E4[502 UPSTREAM_ERROR]
  UP -->|ok| OK[200]
```

## 4. 小结

- API 网关是把“安全与工程护栏”前置到边缘。
- 最小正确网关要做到：统一鉴权、统一错误、统一超时、可观测。
- 生产场景下还会增加：更细粒度策略、审计、缓存层、重试/熔断、灰度发布等。
