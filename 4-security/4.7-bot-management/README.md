# 4.7 Bot 管理与防护：把“好机器人”放行，把“坏机器人”降本

> 目标：你能区分好 bot 与坏 bot；理解 Bot 管理在 Cloudflare 里的核心思路（信号 → 评分/分类 → 动作）；能写出不误伤的策略（先观察再收紧）；能用脚本做“日志侧 bot 迹象分析”。

## 你会在这一章学到什么

- Bot 防护到底在解决什么问题：
  - 抢票/撞库/刷接口/爬数据/探测漏洞/薅资源
- “好 bot”也很重要：搜索引擎、监控探针、合法集成。
- Bot 管理常见动作：Allow / Log / Challenge / Block。
- 避免误伤：不要只靠 UA；用路径/方法/身份/速率/行为综合判断；先 Log 再收紧。

---

## 1) Bot 防护的本质：识别“行为”而不仅是“名字”

很多人第一反应是：

- “UA 里带 bot 就拦”

这很容易误伤：

- 好 bot（Googlebot、Bingbot）也会带 bot。

也很容易漏掉：

- 坏 bot 可以伪装成浏览器 UA。

更稳的思路是：

- 把 bot 判断看成一个“多信号决策”：
  - **身份信号**：是否登录、是否带 API key、是否来自 allowlist
  - **行为信号**：单位时间请求数、路径分布、失败率、重复模式
  - **协议/头部信号**：Accept/Accept-Language、Cookie、Referer、TLS/JA3（平台侧）、JS 计算等

---

## 2) Cloudflare Bot 管理（抽象模型）

不同套餐/产品的 UI 命名会变，但抽象逻辑大致是：

1. **收集信号**（边缘侧）
2. **分类/打分**（例如 bot score / verified bot / suspected automation）
3. **按规则执行动作**（Allow/Log/Challenge/Block）

你可以把它类比为：

- 垃圾邮件过滤：不是看到某个关键词就删，而是多个信号一起算。

---

## 3) 常见防护策略：从“低误伤”开始

### 3.1 保护高风险入口

优先保护这些“成本高/风险高”的路径：

- 登录/注册/验证码
- 搜索（尤其是复杂 query）
- API 写接口（下单、发帖、评论）
- `/wp-login.php`、`/wp-admin` 等常见扫描入口（视业务而定）

### 3.2 优先用 Challenge 而不是全站 Block

- Challenge（或 Managed Challenge）能有效筛掉大量自动化工具。
- 全站 Block 很容易误伤（尤其是 NAT/企业代理/弱网络）。

### 3.3 给“好 bot”留通道

典型 allowlist：

- Verified bots（平台能识别的已验证爬虫）
- 你的监控探针（固定 IP/固定 token/header）

---

## 4) 误伤怎么发生？怎么避免？

### 4.1 常见误伤场景

- 公司出口 IP / 校园网：多人共享 IP → 看起来像高频 bot
- API 客户端：UA 很简陋、没有 Accept-Language、Cookie
- 弱网络/重试：短时间重复请求导致被当成自动化

### 4.2 避免误伤的三条原则

- 把规则限制在“你能解释的范围”：例如只对 `/login` 的 `POST` 更严。
- 先 Log：先看命中样本，再决定 Challenge/Block。
- 给可信流量留豁免：办公网/VPN 出口、服务间调用 token、监控。

---

## 5) 如何验证是否生效：证据链

客户端可能看到：

- 403 / challenge 页面 / 429（如果结合速率限制）
- 可关联的响应头（例如 `cf-ray`）

平台侧要能回答：

- 哪条规则命中？
- 命中时的 bot 分类/分数如何？
- 哪些 path/IP/UA 最常命中？

---

## 6) 代码示范：用日志做“bot 迹象评分”（离线）

本章示例脚本不会发任何网络请求，只做离线分析：

- 解析一段 access log（或内置样例）
- 按 IP 聚合
- 计算一些“bot 迹象指标”（高频、命中敏感路径、UA 缺失、错误率等）
- 给出建议动作（allow/log/challenge/block）

运行：

```bash
node .\4-security\4.7-bot-management\examples\bot-signal-analyzer.js
```

可选：

- `--file path/to/access.log`

---

## 流程图与可视化 (Visual Diagrams)

## 图 1：多信号 → 分类/评分 → 动作

```mermaid
flowchart TD
  R[Request] --> S[Signals 收集]
  S --> S1[身份: 登录/Token/Allowlist]
  S --> S2[行为: 频率/失败率/路径分布]
  S --> S3[头部: UA/Accept-Language/Cookie]

  S --> C[Classifier / Bot score]
  C --> V[Verified bot?]
  C --> H[High confidence automation?]

  V -->|yes| A1[Allow]
  V -->|no| D{Decision}

  H -->|yes| A2[Challenge/Block]
  H -->|no| A3[Allow/Log]

  D --> A3
```

---

## 图 2：低误伤上线闭环

```mermaid
flowchart LR
  A[选高风险入口
/login /search /api write] --> B[先 Log]
  B --> C[看命中样本
误伤? 漏报?]
  C --> D[缩小范围 + 加豁免]
  D --> E[收紧到 Challenge]
  E --> F[明确恶意再 Block]
  F --> B
```

---

## 图 3：和 Rate Limiting 的协作

```mermaid
flowchart TD
  X[同一 IP/用户] --> WAF[WAF/规则]
  WAF --> BOT[Bot 管理]
  BOT --> RL[Rate limiting]
  RL -->|allow| ORI[Origin]
  RL -->|limit/challenge| OUT[429/Challenge]
```

---

## 小结

- Bot 防护核心是“多信号决策”，不要只靠 UA。
- 优先保护高风险入口；新策略先 Log，再逐步收紧。
- 给好 bot 与内部系统留明确通道（verified bot / allowlist / token）。
- 验证要有证据链：客户端现象 + 平台事件 + 聚合指标。
