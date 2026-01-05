# 5.13 Workers VPC：让 Worker 安全访问“私有网络资源”

本章目标：用工程视角理解 Workers VPC 的意义：
- Worker 默认在“公网边缘”执行，但很多企业系统在“私网”里（内网 API、数据库、消息队列）
- Workers VPC 让你的 Worker 可以在受控网络边界内访问这些资源

> 你当前环境可能没有 wrangler/真实 VPC，本章照旧提供：
> - 概念与原理讲清楚
> - 一个 **本地可运行的私网访问模拟器**：用“策略引擎 + 私有上游服务”模拟 VPC 访问控制

---

## 1. Workers VPC 解决什么问题

典型痛点：
- 你想让 Worker 调用公司内部 API：`https://internal-api.company.local`
- 但这类服务通常：
  - 不对公网开放
  - 只允许来自特定网络/身份的访问

如果你强行把内网 API 暴露到公网：
- 风险高（攻击面扩大）
- 运维复杂（WAF、IP allowlist、证书、网关）

Workers VPC 的价值：
- 在 Cloudflare 平台侧提供“私网连接能力 + 访问控制”，让 Worker 以受控方式访问内部资源。

---

## 2. 最小心智模型：两条路（公网 vs 私网）

把 Worker 的出站访问理解成两类：

1) **公网访问（Public Egress）**
- `fetch("https://api.github.com")`
- 面向公网目标

2) **私网访问（Private Egress / VPC）**
- `fetch("https://internal.service")`
- 目标在 VPC / 私有网络里
- 需要额外的网络连接与访问策略

你在代码里看到的仍然是 `fetch()`，但背后走的网络路径与策略完全不同。

---

## 3. 安全原则：最小权限（Least Privilege）

私网访问最怕两件事：
- Worker 被滥用成“内网扫描器”
- 某个漏洞导致攻击者借 Worker 横向移动

因此正确姿势是：
- 明确允许访问的目标（hostname/服务名/端口）
- 明确允许的能力（只读、只允许 GET、只允许某些路径）
- 对敏感资源做分层（public API、internal API、critical DB）

---

## 4. 典型架构（推荐理解方式）

- 用户请求 -> Worker（边缘入口）
- Worker：
  - 做鉴权/限流/校验
  - 决定走公网还是私网
  - 仅把必要流量转发到私网服务

这就是“边缘网关”模式：
- 把安全与访问控制放在靠近用户的一层
- 内网服务保持私有

---

## 5. 本章示例（本地可跑）

由于我们没有真实 Workers VPC，本章用“可运行模拟”把关键点跑通：

- `examples/private-origin.js`
  - 启动一个本地“私有上游”服务
  - 只有携带正确的 `x-vpc-token` 才允许访问（模拟 VPC 身份/通道）

- `examples/vpc-worker.mjs`
  - Worker 风格的路由：
    - `/api/public`：模拟访问公网
    - `/api/private`：模拟访问私网（必须通过策略 + token）

- `examples/policy-sim.js`
  - 一个最小策略引擎：根据请求目标决定 allow/deny

- `examples/local-sim.js`
  - 一键跑通：启动私有上游 + 调用 worker
  - 演示：允许访问、拒绝访问、token 缺失导致 403

运行：

```bash
node .\5-workers\5.13-workers-vpc\examples\local-sim.js
```

---

## 图解：Workers VPC

### 图 1：边缘入口访问私网资源

```mermaid
flowchart LR
  U[User] --> W[Worker edge gateway]
  W -->|public fetch| PUB[Public API]
  W -->|private fetch| VPC[Workers VPC]
  VPC --> INT[Internal Service]
```

### 图 2：出站策略评估（allow deny）

```mermaid
flowchart TD
  REQ[Request] --> BUILD[Build target URL]
  BUILD --> POLICY[Evaluate policy]
  POLICY -->|allow| FETCH[Fetch private service]
  POLICY -->|deny| DENY[Return 403]
  FETCH --> OK[Return upstream response]
```

### 图 3：最小权限（方法 + 路径）

```mermaid
flowchart TD
  IN[Incoming request] --> M[Check method]
  M -->|not allowed| DENY1[Deny]
  M -->|allowed| P[Check path allowlist]
  P -->|not allowed| DENY2[Deny]
  P -->|allowed| GO[Proceed to private fetch]
```

## 6. 小结

- Workers VPC 的核心不是“新 API”，而是 **让 fetch 可以安全到达私网目标**。
- 关键工程点是：
  - 明确策略（允许访问哪些私网服务）
  - 最小权限（限制方法/路径/端口）
  - 可观测与审计（每次私网访问都能追踪）
- 本章模拟器帮助你在本地把“策略 + 私网访问 + 拒绝路径”跑通。
