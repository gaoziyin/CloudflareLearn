# 10.9 WARP 客户端

要实施 Zero Trust 策略 (特别是 DNS/HTTP 过滤和 Device Posture)，你需要在员工设备上安装一个**代理 (Agent)**。这就是 **WARP**。

## 1. 什么是 WARP?

*   对于普通消费者 (1.1.1.1 App): 它是一个免费的 VPN，让上网更快更隐私。
*   **对于企业 (Zero Trust)**: 它是一个连接器，将员工设备与 Cloudflare 的安全边缘连接起来。

## 2. 部署方式

### MDM 自动化部署 (推荐)
对于有几十上百台设备的公司，不要让员工自己安装。使用 MDM (Mobile Device Management) 如 Jamf, Intune, Kandji。

1.  **分发安装包**: 推送 .msi (Windows) 或 .pkg (macOS)。
2.  **下发配置文件**: 创建一个 XML/plist 文件，包含：
    *   `organization`: 你的 Cloudflare Team 名称。
    *   `auth_client_id` / `auth_client_secret`: 自动注册 Service Token，员工无需手动登录。

### 手动安装
1.  员工从官网下载 WARP。
2.  打开 Preferences -> Account -> Login with Cloudflare Zero Trust。
3.  输入 Team name。
4.  完成 SSO 登录。

## 3. Split Tunnels (分流)

默认情况下，WARP 会代理**所有**流量 (Full Tunnel)。
但有些流量（如 Zoom 视频会议、打印机、本地 NAS）可能不适合走代理。

*   **Split Tunnel Configure**:
    *   **Exclude Mode (默认)**: 除了列表里的 IP/域名，其他都走 WARP。建议把 Zoom IP 加上。
    *   **Include Mode**: 只有列表里的才走 WARP (适合主要远程办公，只在访问内网时才用 VPN 的场景)。

---

[下一节: 10.10 设备姿态检查](../10.10-device-posture/)
