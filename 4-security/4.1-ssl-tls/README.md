# 4.1 SSL/TLS 证书配置（加密、证书链与 Cloudflare 模式）

> 🎯 **学习目标**：搞清楚 HTTPS 到底在保护什么、证书链/握手在做什么；理解 Cloudflare 的 SSL/TLS 模式（Off / Flexible / Full / Full (strict)）各自的风险与适用场景；会用最小工具验证“证书对不对、链对不对、源站是否被正确加密”。

---

## 📚 目录

1. [一句话理解 HTTPS 与证书](#1-一句话理解-https-与证书)
2. [技术原理：TLS 握手在做什么](#2-技术原理tls-握手在做什么)
3. [证书链：为什么有根证书/中间证书](#3-证书链为什么有根证书中间证书)
4. [Cloudflare SSL/TLS 模式：Flexible/Full/Strict](#4-cloudflare-ssltls-模式flexiblefullstrict)
5. [常见配置配方（最常用）](#5-常见配置配方最常用)
6. [排错：证书错误、重定向循环、灰云/橙云差异](#6-排错证书错误重定向循环灰云橙云差异)
7. [总结](#7-总结)

---

## 1. 一句话理解 HTTPS 与证书

- **HTTPS = HTTP + TLS 加密隧道**。
- **证书**的核心作用：让客户端确认“我连到的是这个域名的合法服务器（身份）”，然后再安全协商密钥。

你可以把它看成：
- 加密：别人偷看不到内容
- 完整性：别人篡改会被发现
- 身份：你不会被轻易冒充（靠证书链）

---

## 2. 技术原理：TLS 握手在做什么

握手阶段主要完成三件事：

1) **协商算法**（TLS 版本、加密套件 cipher）
2) **验证证书**（证书是否可信、是否匹配域名、是否过期）
3) **协商会话密钥**（后续用对称加密传输数据）

你不必背消息细节，但要记住排错思路：
- 握手失败 ≠ 业务失败
- 证书/协议/时间/域名不匹配都可能让握手直接失败

---

## 3. 证书链：为什么有根证书/中间证书

通常链路是：
- 站点证书（leaf）
- 中间证书（intermediate）
- 根证书（root，通常系统自带）

浏览器/系统会做：
- 从 leaf 往上验证签名
- 找到受信任的 root 为止

常见故障：
- **缺中间证书**：某些客户端会报“不受信任/链不完整”
- **证书域名不匹配**：访问 `www.example.com`，证书只写了 `example.com`

---

## 4. Cloudflare SSL/TLS 模式：Flexible/Full/Strict

这是 Cloudflare 最容易踩坑、也最重要的点：它把 HTTPS 分成两段：

- **客户端 ↔ Cloudflare（边缘）**
- **Cloudflare ↔ 你的源站（origin）**

### 4.1 Flexible（不推荐）

- 客户端到 Cloudflare：HTTPS
- Cloudflare 到源站：HTTP（不加密）

风险：
- 源站这段明文，安全性差
- 容易引发“HTTPS 重定向循环”（源站以为是 HTTP，不断跳转）

### 4.2 Full

- 客户端到 Cloudflare：HTTPS
- Cloudflare 到源站：HTTPS

但：
- Cloudflare **不验证** 源站证书是否受信任/是否匹配域名

适用：
- 源站证书自签、或还没配好链，但你仍想加密回源

### 4.3 Full (strict)（推荐）

- 客户端到 Cloudflare：HTTPS
- Cloudflare 到源站：HTTPS
- Cloudflare 会验证源站证书：
  - 受信任（公开 CA 或 Cloudflare Origin CA）
  - 未过期
  - 匹配域名

适用：
- 生产环境首选

---

## 5. 常见配置配方（最常用）

### 配方 A：新站上线（推荐路径）

- 边缘：开启 HTTPS
- 源站：配置证书（公开 CA 或 Cloudflare Origin CA）
- 模式：Full (strict)

### 配方 B：临时过渡（不推荐长期）

- 源站证书还没搞定
- 先用 Full 让回源也加密
- 尽快补齐源站证书与链，切到 Full (strict)

---

## 6. 排错：证书错误、重定向循环、灰云/橙云差异

### 6.1 浏览器报证书错误

检查：
- 访问的域名是否在证书 SAN 里
- 证书是否过期
- 证书链是否完整

### 6.2 重定向循环（非常常见）

典型组合：
- Cloudflare 用 Flexible
- 源站强制 HTTPS

结果：
- 源站把 HTTP → HTTPS
- Cloudflare 又把请求当 HTTP 回源 → 无限循环

解决：
- 不用 Flexible；改 Full / Full (strict)

### 6.3 灰云/橙云差异

- 橙云（代理）：客户端看到的是 Cloudflare 边缘证书
- 灰云（仅 DNS）：客户端直连源站，看到源站证书

所以排错时要先确认：
- 请求到底是不是走 Cloudflare 代理

---

## 流程图与可视化 (Visual Diagrams)

## 1. Cloudflare SSL/TLS 两段链路

```mermaid
flowchart LR
    U["用户浏览器"] -->|TLS| CF["Cloudflare 边缘"]
    CF -->|TLS 或 HTTP| O["源站 Origin"]

    Note["模式决定第二段：\nFlexible=HTTP\nFull=TLS(不校验)\nStrict=TLS(校验证书)"]
    style Note fill:#f3f4f6,stroke:#333
```

---

## 2. 证书链（简化）

```mermaid
flowchart TB
    Leaf["站点证书 (leaf)"] --> Inter["中间证书 (intermediate)"] --> Root["根证书 (root，系统信任)"]

    Bad["缺中间证书"] --> Err["某些客户端报不受信任"]
```

---

## 3. 重定向循环（Flexible + 源站强制 HTTPS）

```mermaid
sequenceDiagram
    participant B as Browser
    participant CF as Cloudflare
    participant O as Origin

    B->>CF: https://example.com/
    CF->>O: http://example.com/ (Flexible 回源)
    O-->>CF: 301 -> https://example.com/
    CF-->>B: 301 -> https://example.com/
    Note over B,CF: 浏览器再次请求，循环
```

---

## 7. 总结

- HTTPS 的关键是：加密 + 完整性 + 身份。
- Cloudflare 把链路分成两段；模式选择决定“回源是否加密、是否校验证书”。
- **生产推荐：Full (strict)**。

本章脚本：`examples/tls-inspector.js`（打印 TLS 版本、cipher、证书主体/到期时间等）。
