# 5.18 练习：API 网关

## 练习 1：把鉴权变成可配置

要求：
- 把 `Bearer demo` 改为从 env 读取 `API_TOKEN`
- 缺失 env 时返回 500

---

## 练习 2：增加 route 级别限流

要求：
- `/api/aggregate` 更贵：限流更严格（例如一半配额）
- `/api/users` 与 `/api/orders` 用默认配额

---

## 练习 3：实现简单缓存

要求：
- 对 `/api/users` 做 1 秒 TTL 缓存
- 响应头包含 `x-cache: hit|miss`

---

## 练习 4：统一错误码表

要求：
- 未授权：`UNAUTHORIZED`
- 限流：`RATE_LIMITED`
- 上游超时：`UPSTREAM_TIMEOUT`
- 上游错误：`UPSTREAM_ERROR`

保证所有错误都返回 `{error, code, requestId}`

---

## 练习 5：思考题

- 为什么网关要回写 `x-request-id`？
- 为什么限流维度要避免高基数（比如用 userId）？
