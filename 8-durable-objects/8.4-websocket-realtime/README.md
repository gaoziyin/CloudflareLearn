# 8.4 WebSocket 实时通信

Durable Objects 是构建实时应用的理想后端，因为它们可以将特定房间/组的所有连接汇聚到同一个实例中。

## 1. 原理

1.  **客户端** (Browser) 发起 WebSocket 连接。
2.  **Worker (Edge)** 接收连接，并将其升级 (Upgrade)。
3.  **Worker** 获取 DO 实例，并将 WebSocket 连接传递给 DO。
4.  **DO 实例** 接受连接，并将其保存在内存数组中。
5.  **广播**: 当 DO 收到某个用户的消息时，遍历内存中的所有连接，将消息发送给其他人。

```mermaid
sequenceDiagram
    participant C as 客户端
    participant W as Worker (Edge)
    participant D as Durable Object

    C->>W: Upgrade Request (WS)
    W->>D: Stub.fetch (Upgrade)
    D->>D: acceptWebSocket()
    D-->>W: 101 Switching Protocols
    W-->>C: 101 Switching Protocols
    
    Note right of D: TCP 连接建立完成<br>直接通信
    
    C->>D: 发送消息
    D->>D: 处理并广播
```

## 2. 核心 API

### 在 Worker 中
```javascript
// 1. 检查是否是升级请求
if (request.headers.get("Upgrade") !== "websocket") {
    return new Response("Expected Upgrade: websocket", { status: 426 });
}

// 2. 将请求转发给 DO，Cloudflare 会自动处理协议切换
return stub.fetch(request);
```

### 在 Durable Object 中
```javascript
export class ChatRoom {
  constructor(state, env) {
    this.state = state;
    // 我们可以用内存数组保存连接，但重启会丢失
    // 更高级的做法是使用 state.getWebSockets() (Hibernate API)
  }

  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Expected Websocket", { status: 426 });
    }

    // 1. 创建 WebSocket 对
    const [client, server] = Object.values(new WebSocketPair());

    // 2. 接受连接 (这是 DO 独有的 API)
    // 这将允许 DO 运行时自动处理 Ping/Pong 并保持连接活跃
    this.state.acceptWebSocket(server);

    // 3. 返回客户端 socket
    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }

  // 4. 处理 WebSocket 事件 (推荐使用新的 Hibernation API 处理方式)
  async webSocketMessage(ws, message) {
    // 广播给所有连接
    // getWebSockets() 是 DO 状态中保存的所有活跃连接
    const websockets = this.state.getWebSockets();
    for (const socket of websockets) {
        if (socket !== ws) { // 也可以选择发回给自己
             socket.send(message);
        }
    }
  }

  async webSocketClose(ws, code, reason, wasClean) {
    // 连接关闭时的清理逻辑
  }
}
```

## 3. Hibernation (自动休眠) API

新版 DO 支持 **WebSocket Hibernation**。这意味着当没有消息传输时，DO 会自动“休眠”以节省 CPU 费用，但 Socket 连接**依然保持**。当有新消息时，Cloudflare 会自动唤醒 DO 并调用 `webSocketMessage` 方法。

这就是为什么我们推荐使用 `this.state.acceptWebSocket(server)` 而不是手动添加 `server.addEventListener`。

---

[下一节: 8.5 Alarms API 定时器](../8.5-alarms-api/)
