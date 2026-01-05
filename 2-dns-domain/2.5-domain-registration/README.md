# 2.5 域名注册与转入（Registrar / Registry / 转移全流程）

> 🎯 **学习目标**：弄清域名注册体系（注册局/注册商/持有人），掌握“注册、续费、改 NS、转移（Transfer）”的关键步骤与风险点；能把域名平滑转入 Cloudflare Registrar（如可用）或任意注册商。

---

## 📚 目录

1. [先分清：Registry / Registrar / DNS 托管商](#1-先分清registry--registrar--dns-托管商)
2. [域名生命周期：注册、续费、赎回、删除](#2-域名生命周期注册续费赎回删除)
3. [注册域名：你真正买到的是什么](#3-注册域名你真正买到的是什么)
4. [改 NS vs 转移注册商：两件完全不同的事](#4-改-ns-vs-转移注册商两件完全不同的事)
5. [转移（Transfer）原理与必备材料（Auth Code / 锁）](#5-转移transfer原理与必备材料auth-code--锁)
6. [转入 Cloudflare 的两种情况](#6-转入-cloudflare-的两种情况)
7. [上线与迁移的安全做法（避免网站/邮箱中断）](#7-上线与迁移的安全做法避免网站邮箱中断)
8. [如何查询域名注册信息（RDAP 示例脚本）](#8-如何查询域名注册信息rdap-示例脚本)
9. [总结](#9-总结)

---

## 1. 先分清：Registry / Registrar / DNS 托管商

很多人把“域名相关的一切”都叫 DNS，但实际上是三层：

- **Registry（注册局）**：管理某个顶级域（TLD）的权威数据库。
  - 例：`.com` 的注册局是 Verisign。
- **Registrar（注册商）**：面向用户卖域名、帮你向注册局写入/更新记录的公司。
  - 例：Namecheap、GoDaddy、阿里云、腾讯云，或 Cloudflare Registrar（部分地区/后缀可用）。
- **DNS Hosting（DNS 托管商 / 权威 DNS）**：存放你 A/AAAA/CNAME/MX/TXT 的地方。
  - 例：Cloudflare DNS。

一句话：
- 注册商管“域名所有权与 NS/DS 等登记信息”，DNS 托管商管“解析记录内容”。

---

## 2. 域名生命周期：注册、续费、赎回、删除

域名不是“永久拥有”，而是“按年租用”。

典型状态（不同 TLD 细节略有差异）：

1) **Active（正常）**：可解析、可续费、可转移（满足条件时）。
2) **Expired（过期）**：过期后短期内可续费恢复。
3) **Redemption / RGP（赎回期）**：需要额外赎回费。
4) **Pending Delete（待删除）**：接近释放，基本不可挽回。

实践建议：
- 生产域名开启自动续费。
- 邮箱/支付/登录域名优先做“到期提醒”。

---

## 3. 注册域名：你真正买到的是什么

你买到的是：
- 在注册局数据库里，某个域名的“持有人/管理联系人/技术联系人”等登记信息（可能被隐私保护替换），以及你对这些信息的控制权。

你没买到的是：
- “网站托管”“CDN”“邮箱”等服务（这些通常由别的产品提供）。

---

## 4. 改 NS vs 转移注册商：两件完全不同的事

### 4.1 改 NS（最常见）

- 目的：把权威 DNS 托管交给另一家（例如交给 Cloudflare DNS）。
- 影响：只改变“去哪里查权威记录”，不改变域名注册商。
- 风险：低（前提是 DNS 记录迁移正确）。

### 4.2 转移注册商（Transfer）

- 目的：把域名从 A 注册商转移到 B 注册商（例如转入 Cloudflare Registrar）。
- 影响：改变“管理域名所有权/续费/锁/联系人”等的注册商。
- 风险：中（涉及锁、Auth Code、等待期等）。

记忆法：
- **改 NS 是“换电话簿”**；**转移是“换卖电话卡的营业厅”**。

---

## 5. 转移（Transfer）原理与必备材料（Auth Code / 锁）

### 5.1 为什么需要 Auth Code（EPP Code）

域名转移本质上是一次“跨注册商的所有权管理变更”。

- **Auth Code（授权码 / EPP Code）**：证明你有权发起转移。
- 通常在原注册商后台生成/查看。

### 5.2 为什么要解锁（Registrar Lock）

大多数域名默认有 **Transfer Lock**（防止被盗转）。
- 转移前需要在原注册商后台关闭锁。

### 5.3 常见限制

- **60 天限制**（常见于新注册、刚转移、刚变更持有人等操作后）：可能禁止转移。
- 不同 TLD 规则不同，需以注册商提示为准。

---

## 6. 转入 Cloudflare 的两种情况

这里分两类看，会非常清晰：

### 6.1 仅使用 Cloudflare DNS（不转移注册商）

- 你仍在原注册商续费/管理域名
- 把 NS 指向 Cloudflare 即可
- 优点：操作简单、风险低

### 6.2 转入 Cloudflare Registrar（注册商也换成 Cloudflare）

- 前提：Cloudflare Registrar 在你的地区/该 TLD 可用（并非所有后缀都支持）
- 你需要：解锁 + Auth Code + 发起转入
- 优点：管理与计费集中；通常定价透明
- 风险点：等待期、错误配置会拖慢流程

---

## 7. 上线与迁移的安全做法（避免网站/邮箱中断）

无论是改 NS 还是 Transfer，都建议遵守以下“保守做法”：

1) **先备份现有 DNS 记录**（截图/导出/手工抄一份）
2) **提前降低 TTL**（例如 300 秒）
3) **先迁移 DNS 记录，再改 NS**（让 Cloudflare 上的 zone 先准备好）
4) **对关键业务做双验证**
   - 网站：A/AAAA/CNAME 正确
   - 邮箱：MX + SPF/DKIM/DMARC（TXT）完整
5) **准备回滚方案**
   - 改 NS：回滚就是改回旧 NS
   - DNSSEC：回滚优先删 DS

