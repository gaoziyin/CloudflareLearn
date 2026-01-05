# 8.8 自动休眠 (Hibernate) 与生命周期

Cloudflare Durable Objects 采用按运行时间 (GB-Seconds) 计费。如果不活动，让它一直运行是浪费钱的。DO 会自动管理生命周期，但理解它对优化成本至关重要。

## 1. 生命周期状态

```mermaid
stateDiagram-v2
    [*] --> Created: 第一次请求
    Created --> Active: 处理请求 / WebSocket 消息
    Active --> Idle: 无请求 / 无活动 WebSocket
    Idle --> Hibernated: 闲置一段时间 (约 30s)
    Hibernated --> Active: 收到新请求 / 消息
    Hibernated --> Evicted: 长时间闲置 / 资源回收
    Evicted --> [*]: 彻底销毁
```

*   **Active**: 正在执行 JavaScript 代码。
*   **Idle**: JS 执行完毕，但在内存中等待新请求。
*   **Hibernated**: 内存中的对象仍然存在（如 WebSocket 连接），但 JS 环境暂停，**不计费**。
*   **Evicted (In-memory state lost)**: 实例被完全从内存中移除。下次访问会重新 `new MyDO()`。

## 2. WebSocket Hibernation API

这是 DO 最重要的成本优化功能。以前，为了维持 WebSocket 连接，DO 必须一直保持 Active 状态（计费）。现在，DO 可以**休眠**，而 WebSocket 连接由 Cloudflare 边缘节点代为维持。

只有当收到消息时，DO 才会被唤醒。

### 关键代码模式

```javascript
export class Chat {
    constructor(state, env) {
        this.state = state; // 必须保存 state
    }

    async fetch(request) {
        if (request.headers.get("Upgrade") === "websocket") {
            const pair = new WebSocketPair();
            // 使用 acceptWebSocket 让系统管理连接
            this.state.acceptWebSocket(pair[1]); 
            return new Response(null, { status: 101, webSocket: pair[0] });
        }
        return new Response("Not a websocket");
    }

    async webSocketMessage(ws, msg) {
        // 只有收到消息时才会运行这里 (计费开始)
        // 获取所有连接 (包含休眠中的)
        const allSockets = this.state.getWebSockets();
        for (const s of allSockets) {
            s.send(msg);
        }
        // 函数结束，DO 可以在几秒后再次休眠 (停止计费)
    }

    async webSocketClose(ws, code, reason, wasClean) {
        // 连接关闭时的回调
    }
}
```

## 3. 最佳实践

1.  **始终优先使用 Hibernation API** (`state.acceptWebSocket`) 而不是标准的 `addEventListener`。
2.  **不要依赖全局变量**：如果实例被 Evicted（回收），全局变量会重置。重要状态必须存入 `storage`。
3.  **利用 `blockConcurrencyWhile`**：在 DO 启动时 (`constructor`) 如果需要初始化数据，可以使用 `state.blockConcurrencyWhile(async () => { ... })` 确保初始化完成前不处理请求。

---

[下一节: 8.9 实战项目：实时聊天室](../8.9-project-chat/)
