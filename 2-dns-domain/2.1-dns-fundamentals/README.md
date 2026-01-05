# 2.1 DNS 基础知识回顾

> 🎯 **学习目标**: 深入理解 DNS 的工作原理，为后续学习 Cloudflare DNS 配置打下坚实基础

---

## 📚 目录

1. [什么是 DNS](#1-什么是-dns)
2. [DNS 工作原理](#2-dns-工作原理)
3. [DNS 层级结构](#3-dns-层级结构)
4. [DNS 记录类型](#4-dns-记录类型)
5. [DNS 查询过程](#5-dns-查询过程)
6. [DNS 缓存机制](#6-dns-缓存机制)
7. [常用 DNS 工具](#7-常用-dns-工具)
8. [总结](#8-总结)

---

## 1. 什么是 DNS

### 1.1 DNS 的定义

**DNS (Domain Name System)** - 域名系统，是互联网的"电话簿"，负责将人类可读的域名转换为计算机可识别的 IP 地址。

```
┌─────────────────────────────────────────────────────────────────┐
│                        DNS 的作用                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   人类记忆:  www.example.com    ←─── 容易记忆                  │
│                    │                                            │
│                    ▼  DNS 转换                                  │
│                                                                 │
│   计算机识别: 93.184.216.34     ←─── IP 地址                   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 为什么需要 DNS？

| 没有 DNS | 有了 DNS |
|:---------|:---------|
| 需要记忆 IP 地址：93.184.216.34 | 只需记住：example.com |
| IP 变更需通知所有用户 | 域名不变，后台更新 IP |
| 无法实现负载均衡 | 一个域名可对应多个 IP |
| 不便于品牌推广 | 域名即品牌 |

### 1.3 DNS 的形象比喻

```
📞 DNS 就像电话簿:

传统时代:
┌──────────────────────────────────────┐
│  姓名          电话号码              │
│  张三          138-xxxx-xxxx        │
│  李四          139-xxxx-xxxx        │
└──────────────────────────────────────┘

互联网时代:
┌──────────────────────────────────────┐
│  域名              IP 地址           │
│  google.com        142.250.189.46   │
│  cloudflare.com    104.16.132.229   │
└──────────────────────────────────────┘

你不需要记住每个人的电话号码，
只需要知道他们的名字，查电话簿就行了。

DNS 服务器就是互联网的电话簿！
```

---

## 2. DNS 工作原理

### 2.1 核心组件

```
┌─────────────────────────────────────────────────────────────────┐
│                     DNS 系统核心组件                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────┐   ┌─────────────┐   ┌─────────────┐          │
│  │  DNS 客户端  │   │  DNS 解析器  │   │  DNS 服务器  │          │
│  │  (Resolver   │   │  (Recursive │   │  (Authority- │          │
│  │   Stub)     │   │   Resolver) │   │   tative)   │          │
│  └─────────────┘   └─────────────┘   └─────────────┘          │
│        │                  │                  │                  │
│        ▼                  ▼                  ▼                  │
│   用户设备上的       ISP 或公共 DNS      存储域名记录的          │
│   DNS 客户端        (如 1.1.1.1)        权威服务器              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 三种 DNS 服务器角色

| 角色 | 英文名 | 作用 | 例子 |
|:-----|:------|:-----|:-----|
| **递归解析器** | Recursive Resolver | 代替客户端完成全部查询 | 1.1.1.1, 8.8.8.8 |
| **权威服务器** | Authoritative Server | 存储并提供域名的真实记录 | Cloudflare DNS |
| **根服务器** | Root Server | DNS 层级的最顶层 | a.root-servers.net |

---

## 3. DNS 层级结构

### 3.1 域名的层级

```
完整域名 (FQDN): www.example.com.
                 │    │      │  │
                 │    │      │  └── 根域 (Root) - 通常省略
                 │    │      └───── 顶级域 (TLD) - .com
                 │    └──────────── 二级域 (SLD) - example
                 └───────────────── 子域 (Subdomain) - www
```

### 3.2 DNS 层级树

```
                            . (根域)
                            │
            ┌───────────────┼───────────────┐
            │               │               │
          .com            .org            .cn
            │               │               │
     ┌──────┴──────┐       │        ┌──────┴──────┐
     │             │       │        │             │
  example      google   wikipedia  baidu       taobao
     │             │       │        │             │
  ┌──┴──┐         │       │        │             │
  │     │         │       │        │             │
 www   api      www     www      www           www
```

### 3.3 顶级域名分类

| 类型 | 说明 | 例子 |
|:-----|:-----|:-----|
| **gTLD** | 通用顶级域 | .com, .org, .net, .info |
| **ccTLD** | 国家/地区代码顶级域 | .cn, .jp, .uk, .de |
| **新 gTLD** | 新通用顶级域 | .app, .dev, .cloud, .io |
| **sTLD** | 专用顶级域 | .edu, .gov, .mil |

---

## 4. DNS 记录类型

### 4.1 常见记录类型速查

| 记录类型 | 用途 | 示例 |
|:---------|:-----|:-----|
| **A** | 域名 → IPv4 地址 | example.com → 93.184.216.34 |
| **AAAA** | 域名 → IPv6 地址 | example.com → 2606:2800:220:1:... |
| **CNAME** | 域名 → 另一个域名 | www → example.com |
| **MX** | 域名 → 邮件服务器 | @ → mail.example.com |
| **TXT** | 域名 → 文本信息 | @ → "v=spf1 include:..." |
| **NS** | 域名 → DNS 服务器 | @ → ns1.cloudflare.com |
| **SOA** | 区域权威信息 | 主服务器、管理员邮箱等 |

### 4.2 记录类型详解

#### A 记录 (Address Record)

```
最基础的记录类型，将域名映射到 IPv4 地址

示例:
┌────────────┬─────────┬─────────────────┐
│  名称      │  类型   │  值             │
├────────────┼─────────┼─────────────────┤
│  @         │  A      │  93.184.216.34  │
│  www       │  A      │  93.184.216.34  │
│  api       │  A      │  93.184.216.35  │
└────────────┴─────────┴─────────────────┘

@ 符号代表根域名 (example.com)
```

#### AAAA 记录 (IPv6 Address Record)

```
IPv6 版本的 A 记录

示例:
┌────────────┬─────────┬────────────────────────────────────┐
│  名称      │  类型   │  值                                │
├────────────┼─────────┼────────────────────────────────────┤
│  @         │  AAAA   │  2606:2800:220:1:248:1893:25c8:1946│
└────────────┴─────────┴────────────────────────────────────┘
```

#### CNAME 记录 (Canonical Name Record)

```
域名的别名，指向另一个域名

示例:
┌────────────┬─────────┬─────────────────┐
│  名称      │  类型   │  值             │
├────────────┼─────────┼─────────────────┤
│  www       │  CNAME  │  example.com    │
│  blog      │  CNAME  │  myblog.github.io│
│  shop      │  CNAME  │  shops.myshopify.com│
└────────────┴─────────┴─────────────────┘

⚠️ 注意: CNAME 不能与其他记录共存在同一名称上
        根域名 (@) 通常不能使用 CNAME
```

#### MX 记录 (Mail Exchange Record)

```
指定处理邮件的服务器

示例:
┌────────────┬─────────┬──────────┬───────────────────────┐
│  名称      │  类型   │  优先级  │  值                   │
├────────────┼─────────┼──────────┼───────────────────────┤
│  @         │  MX     │  10      │  mail1.example.com    │
│  @         │  MX     │  20      │  mail2.example.com    │
└────────────┴─────────┴──────────┴───────────────────────┘

优先级数字越小，优先级越高
多个 MX 记录可实现邮件服务器故障转移
```

#### TXT 记录 (Text Record)

```
存储任意文本信息，常用于验证和安全

常见用途:
┌──────────────────┬────────────────────────────────────────┐
│  用途            │  示例值                                │
├──────────────────┼────────────────────────────────────────┤
│  SPF (邮件验证)  │  "v=spf1 include:_spf.google.com ~all"│
│  DKIM (邮件签名) │  "v=DKIM1; k=rsa; p=MIGfMA0GCS..."    │
│  域名验证        │  "google-site-verification=xxx"       │
│  DMARC           │  "v=DMARC1; p=reject; rua=..."        │
└──────────────────┴────────────────────────────────────────┘
```

#### NS 记录 (Name Server Record)

```
指定管理该域名的 DNS 服务器

示例:
┌────────────┬─────────┬─────────────────────────┐
│  名称      │  类型   │  值                     │
├────────────┼─────────┼─────────────────────────┤
│  @         │  NS     │  ns1.cloudflare.com     │
│  @         │  NS     │  ns2.cloudflare.com     │
└────────────┴─────────┴─────────────────────────┘

当你将域名接入 Cloudflare 时，
需要在域名注册商处修改 NS 记录
```

---

## 5. DNS 查询过程

### 5.1 完整查询流程

```
用户在浏览器输入 www.example.com

┌────────────────────────────────────────────────────────────────┐
│ 步骤 1: 检查本地缓存                                           │
├────────────────────────────────────────────────────────────────┤
│  浏览器缓存 → 操作系统缓存 → hosts 文件                        │
│  如果找到，直接返回 IP，查询结束                                │
└────────────────────────────────────────────────────────────────┘
                        │ 没找到
                        ▼
┌────────────────────────────────────────────────────────────────┐
│ 步骤 2: 查询递归解析器 (如 1.1.1.1)                            │
├────────────────────────────────────────────────────────────────┤
│  向配置的 DNS 服务器发送查询请求                                │
│  递归解析器检查自己的缓存                                       │
└────────────────────────────────────────────────────────────────┘
                        │ 没找到
                        ▼
┌────────────────────────────────────────────────────────────────┐
│ 步骤 3: 查询根服务器                                           │
├────────────────────────────────────────────────────────────────┤
│  "谁负责 .com 域名？"                                          │
│  根服务器返回: .com 的 TLD 服务器地址                          │
└────────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌────────────────────────────────────────────────────────────────┐
│ 步骤 4: 查询 TLD 服务器 (.com)                                 │
├────────────────────────────────────────────────────────────────┤
│  "谁负责 example.com？"                                        │
│  TLD 服务器返回: example.com 的权威服务器地址                   │
└────────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌────────────────────────────────────────────────────────────────┐
│ 步骤 5: 查询权威服务器 (如 Cloudflare)                         │
├────────────────────────────────────────────────────────────────┤
│  "www.example.com 的 IP 是多少？"                              │
│  权威服务器返回: 93.184.216.34                                 │
└────────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌────────────────────────────────────────────────────────────────┐
│ 步骤 6: 返回结果并缓存                                         │
├────────────────────────────────────────────────────────────────┤
│  递归解析器缓存结果                                             │
│  将 IP 返回给客户端                                             │
│  客户端缓存结果                                                 │
└────────────────────────────────────────────────────────────────┘
```

### 5.2 查询类型

| 查询类型 | 英文 | 描述 |
|:---------|:-----|:-----|
| **递归查询** | Recursive Query | 客户端要求服务器给出最终答案 |
| **迭代查询** | Iterative Query | 服务器返回下一步应该问谁 |
| **反向查询** | Reverse Query | 通过 IP 查询域名 (PTR 记录) |

---

## 6. DNS 缓存机制

### 6.1 为什么需要缓存？

```
没有缓存的情况:
每次访问 google.com 都需要完整查询
→ 增加延迟 (100-500ms)
→ 增加 DNS 服务器负载
→ 浪费网络资源

有缓存的情况:
第一次查询: 完整流程 (100ms)
后续查询: 直接返回缓存 (< 1ms)
→ 大幅降低延迟
→ 减轻服务器压力
```

### 6.2 TTL (Time To Live)

```
TTL 决定了 DNS 记录可以被缓存多长时间

┌─────────────────────────────────────────────────────────────────┐
│  DNS Record:                                                    │
│  ┌────────┬──────┬─────────────────┬─────────┐                │
│  │ Name   │ Type │ Value           │ TTL     │                │
│  ├────────┼──────┼─────────────────┼─────────┤                │
│  │ www    │ A    │ 93.184.216.34   │ 300     │  ← 5分钟缓存   │
│  │ api    │ A    │ 93.184.216.35   │ 3600    │  ← 1小时缓存   │
│  │ mail   │ MX   │ mail.example.com│ 86400   │  ← 24小时缓存  │
│  └────────┴──────┴─────────────────┴─────────┘                │
└─────────────────────────────────────────────────────────────────┘
```

### 6.3 TTL 设置建议

| 场景 | 建议 TTL | 理由 |
|:-----|:---------|:-----|
| 静态服务器 | 3600-86400 (1-24小时) | 减少查询，提升性能 |
| 可能变更的记录 | 300-600 (5-10分钟) | 变更后快速生效 |
| 负载均衡 | 60-300 (1-5分钟) | 快速切换流量 |
| 计划迁移前 | 60-300 | 迁移前降低 TTL |
| Cloudflare 默认 | Auto (300) | 自动优化 |

> [!TIP]
> **教学理解**: 准备进行 DNS 变更时，提前 24-48 小时将 TTL 降低。这样变更后，旧记录的缓存能更快过期。

---

## 7. 常用 DNS 工具

### 7.1 命令行工具

#### nslookup

```bash
# 基本查询
nslookup example.com

# 查询特定记录类型
nslookup -type=MX example.com
nslookup -type=TXT example.com
nslookup -type=NS example.com

# 使用指定 DNS 服务器查询
nslookup example.com 1.1.1.1
```

#### dig (Linux/Mac)

```bash
# 基本查询
dig example.com

# 查询特定记录类型
dig example.com MX
dig example.com TXT
dig example.com NS

# 简洁输出
dig +short example.com

# 追踪完整查询过程
dig +trace example.com

# 使用指定 DNS 服务器
dig @1.1.1.1 example.com
```

#### host (Linux/Mac)

```bash
# 基本查询
host example.com

# 查询特定类型
host -t MX example.com
host -t TXT example.com
```

### 7.2 在线工具

| 工具 | 网址 | 用途 |
|:-----|:-----|:-----|
| **Cloudflare DNS Checker** | dash.cloudflare.com | 检查 DNS 传播 |
| **whatsmydns.net** | whatsmydns.net | 全球 DNS 传播检测 |
| **MXToolbox** | mxtoolbox.com | 邮件相关 DNS 检查 |
| **DNSChecker** | dnschecker.org | 多种 DNS 工具 |

### 7.3 实战演示

```bash
# 示例: 查询 cloudflare.com 的 DNS 信息

$ nslookup cloudflare.com
Server:  1.1.1.1
Address: 1.1.1.1#53

Non-authoritative answer:
Name:    cloudflare.com
Address: 104.16.132.229
Name:    cloudflare.com
Address: 104.16.133.229

$ nslookup -type=NS cloudflare.com
cloudflare.com  nameserver = ns3.cloudflare.com.
cloudflare.com  nameserver = ns4.cloudflare.com.
cloudflare.com  nameserver = ns5.cloudflare.com.
cloudflare.com  nameserver = ns6.cloudflare.com.
cloudflare.com  nameserver = ns7.cloudflare.com.

$ nslookup -type=MX cloudflare.com
cloudflare.com  mail exchanger = 10 mailstream-east.mxrecord.io.
cloudflare.com  mail exchanger = 20 mailstream-west.mxrecord.io.
```

---

## 流程图与可视化 (Visual Diagrams)

## 1. DNS 基本概念

```mermaid
flowchart LR
    subgraph Human["👤 人类世界"]
        Domain["www.example.com"]
    end
    
    subgraph DNS["🌐 DNS 系统"]
        Resolver["DNS 解析器"]
    end
    
    subgraph Computer["💻 计算机世界"]
        IP["93.184.216.34"]
    end
    
    Domain -->|"查询"| Resolver
    Resolver -->|"返回"| IP
    
    style DNS fill:#f9ca24,stroke:#333
```

---

## 2. 域名层级结构

```mermaid
flowchart TB
    Root["⚫ 根域 (.)"]
    
    Root --> COM[".com"]
    Root --> ORG[".org"]
    Root --> CN[".cn"]
    Root --> MORE1["..."]
    
    COM --> Google["google"]
    COM --> Example["example"]
    COM --> MORE2["..."]
    
    Example --> WWW["www"]
    Example --> API["api"]
    Example --> Mail["mail"]
    
    style Root fill:#e74c3c,stroke:#333
    style COM fill:#3498db,stroke:#333
    style ORG fill:#3498db,stroke:#333
    style CN fill:#3498db,stroke:#333
    style Example fill:#27ae60,stroke:#333
    style Google fill:#27ae60,stroke:#333
```

---

## 3. DNS 查询完整流程

```mermaid
sequenceDiagram
    participant Client as 👤 客户端
    participant Cache as 📦 本地缓存
    participant Resolver as 🔄 递归解析器
    participant Root as 🔴 根服务器
    participant TLD as 🔵 TLD服务器
    participant Auth as 🟢 权威服务器

    Client->>Cache: 1. 查询 www.example.com
    
    alt 缓存命中
        Cache-->>Client: 返回缓存的 IP
    else 缓存未命中
        Cache->>Resolver: 2. 转发查询
        Resolver->>Root: 3. 谁管 .com?
        Root-->>Resolver: 4. 返回 TLD 服务器
        Resolver->>TLD: 5. 谁管 example.com?
        TLD-->>Resolver: 6. 返回权威服务器
        Resolver->>Auth: 7. www.example.com 的 IP?
        Auth-->>Resolver: 8. 返回 93.184.216.34
        Resolver-->>Client: 9. 返回结果并缓存
    end
```

---

## 4. DNS 记录类型

```mermaid
graph TB
    subgraph Records["📝 DNS 记录类型"]
        A["A 记录<br/>域名 → IPv4"]
        AAAA["AAAA 记录<br/>域名 → IPv6"]
        CNAME["CNAME 记录<br/>域名 → 域名"]
        MX["MX 记录<br/>域名 → 邮件服务器"]
        TXT["TXT 记录<br/>域名 → 文本"]
        NS["NS 记录<br/>域名 → DNS服务器"]
    end
    
    subgraph Examples["示例"]
        AEx["example.com → 93.184.216.34"]
        AAAAEx["example.com → 2606:2800:..."]
        CNAMEEx["www → example.com"]
        MXEx["@ → mail.example.com"]
        TXTEx["@ → v=spf1 ..."]
        NSEx["@ → ns1.cloudflare.com"]
    end
    
    A --> AEx
    AAAA --> AAAAEx
    CNAME --> CNAMEEx
    MX --> MXEx
    TXT --> TXTEx
    NS --> NSEx
    
    style A fill:#e74c3c,stroke:#333
    style AAAA fill:#9b59b6,stroke:#333
    style CNAME fill:#3498db,stroke:#333
    style MX fill:#27ae60,stroke:#333
    style TXT fill:#f39c12,stroke:#333
    style NS fill:#1abc9c,stroke:#333
```

---

## 5. DNS 缓存层级

```mermaid
flowchart TB
    subgraph Browser["🌐 浏览器"]
        BC["浏览器缓存<br/>TTL: 分钟级"]
    end
    
    subgraph OS["💻 操作系统"]
        OSC["系统 DNS 缓存<br/>TTL: 记录设定"]
        Hosts["hosts 文件<br/>永久有效"]
    end
    
    subgraph Router["📡 路由器"]
        RC["路由器缓存<br/>TTL: 记录设定"]
    end
    
    subgraph ISP["🏢 ISP"]
        ISPC["ISP DNS 缓存<br/>TTL: 记录设定"]
    end
    
    BC -->|未命中| OSC
    OSC -->|未命中| Hosts
    Hosts -->|未命中| RC
    RC -->|未命中| ISPC
    ISPC -->|未命中| Internet["🌍 互联网 DNS"]
    
    style BC fill:#e74c3c
    style OSC fill:#3498db
    style RC fill:#27ae60
    style ISPC fill:#9b59b6
```

---

## 6. TTL 工作原理

```mermaid
gantt
    title DNS 记录缓存生命周期 (TTL = 300秒)
    dateFormat s
    axisFormat %S秒
    
    section 缓存状态
    有效期 (可直接使用)     :active, 0, 300
    过期 (需重新查询)       :crit, 300, 600
    
    section 查询行为
    首次查询 (完整流程)     :milestone, 0, 0
    缓存命中 (直接返回)     :milestone, 100, 0
    缓存命中 (直接返回)     :milestone, 200, 0
    缓存过期 (重新查询)     :milestone, 300, 0
```

---

## 7. CNAME vs A 记录

```mermaid
flowchart TB
    subgraph ARecord["A 记录方式"]
        A_WWW["www.example.com"]
        A_IP["93.184.216.34"]
        A_WWW -->|"A 记录"| A_IP
    end
    
    subgraph CNAMERecord["CNAME 方式"]
        C_WWW["www.example.com"]
        C_MAIN["example.com"]
        C_IP["93.184.216.34"]
        C_WWW -->|"CNAME"| C_MAIN
        C_MAIN -->|"A 记录"| C_IP
    end
    
    style A_IP fill:#27ae60
    style C_IP fill:#27ae60
    style C_MAIN fill:#3498db
```

---

## 8. DNS 服务器角色

```mermaid
flowchart LR
    subgraph Client["客户端"]
        Stub["DNS Stub<br/>发起查询"]
    end
    
    subgraph Recursive["递归解析器"]
        Resolver["1.1.1.1 / 8.8.8.8<br/>代理完整查询"]
    end
    
    subgraph Authority["权威服务器"]
        Auth["Cloudflare DNS<br/>存储真实记录"]
    end
    
    subgraph Root["根/TLD 服务器"]
        RootTLD["提供下一级指引"]
    end
    
    Stub -->|"1. 查询"| Resolver
    Resolver -->|"2. 迭代查询"| RootTLD
    Resolver -->|"3. 迭代查询"| Auth
    Auth -->|"4. 返回记录"| Resolver
    Resolver -->|"5. 返回结果"| Stub
    
    style Resolver fill:#f9ca24
    style Auth fill:#27ae60
    style RootTLD fill:#e74c3c
```

---

## 8. 总结

### 8.1 核心要点回顾

```
DNS 基础知识核心:

┌─────────────────────────────────────────────────────────────────┐
│  📚 基本概念                                                    │
│  └── DNS = 域名系统 = 互联网电话簿                              │
│      将域名转换为 IP 地址                                        │
├─────────────────────────────────────────────────────────────────┤
│  🏗️ 层级结构                                                    │
│  └── 根域 → 顶级域 (TLD) → 二级域 → 子域                        │
├─────────────────────────────────────────────────────────────────┤
│  📝 记录类型                                                     │
│  └── A/AAAA: IP 地址 | CNAME: 别名 | MX: 邮件                   │
│      TXT: 文本 | NS: DNS 服务器                                  │
├─────────────────────────────────────────────────────────────────┤
│  🔄 查询过程                                                     │
│  └── 本地缓存 → 递归解析器 → 根服务器 → TLD → 权威服务器         │
├─────────────────────────────────────────────────────────────────┤
│  ⏱️ 缓存与 TTL                                                   │
│  └── TTL 控制缓存时间，影响变更生效速度                          │
└─────────────────────────────────────────────────────────────────┘
```

### 8.2 DNS 与 Cloudflare 的关系

```
当你将域名接入 Cloudflare:

1. 修改 NS 记录 → 指向 Cloudflare
   ns1.cloudflare.com
   ns2.cloudflare.com

2. Cloudflare 成为你的权威 DNS 服务器
   └── 管理所有 DNS 记录
   └── 提供快速全球解析
   └── 启用代理(橙云)功能

3. 享受 Cloudflare DNS 的优势:
   ├── 全球 Anycast 网络
   ├── 平均 11ms 查询速度
   ├── 免费 DNSSEC
   └── DDoS 防护
```

### 8.3 下一步学习

- [2.2 Cloudflare DNS 配置详解](../2.2-dns-configuration/) - 学习在 Cloudflare 中管理 DNS
- [2.3 常用DNS记录类型详解](../2.3-record-types/) - 深入每种记录类型

---

## 📝 练习作业

完成 [exercises.md](./exercises.md) 中的练习来巩固所学知识。

---

## 🔗 延伸阅读

- [RFC 1035 - DNS 规范](https://tools.ietf.org/html/rfc1035)
- [Cloudflare Learning - What is DNS?](https://www.cloudflare.com/learning/dns/what-is-dns/)
- [1.1.1.1 - Cloudflare 公共 DNS](https://1.1.1.1/)

---

> 📅 最后更新: 2026年1月  
> 💡 DNS 是互联网基础设施的核心，理解 DNS 对于网站运维至关重要