---

## 8. 如何查询域名注册信息（RDAP 示例脚本）

WHOIS 正在逐步被 **RDAP（Registration Data Access Protocol）** 替代。

本章提供脚本：
- `examples/domain-rdap.js`

它会输出（视 RDAP 返回情况而定）：
- Registrar
- 域名状态（locked / pending / clientTransferProhibited 等）
- Nameservers
- 过期时间（expiration）

---

## 流程图与可视化 (Visual Diagrams)

## 1. Registry / Registrar / DNS Hosting 的关系

```mermaid
flowchart TB
    User["你(域名持有人)"] --> Registrar["Registrar 注册商\n(购买/续费/转移/改NS/改DS)"]
    Registrar --> Registry["Registry 注册局\n(TLD权威数据库)"]

    User --> DNSHost["DNS Hosting 权威DNS\n(存放A/AAAA/CNAME/MX/TXT)"]
    Resolver["递归解析器"] --> Registry
    Resolver --> DNSHost
```

---

## 2. 改 NS（委派权威 DNS）的流程

```mermaid
flowchart TB
    Prep["在Cloudflare创建Zone并导入记录"] --> Verify["校对网站/邮箱关键记录"]
    Verify --> ChangeNS["去注册商修改NS为Cloudflare"]
    ChangeNS --> Prop["等待委派传播/缓存过期"]
    Prop --> Test["验证解析与业务"]
    Test --> Done([完成])
```

---

## 3. Transfer（转移注册商）的流程

```mermaid
flowchart TB
    Check["检查60天限制/联系人邮箱"] --> Unlock["原注册商: 解锁域名"]
    Unlock --> Auth["获取Auth/EPP Code"]
    Auth --> Start["新注册商: 发起转入"]
    Start --> Approve["确认邮件/批准转移(如需要)"]
    Approve --> Wait["等待转移完成(数天)\n通常会自动续费延长1年"]
    Wait --> Done2([完成])
```

---

## 4. 安全迁移策略（最小风险）

```mermaid
flowchart LR
    Backup["备份DNS记录"] --> LowTTL["提前降低TTL"] --> Migrate["先配好新DNS"] --> Switch["再改NS/再转移"] --> Monitor["监控与验证"] --> Rollback["必要时回滚"]
```

---

## 9. 总结

- Registry 管 TLD 数据库；Registrar 管你的域名所有权与操作入口；DNS 托管商管解析记录。
- 改 NS ≠ 转移注册商：前者低风险、后者流程更长。
- Transfer 三要素：**解锁 + Auth Code + 等待期**（并注意 60 天限制）。
- 迁移要先“备份 + 降 TTL + 先配记录后改 NS”，并准备回滚。
