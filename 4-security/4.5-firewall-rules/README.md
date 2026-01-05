# 4.4 WAF 与防火墙规则（Firewall Rules）：把“规则”放在攻击之前

> 目标：用最少的概念，讲清 Cloudflare WAF/防火墙规则在“边缘侧”如何做决策；你应该能写出不误伤的规则、知道验证证据链、知道排错路径。

## 你会在这一章学到什么

- WAF（Web Application Firewall）到底防什么：它不是“抗 DDoS 的带宽盾”，更像“应用层的规则门禁”。
- 规则大体分两类：**托管规则（Managed rules）**与**自定义规则（Custom rules / Firewall rules）**。
- “为什么误伤经常发生”：因为规则写得太宽、缺少分组（路径/国家/UA/登录态）、缺少灰度（先 Log 再 Block）。
- 如何验证是否生效：从浏览器/脚本的响应证据，到 Cloudflare 安全事件的证据链。

---

## 1) WAF 在安全体系里处在什么位置？

把 Cloudflare 想成一个“边缘代理层”（reverse proxy）。请求先到 Cloudflare，再到你的源站（origin）。

- **DDoS 防护**：更多是“流量层面的拦截与清洗”（L3/L4/L7 都可能参与）。
- **WAF / 防火墙规则**：更多是“应用层语义判断”（HTTP 方法、路径、参数、Header、Cookie、UA、地理、ASN……）然后做动作。

一个很实用的直觉：

- DDoS 更像“门口来了一万人堵门”，WAF 更像“有人伪装成快递进楼”。

---

## 2) Cloudflare 里常见的“规则类型”与动作

不同套餐/产品命名可能略有变化，但学习的抽象不变：

### 2.1 规则来源（你写的 vs 平台给的）

- **托管规则（Managed WAF rulesets）**
  - 由平台维护：例如常见漏洞/攻击类别的签名与检测逻辑。
  - 优点：覆盖面广、维护成本低。
  - 风险：在某些业务（老系统、奇怪参数、下载接口）上更容易误伤。

- **自定义规则（Custom rules / Firewall rules）**
  - 你自己写条件：例如“只允许公司 IP 访问 /admin”。
  - 优点：能贴合业务；可控、可解释。
  - 风险：写得太宽会误伤；写得太窄会漏掉。

### 2.2 常见动作（Action）

- **Allow**：明确放行（通常用于白名单，例如办公网、健康检查）。
- **Block**：直接拒绝（常见返回 403）。
- **Challenge / Managed Challenge**：让请求“证明自己是人/真实浏览器”。
- **Log**：只记录不拦截（最适合上线前灰度）。

经验法则：

- 新规则建议 **先 Log** 跑一段时间，再逐步收紧到 Challenge/Block。

---

## 3) “规则是怎么被执行的？”——先理解决策流水线

你写规则的时候，不要只想“这一条能不能挡住坏人”，还要想：

1. 规则的**范围**（哪些路径/方法/国家/UA）
2. 规则的**优先级**（谁先谁后）
3. 规则的**例外**（例如登录后、API key、内部 IP）

一个最常见的误区：

- 把规则写成“全站拦截”，然后不得不加一堆临时豁免。

更好的方式：

- 先把规则收敛到“高风险入口”（`/login`、`/admin`、`/wp-admin`、`/api/*` 的特定动作），并为关键用户/内部系统留出明确 allowlist。

---

## 4) 如何写出“不误伤”的规则：三个实操思路

### 4.1 只在“你能解释的范围”内拦截

可解释的条件：

- 路径前缀：`/admin`、`/internal`
- 方法：对 `POST` 更严格，对 `GET` 宽松一些
- 身份：带特定 cookie / header（例如内部网关加的 `X-Internal-Auth`）
- 来源：国家/ASN/IP 段

不可解释的条件（慎用）：

- “看到某个参数就全站 block”，但你说不清哪些业务会用到它。

### 4.2 给规则设计“豁免条件”

例如：

- 办公网 IP 访问管理后台：Allow
- 搜索引擎爬虫：对公开页 Allow，但对敏感路径仍然 Challenge
- 监控/健康检查：Allow（但只允许固定 UA 或固定 IP）

### 4.3 用“分层动作”而不是一步到位

- 第 1 周：Log
- 第 2 周：对高风险路径 Challenge
- 第 3 周：对明确恶意模式 Block

---

## 5) 验证是否生效：证据链怎么拿？

你需要同时看“客户端证据”和“平台证据”。

