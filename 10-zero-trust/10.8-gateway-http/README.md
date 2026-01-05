# 10.8 Secure Web Gateway: HTTP 策略

DNS 过滤只能看域名，通过了 DNS 检查不代表内容安全。**HTTP 策略** 会进行更深层的 **L7 (应用层)** 检查和过滤。

## 1. 功能特性

*   **URL 完整路径过滤**: 可以放行 `google.com` 但拦截 `google.com/drive`。
*   **文件类型拦截**: 允许下载 PDF，但禁止下载 `.exe` 或 `.zip`。
*   **病毒扫描 (Anti-virus)**: 实时扫描下载的文件，拦截恶意软件。
*   **租户控制 (Tenant Control)**: 允许登录*公司*的 Gmail，但禁止登录*个人*的 Gmail (通过添加 HTTP Header)。

## 2. 远程浏览器隔离 (Remote Browser Isolation - RBI)

这是 Zero Trust 的黑科技。

有些网站既不是恶意的，也不是完全可信的（例如未分类的新闻站）。直接拦截会影响工作，直接放行又有风险。
**RBI** 会在一个远程的 Cloudflare 容器中加载网页，然后只把**像素流 (Pixels)** 画到用户的浏览器上。

*   **真正的物理隔离**: 网页上的恶意 JS 代码、漏洞利用脚本虽然执行了，但由于是在远程沙箱里执行，根本接触不到员工的电脑内核。

### 配置 RBI 策略

*   **Traffic**: `New & Uncategorized Domains`
*   **Action**: **Isolate**

## 3. HTTPS 解密

为了检查 HTTP 内容（如病毒扫描），Gateway 需要解密 HTTPS 流量（中间人/MITM）。
这需要你在员工设备上安装 Cloudflare 的根证书 (Root CA)。WARP 客户端通常会自动处理这个。

---

[下一节: 10.9 WARP 客户端部署](../10.9-warp-client/)
