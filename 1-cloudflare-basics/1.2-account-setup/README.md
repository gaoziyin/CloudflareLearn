# 1.2 注册账户与控制台导航

> 🎯 **学习目标**: 完成 Cloudflare 账户注册，熟悉控制台各功能区域  
> ⏱️ **预计时间**: 30 分钟  
> 📋 **前置知识**: 完成 1.1 章节

---

## 📖 目录

1. [注册 Cloudflare 账户](#1-注册-cloudflare-账户)
2. [账户安全设置](#2-账户安全设置)
3. [控制台界面导航](#3-控制台界面导航)
4. [控制台功能详解](#4-控制台功能详解)
5. [API Token 管理](#5-api-token-管理)
6. [常用快捷操作](#6-常用快捷操作)
7. [本章总结](#7-本章总结)

---

## 1. 注册 Cloudflare 账户

### 1.1 注册流程

```mermaid
graph LR
    A["访问官网"] --> B["填写信息"]
    B --> C["验证邮箱"]
    C --> D["设置安全"]
    D --> E["完成注册"]
    
    style A fill:#e1f5fe
    style E fill:#c8e6c9
```

### Step 1: 访问注册页面

打开浏览器，访问：**https://dash.cloudflare.com/sign-up**

### Step 2: 填写注册信息

| 字段 | 说明 | 建议 |
|:----|:-----|:-----|
| Email | 邮箱地址 | 使用常用邮箱，后续用于重要通知 |
| Password | 密码 | 至少 8 位，包含大小写和数字 |

```
密码强度建议：
✅ 好的密码: Cf#2026Secure!
❌ 差的密码: 123456, password, cloudflare
```

### Step 3: 验证邮箱

1. 检查收件箱（包括垃圾邮件）
2. 点击验证链接
3. 验证成功后自动登录

> ⚠️ **注意**: 验证链接 24 小时内有效

### Step 4: 跳过添加网站（可选）

首次登录会提示添加网站，可以先点击左侧 logo 跳过，熟悉控制台后再添加。

---

## 2. 账户安全设置

### 2.1 开启两步验证（2FA）

**强烈建议开启！** Cloudflare 控制着你的域名和流量，安全至关重要。

```
开启路径：
右上角头像 → My Profile → Authentication → Two-Factor Authentication
```

支持的 2FA 方式：

| 方式 | 安全等级 | 推荐 |
|:----|:-------:|:----:|
| TOTP 应用（Google Authenticator 等） | ⭐⭐⭐⭐ | ✅ 推荐 |
| 安全密钥（YubiKey 等） | ⭐⭐⭐⭐⭐ | ✅ 最安全 |
| 短信验证 | ⭐⭐ | ❌ 不推荐 |

### 2.2 设置流程图

```
┌─────────────────────────────────────────────────────────┐
│              开启 TOTP 两步验证                          │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  1. 下载验证器 App                                       │
│     ├── Google Authenticator (推荐)                     │
│     ├── Microsoft Authenticator                        │
│     ├── Authy                                          │
│     └── 1Password / Bitwarden (内置)                   │
│                                                         │
│  2. 扫描 Cloudflare 提供的二维码                         │
│                                                         │
│  3. 输入 6 位验证码确认                                  │
│                                                         │
│  4. ⚠️ 保存备份码！                                      │
│     (丢失手机时用于恢复账户)                             │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 2.3 备份码管理

```javascript
// 备份码示例（请妥善保存真实的备份码）
const backupCodes = [
  "XXXX-XXXX-XXXX",
  "YYYY-YYYY-YYYY",
  "ZZZZ-ZZZZ-ZZZZ",
  // ... 共 10 个
];

// 建议存储方式：
// ✅ 密码管理器（1Password, Bitwarden）
// ✅ 加密的文本文件
// ✅ 打印后锁在保险箱
// ❌ 明文存在电脑上
// ❌ 截图保存在手机相册
```

---

## 3. 控制台界面导航

### 3.1 控制台整体布局

```
┌─────────────────────────────────────────────────────────────┐
│ ☁️ Cloudflare              🔍 搜索        [账户名] [头像]   │
├──────────────┬──────────────────────────────────────────────┤
│              │                                              │
│  📁 Websites │           主内容区域                          │
│              │                                              │
│  ────────    │   ┌─────────────────────────────────────┐   │
│              │   │                                     │   │
│  🏠 首页     │   │      根据左侧选择显示不同内容        │   │
│              │   │                                     │   │
│  📊 分析     │   │      - 网站概览                     │   │
│              │   │      - DNS 记录                     │   │
│  🔒 安全     │   │      - 安全设置                     │   │
│              │   │      - 规则配置                     │   │
│  ⚡ 速度     │   │      - ...                         │   │
│              │   │                                     │   │
│  💾 缓存     │   └─────────────────────────────────────┘   │
│              │                                              │
│  📜 规则     │                                              │
│              │                                              │
│  🌐 网络     │                                              │
│              │                                              │
│  👨‍💻 Workers  │                                              │
│              │                                              │
└──────────────┴──────────────────────────────────────────────┘
```

### 3.2 两种视图模式

| 视图 | 说明 | 显示内容 |
|:----|:-----|:---------|
| **账户视图** | 管理整个账户 | 所有网站列表、账户设置、计费 |
| **网站视图** | 管理单个网站 | 特定网站的 DNS、安全、性能等 |

```
切换方式：
账户视图 ←→ 点击具体网站 ←→ 网站视图
         ←→ 点击左上角 Logo ←→
```

---

## 4. 控制台功能详解

### 4.1 账户级功能

```mermaid
graph TB
    subgraph 账户视图["📂 账户视图"]
        A1["🌐 Websites<br/>网站管理"]
        A2["👥 Members<br/>团队成员"]
        A3["💳 Billing<br/>计费管理"]
        A4["📊 Analytics<br/>账户分析"]
        A5["🔧 Configurations<br/>账户配置"]
    end
    
    subgraph 开发者["👨‍💻 开发者服务"]
        D1["Workers & Pages"]
        D2["R2 存储"]
        D3["D1 数据库"]
        D4["Workers AI"]
    end
    
    账户视图 --> 开发者
```

#### 主要账户功能说明

| 功能 | 路径 | 用途 |
|:----|:-----|:-----|
| **Websites** | 首页 | 查看/添加/管理所有域名 |
| **Workers & Pages** | 侧边栏 | 无服务器计算和静态托管 |
| **R2** | 侧边栏 | 对象存储（类似 S3） |
| **D1** | 侧边栏 | 边缘 SQL 数据库 |
| **Zero Trust** | 侧边栏 | 企业安全/VPN替代方案 |
| **Account** | 右上角菜单 | 账户设置、API Token |

### 4.2 网站级功能

进入具体网站后，侧边栏变为该网站的专属设置：

```
网站侧边栏结构：
├── 📊 Overview        # 概览仪表板
├── 📈 Analytics       # 流量分析
│   ├── Traffic        # 访问统计
│   ├── Security       # 安全事件
│   ├── Performance    # 性能指标
│   └── DNS            # DNS 查询
│
├── 🔒 Security        # 安全设置
│   ├── WAF            # Web 应用防火墙
│   ├── Bots           # Bot 管理
│   ├── DDoS           # DDoS 防护
│   ├── Page Shield    # 客户端安全
│   └── Events         # 安全事件日志
│
├── ⚡ Speed           # 性能优化
│   ├── Optimization   # 内容优化
│   └── Observatory    # 性能观察
│
├── 💾 Caching         # 缓存管理
│   ├── Configuration  # 缓存配置
│   ├── Tiered Cache   # 分层缓存
│   └── Cache Rules    # 缓存规则
│
├── 📜 Rules           # 规则引擎
│   ├── Transform      # 转换规则
│   ├── Redirect       # 重定向规则
│   ├── Origin         # 源站规则
│   └── Configuration  # 配置规则
│
├── 🌐 DNS            # DNS 管理
│   ├── Records       # DNS 记录
│   └── Settings      # DNS 设置
│
├── 🔐 SSL/TLS        # 证书管理
│   ├── Overview      # 证书概览
│   ├── Edge Certs    # 边缘证书
│   └── Client Certs  # 客户端证书
│
└── 📡 Network        # 网络设置
    ├── Settings      # 网络配置
    └── Spectrum      # 全协议代理
```

### 4.3 快速定位功能

使用 **Cmd/Ctrl + K** 或点击顶部搜索框，可以快速搜索：

```
可搜索内容：
├── 网站名称
├── 功能名称（如 "WAF", "DNS"）
├── 设置项
└── 文档链接
```

---

## 5. API Token 管理

### 5.1 为什么需要 API Token？

| 场景 | 说明 |
|:----|:-----|
| Wrangler CLI | 部署 Workers 需要认证 |
| Terraform | 基础设施即代码 |
| CI/CD | 自动化部署 |
| 自定义脚本 | API 调用管理资源 |

### 5.2 创建 API Token

```
路径：右上角头像 → My Profile → API Tokens → Create Token
```

```mermaid
graph LR
    A["选择模板<br/>或自定义"] --> B["配置权限"]
    B --> C["设置范围"]
    C --> D["创建Token"]
    D --> E["保存Token"]
    
    style E fill:#ffcdd2
```

### 5.3 常用 Token 模板

| 模板名称 | 用途 | 权限 |
|:--------|:-----|:-----|
| **Edit zone DNS** | 管理 DNS 记录 | Zone:DNS:Edit |
| **Read all resources** | 只读访问 | All:Read |
| **Edit Cloudflare Workers** | 部署 Workers | Workers:Edit |
| **Create Custom Token** | 自定义权限 | 按需配置 |

### 5.4 Token 权限结构

```javascript
// Token 权限配置示例
const tokenPermissions = {
  // 权限级别
  "Account": {
    "Cloudflare Workers Scripts": "Edit",
    "Account Settings": "Read"
  },
  "Zone": {
    "Zone": "Read",
    "DNS": "Edit",
    "Cache Purge": "Purge"
  },
  // 作用范围
  "Zone Resources": {
    "Include": "All zones"
    // 或指定特定 Zone
    // "Specific zone": "example.com"
  }
};
```

### 5.5 Token 安全最佳实践

```
┌─────────────────────────────────────────────────────────┐
│                 API Token 安全清单                       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ✅ 最小权限原则 - 只给需要的权限                         │
│                                                         │
│  ✅ 限制 Zone 范围 - 避免 "All zones" 除非必要           │
│                                                         │
│  ✅ 设置 IP 限制 - 限制可使用 Token 的 IP                │
│                                                         │
│  ✅ 设置过期时间 - 临时任务设置短期 Token                │
│                                                         │
│  ✅ 使用环境变量 - 不要硬编码在代码中                     │
│                                                         │
│  ✅ 定期轮换 - 定期更换 Token                            │
│                                                         │
│  ❌ 不要提交到 Git                                       │
│                                                         │
│  ❌ 不要分享给他人                                       │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 5.6 验证 Token

```bash
# 使用 curl 验证 Token 是否有效
curl -X GET "https://api.cloudflare.com/client/v4/user/tokens/verify" \
     -H "Authorization: Bearer YOUR_API_TOKEN" \
     -H "Content-Type: application/json"

# 成功响应
{
  "result": {
    "id": "token_id",
    "status": "active"
  },
  "success": true,
  "errors": [],
  "messages": []
}
```

---

## 6. 常用快捷操作

### 6.1 键盘快捷键

| 快捷键 | 功能 |
|:------|:-----|
| `Cmd/Ctrl + K` | 全局搜索 |
| `G + H` | 返回首页 |
| `G + D` | 跳转 DNS |
| `G + S` | 跳转安全设置 |
| `?` | 显示快捷键帮助 |

### 6.2 常用操作速查

```
📝 添加网站
   首页 → Add a Site → 输入域名 → 选择套餐

🔄 清除缓存
   网站 → Caching → Configuration → Purge Everything

🔒 开启 HTTPS
   网站 → SSL/TLS → Overview → Full (strict)

📊 查看流量
   网站 → Analytics → Traffic

🛡️ 配置防火墙
   网站 → Security → WAF

📡 添加 DNS 记录
   网站 → DNS → Records → Add record
```

### 6.3 控制台 URL 规律

```
URL 结构：
https://dash.cloudflare.com/<account-id>/<zone-name>/<section>

示例：
├── /                           # 账户首页
├── /abc123/                    # 特定账户
├── /abc123/example.com         # 网站概览
├── /abc123/example.com/dns     # DNS 管理
├── /abc123/example.com/security/waf  # WAF 设置
└── /abc123/workers             # Workers 管理
```

---

## 7. 本章总结

### 核心要点

```
┌─────────────────────────────────────────────────────────┐
│                    本章核心要点                          │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  1️⃣  账户注册                                           │
│      → 邮箱注册 + 验证 + 设置安全                        │
│                                                         │
│  2️⃣  安全设置                                           │
│      → 务必开启 2FA，保存备份码                          │
│                                                         │
│  3️⃣  控制台结构                                         │
│      → 账户视图 vs 网站视图                              │
│                                                         │
│  4️⃣  功能导航                                           │
│      → 侧边栏分类：安全/性能/缓存/规则/DNS               │
│                                                         │
│  5️⃣  API Token                                          │
│      → 最小权限、环境变量、定期轮换                      │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 控制台思维导图

```mermaid
mindmap
  root((Dashboard))
    账户级
      Websites
      Workers & Pages
      R2/D1/KV
      Zero Trust
      Billing
    网站级
      DNS
      SSL/TLS
      Security
      Speed
      Caching
      Rules
    安全
      2FA
      API Tokens
      Audit Log
```

### 下一步学习

| 完成情况 | 下一章节 | 内容预告 |
|:-------:|:--------|:--------|
| ✅ 1.2 完成 | → 1.3 | 添加第一个网站到 Cloudflare |

---

## 📚 延伸阅读

- [Cloudflare Dashboard 官方指南](https://developers.cloudflare.com/fundamentals/setup/)
- [API Token 最佳实践](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/)
- [账户安全最佳实践](https://developers.cloudflare.com/fundamentals/setup/account-security/)

---

> 💡 **提示**: 熟悉控制台后，很多操作可以通过 API 或 Wrangler CLI 自动化完成！
