# 10.2 Cloudflare Access

Cloudflare Access 是 Zero Trust 的核心组件。它充当所有应用的**反向代理**和**身份验证网关**。

## 1. 工作流程

当用户访问受保护的应用 (如 `wiki.example.com`) 时：

1.  **拦截**: 请求首先到达 Cloudflare 边缘节点。
2.  **验证**: Cloudflare 检查用户是否有有效的 Token (JWT)。
    *   如果没有，重定向到 **Cloudflare Access Login Page**。
    *   用户选择身份提供商 (如 Google, GitHub) 进行登录。
3.  **检查策略**: 登录成功后，Cloudflare 检查该用户是否符合访问策略 (Rules)。
4.  **放行**: 如果符合，Cloudflare 生成一个签名的 JWT (Cf-Access-Jwt-Assertion)，并将请求转发给源服务器。

## 2. 配置步骤

### 第一步：设置 Application
1.  进入 Zero Trust Dashboard -> Access -> Applications。
2.  点击 **Add an application** -> **Self-hosted**。
3.  填写信息：
    *   **Application name**: Wiki
    *   **Session Duration**: 24小时 (多久需要重新登录)
    *   **Domain**: `wiki.example.com` (这个域名需要在你的 Cloudflare 账户下)

### 第二步：配置 Policy (谁能访问？)
1.  **Rule name**: Employees Only
2.  **Action**: Allow
3.  **Include**:
    *   Selector: **Emails Ending In**
    *   Value: `@yourcompany.com`

### 第三步：连接源服务器
*   如果源服务器有公网 IP，直接填 IP。
*   **推荐**: 使用 Cloudflare Tunnel (无需公网 IP)，我们将在 10.6 节详细介绍。

## 3. 应用类型

Access 不仅能保护 Web 应用，还能保护：
*   **SaaS 应用**: 作为 SaaS 的 SSO 提供商。
*   **SSH/RDP**: 配合 `cloudflared` 客户端，在浏览器渲染终端，或者通过命令行连接。
*   **VNC/SMB**: 任何 TCP 流量。

---

[下一节: 10.3 身份源集成 (IdP)](../10.3-identity-providers/)
