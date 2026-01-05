# 12.8 Trace & 可观测性

Cloudflare 的网络非常庞大，当请求出错时，你可能不知道是 WAF 拦截了，还是 Worker 报错了，或者是源站挂了。

## 1. `cf-ray` ID

每个经过 Cloudflare 的请求都有一个唯一的 Header: `cf-ray: 8e4123abcde...`。
当你找客服或在 Dashboard 查日志时，这个 ID 是关键凭证。

## 2. Trace 调试工具

访问 `https://<你的域名>/cdn-cgi/trace` 可以看到非常有用的调试信息：
*   `fl=`: 经过了哪个具体的边缘节点 (e.g., `US-LAX`).
*   `ip=`: 你的真实 IP。
*   `colo=`: 边缘节点代号。

## 3. Worker Tail (实时日志)

在本地开发时 `console.log` 会打印在终端。但在生产环境呢？
使用 `wrangler tail`:
```bash
npx wrangler tail my-worker
```
这会类似 Linux 的 `tail -f` 一样，实时流式输出生产环境 Worker 的 console 日志到你的本地终端。调试线上 Bug 神器。

---

[下一节: 12.9 实战项目：终极应用](../12.9-project-ultimate/)
