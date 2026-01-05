# 10.3 身份提供商 (IdP) 集成

Cloudflare Access 本身不存储密码，它依赖外部的 **Identity Provider (IdP)** 来验证用户身份。

## 1. 为什么用 IdP?

这不仅仅是为了方便（少记一个密码），更重要的是安全性和一致性：
*   **集中管理**: 员工离职了，只要在公司 Google/Okta 账号里禁用，他瞬间就失去了所有内部系统的访问权限。
*   **多因素认证 (MFA)**: 你可以直接复用 Google/Azure AD 已经配置好的 MFA（短信、硬件Key）。

## 2. 免费版支持的 IdP

好消息是，Cloudflare Zero Trust 免费版支持几乎所有主流 IdP：
*   **One-time PIN (OTP)**: 默认开启。用户输入邮箱，收到验证码。最简单，无需额外配置。
*   **Google / Google Workspace**: 适合使用 Gmail 或 G Suite 的公司。
*   **GitHub**: 适合开发团队。
*   **Microsoft Entra ID (Azure AD)**: 适合传统企业。
*   **Facebook / LinkedIn**: 适合非企业用户认证。

## 3. 配置示例：GitHub

1.  **在 GitHub 创建 OAuth App**:
    *   Settings -> Developer settings -> OAuth Apps -> New OAuth App。
    *   **Homepage URL**: `https://<your-team>.cloudflareaccess.com`
    *   **Callback URL**: `https://<your-team>.cloudflareaccess.com/cdn-cgi/access/callback`
2.  **获取 Client ID 和 Secret**。
3.  **在 Cloudflare 配置**:
    *   Zero Trust Dashboard -> Settings -> Authentication -> Add new。
    *   选择 GitHub。
    *   填入 Client ID 和 Secret。
    *   (可选) 限制只能特定的 GitHub Organization 成员登录。

## 4. 登录体验

配置完成后，当用户访问你的应用时，Access 登录页会显示 "Login with GitHub" 按钮。

---

[下一节: 10.4 SCIM 身份同步](../10.4-scim/)
