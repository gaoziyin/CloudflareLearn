export class ChatRoom {
    constructor(state, env) {
        this.state = state;
        this.storage = state.storage;
    }

    async fetch(request) {
        const url = new URL(request.url);

        // 1. WebSocket 升级请求
        if (request.headers.get("Upgrade") === "websocket") {
            const pair = new WebSocketPair();
            const [client, server] = Object.values(pair);

            // 使用 Hibernation API 托管连接
            // 第三个参数是 attachment，可以绑定一些元数据到这个 socket (比如用户名)
            // 这里我们在 query param 中传递用户名 ?user=Alice
            const username = url.searchParams.get("user") || "Anonymous";

            this.state.acceptWebSocket(server, [username]);

            return new Response(null, { status: 101, webSocket: client });
        }

        return new Response("Expected Websocket", { status: 426 });
    }

    async webSocketMessage(ws, message) {
        // 1. 解析消息
        let data;
        try {
            data = JSON.parse(message);
        } catch {
            // 如果不是 JSON，封装一下
            data = { text: message };
        }

        // 获取发送者的用户名 (从 attachment 获取)
        const username = ws.deserializeAttachment()[0];

        const fullMessage = {
            id: crypto.randomUUID(),
            user: username,
            text: data.text,
            timestamp: Date.now()
        };

        // 2. 只有收到消息才从磁盘读取历史，并追加
        // 为了性能，实际上可以加上内存缓存层，这里为了演示简化为直接写磁盘
        let history = (await this.storage.get("history")) || [];
        history.push(fullMessage);
        if (history.length > 50) history.shift(); // 只保留 50 条
        await this.storage.put("history", history);

        // 3. 广播
        const responseStr = JSON.stringify(fullMessage);
        for (const socket of this.state.getWebSockets()) {
            try {
                socket.send(responseStr);
            } catch (e) { }
        }
    }

    async webSocketClose(ws, code) {
        // 可以在这里广播用户离开的消息
    }
}
