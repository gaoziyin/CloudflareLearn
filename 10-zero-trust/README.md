# Module 10: Zero Trust 零信任安全

> **学习目标**：理解并掌握 Cloudflare One (Zero Trust) 平台，淘汰传统的 VPN，构建更安全、更快速的企业级安全架构。

## 📖 简介

在过去，企业安全的模型是 **"Castle & Moat" (城堡与护城河)**：只要你在内网（城堡里），你就是可信的；一旦离开了内网，你就不可信。这导致了 **VPN** 的诞生。

**Zero Trust (零信任)** 的核心思想很简单：**不再信任网络位置**。
无论你在办公室、星巴克还是家里，每一次对资源的访问请求（无论是访问内部 Wiki，还是 SSH 到生产服务器）都必须经过身份验证、设备检查和授权。

**Cloudflare Access** 就像是每个应用前面的“保安”，它不关心你从哪里来，只关心“你是谁”以及“你的设备是否安全”。

## 🗺️ 章节概览

| 章节 | 名称 | 描述 |
|:---:|:---|:---|
| 10.1 | [零信任核心概念](./10.1-zero-trust-intro/) | 为什么 VPN 已经过时了？ |
| 10.2 | [Cloudflare Access](./10.2-access/) | 保护 Web 应用，取代 VPN |
| 10.3 | [身份源集成 (IdP)](./10.3-identity-providers/) | 连接 Google, GitHub, Okta 等 |
| 10.4 | [SCIM 身份同步](./10.4-scim/) | 自动化的员工入职于离职管理 |
| 10.5 | [Access 策略配置](./10.5-access-policies/) | 谁能访问？(Email, Country, Service Token) |
| 10.6 | [Cloudflare Tunnel](./10.6-tunnel/) | 无需公网 IP，将内网服务安全暴露 |
| 10.7 | [Gateway: DNS 过滤](./10.7-gateway-dns/) | 阻止员工访问恶意网站 (DNS 层) |
| 10.8 | [Gateway: HTTP 过滤](./10.8-gateway-http/) | 病毒扫描、隔离浏览 (HTTP 层) |
| 10.9 | [WARP 客户端](./10.9-warp-client/) | 让员工的流量经过 Cloudflare 保护 |
| 10.10 | [设备姿态检查](./10.10-device-posture/) | "你的杀毒软件开启了吗？" |
| 10.11 | [DLP 数据防泄露](./10.11-dlp/) | 防止敏感数据 (身份证/信用卡) 外传 |
| 10.12 | [CASB 云访问代理](./10.12-casb/) | 扫描 SaaS 应用 (GitHub/S3) 的配置错误 |
| 10.13 | [日志与审计](./10.13-logs-audit/) | Logpush 集成 |
| 10.14 | [实战：企业安全架构](./10.14-project-enterprise/) | Terraform 实战部署 |

## 🛠️ 前置准备

*   **Cloudflare Zero Trust 账户**: 免费版支持多达 50 个用户！非常适合学习和中小团队。
*   **需要一个域名**: 接入 Cloudflare 的域名。
*   **本地服务器**: 用于测试 Tunnel (可以是你的笔记本)。

---

> 💡 **大师的理解**: Zero Trust 不是一个产品，而是一种**心态**。不仅仅是买个工具及其配置，而是要从根本上改变"信任"的定义——**Verify Explicitly** (显式验证), **Use Least Privilege** (最小权限), **Assume Breach** (假设已被攻破)。
