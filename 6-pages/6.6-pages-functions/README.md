# 6.6 Pages Functions

Cloudflare Pages 不仅仅是静态网站托管。通过 **Pages Functions**，你可以轻松地为你的站点添加动态服务端逻辑，而无需维护独立的后端服务器。

## 1. 概念说明 (Concepts)

### 🧩 全栈开发 (Full-Stack)
Pages Functions 允许你在同一个 Git 仓库中同时编写前端和后端代码。
- **静态资源**: `index.html`, `style.css` (运行在浏览器)
- **Functions**: `functions/api/hello.js` (运行在 Cloudflare 边缘网络)

### ⏩ 基于文件系统的路由 (File-system Routing)
你不需要手动配置路由表。只需在 `functions` 目录下创建文件，Pages 会自动根据文件名生成 API 路由。
- `functions/helloworld.js` -> `/helloworld`
- `functions/api/users.js` -> `/api/users`
- `functions/posts/[id].js` -> `/posts/123` (动态路由)

### ⚡ 边缘计算 (Edge Computing)
Functions 本质上是构建在 Cloudflare Workers 之上的。这意味着你的后端代码会部署在全球与用户最近的数据中心，提供极低的延迟。

---

## 2. 技术原理 (Technical Principles)

### 📥 请求生命周期
当一个请求到达 Pages 项目时：
1. **静态资源优先**: 如果 URL 匹配静态文件（如 `/image.png`），直接返回文件。
2. **Functions 拦截**: 如果 URL 匹配不到静态文件，或者匹配了 `functions` 目录下的路由，请求会被 Functions 处理。
3. **Middleware (中间件)**: 支持名为 `_middleware.js` 的特殊文件，可以在请求处理前后执行逻辑（如身份验证、日志记录）。

### 🛠️ Handler 函数签名
每个 Function 模块需要导出一个 `onRequest` 函数（或 `onRequestGet`, `onRequestPost` 等）。

```javascript
export async function onRequest(context) {
  // context 包含 request, env, params, next 等对象
  // ...处理逻辑
  return new Response("Hello World");
}
```

---

## 3. 代码示范 (Code Examples)

### 3.1 基础 API
创建一个简单的 JSON API。
**文件**: `functions/api/time.js`

```javascript
/*
  访问地址: https://your-site.pages.dev/api/time
*/
export function onRequest(context) {
  const now = new Date();
  const data = {
    iso: now.toISOString(),
    timestamp: now.getTime(),
    message: "This is served from the edge!"
  };

  return new Response(JSON.stringify(data), {
    headers: { "content-type": "application/json" }
  });
}
```

### 3.2 处理不同的 HTTP 方法
如果你只想响应 POST 请求。
**文件**: `functions/api/submit.js`

```javascript
export async function onRequestPost({ request }) {
  // 解析 JSON 请求体
  const body = await request.json();
  
  return new Response(`Received: ${body.message}`);
}

// 可选：同时导出 GET 处理，否则 GET 请求将返回 405 Method Not Allowed
export function onRequestGet() {
  return new Response("Please use POST method");
}
```

### 3.3 动态路由与参数
**文件**: `functions/users/[id].js`

```javascript
/*
  匹配: /users/1, /users/admin, etc.
*/
export function onRequest(context) {
  // 通过 context.params 获取路径参数
  const userId = context.params.id;
  
  return new Response(`User Profile for ID: ${userId}`);
}
```

---

## 4. 流程图 (Flowchart)

### Functions 路由匹配逻辑

此图展示了请求如何在静态资源和 Functions 之间进行路由。

```mermaid
graph TD
    Request[🌐 HTTP 请求] --> Edge[☁️ Cloudflare Edge]
    
    Edge --> CheckStatic{是否存在静态文件?}
    
    CheckStatic --Yes--> Static[📂 返回静态资源<br/>(html, css, js, images)]
    
    CheckStatic --No--> CheckFunc{匹配 Functions 路由?}
    
    CheckFunc --Yes--> Middleware{存在 _middleware.js?}
    CheckFunc --No--> 404[❌ 返回 404 页面]
    
    Middleware --Yes--> ExecMiddle[执行中间件逻辑]
    ExecMiddle -->|next()| ExecFunc[🚀 执行目标 Function]
    Middleware --No--> ExecFunc
    
    ExecFunc --> Response[📦 返回动态响应]

    style Static fill:#9f9,stroke:#333
    style ExecFunc fill:#f96,stroke:#333
    style Middleware fill:#ff9,stroke:#333
```

### Functions 执行上下文 (Context)

展示 `onRequest(context)` 中 `context` 对象包含的内容。

```mermaid
classDiagram
    class Context {
        +Request request
        +Env env
        +Object params
        +Function next
        +Object data
        +waitUntil(promise)
    }
    
    class Env {
        +KV_NAMESPACE KV
        +D1_DATABASE DB
        +String API_KEY
    }
    
    class Request {
        +String url
        +String method
        +Headers headers
        +json()
        +text()
    }

    Context *-- Request : 包含
    Context *-- Env : 包含 (环境变量/绑定)
```

## 5. 总结 (Summary)

- **Pages Functions** 将 Serverless 能力无缝集成到 Pages 平台，实现了真正的全栈边缘应用开发。
- **文件系统路由** 极大地简化了 API 的定义过程。
- 利用边缘计算的优势，你的 API 响应速度将非常快。
- 无论是简单的表单提交、身份验证，还是复杂的 API 网关，Functions 都能胜任。

---

## 6. 教学理解 (Teaching Insights)

想象一下如果你开了一家餐厅（你的网站）。
- **静态资源** 就像是自助餐台上的食物，做好了放在那里，谁来都能直接拿走，速度最快。
- **Functions** 就像是后厨的厨师。当客人想点菜单上没有的菜，或者是需要现做的热菜（动态数据）时，就需要厨师（Function）根据客人的要求（Request）现场烹饪，然后端给客人（Response）。
Pages 最棒的地方在于，它把自助餐台和后厨放在了同一个店里（仓库），而且在全球各地开了无数分店（边缘节点），不管客人在哪，都能吃到最新鲜的食物。

---

[⬅️ 上一章: 自定义域名绑定](../6.5-custom-domain/README.md) | [下一章: 框架支持与全栈开发 ➡️](../6.7-frameworks/README.md)
