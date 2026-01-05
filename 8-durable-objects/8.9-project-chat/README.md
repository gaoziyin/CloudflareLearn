# 8.9 实战项目：实时聊天室 (Global Chat)

本节我们将综合运用 Module 8 学到的知识，构建一个基于 Durable Objects 的全球实时聊天室。

## 1. 功能需求

*   **多房间支持**: 用户可以进入不同的 URL 路径 (如 `/room/tech`, `/room/random`) 进入不同房间。
*   **实时消息**: 消息秒级送达所有房间内用户。
*   **历史记录**: 刚进入房间的用户可以看到最近 50 条历史消息 (存储在 storage 中)。
*   **用户计数**: 实时显示当前房间在线人数。

## 2. 架构设计

*   **Worker**: 负责路由请求，解析房间 ID，升级 WebSocket。
*   **Durable Object (ChatRoom)**:
    *   管理 WebSocket 连接 (使用 Hibernation API)。
    *   存储历史消息 (使用 storage API)。
    *   处理消息广播。

## 3. 核心代码解析

### Worker (Endpoint)

Worker 主要做一件事：根据 URL 生成房间 ID。
我们使用 `idFromName(roomName)`，这样所有访问 `/room/A` 的人都会得到同一个 ID，进而连接到同一个 DO 实例。

### Durable Object (Logic)

1.  `fetch()`: 处理 WebSocket 升级 (Upgrade)。
2.  `webSocketMessage()`:
    *   接收用户消息 `{ text: "Hello", user: "Gao" }`。
    *   加上时间戳。
    *   保存到 `storage` (作为一个数组，只保留最后 50 条)。
    *   广播给房间内所有人。
3.  `webSocketClose()`:
    *   广播 "用户离开" 消息。

## 4. 运行与测试

1.  **部署**: `npx wrangler deploy`
2.  **客户端测试**:
    你需要一个简单的 HTML 页面来作为客户端。
    ```html
    <script>
      let ws = new WebSocket("wss://your-worker.dev/room/test");
      ws.onmessage = (event) => console.log("收到:", event.data);
      ws.send(JSON.stringify({ user: "Me", text: "Hi!" }));
    </script>
    ```

## 5. 项目代码
请查看同级目录下的 `src/` 文件夹获取完整源码。

---
**恭喜你完成了 Module 8 的学习！**
你现在已经掌握了 Cloudflare 平台最复杂但也最强大的有状态计算能力。
