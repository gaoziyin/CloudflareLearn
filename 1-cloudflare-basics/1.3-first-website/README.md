# 1.3 添加第一个网站

> 🎯 **学习目标**: 将你的域名添加到 Cloudflare，完成 DNS 配置，开启代理保护  
> ⏱️ **预计时间**: 45 分钟  
> 📋 **前置知识**: 完成 1.1、1.2 章节，拥有一个域名

---

## 📖 目录

1. [准备工作](#1-准备工作)
2. [添加网站到 Cloudflare](#2-添加网站到-cloudflare)
3. [更改域名服务器](#3-更改域名服务器)
4. [配置 DNS 记录](#4-配置-dns-记录)
5. [开启 SSL/HTTPS](#5-开启-sslhttps)
6. [验证配置](#6-验证配置)
7. [常见问题排查](#7-常见问题排查)
8. [本章总结](#8-本章总结)

---

## 1. 准备工作

### 1.1 你需要准备什么？

| 准备项 | 说明 | 状态 |
|:------|:-----|:----:|
| Cloudflare 账户 | 已在 1.2 章节注册完成 | ⬜ |
| 一个域名 | 可以是任何注册商购买的域名 | ⬜ |
| 源站服务器 | 运行你网站的服务器 IP 地址 | ⬜ |
| 域名注册商访问权限 | 用于修改 NS 记录 | ⬜ |

### 1.2 可接受的域名情况

```
✅ 可以添加：
├── 顶级域名：example.com
├── 国家域名：example.cn、example.co.uk
├── 新通用域名：example.io、example.app
└── 子域设置：稍后在 DNS 中配置

❌ 不能直接添加：
├── 子域名：blog.example.com（需先添加 example.com）
└── 免费二级域名：yourname.github.io
```

### 1.3 确认你的源站信息

在开始之前，记录以下信息：

```
我的网站信息：
├── 域名: ________________
├── 源站 IP: ________________
├── 当前使用的 NS: ________________
└── 域名注册商: ________________
```

---

## 2. 添加网站到 Cloudflare

### 2.1 添加流程概览

```mermaid
graph LR
    A["1️⃣ 输入域名"] --> B["2️⃣ 选择套餐"]
    B --> C["3️⃣ 扫描DNS"]
    C --> D["4️⃣ 获取NS"]
    D --> E["5️⃣ 更改NS"]
    E --> F["6️⃣ 等待生效"]
    
    style A fill:#e3f2fd
    style F fill:#c8e6c9
```

### 2.2 Step 1: 输入域名

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com)
2. 点击 **"Add a Site"** 按钮
3. 输入你的**根域名**（如 `example.com`，不是 `www.example.com`）
4. 点击 **"Continue"**

```
┌─────────────────────────────────────────────────────────┐
│                    Add a Site                           │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Enter your site (example.com)                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │ example.com                                     │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  ⚠️ 注意：输入根域名，不是子域名                          │
│     ✅ example.com                                      │
│     ❌ www.example.com                                  │
│     ❌ blog.example.com                                 │
│                                                         │
│                              [ Continue ]               │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 2.3 Step 2: 选择套餐

| 套餐 | 价格 | 适用场景 | 主要功能 |
|:----|:-----|:--------|:---------|
| **Free** | $0/月 | 个人项目、小型网站 | 基础 CDN、SSL、DDoS 防护 |
| **Pro** | $20/月 | 专业网站、博客 | 图片优化、更多规则 |
| **Business** | $200/月 | 企业网站 | 高级安全、自定义证书 |
| **Enterprise** | 定制 | 大型企业 | 专属支持、SLA保障 |

> 💡 **建议**: 新手从 Free 开始，足够学习和个人使用！

### 2.4 Step 3: 自动扫描 DNS 记录

Cloudflare 会自动扫描你现有的 DNS 记录：

```
┌─────────────────────────────────────────────────────────┐
│              Review your DNS records                    │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  We found the following DNS records:                   │
│                                                         │
│  Type    Name              Content         Proxy        │
│  ────    ────              ───────         ─────        │
│  A       example.com       192.0.2.1       🟠 Proxied   │
│  A       www               192.0.2.1       🟠 Proxied   │
│  MX      example.com       mail.example... ⚪ DNS only  │
│  TXT     example.com       v=spf1...       ⚪ DNS only  │
│                                                         │
│  ⚠️ 请仔细检查是否所有记录都已正确识别                    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**重要检查点**:
- ✅ A/AAAA 记录指向正确的 IP
- ✅ MX 记录（邮件）应该是 DNS only（灰云）
- ✅ CNAME 记录正确
- ⚠️ 如有遗漏，手动添加

---

## 3. 更改域名服务器

### 3.1 获取 Cloudflare NS 记录

完成 DNS 扫描后，Cloudflare 会提供两个名称服务器：

```
Cloudflare nameservers:
┌─────────────────────────────────────────────────────────┐
│                                                         │
│  Replace your current nameservers with:                │
│                                                         │
│  Nameserver 1: adam.ns.cloudflare.com                  │
│  Nameserver 2: bella.ns.cloudflare.com                 │
│                                                         │
│  (你看到的名字可能不同，每个账户分配不同)                  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 3.2 在域名注册商修改 NS

不同注册商的操作位置：

| 注册商 | 路径 |
|:------|:-----|
| **GoDaddy** | 域名 → DNS 管理 → 名称服务器 → 更改 |
| **Namecheap** | 域名列表 → 管理 → 名称服务器 → 自定义 DNS |
| **阿里云** | 域名控制台 → 域名列表 → 管理 → 修改 DNS |
| **腾讯云** | 域名注册 → 我的域名 → 管理 → DNS 修改 |
| **Cloudflare Registrar** | 自动完成，无需修改 |

### 3.3 通用修改步骤

```mermaid
graph TB
    A["1. 登录域名注册商"] --> B["2. 找到 DNS/NS 设置"]
    B --> C["3. 删除现有 NS 记录"]
    C --> D["4. 添加 Cloudflare NS"]
    D --> E["5. 保存设置"]
    E --> F["6. 等待生效"]
    
    style F fill:#fff3e0
```

**操作示例**（以通用界面为例）:

```
修改前：
├── NS1: ns1.original-registrar.com
└── NS2: ns2.original-registrar.com

修改后：
├── NS1: adam.ns.cloudflare.com
└── NS2: bella.ns.cloudflare.com
```

### 3.4 等待 DNS 传播

```
DNS 传播时间：
┌─────────────────────────────────────────────────────────┐
│                                                         │
│  ⏱️ 通常时间: 5 分钟 - 24 小时                           │
│  📊 大多数情况: 30 分钟内                                │
│  🌍 完全全球传播: 最长 48 小时                           │
│                                                         │
│  影响因素：                                              │
│  ├── 原 DNS 的 TTL 设置                                 │
│  ├── 各地 DNS 缓存刷新时间                              │
│  └── ISP 的 DNS 更新策略                                │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 3.5 检查 NS 更改状态

使用命令行验证：

```bash
# Windows
nslookup -type=ns example.com

# Linux/Mac
dig ns example.com

# 在线工具
# https://www.whatsmydns.net/
```

**成功的输出示例**:

```
example.com   nameserver = adam.ns.cloudflare.com
example.com   nameserver = bella.ns.cloudflare.com
```

---

## 4. 配置 DNS 记录

### 4.1 常用 DNS 记录类型

| 类型 | 用途 | 示例 | 是否可代理 |
|:----|:-----|:-----|:---------:|
| **A** | IPv4 地址映射 | example.com → 192.0.2.1 | ✅ |
| **AAAA** | IPv6 地址映射 | example.com → 2001:db8::1 | ✅ |
| **CNAME** | 别名指向 | www → example.com | ✅ |
| **MX** | 邮件服务器 | @ → mail.example.com | ❌ |
| **TXT** | 文本记录 | SPF、DKIM 验证 | ❌ |

### 4.2 添加 DNS 记录

路径：网站 → DNS → Records → Add record

```
┌─────────────────────────────────────────────────────────┐
│                   Add DNS Record                        │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Type:    [ A         ▼ ]                              │
│                                                         │
│  Name:    [ @ _____________________ ]                  │
│           (@ 表示根域名 example.com)                    │
│                                                         │
│  IPv4:    [ 192.0.2.1 _____________ ]                  │
│           (你的服务器 IP 地址)                          │
│                                                         │
│  Proxy:   [🟠 Proxied]  [⚪ DNS only]                   │
│                                                         │
│  TTL:     [ Auto       ▼ ]                             │
│                                                         │
│                    [ Save ]                             │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 4.3 典型网站 DNS 配置

```
一个标准网站的 DNS 记录：
┌──────┬──────────────┬───────────────────┬──────────────┐
│ Type │ Name         │ Content           │ Proxy Status │
├──────┼──────────────┼───────────────────┼──────────────┤
│ A    │ @            │ 192.0.2.1         │ 🟠 Proxied   │
│ A    │ www          │ 192.0.2.1         │ 🟠 Proxied   │
│ CNAME│ blog         │ example.com       │ 🟠 Proxied   │
│ MX   │ @            │ mail.example.com  │ ⚪ DNS only  │
│ TXT  │ @            │ v=spf1 include... │ ⚪ DNS only  │
└──────┴──────────────┴───────────────────┴──────────────┘
```

### 4.4 代理状态选择指南

```mermaid
graph TD
    A["需要配置DNS记录"] --> B{"是 HTTP/HTTPS 服务？"}
    B -->|是| C{"需要CDN和安全防护？"}
    B -->|否| D["⚪ DNS only"]
    C -->|是| E["🟠 Proxied"]
    C -->|否| D
    
    style E fill:#fff3e0
    style D fill:#e0e0e0
```

**选择 🟠 Proxied（橙云）**:
- ✅ 网站主域名和 www
- ✅ API 接口
- ✅ 静态资源子域名
- ✅ 需要 DDoS 防护的服务

**选择 ⚪ DNS only（灰云）**:
- ✅ 邮件服务器 (MX)
- ✅ FTP 服务器
- ✅ SSH/远程连接
- ✅ 游戏服务器（非HTTP）
- ✅ 自定义端口服务

---

## 5. 开启 SSL/HTTPS

### 5.1 SSL 加密模式

路径：网站 → SSL/TLS → Overview

| 模式 | 说明 | 安全等级 | 适用场景 |
|:----|:-----|:-------:|:---------|
| **Off** | 无加密 | ❌ | 不推荐 |
| **Flexible** | 仅用户到CF加密 | ⭐ | 源站无证书时临时使用 |
| **Full** | 端到端加密（自签证书） | ⭐⭐⭐ | 有自签名证书 |
| **Full (strict)** | 端到端加密（CA证书） | ⭐⭐⭐⭐⭐ | **推荐** |

### 5.2 加密模式图解

```
Flexible 模式（不推荐生产使用）:
用户 ──HTTPS──→ Cloudflare ──HTTP──→ 源站
     🔒 加密           ⚠️ 明文

Full 模式:
用户 ──HTTPS──→ Cloudflare ──HTTPS──→ 源站
     🔒 加密           🔒 加密（允许自签证书）

Full (strict) 模式（推荐）:
用户 ──HTTPS──→ Cloudflare ──HTTPS──→ 源站
     🔒 加密           🔒 加密（需CA签发证书）
```

### 5.3 获取源站证书

如果源站没有 SSL 证书，可以使用 Cloudflare Origin CA:

路径：SSL/TLS → Origin Server → Create Certificate

```javascript
// Origin CA 证书特点
const originCACert = {
  issuer: "Cloudflare Origin CA",
  validity: "15 years (default)",
  compatibleWith: "Cloudflare Proxy Only",
  cost: "Free",
  privateKeyTypes: ["RSA 2048", "ECDSA P-256"]
};
```

> ⚠️ **注意**: Origin CA 证书仅在使用 Cloudflare 代理时有效，如果关闭代理，用户会看到证书错误。

### 5.4 强制 HTTPS

开启自动 HTTPS 重定向：

- **Always Use HTTPS**: SSL/TLS → Edge Certificates → Always Use HTTPS → On
- **Automatic HTTPS Rewrites**: SSL/TLS → Edge Certificates → Automatic HTTPS Rewrites → On

```
效果：
http://example.com  → 自动跳转 → https://example.com
http://www.example.com → 自动跳转 → https://www.example.com
```

---

## 6. 验证配置

### 6.1 检查网站状态

在 Cloudflare Dashboard 中确认：

```
┌─────────────────────────────────────────────────────────┐
│                    网站状态检查                          │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ✅ Status: Active                                      │
│     你的网站已在 Cloudflare 上激活                       │
│                                                         │
│  ✅ SSL/TLS: Full (strict)                              │
│     端到端加密已启用                                     │
│                                                         │
│  ✅ DNS: Proxied                                        │
│     流量经过 Cloudflare 代理                             │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 6.2 使用命令行验证

```bash
# 检查 DNS 解析
nslookup example.com

# 应该返回 Cloudflare IP（以 104.x.x.x 或 172.x.x.x 开头）

# 检查 HTTP 响应头
curl -I https://example.com

# 查找这些头信息：
# server: cloudflare
# cf-ray: xxxxx-XXX
# cf-cache-status: HIT/MISS/DYNAMIC
```

### 6.3 成功标志

```
✅ 配置成功的标志:

1. Dashboard 显示 "Active" 状态
2. DNS 解析返回 Cloudflare IP
3. 响应头包含 cf-ray
4. 网站可以通过 HTTPS 访问
5. 浏览器显示有效的 SSL 证书
```

### 6.4 使用在线工具测试

| 工具 | 用途 | 地址 |
|:----|:-----|:-----|
| SSL Labs | SSL 配置评分 | ssllabs.com/ssltest |
| Security Headers | 安全头检查 | securityheaders.com |
| DNS Checker | DNS 传播检查 | dnschecker.org |
| GT Metrix | 性能测试 | gtmetrix.com |

---

## 7. 常见问题排查

### 7.1 问题：网站显示 "DNS resolution error"

```
原因分析:
├── NS 记录尚未生效（等待传播）
├── NS 记录设置错误
└── 域名已过期

解决步骤:
1. 确认 NS 记录已正确更改
2. 使用 dig 或 nslookup 检查
3. 等待 24-48 小时
4. 联系域名注册商确认
```

### 7.2 问题：网站显示 "525 SSL handshake failed"

```
原因分析:
├── 源站没有 SSL 证书
├── SSL 模式设置为 Full/Full(strict) 但源站无证书
└── 源站证书配置错误

解决步骤:
1. 临时改为 Flexible 模式（仅测试）
2. 安装 Origin CA 证书到源站
3. 或安装 Let's Encrypt 免费证书
```

### 7.3 问题：网站显示 "522 Connection timed out"

```
原因分析:
├── 源站服务器离线
├── 源站防火墙阻止了 Cloudflare IP
└── 源站 IP 配置错误

解决步骤:
1. 确认源站服务器正在运行
2. 在源站防火墙放行 Cloudflare IP
3. 检查 DNS 记录中的 IP 是否正确
```

### 7.4 Cloudflare IP 白名单

如果源站有防火墙，需要放行以下 IP:

```
Cloudflare IPv4 地址范围：
https://www.cloudflare.com/ips-v4

Cloudflare IPv6 地址范围：
https://www.cloudflare.com/ips-v6
```

```bash
# 获取最新 IP 列表
curl https://www.cloudflare.com/ips-v4
curl https://www.cloudflare.com/ips-v6
```

### 7.5 问题：邮件无法收发

```
原因分析:
├── MX 记录开启了代理（橙云）
└── MX 记录优先级设置错误

解决步骤:
1. 确保 MX 记录是 DNS only（灰云）
2. 确认 MX 优先级正确（数字越小优先级越高）
3. 确认指向的邮件服务器正确
```

---

## 8. 本章总结

### 核心要点

```
┌─────────────────────────────────────────────────────────┐
│                    本章核心要点                          │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  1️⃣  添加网站                                           │
│      → 输入根域名 → 选套餐 → 扫描DNS                    │
│                                                         │
│  2️⃣  更改 NS                                            │
│      → 复制 Cloudflare NS → 在注册商修改 → 等待生效     │
│                                                         │
│  3️⃣  配置 DNS                                           │
│      → 检查记录 → 选择代理状态 → 网站用橙云,邮件用灰云   │
│                                                         │
│  4️⃣  开启 SSL                                           │
│      → 建议 Full (strict) → 安装源站证书                │
│                                                         │
│  5️⃣  验证配置                                           │
│      → 检查 cf-ray → 确认 HTTPS → 测试邮件              │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 添加网站流程思维导图

```mermaid
mindmap
  root((添加网站))
    准备
      域名
      源站IP
      注册商权限
    添加到CF
      输入域名
      选择套餐
      扫描DNS
    修改NS
      获取CF NS
      登录注册商
      更改NS
      等待传播
    配置DNS
      检查记录
      设置代理
      添加缺失记录
    开启SSL
      选择模式
      安装证书
      强制HTTPS
    验证
      检查状态
      测试访问
      确认邮件
```

### 下一步学习

| 完成情况 | 下一章节 | 内容预告 |
|:-------:|:--------|:--------|
| ✅ 1.3 完成 | → 1.4 | 深入理解代理模式（橙云/灰云） |

---

## 📚 延伸阅读

- [Cloudflare 添加站点官方指南](https://developers.cloudflare.com/fundamentals/setup/account-and-zone-setup/)
- [更改域名服务器](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/)
- [SSL 配置最佳实践](https://developers.cloudflare.com/ssl/origin-configuration/)
- [Cloudflare IP 地址](https://www.cloudflare.com/ips/)

---

> 🎉 **恭喜！** 你已成功将第一个网站添加到 Cloudflare！现在你的网站已经获得了：
> - 🌍 全球 CDN 加速
> - 🔒 免费 SSL/HTTPS
> - 🛡️ 基础 DDoS 防护
> - 📊 流量分析功能
