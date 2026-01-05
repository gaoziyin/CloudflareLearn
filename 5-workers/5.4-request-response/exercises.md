# 5.4 练习：请求与响应处理

## 一、选择题（单选）

1) 从请求 URL 获取查询参数，最常用的写法是：
- A. `request.query.name`
- B. `new URL(request.url).searchParams.get('name')`
- C. `request.params.name`
- D. `request.body.name`

2) 当请求 body 不是合法 JSON 时，合理的返回是：
- A. 200
- B. 301
- C. 400
- D. 500

答案：1-B；2-C

---

## 二、动手题：跑本章模拟器

运行：

```bash
node .\5-workers\5.4-request-response\examples\local-sim.js
```

回答：

1) `GET /inspect?name=alice` 返回的 JSON 里有哪些字段？
2) `POST /api/echo` 在以下场景分别返回什么？
   - 缺少 `content-type: application/json`
   - JSON 语法错误
   - body 超过大小限制

---

## 三、改造题（必做）

在 `reqres-worker.mjs` 增加一个路由：

- `GET /api/header?key=...` → 返回请求头里该 key 的值（JSON）

要求：

- key 为空或过长（> 50）返回 400
- 读取 header 时大小写不敏感

---

## 四、思考题（可选）

1) 为什么要限制 body 大小？它在边缘入口有什么意义？
2) 你会如何设计错误码体系（`code` 字段）来方便前端/运维排错？
