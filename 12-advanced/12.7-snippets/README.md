# 12.7 Snippets & Rules

有时候，部署一个完整的 Worker 显得杀鸡用牛刀了。比如你只想根据 Cookie 修改一个 Request Header，或者进行简单的 URL 重写。

## 1. Rulesets (规则集)

Rules 是静态的配置。Dashboard -> Rules。
*   **Page Rules**: 旧版。
*   **Transform Rules**: 它可以修改 Header, Query, Path。例如：`Set-Cookie: flavor=test` when `Country eq UK`.
*   **Redirect Rules**: 301/302 重定向。
*   **Origin Rules**: 决定回源到哪个服务器，或者修改回源端口。

## 2. Snippets (代码片段)

**Snippets** 是 Rules 的升级版。它允许你写一小段 JavaScript 代码，作为 Rule 的 Action 执行。
它比 Worker 更轻量，因为它是作为 Cloudflare 核心管道的一部分执行的，而不是并在独立的 Isolate 中（冷启动更少，开销更低）。

```javascript
// Snippet 示例：根据 User Agent 注入 Header
if (request.headers.get("User-Agent").includes("Mobile")) {
  request.headers.set("X-Device-Type", "Mobile");
}
```

目前 Snippets 还在逐步推出中，主要用于替代复杂的 Nginx/VCL 配置。

---

[下一节: 12.8 Trace & 可观测性](../12.8-trace/)
