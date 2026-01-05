# 5.16 练习：Workers Observability

## 练习 1：为每条请求生成 traceId

要求：
- 若请求带 `x-trace-id`，沿用
- 否则生成新的 traceId
- 响应头回写 `x-trace-id`

---

## 练习 2：把错误按类型计数

要求：
- 让 `/error?type=upstream` 计入 `worker_errors_total{type="upstream"}`
- 让 `/error?type=bad_request` 计入 `worker_errors_total{type="bad_request"}`

提示：type 是低基数字段，适合做 label。

---

## 练习 3：为慢请求打点

要求：
- 当请求耗时 > 200ms，计数 `slow_requests_total{route}`
- 只用 `route` 做 label

---

## 练习 4：实现 1% trace 采样

要求：
- 只有 1% 请求记录详细 span（日志里打印 span）
- 其余请求只记录指标

---

## 练习 5：思考题

- 为什么 requestId/traceId 不适合作为指标 label？
- 如果指标显示 `/api/foo` 延迟升高，你下一步会用哪些日志/追踪字段定位？
