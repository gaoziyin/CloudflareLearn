# 9.4 use Service Bindings 编排容器

容器虽然强大，但通过公共互联网 (HTTP) 调用它们会带来不必要的延迟和安全风险。Cloudflare 提供了 **Service Bindings**，让你的 Worker 可以直接、内部、高效地调用容器。

## 1. 架构模式

**最佳实践**: 使用标准 Worker 作为“网关 (Gateway)”，容器作为“后端服务 (Backend Service)”。

```mermaid
graph LR
    User[用户] --> |HTTP| Worker[Standard Worker <br> (鉴权、缓存、路由)]
    Worker --> |Service Binding <br> (内部 RPC)| Container[Container Worker <br> (Python/Go 逻辑)]
    Container --> |返回结果| Worker
    Worker --> |返回响应| User
```

**优点**:
1.  **安全性**: 容器不需要暴露公网路由 (Routes)，只允许特定的 Worker 调用。
2.  **性能**: 调用走内部光纤网络，不经过公共互联网。
3.  **解耦**: 可以在 Worker 层做鉴权、Durable Objects 协调，把容器纯粹当作计算节点。

## 2. 配置步骤

### 1. 配置容器 (Backend)
确保容器的 `wrangler.toml` 没有配置 `routes`，或者只配置了内部可访问的名称。

```toml
# container-backend/wrangler.toml
name = "my-python-backend"
# ...其他配置
```

### 2. 配置 Worker (Frontend)
在 Worker 的 `wrangler.toml` 中添加绑定。

```toml
# worker-gateway/wrangler.toml
name = "my-gateway"
main = "src/index.js"

[[services]]
binding = "PYTHON_API" # 代码中使用的变量名
service = "my-python-backend" # 容器的服务名
```

## 3. 代码调用

在 Worker 代码中，调用容器就像调用另一个 Fetch API 一样简单。

```javascript
// Worker 代码
export default {
  async fetch(request, env) {
    // 1. 进行鉴权 (容器里就不用写鉴权逻辑了)
    if (!isAuthenticated(request)) {
        return new Response("Unauthorized", { status: 401 });
    }

    // 2. 将请求转发给容器
    // 使用 Service Binding 无需完整的 URL，只需路径
    let response = await env.PYTHON_API.fetch(request);
    
    // 3. 处理响应 (例如添加 CORS 头)
    let newResponse = new Response(response.body, response);
    newResponse.headers.set("Access-Control-Allow-Origin", "*");
    
    return newResponse;
  }
};
```

---

[下一节: 9.5 资源配置与优化](../9.5-resources-config/)
