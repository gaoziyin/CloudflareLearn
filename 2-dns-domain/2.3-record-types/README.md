# 2.3 常用 DNS 记录类型（A/AAAA/CNAME/MX/TXT）

> 🎯 **学习目标**：能看懂并正确配置常见 DNS 记录；知道每种记录“解决什么问题、怎么查、怎么排错”，避免最常见的配置坑。

---

## 📚 目录

1. [一张表先建立直觉](#1-一张表先建立直觉)
2. [A 记录：域名 → IPv4](#2-a-记录域名--ipv4)
3. [AAAA 记录：域名 → IPv6](#3-aaaa-记录域名--ipv6)
4. [CNAME：别名（域名 → 域名）](#4-cname别名域名--域名)
5. [MX：邮件服务器入口](#5-mx邮件服务器入口)
6. [TXT：证明与策略（SPF/DKIM/DMARC 等）](#6-txt证明与策略spfdikmdmarc-等)
7. [配置顺序与排错思路](#7-配置顺序与排错思路)
8. [总结](#8-总结)

---

## 1. 一张表先建立直觉

把 DNS 记录理解为“一个表”：**Name + Type → Answer**。

| 记录类型 | 你在解决什么问题 | 最常见用途 | 典型坑 |
|---|---|---|---|
| A | 域名指向 IPv4 | 网站、API 指向源站 | IP 填错/没放行源站 |
| AAAA | 域名指向 IPv6 | IPv6 网站、双栈 | 只有 AAAA 没有 A 导致部分网络打不开 |
| CNAME | 给域名起别名 | `www` 指向 `@`，或指向第三方平台域名 | 不能指向 IP；同名不能再放 A/AAAA |
| MX | 邮件投递到哪 | 企业邮箱/邮件服务 | 优先级填错、漏填、橙云代理导致异常 |
| TXT | “文本声明/证明” | SPF/DKIM/DMARC、域名验证 | 引号/空格/分段错误，复制漏字符 |

术语补充（非常重要）：
- `@`：代表根域（zone apex），例如 `example.com`。
- `www`：子域名，完整是 `www.example.com`。

---

## 2. A 记录：域名 → IPv4

### 2.1 适用场景

- 你有一个明确的 IPv4 地址，例如 `203.0.113.10`
- 希望 `example.com` 或 `api.example.com` 直接指向该 IP

### 2.2 示例配置

| Name | Type | Target |
|---|---|---|
| @ | A | 203.0.113.10 |
| api | A | 203.0.113.11 |

### 2.3 常见坑

- **IP 写成了内网地址**（比如 `192.168.x.x` / `10.x.x.x`）：公网用户无法访问。
- **源站防火墙未放行**：即使 DNS 正确，网站也打不开（特别是开橙云时）。

---

## 3. AAAA 记录：域名 → IPv6

### 3.1 适用场景

- 你的源站提供 IPv6（例如云厂商给了一个 IPv6）
- 你希望用户能通过 IPv6 访问

### 3.2 示例配置

| Name | Type | Target |
|---|---|---|
| @ | AAAA | 2001:db8::10 |

### 3.3 常见坑

- **只有 AAAA 没有 A**：在某些网络环境（IPv6 不通或异常）下会出现访问慢/失败。
  - 建议：如果你有 IPv4，也同时配置 A，做双栈。

---

## 4. CNAME：别名（域名 → 域名）

### 4.1 你在解决什么问题

CNAME 把一个名字“别名化”，比如：
- `www.example.com` 不是直接指向 IP，而是指向 `example.com`
- 当 `example.com` 的 A/AAAA 变了，`www` 自动跟着变

### 4.2 示例 1：最常见的网站配置（@ + www）

| Name | Type | Target |
|---|---|---|
| @ | A | 203.0.113.10 |
| www | CNAME | @ |

> 说明：在 Cloudflare 里 `www CNAME @` 是常见写法。

### 4.3 示例 2：指向第三方平台

很多平台会给你一个域名目标，例如：
- `your-site.pages.dev`
- `cname.vercel-dns.com`

你会配置：
| Name | Type | Target |
|---|---|---|
| www | CNAME | your-site.pages.dev |

### 4.4 两个必须牢记的规则

1) **CNAME 不能指向 IP**
- ✅ `www CNAME example.com`
- ❌ `www CNAME 203.0.113.10`

2) **同一个 Name 不能既是 CNAME 又有别的记录**
- 例如 `www` 一旦是 CNAME，就不能再给 `www` 配 A/AAAA/TXT/MX 等。

> Cloudflare 对根域有 CNAME Flattening（扁平化），能在界面上用 CNAME 配 `@`，但对外应答会“变成”A/AAAA。这个是 Cloudflare 的能力，不是所有 DNS 托管商都有。

---

## 5. MX：邮件服务器入口

### 5.1 MX 解决什么问题

当别人给 `you@example.com` 发邮件时，对方会查：
- “`example.com` 的邮件应该投递到哪台服务器？”

答案就是 MX 记录。

### 5.2 MX 的两个关键字段

- **Priority（优先级）**：数字越小优先级越高
- **Exchange（邮件服务器域名）**：通常是一个主机名

示例：
| Name | Type | Priority | Target |
|---|---|---:|---|
| @ | MX | 10 | mx1.mail.example.net |
| @ | MX | 20 | mx2.mail.example.net |

### 5.3 常见坑（非常常见）

- **漏填一条**：有的邮件服务要求多条 MX。
- **Priority 填反**：把备机写成 10，主机写成 20。
- **对 MX 开了橙云代理**：邮件相关一般要 DNS Only（灰云）。

---

## 6. TXT：证明与策略（SPF/DKIM/DMARC 等）

TXT 的特点是：
- 它就是一段文本
- 但经常用来做“验证/声明策略”

### 6.1 SPF（发送方授权）

SPF 用于声明：哪些服务器/服务允许代表你的域名发邮件。

示例（仅示意）：
- Name：`@`
- Type：TXT
- Value：`v=spf1 include:_spf.example.net ~all`

### 6.2 DKIM（邮件签名公钥）

DKIM 常见形态：
- Name：`selector._domainkey`
- Type：TXT
- Value：一长串 `v=DKIM1; k=rsa; p=...`

### 6.3 DMARC（收件方处理策略）

DMARC 常见形态：
- Name：`_dmarc`
- Type：TXT
- Value：`v=DMARC1; p=none; rua=mailto:dmarc@example.com`

### 6.4 TXT 最容易踩的坑

- **复制漏字符**：DKIM 很长，少一个字符就验证失败。
- **多余的引号/空格**：有的控制台会自动处理引号，不要手动加两层。
- **分段显示**：有的工具会把 TXT 拆成多段显示，这是正常的，最终拼接后要一致。

---

## 7. 配置顺序与排错思路

### 7.1 推荐配置顺序

1) 先把网站最小可用打通：`@`（A/AAAA）+ `www`（CNAME）
2) 再配业务子域：`api` / `img` / `static`
3) 最后配邮件：MX + SPF/DKIM/DMARC（TXT）

### 7.2 排错：看到“解析不对/打不开”，先问三句话

1) **NS 是否已经委派到正确的权威 DNS（比如 Cloudflare）？**
2) **记录类型是否选对、Name 是否写对（@ / www / 子域）？**
3) **是否被缓存（TTL）？不同递归解析器结果是否一致？**

