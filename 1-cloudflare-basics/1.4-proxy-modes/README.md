# 1.4 理解代理模式（橙云/灰云）

> 🎯 **学习目标**: 深入理解 Cloudflare 的代理模式，掌握橙云（Proxied）与灰云（DNS Only）的区别与适用场景

---

## 📚 目录

1. [核心概念](#1-核心概念)
2. [技术原理](#2-技术原理)
3. [橙云 vs 灰云对比](#3-橙云-vs-灰云对比)
4. [实际操作演示](#4-实际操作演示)
5. [最佳实践](#5-最佳实践)
6. [常见问题](#6-常见问题)
7. [总结](#7-总结)

---

## 1. 核心概念

### 什么是代理模式？

在 Cloudflare 中，每条 DNS 记录旁边都有一个**云朵图标**，这个图标的颜色决定了流量的处理方式：

| 图标 | 名称 | 英文 | 含义 |
|:---:|:---:|:---:|:-----|
| 🟠 | 橙云 | Proxied | 流量经过 Cloudflare 代理 |
| ⚪ | 灰云 | DNS Only | 仅 DNS 解析，流量直连源站 |

### 形象比喻

想象你的网站是一家商店：

```
🟠 橙云模式 = 顾客通过保安亭进入商店
   - 保安检查访客身份（安全防护）
   - 保安可以缓存常见问题的答案（CDN 加速）
   - 顾客不知道商店的真实位置（隐藏源站 IP）

⚪ 灰云模式 = 顾客直接进入商店
   - 没有保安检查（无安全防护）
   - 问题都需要店员回答（无 CDN）
   - 商店地址完全公开（暴露源站 IP）
```

---

## 2. 技术原理

### 2.1 橙云模式（Proxied）工作流程

```
┌─────────────┐     ┌──────────────────────┐     ┌─────────────┐
│   访问者     │────▶│   Cloudflare 边缘节点  │────▶│   源服务器   │
│  (浏览器)    │◀────│   (全球 300+ 节点)     │◀────│   (你的服务) │
└─────────────┘     └──────────────────────┘     └─────────────┘
                           │
                           ▼
                    ┌──────────────┐
                    │ • SSL/TLS    │
                    │ • WAF 防护   │
                    │ • DDoS 防护  │
                    │ • CDN 缓存   │
                    │ • 性能优化   │
                    └──────────────┘
```

**访问流程**:
1. 用户请求 `example.com`
2. DNS 解析返回 **Cloudflare 的 IP**（如 `104.21.x.x`）
3. 请求到达 Cloudflare 边缘节点
4. Cloudflare 进行安全检查、缓存处理
5. 必要时转发请求到源服务器
6. 响应经过 Cloudflare 返回给用户

### 2.2 灰云模式（DNS Only）工作流程

```
┌─────────────┐                                   ┌─────────────┐
│   访问者     │─────────────────────────────────▶│   源服务器   │
│  (浏览器)    │◀─────────────────────────────────│   (你的服务) │
└─────────────┘                                   └─────────────┘
       │
       ▼
 DNS 直接返回
 源站真实 IP
```

**访问流程**:
1. 用户请求 `example.com`
2. DNS 解析返回 **源站的真实 IP**（如 `203.0.113.50`）
3. 请求直接到达你的服务器
4. 无任何 Cloudflare 功能介入

### 2.3 DNS 解析对比

```bash
# 橙云模式 - 返回 Cloudflare IP
$ nslookup proxied.example.com
Address: 104.21.89.46      # Cloudflare Anycast IP

# 灰云模式 - 返回源站 IP
$ nslookup dnsonly.example.com
Address: 203.0.113.50      # 你的服务器真实 IP
```

---

## 3. 橙云 vs 灰云对比

### 3.1 功能对比表

| 功能特性 | 🟠 橙云 (Proxied) | ⚪ 灰云 (DNS Only) |
|:--------|:----------------:|:-----------------:|
| **CDN 加速** | ✅ 支持 | ❌ 不支持 |
| **DDoS 防护** | ✅ 支持 | ❌ 不支持 |
| **WAF 防火墙** | ✅ 支持 | ❌ 不支持 |
| **SSL 证书** | ✅ 免费提供 | ❌ 需自行配置 |
| **隐藏源站 IP** | ✅ 隐藏 | ❌ 暴露 |
| **Bot 管理** | ✅ 支持 | ❌ 不支持 |
| **Analytics** | ✅ 详细分析 | ⚠️ 基础DNS统计 |
| **Page Rules** | ✅ 支持 | ❌ 不支持 |
| **邮件服务** | ❌ 不支持 | ✅ 必须使用 |
| **非HTTP服务** | ⚠️ 受限 | ✅ 完全支持 |

### 3.2 使用场景对比

```
推荐使用 🟠 橙云的场景：
├── 网站和 Web 应用
├── API 服务
├── 需要 CDN 加速的静态资源
├── 需要安全防护的服务
└── 需要隐藏源站 IP

推荐使用 ⚪ 灰云的场景：
├── 邮件服务器 (MX 记录)
├── FTP 服务
├── SSH 连接
├── 游戏服务器
├── 数据库连接
├── 需要直接 IP 访问的服务
└── 非 HTTP/HTTPS 协议的服务
```

---

## 4. 实际操作演示

### 4.1 切换代理模式

**在 Cloudflare Dashboard 中操作**:

1. 登录 Cloudflare Dashboard
2. 选择你的域名
3. 进入 **DNS** > **Records**
4. 找到目标记录
5. 点击云朵图标切换模式

```
┌─────────────────────────────────────────────────────────────┐
│  Type    │  Name      │  Content       │  Proxy Status     │
├──────────┼────────────┼────────────────┼───────────────────┤
│  A       │  www       │  203.0.113.50  │  🟠 Proxied       │
│  A       │  api       │  203.0.113.50  │  🟠 Proxied       │
│  MX      │  @         │  mail.example  │  ⚪ DNS Only      │
│  A       │  mail      │  203.0.113.51  │  ⚪ DNS Only      │
│  A       │  ftp       │  203.0.113.52  │  ⚪ DNS Only      │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 使用 API 管理代理模式

```bash
# 获取所有 DNS 记录
curl -X GET "https://api.cloudflare.com/client/v4/zones/{zone_id}/dns_records" \
     -H "Authorization: Bearer YOUR_API_TOKEN" \
     -H "Content-Type: application/json"

# 更新记录为橙云模式
curl -X PATCH "https://api.cloudflare.com/client/v4/zones/{zone_id}/dns_records/{record_id}" \
     -H "Authorization: Bearer YOUR_API_TOKEN" \
     -H "Content-Type: application/json" \
     --data '{"proxied": true}'

# 更新记录为灰云模式
curl -X PATCH "https://api.cloudflare.com/client/v4/zones/{zone_id}/dns_records/{record_id}" \
     -H "Authorization: Bearer YOUR_API_TOKEN" \
     -H "Content-Type: application/json" \
     --data '{"proxied": false}'
```

### 4.3 验证代理状态

```bash
# 方法1: 使用 nslookup 检查返回的 IP
nslookup www.example.com

# 方法2: 使用 curl 检查响应头
curl -I https://www.example.com

# 如果是橙云模式，会看到 Cloudflare 特有的响应头:
# cf-ray: 8a1b2c3d4e5f6g7h-IAD
# cf-cache-status: HIT
# server: cloudflare

# 方法3: 使用在线工具
# https://www.whatsmydns.net/
```

---

## 5. 最佳实践

### 5.1 典型网站配置示例

```
域名: example.com

推荐配置:
┌─────────┬────────────┬───────────────────┬──────────────────┐
│ 类型    │ 名称       │ 内容              │ 代理模式          │
├─────────┼────────────┼───────────────────┼──────────────────┤
│ A       │ @          │ 服务器IP          │ 🟠 Proxied       │
│ A       │ www        │ 服务器IP          │ 🟠 Proxied       │
│ A       │ api        │ API服务器IP       │ 🟠 Proxied       │
│ A       │ cdn        │ 静态资源IP        │ 🟠 Proxied       │
│ MX      │ @          │ mail.example.com  │ ⚪ DNS Only      │
│ A       │ mail       │ 邮件服务器IP      │ ⚪ DNS Only      │
│ A       │ ftp        │ FTP服务器IP       │ ⚪ DNS Only      │
│ A       │ ssh        │ SSH服务器IP       │ ⚪ DNS Only      │
│ TXT     │ @          │ SPF记录           │ ⚪ DNS Only      │
└─────────┴────────────┴───────────────────┴──────────────────┘
```

### 5.2 安全最佳实践

> [!WARNING]
> **重要**: 使用灰云的记录会暴露你的源站 IP，攻击者可能通过这些记录找到你的服务器。

**防护措施**:

```
1. 分离服务器
   ├── Web 服务器: 专用于网站（使用橙云）
   └── 其他服务器: 用于邮件、FTP 等（使用灰云）

2. 使用不同 IP
   ├── 橙云服务: IP-A (203.0.113.50)
   └── 灰云服务: IP-B (203.0.113.51)

3. 服务器防火墙
   └── 只允许 Cloudflare IP 访问 HTTP/HTTPS 端口
       参考: https://www.cloudflare.com/ips/
```

### 5.3 何时切换代理模式

```
需要临时关闭橙云的情况:
├── 调试 SSL 证书问题
├── 排查源站连接问题
├── 进行端口测试
└── 需要直接访问源站

注意: 切换后需要等待 DNS 缓存更新 (TTL)
```

---

## 6. 常见问题

### Q1: 为什么我的邮件服务必须使用灰云？

**答**: Cloudflare 的代理服务只支持 HTTP/HTTPS 协议（标准端口 80/443）。邮件使用 SMTP(25)、POP3(110)、IMAP(143) 等端口，无法通过 Cloudflare 代理。

```
邮件记录必须使用灰云:
├── MX 记录 → 总是 DNS Only
└── 邮件服务器的 A 记录 → 必须 DNS Only
```

### Q2: 开启橙云后网站变慢了？

**可能原因**:
```
1. 源站与 Cloudflare 节点距离远
   └── 解决: 考虑启用 Argo Smart Routing

2. 动态内容无法缓存
   └── 解决: 优化缓存规则

3. SSL 模式配置不当
   └── 解决: 使用 "Full (Strict)" 模式
```

### Q3: 如何完全隐藏源站 IP？

```
步骤:
1. 确保所有公开服务使用橙云
2. 更换源站 IP（如已暴露）
3. 使用独立 IP 用于灰云服务
4. 源站防火墙只允许 Cloudflare IP
5. 删除历史 DNS 记录中的 IP 信息
```

### Q4: 支持的端口有哪些？

**橙云模式支持的端口**:

| HTTP | HTTPS |
|:-----|:------|
| 80   | 443   |
| 8080 | 2053  |
| 8880 | 2083  |
|      | 2087  |
|      | 2096  |
|      | 8443  |

> [!TIP]
> 如果需要代理其他端口，可以考虑使用 **Cloudflare Spectrum**（付费功能）。

---

## 流程图与可视化 (Visual Diagrams)

## 1. 橙云模式 vs 灰云模式 请求流程

```mermaid
flowchart TB
    subgraph User["👤 用户"]
        Browser["浏览器"]
    end

    subgraph DNS["🌐 DNS 解析"]
        DNSServer["DNS 服务器"]
    end

    subgraph Cloudflare["☁️ Cloudflare 网络"]
        Edge["边缘节点"]
        Security["🛡️ 安全检测<br/>WAF / DDoS / Bot"]
        Cache["📦 缓存层<br/>CDN"]
    end

    subgraph Origin["🖥️ 源服务器"]
        WebServer["Web 服务器"]
    end

    Browser -->|"1. 请求 example.com"| DNSServer
    
    DNSServer -->|"🟠 橙云: 返回 CF IP"| Browser
    DNSServer -.->|"⚪ 灰云: 返回源站 IP"| Browser
    
    Browser -->|"2a. 橙云路径"| Edge
    Edge --> Security
    Security --> Cache
    Cache -->|"3. 需要时请求源站"| WebServer
    WebServer --> Cache
    Cache --> Browser

    Browser -.->|"2b. 灰云路径"| WebServer
    WebServer -.-> Browser

    style Edge fill:#f96,stroke:#333
    style Security fill:#ff9,stroke:#333
    style Cache fill:#9f9,stroke:#333
```

---

## 2. 代理模式决策树

```mermaid
flowchart TD
    Start["开始: 选择代理模式"] --> Q1{"服务类型是什么?"}
    
    Q1 -->|"网站/Web应用"| Web["🟠 使用橙云"]
    Q1 -->|"API 服务"| API["🟠 使用橙云"]
    Q1 -->|"邮件服务"| Email["⚪ 使用灰云"]
    Q1 -->|"其他服务"| Q2{"使用什么协议?"}
    
    Q2 -->|"HTTP/HTTPS"| Q3{"需要CDN?"}
    Q2 -->|"非HTTP协议"| NonHTTP["⚪ 使用灰云"]
    
    Q3 -->|"是"| Web
    Q3 -->|"否"| Q4{"需要安全防护?"}
    
    Q4 -->|"是"| Web
    Q4 -->|"否"| Optional["🟠/⚪ 均可"]
    
    Web --> Done["✅ 完成配置"]
    API --> Done
    Email --> Done
    NonHTTP --> Done
    Optional --> Done

    style Web fill:#f96,stroke:#333
    style API fill:#f96,stroke:#333
    style Email fill:#ccc,stroke:#333
    style NonHTTP fill:#ccc,stroke:#333
    style Optional fill:#ff9,stroke:#333
```

---

## 3. Cloudflare 支持的端口

```mermaid
graph TD
    subgraph HTTP端口["🔵 HTTP 端口"]
        H80["80 (标准)"]
        H8080["8080"]
        H8880["8880"]
    end

    subgraph HTTPS端口["🟢 HTTPS 端口"]
        S443["443 (标准)"]
        S2053["2053"]
        S2083["2083"]
        S2087["2087"]
        S2096["2096"]
        S8443["8443"]
    end

    subgraph 不支持["❌ 橙云不支持"]
        X22["22 (SSH)"]
        X25["25 (SMTP)"]
        X21["21 (FTP)"]
        X3306["3306 (MySQL)"]
        XOther["其他非标准端口"]
    end

    style HTTP端口 fill:#85c1e9,stroke:#333
    style HTTPS端口 fill:#82e0aa,stroke:#333
    style 不支持 fill:#f5b7b1,stroke:#333
```

---

## 4. 安全架构示意

```mermaid
flowchart LR
    subgraph Internet["🌍 互联网"]
        Attacker["🦹 攻击者"]
        User["👤 正常用户"]
    end

    subgraph CF["☁️ Cloudflare"]
        DDoS["DDoS 防护"]
        WAF["WAF 防火墙"]
        Bot["Bot 检测"]
        CDN["CDN 缓存"]
    end

    subgraph Server["🖥️ 服务器"]
        Web["Web 服务<br/>🟠 橙云保护"]
        Mail["邮件服务<br/>⚪ 灰云暴露"]
    end

    Attacker -->|"攻击流量"| DDoS
    DDoS -->|"阻断"| Block["🚫 拦截"]
    
    User -->|"正常请求"| DDoS
    DDoS --> WAF
    WAF --> Bot
    Bot --> CDN
    CDN --> Web

    Attacker -.->|"直接攻击"| Mail

    style DDoS fill:#ff9,stroke:#333
    style WAF fill:#ff9,stroke:#333
    style Bot fill:#ff9,stroke:#333
    style CDN fill:#9f9,stroke:#333
    style Block fill:#f66,stroke:#333
```

---

## 7. 总结

### 记忆要点

```
🟠 橙云 (Proxied)     │  ⚪ 灰云 (DNS Only)
━━━━━━━━━━━━━━━━━━━━━━┿━━━━━━━━━━━━━━━━━━━━━━
✓ 隐藏源站 IP        │  ✗ 暴露源站 IP
✓ CDN + 安全 + 优化  │  ✗ 无 Cloudflare 功能
✓ HTTP/HTTPS 服务    │  ✓ 任意协议/端口
✓ 推荐用于网站       │  ✓ 推荐用于邮件/FTP/SSH
```

### 决策流程图

```
                    你的服务是什么？
                         │
          ┌──────────────┼──────────────┐
          ▼              ▼              ▼
      网站/API        邮件服务      其他服务
          │              │         (FTP/SSH/游戏)
          ▼              ▼              │
      🟠 橙云         ⚪ 灰云           ▼
                                   使用HTTP?
                                       │
                              ┌────────┴────────┐
                              ▼                 ▼
                             是                否
                              │                 │
                              ▼                 ▼
                          🟠 橙云           ⚪ 灰云
```

### 下一步学习

完成本章后，你可以继续学习:
- [1.5 套餐计划对比与选择](../1.5-plans-comparison/) - 了解不同套餐的功能差异
- [2.3 常用DNS记录类型](../../2-dns-domain/2.3-record-types/) - 深入学习 DNS 记录配置

---

## 📝 练习作业

完成 [exercises.md](./exercises.md) 中的练习题来巩固所学知识。

---

> 📅 最后更新: 2026年1月  
> 💡 如有问题，欢迎参考 [Cloudflare 官方文档](https://developers.cloudflare.com/dns/manage-dns-records/reference/proxied-dns-records/)
