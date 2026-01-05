# 5.15 练习：调试与日志

## 练习 1：把所有日志都带上 requestId

要求：
- 不论成功/失败/慢请求，每条日志都必须包含 `requestId`。
- 响应头必须包含 `x-request-id`。

---

## 练习 2：加上 log level 与采样

要求：
- `info`：正常路径关键节点
- `warn`：可恢复问题（例如输入不合法）
- `error`：异常/不可恢复

可选：实现 10% 的 debug 采样（仅在 `Math.random() < 0.1` 时输出更详细日志）。

---

## 练习 3：脱敏更多字段

要求：
- 除了 `authorization/cookie/set-cookie`，再把 `x-api-key` 脱敏。
- 对 URL query 中的 `token` 与 `key` 参数做脱敏（例如替换为 `***`）。

---

## 练习 4：实现统一错误码表

要求：
- 输入错误：`BAD_REQUEST`
- 上游错误：`UPSTREAM_ERROR`
- 未知错误：`INTERNAL_ERROR`

让 `/error` 返回 `INTERNAL_ERROR`。

---

## 练习 5：思考题

- 为什么日志要结构化？为什么要脱敏？
- 如果没有 requestId，你排查一次慢请求会遇到什么困难？