本章示例脚本可快速对比 1.1.1.1 与 8.8.8.8 的结果。

---

## 流程图与可视化 (Visual Diagrams)

## 1. A / AAAA：域名 → IP

```mermaid
flowchart LR
    Name["www.example.com"] -->|A| IPv4["203.0.113.10"]
    Name2["www.example.com"] -->|AAAA| IPv6["2001:db8::10"]
```

---

## 2. CNAME：别名链路

```mermaid
flowchart TB
    WWW["www.example.com"] -->|CNAME| Apex["example.com"]
    Apex -->|A| IPv4["203.0.113.10"]
```

---

## 3. MX：邮件投递入口

```mermaid
sequenceDiagram
    participant Sender as 📮 发件方邮件服务器
    participant DNS as 🌐 DNS(递归解析)
    participant MX1 as ✉️ mx1.mail.example.net
    participant MX2 as ✉️ mx2.mail.example.net

    Sender->>DNS: 查询 example.com 的 MX
    DNS-->>Sender: 返回 mx1(10), mx2(20)
    Sender->>MX1: 先投递到优先级 10
    alt MX1 不可用
        Sender->>MX2: 再投递到优先级 20
    end
```

---

## 4. TXT：验证与策略（以 SPF/DKIM/DMARC 为例）

```mermaid
flowchart TB
    subgraph Domain["example.com"]
        SPF["@ TXT: v=spf1 ..."]
        DKIM["selector._domainkey TXT: v=DKIM1; p=..."]
        DMARC["_dmarc TXT: v=DMARC1; p=..."]
    end

    Mail["邮件服务/收件方"] -->|查询TXT验证| Domain
```

---

## 8. 总结

- A/AAAA：把域名指向 IP（IPv4/IPv6）。
- CNAME：给域名起别名；不能指向 IP；同名不能混用其他记录。
- MX：决定邮件投递入口；注意优先级与灰云。
- TXT：常用于验证与策略（SPF/DKIM/DMARC）；复制要精确。

下一节建议你直接做练习题，并用查询脚本反复验证，你会很快建立“看到记录就知道它在干什么”的直觉。
