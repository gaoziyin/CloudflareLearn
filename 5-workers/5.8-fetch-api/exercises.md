# 5.8 练习：Fetch API

## 一、选择题（单选）

1) Worker 里调用上游最关键的保护措施是：
- A. 给所有响应加 `server` 头
- B. 只用 GET 不用 POST
- C. 设置超时（AbortController）并做错误处理
- D. 把上游响应原样透出

2) 多个上游并发聚合常用：
- A. `Promise.all()`
- B. `setInterval()`
- C. `JSON.stringify()`
- D. `Math.random()`

答案：1-C；2-A

---

## 二、动手题：跑本章模拟器

运行：

```bash
node .\5-workers\5.8-fetch-api\examples\local-sim.js
```

回答：

1) `/api/proxy` 的响应里有哪些字段？它是否包含上游的 `upstream` 信息？

2) `/api/parallel` 为什么比串行请求更快？从“等待时间”角度解释。

3) `/api/timeout` 返回了什么状态码？它表达的语义是什么？

---

## 三、改造题（必做）

在 `fetch-worker.mjs` 新增路由：

- `GET /api/add-header`：调用上游 `/hello`，并额外加一个请求头 `x-demo: 1`

要求：

- 上游服务能在响应里回显这个 header（你需要改 upstream-server.js）
- Worker 把回显结果一起返回

---

## 四、思考题（可选）

1) 为什么不建议把上游的 500 错误原样透出给客户端？
2) 如果上游经常慢，你除了“超时”还能做哪些改造？列 5 条（缓存、降级、熔断、重试策略、限流等）。
