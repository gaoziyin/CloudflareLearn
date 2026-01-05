# 10.13 日志与审计 (Logpush)

Enterprise 安全的关键在于 "Visibility" (可见性)。你需要知道谁在什么时候访问了什么。

## 1. Gateway Activity Logs

Gateway 会记录每一个 DNS 查询和 HTTP 请求。
*   **DNS Logs**: 域名、来源 IP、设备 ID、地理位置、是否被拦截。
*   **HTTP Logs**: 完整 URL、User Agent、请求方法、Response Code、文件上传大小。

## 2. Access Audit Logs

Access 会记录每一次身份验证事件。
*   谁登录了？(User Identity)
*   什么时候？
*   从哪个 IP？
*   是否成功？

## 3. Logpush 配置

不要把日志只留在 Cloudflare Dashboard 上 (默认只保留几周)。使用 **Logpush** 把日志实时推送到你自己的 SIEM (安全信息和事件管理系统)。

**支持的目标**:
*   Amazon S3 / Google Cloud Storage / Azure Blob Storage
*   Splunk
*   Datadog
*   Elasticsearch

**配置步骤**:
1.  Dashboard -> Logs -> Logpush。
2.  Select service: Gateway DNS。
3.  Select fields: 选择你需要的字段 (Timestamp, UserEmail, DeviceId...)。
4.  Configure destination: 填入 S3 Bucket URL。

---

[下一节: 10.14 实战：企业安全架构](../10.14-project-enterprise/)