### 5.1 客户端证据（浏览器/脚本）

可观察信号（示例，不保证每站点都有）：

- HTTP 状态码：`403`（block）或出现挑战页面/跳转
- 响应头：例如 `cf-ray`（便于在平台日志里关联）
- 响应内容：挑战页面/错误页（注意不要把其当成源站返回）

### 5.2 平台证据（Cloudflare Dashboard）

- 安全事件/防火墙事件里，能看到：
  - 触发的规则（rule id / ruleset）
  - 动作（log/block/challenge）
  - 请求属性（path/ip/ua/country…）

一个好习惯：

- 每次改规则，都留一条“验证 checklist”：
  - 正常用户是否受影响？
  - 目标路径是否按预期拦截？
  - 事件日志是否能定位到对应请求（用 `cf-ray`）？

---

## 6) 常见故障与排查

### 6.1 “我把自己锁外面了”

- 典型原因：管理后台规则没做 allowlist。
- 处理：临时放开（Allow 你的 IP / VPN 出口），然后再收紧规则。

### 6.2 “误伤 API 客户端/爬虫”

- 典型原因：对 `User-Agent` 或某类参数过度敏感。
- 处理：先改为 Log，定位命中条件；把规则范围缩到更具体的路径/方法；为可信客户端增加更可靠的身份标识（token/header）。

### 6.3 “我明明开了 WAF，但看不到事件”

- 可能原因：
  - 流量没经过 Cloudflare（DNS/灰云/直连源站）
  - 规则没覆盖到该 hostname/path
  - 事件面板筛选条件不对

---

## 7) 代码示范：用脚本模拟“规则引擎”与决策链

本章示例脚本不做任何攻击/探测行为，而是：

- 生成一组“请求样本”（IP、路径、方法、UA、分钟）
- 用一个简化的规则引擎执行：allowlist → blocklist → managed-like → rate-limit
- 输出每条请求被哪条规则命中、最终动作是什么

运行：

```bash
node .\4-security\4.5-firewall-rules\examples\waf-rule-engine-demo.js
```

你可以尝试：

- 调整规则优先级，看“先 allow 再 block”和“先 block 再 allow”差异
- 把动作从 `log` 改成 `block`，观察“误伤”会如何出现

---

## 流程图与可视化 (Visual Diagrams)

## 图 1：请求在边缘侧的决策流水线（抽象版）

```mermaid
flowchart TD
  U[User / Bot] --> CF[Cloudflare Edge]

  CF --> L34["L3/L4 防护<br/>流量层"]
  L34 -->|pass| APP["应用层判断<br/>WAF/自定义规则/速率限制"]
  L34 -->|drop| DROP[丢弃/限速]

  APP -->|allow| ORI[Origin]
  APP -->|log| ORI
  APP -->|challenge| CHAL[Challenge]
  APP -->|block| BLK[403/错误页]

  ORI --> CF --> U
```

---

## 图 2：写规则时的“误伤控制”闭环

```mermaid
flowchart LR
  A[需求：保护某入口<br/>/admin /login /api] --> B[定义范围：路径/方法/来源]
  B --> C[先上 Log]
  C --> D[收集命中样本<br/>正常/异常]
  D --> E[缩小条件 + 加豁免<br/>allowlist/例外]
  E --> F[改为 Challenge]
  F --> G["仍稳定再 Block<br/>仅明确恶意"]
  G --> H[持续监控/回滚预案]
  H --> C
```

---

## 图 3：规则优先级（先 Allow 还是先 Block？）

```mermaid
flowchart TD
  R[Request] --> S{规则评估顺序}

  S -->|推荐| P1["1. Allowlist<br/>可信来源"]
  P1 --> P2["2. Blocklist<br/>明确恶意"]
  P2 --> P3["3. Managed-like<br/>更泛的检测"]
  P3 --> P4["4. Rate limit<br/>行为频率"]
  P4 --> OUT[最终动作]

  S -->|风险示例| Q1["1. Blocklist 在前"]
  Q1 --> Q2[可能把自己/监控锁外面]
  Q2 --> OUT
```

---

## 小结

- WAF 的核心是“可解释的应用层规则”，不是带宽层的 DDoS 盾。
- 最稳定的上线策略：**先 Log → 再 Challenge → 最后 Block**。
- 规则要写得“窄而准”，并为内部/可信流量提供明确豁免。
- 验证要有证据链：客户端可见信号 + 平台事件关联（常用 `cf-ray`）。
