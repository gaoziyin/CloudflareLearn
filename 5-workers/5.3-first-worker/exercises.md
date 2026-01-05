# 5.3 练习：第一个 Worker

## 一、选择题（单选）

1) Worker 的核心接口是：
- A. `handle(req, res)`
- B. `fetch(request, env, ctx) => Response`
- C. `main()`
- D. `lambda(event)`

2) 返回 JSON 响应最关键的响应头是：
- A. `server`
- B. `content-type: application/json`
- C. `etag`
- D. `x-powered-by`

答案：1-B；2-B

---

## 二、动手题：本地模拟运行

运行：

```bash
node .\5-workers\5.3-first-worker\examples\local-sim.js
```

回答：

1) 哪个请求会返回 400？它的输入条件是什么？
2) `x-worker-demo` 这个头在教学上用来表达什么？

---

## 三、改造题（必做）

在 `hello-worker.mjs` 增加一个路由：

- `GET /api/headers` → 返回请求头中 `user-agent` 与 `accept`（JSON）

要求：

- 如果请求头不存在，用空字符串

---

## 四、思考题（可选）

1) 为什么在边缘做参数校验/路由能减少源站压力？
2) 如果要把这个 Worker 变成 API 网关，你还会加哪些能力？（列 4 条即可）
