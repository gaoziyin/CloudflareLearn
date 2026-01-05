import { ChatRoom } from "./chat";

export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        // 简单的路由逻辑
        // /room/:roomName -> 连接到特定房间
        // /api/room/:roomName/history -> 获取历史记录 (HTTP API)

        const pathParts = url.pathname.split('/');
        // pathParts[1] is 'room' or 'api'

        if (pathParts[1] === "room") {
            const roomName = pathParts[2] || "default";
            const id = env.CHAT_ROOM.idFromName(roomName);
            const stub = env.CHAT_ROOM.get(id);
            return stub.fetch(request);
        }

        return new Response("Usage: /room/<room-name>", { status: 404 });
    }
};

export { ChatRoom };
