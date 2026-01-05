# 8.2 第一个 Durable Object

本节将指导你从零开始创建一个简单的 **Counter (计数器)** Durable Object。这个计数器可以即使在服务器重启后也能记住它的数值。

## 1. 准备工作

确保你的 `wrangler.toml` 文件中启用了 Durable Objects 绑定。

> **注意**: 使用 Durable Objects 需要 Cloudflare Workers 付费订阅 (Workers Paid Plan)。

## 2. 代码结构

我们需要两个主要部分：
1.  **Worker (Stub)**: 接收外部 HTTP 请求，并将其转发给 Durable Object。
2.  **Durable Object Class**: 实际的逻辑类，包含状态存储和处理方法。

### 📄 wrangler.toml 配置

```toml
name = "my-first-do"
main = "src/index.js"
compatibility_date = "2024-01-01"

# 定义 Durable Object 绑定
[[durable_objects.bindings]]
name = "COUNTER"        # 在 Worker 代码中引用的变量名 (env.COUNTER)
class_name = "Counter"  # 导出的类名
```

### 📄 src/index.js (Worker)

这是入口点。它负责生成 ID 并获取 DO 的“存根 (Stub)”。

```javascript
// Worker 入口
export default {
    async fetch(request, env) {
        // 1. 获取 ID
        // 这里我们使用 'idFromName' 根据名字生成 ID。
        // 名字相同 -> ID 相同 -> 访问同一个实例。
        // 适合：单例模式，或者基于用户名的实例 (env.COUNTER.idFromName(username))
        const id = env.COUNTER.idFromName("global-counter");

        // 2. 获取 Stub (存根)
        // Stub 是一个客户端对象，用于与远程 DO 实例通信
        const stub = env.COUNTER.get(id);

        // 3. 向 DO 发送请求
        // 这里的 request 会被转发给 DO 类的 fetch 方法
        return await stub.fetch(request);
    }
};

// 导出 Durable Object 类，以便 Cloudflare 知道它在哪里
export { Counter } from "./counter";
```

### 📄 src/counter.js (Durable Object)

这是实际的业务逻辑。

```javascript
export class Counter {
    constructor(state, env) {
        // state 包含了 storage API，用于持久化数据
        this.storage = state.storage;
    }

    // 所有的逻辑都在 fetch 方法中处理
    async fetch(request) {
        const url = new URL(request.url);

        // 从磁盘读取当前值，如果不存在则默认为 0
        let value = (await this.storage.get("value")) || 0;

        switch (url.pathname) {
            case "/increment":
                value++;
                break;
            case "/decrement":
                value--;
                break;
            case "/":
                // 只是读取，什么都不做
                break;
            default:
                return new Response("Not found", { status: 404 });
        }

        // 将新值写回磁盘 (持久化)
        // 这一步是非常快的，通常在几毫秒内完成
        await this.storage.put("value", value);

        return new Response(value.toString());
    }
}
```

## 3. 部署与测试

1.  **部署**:
    ```bash
    npx wrangler deploy
    ```
    *Wrangler 会提示你是否创建命名空间，选择 "Yes"。*

2.  **测试**:
    访问部署后的 URL:
    *   `https://<your-worker>.workers.dev/` -> 返回当前值 (例如 0)
    *   `https://<your-worker>.workers.dev/increment` -> 返回 1
    *   `https://<your-worker>.workers.dev/increment` -> 返回 2
    *   即使你重新部署代码，或者过几天再来访问，这个数字依然会保留！

## 4. 关键点回顾

*   `env.COUNTER.idFromName(string)`: 根据字符串生成 ID。字符串一样，ID 就一样。
*   `env.COUNTER.newUniqueId()`: 生成一个全新的、随机的 ID。
*   `stub.fetch(request)`: 看起来像普通的 fetch，但实际上是 RPC 调用，通过 Cloudflare 内部网络路由到 DO 实例。
*   `state.storage`: 你的持久化硬盘，读写速度极快。

---

[下一节: 8.3 状态持久化与存储 API](../8.3-storage-api/)
