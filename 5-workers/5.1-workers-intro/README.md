# 5.1 Workers 概念与架构：把“代码”部署到离用户最近的边缘

> 目标：用最小心智模型理解 Cloudflare Workers 是什么、怎么跑、适合做什么；并能写出一个最小的 `fetch` 处理逻辑。你不需要先掌握所有 API，只要抓住“请求进来 → 代码在边缘执行 → 返回响应”。

## 1) Workers 是什么？一句话

**Workers = 在 Cloudflare 边缘节点上执行的 JavaScript/TypeScript（也支持其他语言编译产物）的请求处理程序。**

你可以把它想成：

- 不用管服务器、不用部署 VM
- 代码跟着 Cloudflare 全球网络跑
- 每个请求都能在离用户很近的地方执行你的逻辑

---

## 2) 为什么需要 Workers？它解决什么问题？

传统架构：

- 用户 → 你的源站（可能很远）
- 动态逻辑都在源站跑

常见痛点：

- 延迟高：跨地域请求慢
- 扩容难：突发流量下源站扛不住
- 安全与治理：在入口处做鉴权/限流/清洗更划算

Workers 的价值：

- **把“入口逻辑”前移到边缘**：鉴权、路由、A/B、缓存、重写、灰度、聚合等
- **减少源站压力**：边缘直接响应一部分请求，或做智能分流

---

## 3) 最小心智模型：一次请求会发生什么？

1. 用户发起 HTTP 请求
2. 请求到达 Cloudflare 的边缘节点
3. Workers 代码执行 `fetch(request, env, ctx)`
4. 返回 `Response` 给用户（也可以 `fetch()` 到源站/第三方再组装）

你可以把它理解成一个可插拔的“边缘网关函数”。

---

## 4) Worker 代码长什么样？（最小可运行形态）

Worker 常见写法（模块语法）：

```js
export default {
  async fetch(request, env, ctx) {
    return new Response('Hello from the edge', {
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  },
};
```

核心点：

- `request`：请求对象（URL、headers、method、body）
- `env`：环境变量/绑定（KV、R2、D1、Durable Objects、Secrets 等）
- `ctx`：请求上下文（例如延迟任务）

这一章先记住：**你只要能处理 request 并返回 response 就能工作**。

---

## 5) Workers 与传统 Serverless 有什么不同？

你不需要纠结术语，抓住差异即可：

- Workers 的“执行位置”更靠近用户（边缘）
- 更适合做**入口层**：路由/鉴权/缓存/变更请求与响应
- 很多场景下，它不需要像传统 serverless 那样起一个“完整服务器进程”

---

## 6) 典型用例（从简单到高级）

- 静态/动态混合：边缘返回 HTML（或拼接 API 结果）
- API 网关：统一鉴权、签名校验、限流、日志
- 请求改写：重写路径、增删 header、灰度分流
- 边缘缓存：对可缓存的响应加速
- 保护源站：只允许来自 Cloudflare 的流量，Workers 做入口控制

---

## 7) 代码示范：本章示例脚本能做什么？

为了在本地也能“看见 Workers 的思路”，本章提供一个 Node.js 演示脚本：

- 提供一个 `handleRequest()`（像 Worker 的 `fetch` 一样处理请求）
- 用本地 HTTP server 接收请求，然后交给 `handleRequest()`
- 展示三个常见能力：
  - 路由（`/`、`/api/time`）
  - header 注入（添加 `x-edge-demo`）
  - 简单缓存（内存缓存，用于理解边缘缓存概念）

运行：

```bash
node .\5-workers\5.1-workers-intro\examples\worker-intro-demo.js --port 8787
```

然后访问：

- `http://localhost:8787/`
- `http://localhost:8787/api/time`

---

## 8) 常见误区

- Workers ≠ “只能写脚本改 header”：它可以做完整的请求处理与上游聚合（当然要注意资源与延迟）
- Workers ≠ “一定替代源站”：更常见是作为入口层、网关层
- 先别纠结 KV/R2/D1：这些绑定在后续章节再系统学

---

## 图解：Workers 概念与架构

### 图 1：请求在边缘被处理

```mermaid
flowchart LR
  U[User] --> E[Cloudflare Edge]
  E --> W[Worker fetch handler]
  W -->|optional| O[Origin / Upstream API]
  O --> W
  W --> E
  E --> U
```

### 图 2：把入口逻辑前移

```mermaid
flowchart TD
  R[Request] --> A[Auth / Validate]
  A --> RL[Rate limit / Bot checks]
  RL --> RW[Rewrite / Route]
  RW --> C{Cacheable?}
  C -->|yes| HIT[Edge cache hit]
  C -->|no| UP[Fetch origin/upstream]
  HIT --> RESP[Response]
  UP --> RESP
```

### 图 3：最小代码心智模型

```mermaid
flowchart TD
  REQ[Incoming request] --> F[fetch handler]
  F --> RES[Return Response]
```

## 小结

- Workers 的本质是：在边缘执行的 `fetch(request)` 处理逻辑。
- 价值在于：入口前移、降低延迟、减少源站压力、统一安全与治理。
- 本章先练“请求进来怎么处理”，下一章再学开发工具链（Wrangler）。
