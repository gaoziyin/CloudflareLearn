interface Env {
    CHAT: DurableObjectNamespace;
}

export class ChatRoom {
    private state: DurableObjectState;

    constructor(state: DurableObjectState, env: Record<string, unknown>) {
        this.state = state;
    }

    async fetch(request: Request): Promise<Response> {
        if (request.headers.get("Upgrade") !== "websocket") {
            return new Response("Expected websocket", { status: 426 });
        }

        const pair = new WebSocketPair();
        const [client, server] = Object.values(pair);

        // 使用 Hibernation API 接受连接
        // 这样系统会自动管理连接，支持 DO 休眠
        this.state.acceptWebSocket(server);

        return new Response(null, {
            status: 101,
            webSocket: client,
        });
    }

    async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
        // 当收到消息时，DO 被唤醒
        // 获取所有当前连接的 WebSocket
        const websockets = this.state.getWebSockets();

        // 广播消息
        websockets.forEach((socket) => {
            try {
                socket.send(`Broadcast: ${message}`);
            } catch (e) {
                // 处理发送失败的情况
                console.error(e);
            }
        });
    }

    async webSocketClose(
        ws: WebSocket,
        code: number,
        reason: string,
        wasClean: boolean
    ): Promise<void> {
        console.log("Client disconnected");
    }
}

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        // 简单路由：所有人都进同一个房间 "lobby"
        const id = env.CHAT.idFromName("lobby");
        const stub = env.CHAT.get(id);
        return stub.fetch(request);
    }
};

export { ChatRoom };
