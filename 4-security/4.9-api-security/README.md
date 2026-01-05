# 4.9 API 安全防护：让“能调接口的人”变成“被允许的人”

> 目标：你能用清晰的思路回答 API 为什么更容易被打、该从哪些层做防护（身份、权限、输入、频率、可观测性）；并能用示例脚本演示“签名 + 时间戳 + 防重放”的基本校验链路。

## 你会在这一章学到什么

- API 与网页最大的差异：API 更“自动化友好”，所以也更“滥用友好”。
- 常见攻击/风险：
  - 未授权访问（弱/缺失鉴权）
  - 令牌泄露与重放（replay）
  - 参数注入与输入滥用（超大 body、异常字段、遍历）
  - 业务滥用（撞库、刷接口、批量爬取）
- 防护分层：
  - 身份认证（AuthN）
  - 权限控制（AuthZ）
  - 输入验证（Validation）
  - 频率与行为控制（Rate/Bot）
  - 可观测与证据链（Logs/Events）

---

## 1) 为什么 API 更容易被打？

直觉原因：

- 网页给“人”用：有 UI、有交互、有渲染、有大量静态资源。
- API 给“程序”用：结构稳定、接口可枚举、调用成本低。

因此 API 的典型风险不是“某一次请求很可疑”，而是：

- **规模化的自动化调用** + **稳定的接口结构**。

---

## 2) 防护的第一原则：先把“身份”和“权限”讲清楚

### 2.1 身份认证（AuthN）：你是谁？

常见方案：

- API Key（简单，但要配合权限与轮换）
- Bearer Token（如 OAuth/JWT）
- mTLS（服务间/高安全场景）
- 请求签名（HMAC/签名头）：对“请求内容 + 时间戳”签名

### 2.2 权限控制（AuthZ）：你能干什么？

- 不同 key/token 只能访问指定资源/动作（最小权限）
- 写接口（POST/PUT/DELETE）比读接口（GET）更严格

经验法则：

- AuthN 解决“是谁”，AuthZ 解决“能做什么”。

---

## 3) 防重放（Replay）——API 常被忽略但很关键

当你使用 token 或签名时：

- 如果攻击者截获请求（或拿到 token），可能反复重放。

常见缓解组合：

- `X-Timestamp`：要求请求时间在允许窗口内（例如 60s）
- `X-Nonce`：每次请求带随机数，服务端做短期去重
- `X-Signature`：对（method + path + timestamp + nonce + bodyHash）签名

这会把“简单复制粘贴请求”变成“必须持续生成有效签名且不重放”。

---

## 4) 输入验证：让 API 只接受你定义的形状

输入验证的目标：

- 阻止异常字段、类型、超大 payload、危险参数组合

最朴素但很有效的做法：

- 检查 `Content-Type`
- 限制 `Content-Length`
- 对 JSON 结构做 schema 校验（即使是简化版）

---

## 5) 频率与行为控制：把滥用成本拉高

- Rate Limiting：对 key/user/ip + path 做限速
- Bot 管理：识别自动化行为
- WAF：挡住通用攻击模式

经验法则：

- 对 `/auth/*`、`/api/orders` 等“高风险/高成本接口”先上策略。

---

## 6) 验证与排错：证据链怎么做？

你需要能回答：

- 请求为什么被拒绝？（缺头？时间过期？签名不匹配？nonce 重放？超限？）
- 命中的是哪条规则？（平台事件）

建议输出（或在平台事件里能看到）：

- 一个可关联的 request id（例如 `cf-ray` 或你自己的 `X-Request-Id`）
- 拒绝原因分类（401/403/429/400）

---

## 7) 代码示范：离线演示“签名 + 时间戳 + nonce 防重放”

本章示例脚本不发网络请求，而是：

- 生成一个“客户端请求对象”
- 用共享 secret 计算签名
- 在“服务端校验器”里验证：
  - 时间窗
  - nonce 去重
  - 签名是否匹配

运行：

```bash
node .\4-security\4.9-api-security\examples\signed-request-demo.js
```

你会看到：

- 正常请求通过
- 重放同一请求会被拒绝（nonce reuse）
- 篡改 body 会导致签名不匹配

---

## 流程图与可视化 (Visual Diagrams)

## 图 1：分层防护（身份 → 权限 → 验证 → 频率）

```mermaid
flowchart TD
  R[Request] --> A[AuthN 身份认证]
  A --> Z[AuthZ 权限控制]
  Z --> V[Validation 输入验证]
  V --> RL[Rate/Bot 行为控制]
  RL -->|allow| ORI[Origin/API]
  RL -->|deny| OUT[401/403/429/400]
```

---

## 图 2：签名 + 时间戳 + nonce 的防重放链路

```mermaid
flowchart LR
  C[Client] --> H[Headers: X-Timestamp\nX-Nonce\nX-Signature]
  H --> S[Server verify]
  S --> T{timestamp\nwithin window?}
  T -->|no| R1[reject: expired]
  T -->|yes| N{nonce\nseen before?}
  N -->|yes| R2[reject: replay]
  N -->|no| G{signature\nmatch?}
  G -->|no| R3[reject: bad signature]
  G -->|yes| OK[allow]
```

---

## 图 3：证据链（排错视角）

```mermaid
flowchart TD
  X[Request blocked] --> S{status}
  S -->|401| A1[缺失/无效身份]
  S -->|403| A2[权限不足或签名校验失败]
  S -->|429| A3[频率超限]
  S -->|400| A4[输入不合法]
  A1 --> L["查事件/日志\nrequest id: cf-ray"]
  A2 --> L
  A3 --> L
  A4 --> L
```

---

## 小结

- API 安全的起点是 AuthN + AuthZ（身份与权限）。
- 防重放常被忽略，但对“自动化滥用”非常关键。
- 输入验证与频率控制可以显著降低被滥用的成本。
- 验证要有证据链：明确的拒绝原因 + 可关联的请求标识。
