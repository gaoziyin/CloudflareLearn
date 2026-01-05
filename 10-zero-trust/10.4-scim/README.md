# 10.4 SCIM 身份同步 (System for Cross-domain Identity Management)

IdP 解决了“能登录”的问题，SCIM 解决了“**自动化管理**”的问题。

## 1. 痛点

如果没有 SCIM：
*   员工入职：IT 管理员需要在 Access 策略组里手动添加他的邮箱。
*   员工离职：即使他的 Okta 账号被禁用了，他在 Cloudflare Access Group 里的记录还在（虽然他无法登录了，但数据不干净）。
*   组变更：员工从“实习生”转正为“全职”，你在 Okta 改了组，但 Cloudflare 不知道，还得去 Cloudflare 再改一次。

## 2. SCIM 的作用

SCIM 是一条管道，让你的 IdP (Azure AD, Okta) 自动将用户信息和**组信息 (Groups)** 推送到 Cloudflare Zero Trust。

*   **自动同步**: 在 Okta 创建用户 -> Cloudflare 自动创建用户。
*   **组映射**: 在 Okta 将用户加入 "Devops" 组 -> Cloudflare 自动把该用户加入 Access 的 "Devops" 组。
*   **自动离职**: 在 Okta 删除用户 -> Cloudflare 自动吊销所有 Token，强制下线 WARP 客户端。

## 3. 配置流程 (以 Azure AD 为例)

1.  **Cloudflare 端**:
    *   Settings -> Authentication -> SCIM -> Generate Token。
2.  **Azure AD 端**:
    *   Enterprise Applications -> New Application -> Cloudflare Access。
    *   Provisioning -> Mode: Automatic。
    *   填入 Cloudflare 的 SCIM API URL 和 Token。
    *   Start Provisioning。

## 4. 使用同步的组

一旦配置好 SCIM，你在写 Access Policy 时就可以这样写：

*   **Action**: Allow
*   **Include**:
    *   Selector: **Access Group**
    *   Value: `Okta-Devops-Team` (这个组名是自动从 Okta 同步过来的)

这才是企业级自动化的终极形态。

---

[下一节: 10.5 Access 策略配置](../10.5-access-policies/)
