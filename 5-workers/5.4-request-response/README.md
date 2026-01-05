# 5.4 请求与响应处理：把 Request 读明白，把 Response 写规范

> 目标：你能在 Worker 里正确处理 URL、headers、method、body（尤其是 JSON），并返回结构化的响应（状态码、JSON、错误信息、响应头）。本章同样提供本地模拟器，先把逻辑跑通。

## 1) Request 的 4 个关键维度

1. **URL**：路径、查询参数
2. **Method**：GET/POST/PUT/DELETE…
3. **Headers**：认证、内容类型、客户端信息
4. **Body**：JSON、表单、二进制（本章重点 JSON）

在 Worker 里，你常用：

- `new URL(request.url)`
- `request.method`
- `request.headers.get('...')`
- `await request.text()` / `await request.json()`

---

## 2) Response 该怎么写才“像 API”？

最小规范：

- 选对状态码：
  - 200 OK
  - 400 Bad Request（输入不合法）
  - 401/403（鉴权失败/拒绝）
  - 404 Not Found
  - 405 Method Not Allowed
  - 500 Internal Error
- 明确 `content-type`
- 输出一致的错误结构（例如 `{ error: "...", code: "..." }`）

---

## 3) JSON Body 的坑：不要盲目 `request.json()`

常见问题：

- body 太大（DoS 风险）
- content-type 不对（不是 JSON）
- JSON 解析失败

建议做法（本章示例）：

- 对 body 设定大小上限（例如 8KB）
- 检查 `content-type` 是否包含 `application/json`
- 捕获 JSON 解析异常，返回 400

---

## 4) 代码示范：`reqres-worker.mjs`

本章示例 Worker（见 `examples/reqres-worker.mjs`）提供路由：

- `GET /inspect`：返回请求的 method、path、query、部分 headers
- `POST /api/echo`：要求 JSON body，返回你提交的数据（带校验/错误处理）

本章同样提供本地模拟器：

- `examples/local-sim.js`

运行：

```bash
node .\5-workers\5.4-request-response\examples\local-sim.js
```

---

## 5) 快速对照：你应当能回答的问题

- 如何从 URL 取 query 参数？
- 如何读取某个 header？
- 如何安全解析 JSON body？
- 如何返回一致的错误 JSON？

---

## 图解：Request / Response

### 图 1：请求解析的顺序

```mermaid
flowchart TD
  R[Request] --> U[Parse URL]
  U --> M[Check method]
  M --> H[Read headers]
  H --> B{Has body?}
  B -->|no| ROUTE[Route handler]
  B -->|yes| CT[Check content-type]
  CT --> LIM[Apply size limit]
  LIM --> PARSE[Parse body]
  PARSE --> ROUTE
```

### 图 2：错误处理与状态码

```mermaid
flowchart TD
  IN[Input] --> V{Valid?}
  V -->|yes| OK[200 success]
  V -->|no| BAD[400 bad request]
  BAD --> ERR[Return error JSON]
```

### 图 3：示例路由

```mermaid
flowchart LR
  A[GET /inspect] --> R1[Return request summary]
  B[POST /api/echo] --> R2[Validate JSON and echo]
```

## 小结

- Request：URL/method/headers/body，先把输入读“对”。
- Response：状态码 + content-type + 结构一致的错误输出。
- JSON 处理要加护栏：content-type 检查 + body size limit + try/catch。
