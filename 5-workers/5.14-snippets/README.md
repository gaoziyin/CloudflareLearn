# 5.14 Snippets：用“小段代码”在边缘改写流量

本章目标：用最少概念理解 **Snippets 的价值与使用边界**，并通过一个本地模拟器把“请求进入 → Snippet 改写 → 回源 → Snippet 改写响应”的链路跑通。

> 注意：Cloudflare Snippets 是平台特性，本章示例用 Node 做“行为模拟”，重点在**思维方式与工程护栏**，而不是 100% 复刻控制台配置细节。

---

## 1. Snippets 是什么

你可以把 Snippets 理解成：
- 一段很短、很快的边缘代码
- 用来对流量做**局部改动**：
  - 加/删/改请求头
  - URL 重写（rewrite）
  - 统一加安全响应头
  - 对某些路径快速返回（拦截/重定向）

它的定位介于：
- “纯配置规则”（更简单，但表达力有限）
- “完整 Worker 应用”（更灵活，但更重）

---

## 2. 最小心智模型：两个钩子（onRequest / onResponse）

把一次请求想成 4 步：

1) 客户端请求到边缘
2) Snippet 处理请求（可改写/可直接返回）
3) 若没有直接返回，则回源获取响应
4) Snippet 处理响应（可加头/改 body/统一安全策略）

本章本地模拟器提供类似接口：

```js
export default {
  async onRequest(request, ctx) {
    // return Response 代表“直接返回，不回源”
    // return { request } 代表“改写后继续”
  },
  async onResponse(response, ctx) {
    return response;
  }
}
```

---

## 3. 什么时候用 Snippets

适合：
- 很小的改动、需要快速上线
- 低风险、可验证

典型场景：
- 对某些路径加 `Cache-Control` 或安全头
- 在回源前统一加鉴权头（只对特定路径）
- 简单的 URL rewrite：`/old` → `/new`
- 对探测器/爬虫快速返回 403 或 301

不适合：
- 复杂业务逻辑、复杂依赖
- 需要长期维护的大型系统（更适合完整 Worker）

---

## 4. 工程护栏（非常重要）

Snippets 的“短”与“快”意味着：
- 逻辑要尽量纯粹、可预测
- 不做慢 IO（或尽量少做）
- 不要把敏感信息写到日志里

建议：
- 对每个改动都加 `x-snippet` 标记头（便于排障）
- 对拦截/重定向输出结构化日志（但不泄露 token/cookie）

---

## 5. 本章示例（本地可跑）

- `examples/snippet-demo.mjs`
  - 演示：
    - URL rewrite
    - 请求头注入
    - 拦截敏感路径
    - 响应头注入

- `examples/local-sim.mjs`
  - 一键跑通：
    - 启动本地 origin
    - 通过“snippet runner”执行整条链路

运行：

```bash
node .\5-workers\5.14-snippets\examples\local-sim.mjs
```

---

## 图解：Snippets

### 图 1：请求链路中的位置

```mermaid
flowchart LR
  U[User] --> EDGE[Edge]
  EDGE --> SR[Snippet onRequest]
  SR -->|short circuit| RESP[Return response]
  SR -->|continue| ORI[Origin fetch]
  ORI --> SO[Snippet onResponse]
  SO --> OUT[Return to user]
```

### 图 2：onRequest 的三种结果

```mermaid
flowchart TD
  IN[Incoming request] --> A[Rewrite URL]
  IN --> B[Inject headers]
  IN --> C[Block or redirect]
  C --> R[Return Response]
  A --> NEXT[Continue to origin]
  B --> NEXT
```

### 图 3：可观测与排障

```mermaid
flowchart TD
  S[Snippet] --> H[Add x-snippet header]
  S --> L[Structured logs]
  L --> SAFE[No secrets in logs]
```

## 6. 小结

- Snippets 适合“边缘上的小改动”，快速、可控。
- 最小模型：请求进来先 `onRequest`，回源后再 `onResponse`。
- 真正的生产质量来自：最小权限、可观测、可回滚。
