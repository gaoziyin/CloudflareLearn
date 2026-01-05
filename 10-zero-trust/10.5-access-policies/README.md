# 10.5 Access 策略配置

在 Cloudflare Access 中，Policy 决定了“谁”在“什么条件”下可以访问资源。

## 1. 策略动作 (Actions)

*   **Allow**: 最常用。通过身份验证且符合规则的用户通过。
*   **Block**: 明确拒绝。比如 `Block Country: KP (North Korea)`。Block 优先级高于 Allow。
*   **Bypass**: **绕过身份验证**。
    *   通常用于不需要人类登录的场景。
    *   例如：GitHub Webhook 回调你的服务器，或者特定的 API 调用。
    *   **注意**: Bypass 意味着放弃了身份验证，请务必配合 IP 限制或 Service Token 使用。
*   **Service Auth**: 用于机器对机器 (M2M) 的自动化访问 (CI/CD 脚本)。

## 2. 常用选择器 (Selectors)

| 选择器 | 示例 | 说明 |
| :--- | :--- | :--- |
| **Email** | `alice@example.com` | 特指某个人。 |
| **Emails Ending In** | `@example.com` | 这家公司的所有人。 |
| **Access Group** | `Developers` | 预先定义的组 (推荐)。 |
| **IP Range** | `1.2.3.4/32` | 限制只能从办公室 IP 访问。 |
| **Country** | `China` | 地理围栏。 |
| **Service Token** | `TokenID-12345` | 用于脚本自动化。 |
| **Device Posture** | `OS Version > 10` | 限制设备安全性。 |

## 3. Service Token (机器访问)

如果你有一个脚本需要定期 curl 你的内部 API，它无法弹窗扫码登录 Google。这就需要 **Service Token**。

1.  **生成 Token**: Dashboard -> Access -> Service Auth -> Create Service Token。
2.  **获取 Header**: 你会得到 `CF-Access-Client-Id` 和 `CF-Access-Client-Secret`。
3.  **配置 Policy**: 在 Application Policy 中，Include -> **Service Token** -> 选择刚才生成的 Token。
4.  **使用**:
    ```bash
    curl -H "CF-Access-Client-Id: xxxx" \
         -H "CF-Access-Client-Secret: yyyy" \
         https://internal-api.example.com
    ```

## 4. 最佳实践

*   **原则**: 默认拒绝 (Default Deny)。
*   **分组管理**: 尽量不要在 Policy 里直接填具体的 Email。建立 "Admins", "Devs" 等 Access Groups，然后在 Policy 里引用组。
*   **多层防御**: 组合使用 `Group: Devs` **AND** `Country: US` **AND** `Device: Encrypted`。

---

[下一节: 10.6 Cloudflare Tunnel](../10.6-tunnel/)
