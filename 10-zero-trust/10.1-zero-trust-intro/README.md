# 10.1 零信任 (Zero Trust) 核心概念

## 1. 传统模型 vs 零信任模型

### 🏰 Castle & Moat (传统 VPN 模型)
*   **假设**: 内网是安全的，外网是危险的。
*   **做法**: 建立一道高墙（防火墙），只留一个吊桥（VPN）。一旦通过 VPN 验证，你在内网就可以横行无阻（Lateral Movement）。
*   **缺点**:
    *   **体验差**: VPN 连接慢，经常断线。
    *   **安全性低**: 一旦黑客攻破一个内网设备或获取了 VPN 密码，整个内网沦陷。
    *   **难以管理**: 离职员工的 VPN 权限清理不及时。

### 🛡️ Zero Trust (零信任模型)
*   **假设**: **内网和外网一样危险**。不信任任何网络位置。
*   **做法**: 把每一个应用（Wiki, Jira, SSH, RDP）都看作是暴露在公网的。但在访问之前，必须经过一个统一的**身份代理 (Identity Proxy)**。
*   **优点**:
    *   **体验好**: 就像访问普通网站一样，只有第一次需要登录 (SSO)。
    *   **安全性高**: 即使黑客坐在会议室插上网线，也无法访问任何应用，因为他没有经过身份验证。
    *   **细粒度控制**: 可以精确控制谁能访问哪个特定应用。

```mermaid
graph TD
    subgraph Traditional [传统 VPN 架构]
        User1[用户] -- VPN --> Firewall
        Firewall -- 内网直通 --> App1[Wiki]
        Firewall -- 内网直通 --> App2[SSH]
        Firewall -- 内网直通 --> App3[Jira]
        style Traditional fill:#ffebee
    end

    subgraph ZeroTrust [Cloudflare Access 架构]
        User2[用户] --> |HTTPS| Edge[Cloudflare Edge <br> (身份验证 + 策略检查)]
        Edge -- 验证通过 --> AppA[Wiki]
        Edge -- 验证通过 --> AppB[SSH]
        Edge -- 验证通过 --> AppC[Jira]
        
        style Edge fill:#e8f5e9
    end
```

## 2. 核心原则

1.  **Verify Explicitly (显式验证)**: 即使你在公司办公室，我也要检查你的身份 (IdP) 和设备状态 (Device Posture)。
2.  **Use Least Privilege (最小权限)**: 只给你完成工作所需的最小权限。开发人员不需要访问财务系统。
3.  **Assume Breach (假设被攻破)**: 假设网络已经被监听，假设内网有恶意软件。因此所有流量必须加密。

## 3. Cloudflare One

Cloudflare 的 Zero Trust 解决方案统称为 **Cloudflare One**，它包含：
*   **Access**: 替代 VPN，保护应用。
*   **Gateway**: 替代防火墙，过滤流量。
*   **Tunnel**: 建立安全连接。

---

[下一节: 10.2 Cloudflare Access 配置](../10.2-access/)
