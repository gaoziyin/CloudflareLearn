# 12.6 Email Routing

Cloudflare 不仅能处理 HTTP 请求，还能处理 **SMTP 邮件**。
你可以把发送给 `support@yourdomain.com` 的邮件拦截下来，触发一个 Worker。

## 1. 用途

*   **自动工单系统**: 收到邮件自动在 Notion/Jira 建 Ticket。
*   **邮件转发**: 将邮件内容解析后转发到 Slack/Telegram。
*   **临时邮箱**: 动态生成别名。

## 2. 代码示例

Email Worker 的入口不是 `fetch`，而是 `email`。

```javascript
export default {
  async email(message, env, ctx) {
    // message.from, message.to
    
    // 1. 转发给真实的 Gmail
    await message.forward("xx@gmail.com");
    
    // 2. 或者读取内容做处理 (注意: 读取 Stream 也会消耗资源)
    // const rawEmail = await new Response(message.raw).text();
    // await env.SLACK_WEBHOOK.fetch(...)
  }
}
```

启用前需要在 Dashboard -> Email -> Email Routing 中配置路由规则，将自定义地址绑定到这个 Worker。

---

[下一节: 12.7 Snippets & Rules](../12.7-snippets/)
