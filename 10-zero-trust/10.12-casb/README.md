# 10.12 CASB 云访问安全代理 (Cloud Access Security Broker)

Gateway 是防**数据传输** (Data in Motion)，而 CASB 是防**数据存储** (Data at Rest) 的配置错误。

## 1. 扫描 SaaS 配置 API

CASB 连接到你的 SaaS 提供商 (GitHub, Google Workspace, AWS, Salesforce) 的 API，扫描潜在的安全隐患。

## 2. 常见发现 (Findings)

*   **GitHub**:
    *   这个仓库是 Public 的，但里面包含了 `AWS_SECRET_KEY`。
    *   某个外部协作者 (Outside Collaborator) 拥有 Admin 权限。
    *   未开启 Branch Protection。

*   **Google Drive**:
    *   这个财务报表文件被设置为 "Anyone with the link can view" (公开分享)。

*   **AWS S3**:
    *   S3 Bucket 允许公开读写。

## 3. 集成方式 (API-based)

CASB 不通过代理流量工作，它是通过 OAuth 授权直接访问 SaaS API。

1.  Dashboard -> CASB -> Integrations -> Add。
2.  选择 GitHub。
3.  授权 Cloudflare 读取你的 GitHub Organization。
4.  等待几分钟，查看扫描报告。

---

[下一节: 10.13 日志与审计](../10.13-logs-audit/)
