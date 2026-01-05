# 5.3 第一个 Worker 应用：从“Hello”到可调试的最小 API

> 目标：写出一个最小 Worker（路由 + JSON 返回 + Header），并在本地用 Node 做一次“模拟请求”验证逻辑。等你 5.2 的 Wrangler 环境修好后，再用 `wrangler dev/deploy` 跑同一份 Worker。

## 1) 先把 Worker 想成一个函数

Worker 的核心就是：

- 输入：`Request`
- 输出：`Response`

你写的 `fetch(request, env, ctx)` 就是你业务逻辑的入口。

---

## 2) 第一个 Worker：3 个能力就够了

本章示例 Worker（见 `examples/hello-worker.mjs`）包含：

- 路由
  - `GET /` → 文本欢迎页
  - `GET /api/hello?name=...` → JSON
- 返回标准响应头
  - `content-type`
  - 自定义 `x-worker-demo`
- 基础输入校验
  - `name` 最大 50 字符，超出返回 400

---

## 3) 先本地验证：不用 Wrangler 也能跑通

由于你当前环境里 `npm/npx` 可能暂时不可用，本章提供一个 Node 本地模拟器：

- `examples/local-sim.js`

它会：

1. 动态加载 `hello-worker.mjs`
2. 构造几条 `Request`
3. 调用 `worker.fetch()`
4. 打印状态码/响应头/响应体

运行：

```bash
node .\5-workers\5.3-first-worker\examples\local-sim.js
```

你会看到类似：

- `GET /` → 200
- `GET /api/hello?name=alice` → 200 + JSON
- `GET /api/hello?name=...超长` → 400

---

## 4) Wrangler 环境 OK 后怎么跑（可选）

当你把 `npm/npx` 修好后：

```bash
cd .\5-workers\5.3-first-worker
npx wrangler dev
```

你可以把本章的 `examples/hello-worker.mjs` 作为 Worker 入口（后续我们在 5.2/5.3 的基础上再规范化项目结构）。

---

## 5) 常见问题

- 为什么本章示例是 `.mjs`？
  - 为了用 ESM（与 Workers 模块写法一致），并且让 Node 能直接 `import()`。
- Node 里能直接用 `Request/Response` 吗？
  - 现代 Node 版本提供了 Fetch API（本章用它来做模拟请求）。

---

## 图解：第一个 Worker

### 图 1：最小请求处理路径

```mermaid
flowchart LR
  U[User] --> E[Edge]
  E --> W[Worker fetch]
  W --> E
  E --> U
```

### 图 2：路由分发（示例）

```mermaid
flowchart TD
  R[Request] --> P{Path?}
  P -->|/| HOME[Return text]
  P -->|/api/hello| API[Validate name]
  API --> OK[Return JSON]
  API --> BAD[Return 400]
  P -->|other| NF[Return 404]
```

### 图 3：本地模拟器在做什么

```mermaid
flowchart LR
  A[Node local-sim] --> B[Import worker module]
  B --> C[Create Request objects]
  C --> D[Call worker.fetch]
  D --> E[Print status/headers/body]
```

## 小结

- 第一个 Worker 不需要复杂：路由 + JSON + 校验 + 响应头就是最小可用形态。
- 先在本地用模拟器验证“逻辑正确”，再用 Wrangler 做真实 dev/deploy。
