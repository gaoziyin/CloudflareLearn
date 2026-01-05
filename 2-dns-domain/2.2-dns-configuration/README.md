# 2.2 Cloudflare DNS 配置详解

> 🎯 **学习目标**：学会把域名的权威 DNS 托管到 Cloudflare，并能正确添加/修改 DNS 记录、理解 TTL 与生效机制、快速定位常见故障。

---

## 📚 目录

1. [先搞清两件事：注册商 vs DNS 托管商](#1-先搞清两件事注册商-vs-dns-托管商)
2. [Cloudflare DNS 配置的核心流程](#2-cloudflare-dns-配置的核心流程)
3. [在 Cloudflare 添加站点：导入与校对记录](#3-在-cloudflare-添加站点导入与校对记录)
4. [把域名 NS 切到 Cloudflare（真正“接管”DNS）](#4-把域名-ns-切到-cloudflare真正接管dns)
5. [DNS 记录怎么填才不踩坑（最常见场景）](#5-dns-记录怎么填才不踩坑最常见场景)
6. [TTL 与“生效时间”：你以为没生效，其实在缓存](#6-ttl-与生效时间你以为没生效其实在缓存)
7. [排错速查：打不开网站/解析不对怎么办](#7-排错速查打不开网站解析不对怎么办)
8. [总结](#8-总结)

---

## 1. 先搞清两件事：注册商 vs DNS 托管商

很多 DNS 配置问题，根因是把“在哪里买域名”和“谁来解析域名”混在一起了。

- **域名注册商（Registrar）**：你在哪里买的域名（例如阿里云/腾讯云/Namecheap 等）。
  - 负责：域名所有权、续费、修改 NS（Nameserver）。
- **DNS 托管商（DNS Host / Authoritative DNS）**：存放你域名解析记录（A/AAAA/CNAME/MX/TXT...）的地方。
  - 负责：对外提供“权威答案”。
  - Cloudflare 在这里扮演的就是 **权威 DNS**。

一句话：
- **想让 Cloudflare 负责解析**，关键动作不是“加一条 A 记录”，而是 **把 NS 改成 Cloudflare 给你的那两条**。

---

## 2. Cloudflare DNS 配置的核心流程

把流程记成 4 句话就够：

1. 在 Cloudflare 添加你的域名（zone）。
2. 导入现有 DNS 记录并校对（避免网站/邮箱断掉）。
3. 去注册商把 NS 改成 Cloudflare 提供的 NS。
4. 等 Cloudflare 状态变为 Active 后，再做后续新增/改动。

完整流程图见：`2-dns-domain/2.2-dns-configuration/diagrams.md`。

---

## 3. 在 Cloudflare 添加站点：导入与校对记录

### 3.1 “Zone（域名区域）”是什么？

- 你可以把 **zone** 理解为“一个域名的所有 DNS 记录的集合”。
- 在 Cloudflare 的 DNS 页面看到的每一条记录，本质上都属于这个 zone。

### 3.2 导入记录时要重点核对哪些？

导入扫描通常能抓到大部分记录，但仍建议你按下面清单逐项确认：

- **网站访问**
  - 根域：`@`（例如 `example.com`）是否有 A/AAAA（或被 CNAME 扁平化）
  - `www` 是否能正确指向（常见：`www` CNAME `@`）
- **业务子域**
  - `api`、`img`、`static`、`download` 等
- **邮件相关（最容易断）**
  - MX 记录是否完整
  - SPF/DKIM/DMARC（TXT 记录）是否都在
  - 重要提示：邮件相关记录通常必须 **DNS Only（灰云）**，不要走代理

---

## 4. 把域名 NS 切到 Cloudflare（真正“接管”DNS）

### 4.1 NS 切换到底做了什么？（原理）

DNS 的权威链路里，`.com/.net/...` 的 TLD 服务器会记住“这个域名的权威 NS 是谁”。

- 你在注册商改 NS，本质上是在告诉全网：
  - “从今以后，`example.com` 的权威答案请去问 `xxx.ns.cloudflare.com`”。

### 4.2 如何验证 NS 是否已经指向 Cloudflare

在 Windows 上，你可以用两种方式：

**方式 A：nslookup**
```bash
nslookup -type=NS example.com
```

**方式 B：PowerShell Resolve-DnsName（更直观）**
```powershell
Resolve-DnsName -Name example.com -Type NS
```

你要看到类似（示例）
- `xxx.ns.cloudflare.com`
- `yyy.ns.cloudflare.com`

才说明“权威 DNS”已经交给 Cloudflare。

---

## 5. DNS 记录怎么填才不踩坑（最常见场景）

> 2.3 会系统讲各种记录类型；这里先讲“配置时最常遇到的填法与坑”。

### 5.1 让网站能访问：@ 与 www

常见组合：

- 根域（apex）：`@` → A 记录指向源站 IPv4
- `www`：CNAME 到 `@`

示例：
| Name | Type | Target |
|---|---|---|
| @ | A | 203.0.113.10 |
| www | CNAME | @ |

如果你的源站只有 IPv6，就用 AAAA。

### 5.2 “橙云/灰云”到底该怎么选？

Cloudflare 的 DNS 记录有两种模式：

- **Proxied（橙云）**：用户访问会先到 Cloudflare，再由 Cloudflare 回源到你的服务器。
  - 适合：网站（HTTP/HTTPS）、大多数 Web 子域
  - 作用：隐藏源站 IP、启用 WAF/CDN/缓存/速率限制等
- **DNS Only（灰云）**：Cloudflare 只负责回答 DNS，不代理流量。
  - 适合：邮箱（MX）、某些非 HTTP 服务（如自定义 TCP/UDP 服务）、你明确不希望走代理的域名

一个非常实用的记忆法：
- **凡是“不是浏览器打开的网站”，先默认灰云**，确定能代理再考虑橙云。

### 5.3 CNAME 不能指向 IP（但 Cloudflare 有“根域 CNAME”能力）

- 标准 DNS 里：CNAME 只能指向“域名”，不能指向 IP。
- 但 Cloudflare 对根域（`@`）提供 **CNAME Flattening（扁平化）**：
  - 你可以在界面上把 `@` 配成 CNAME（指向另一个域名），Cloudflare 会在对外应答时返回等价的 A/AAAA。

这对“源站在某个托管平台，只给你域名不直接给 IP”的场景很有用。

---

## 6. TTL 与“生效时间”：你以为没生效，其实在缓存

### 6.1 真实世界里是谁在缓存 DNS？

常见缓存层级：
- 浏览器/应用缓存
- 操作系统缓存
- 路由器缓存
- ISP 递归解析器缓存

所以你刚改完记录，用同一台电脑测试可能“看起来没变化”。

### 6.2 实操建议：计划变更时先降 TTL

- 例如要迁移源站 IP：
  - 提前把相关记录 TTL 调小（如 60/120/300 秒）
  - 迁移完成并稳定后再调回更合理的 TTL（如 300/600/3600 秒）

Windows 清理本机 DNS 缓存：
```bash
ipconfig /flushdns
```

---

## 7. 排错速查：打不开网站/解析不对怎么办

按“从权威到业务”的顺序排：

1. **先查 NS**：域名是否真的已经委派到 Cloudflare？
2. **再查记录**：Cloudflare 的 DNS 页面里记录是否写对？
3. **最后查代理/回源**：
   - 如果开了橙云：检查 SSL/TLS 模式、回源端口、源站防火墙是否放行 Cloudflare
   - 如果灰云：检查源站 IP 是否正确、服务是否在监听

你可以用本仓库 2.2 的示例脚本快速对比不同 DNS 服务器的解析结果（见本章 examples）。

---

## 流程图与可视化 (Visual Diagrams)

## 1. Cloudflare DNS 接管流程（从“注册商”到“权威 DNS”）

```mermaid
flowchart TB
    Start([开始]) --> HasDomain{已有域名?}
    HasDomain -- 否 --> Buy[在注册商购买域名]
    HasDomain -- 是 --> AddSite[在 Cloudflare 添加站点/Zone]
    Buy --> AddSite

    AddSite --> Import[导入/扫描现有 DNS 记录]
    Import --> Verify["校对关键记录: @ / www / MX / TXT"]
    Verify --> ChangeNS["去注册商修改 Nameserver (NS)"]
    ChangeNS --> Wait[等待委派生效/Cloudflare 状态 Active]
    Wait --> Modify[在 Cloudflare DNS 页面新增/修改记录]
    Modify --> Test[验证解析与网站访问]
    Test --> Done([完成])
```

---

## 2. 切到 Cloudflare 后，查询会怎么走（权威回答 + 橙云/灰云差异）

```mermaid
sequenceDiagram
    participant U as 👤 用户设备
    participant R as 🔄 递归解析器(1.1.1.1/ISP)
    participant CF as 🟠 Cloudflare 权威DNS
    participant O as 🖥️ 源站

    U->>R: 查询 www.example.com
    R->>CF: 询问权威记录

    alt DNS Only(灰云)
        CF-->>R: 返回源站IP(或CNAME)
        R-->>U: 返回源站IP
        U->>O: 直接访问源站
    else Proxied(橙云)
        CF-->>R: 返回Cloudflare边缘IP
        R-->>U: 返回边缘IP
        U->>CF: 访问Cloudflare边缘
        CF->>O: 回源获取内容
        O-->>CF: 响应
        CF-->>U: 返回内容
    end
```

---

## 3. 排错流程：为什么“改了但没生效/打不开”？

```mermaid
flowchart TB
    Symptom(["现象: 解析不对 / 打不开"]) --> Step1["1) 查 NS 是否指向 Cloudflare"]
    Step1 --> NSok{NS正确?}

    NSok -- 否 --> FixNS["去注册商改 NS 并等待委派"]
    FixNS --> End1([再测])

    NSok -- 是 --> Step2["2) 查 Cloudflare 里记录是否存在且正确"]
    Step2 --> RecordOk{记录正确?}

    RecordOk -- 否 --> FixRecord["修正 A/AAAA/CNAME/MX/TXT 等"]
    FixRecord --> End2([再测])

    RecordOk -- 是 --> Step3["3) 查 橙云/灰云 与业务链路"]
    Step3 --> Proxy{是否橙云?}

    Proxy -- 否 --> Origin["确认源站 IP/端口/服务是否正常"]
    Origin --> End3([再测])

    Proxy -- 是 --> TLS["检查 SSL/TLS 模式、源站防火墙是否放行 Cloudflare"]
    TLS --> End4([再测])
```

---

## 8. 总结

- Cloudflare DNS 配置的关键是 **改 NS（委派权威）**，不是只改一条记录。
- 网站最常用的两条：`@`（A/AAAA）+ `www`（CNAME）。
- 橙云=代理（启用 Cloudflare 能力），灰云=纯 DNS。
- “没生效”通常是缓存/委派未完成；先看 NS，再看记录，再看业务链路。

下一章（2.3）会把 A/AAAA/CNAME/MX/TXT 等记录类型系统化讲透，并配更多练习。
