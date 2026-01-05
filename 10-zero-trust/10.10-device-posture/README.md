# 10.10 设备姿态检查 (Device Posture)

“零信任”不仅验证**人** (Identity)，还要验证**设备** (Device)。如果 CEO 用一台感染了病毒的私人 iPad 访问财务系统，也是不安全的。

## 1. 原理

WARP 客户端会读取操作系统底层的状态信息，并将其发送给 Cloudflare Access。你在 Policy 中通过 `Require Device Posture` 来强制执行。

## 2. 常见检查项

### 基础检查 (无需第三方工具)
*   **OS Version**: 必须是 macOS 14.1+ 或 Windows 11。
*   **Disk Encryption**: 硬盘必须开启 BitLocker 或 FileVault 加密。
*   **Firewall**: 系统防火墙必须开启。
*   **Domain Joined**: 设备必须加入了公司 AD 域。

### 第三方集成 (CrowdStrike / SentinelOne / Microsoft Endpoint Manager)
Cloudflare 可以与你的 EDR (端点响应平台) 对话。

*   **示例场景**:
    1.  WARP 检测到设备上存在 SentinelOne Agent。
    2.  WARP 询问 SentinelOne: "这台机器健康吗？"
    3.  SentinelOne: "不健康，发现活跃勒索软件。"
    4.  Cloudflare Access: **立即切断**该设备对所有公司应用的访问，即使密码正确。

## 3. 配置策略

在 Access Policy 中：
*   **Action**: Allow
*   **Include**: Email Ending in `@company.com`
*   **Require**:
    *   **Device Posture**: `Corporate-Laptop-Secure` (这是你定义的一组规则，比如必须加密且通过 CrowdStrike 检查)。

---

[下一节: 10.11 DLP 数据防泄露](../10.11-dlp/)
