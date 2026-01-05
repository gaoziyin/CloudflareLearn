export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        // 1. [Security] Turnstile 验证
        if (url.pathname === "/api/join-room") {
            // ... 验证 token ...
        }

        // 2. [Real-time] 获取 Pub/Sub 连接凭证
        if (url.pathname === "/api/mqtt-auth") {
            // ... 生成 JWT 让前端连接 MQTT ...
            return Response.json({ endpoint: "wss://...", token: "..." });
        }

        // 3. [AI] 生成贴图
        if (url.pathname === "/api/generate-sticker") {
            const { prompt } = await request.json();
            const image = await env.AI.run("@cf/stabilityai/stable-diffusion-xl-base-1.0", { prompt });
            return new Response(image, { headers: { "content-type": "image/png" } });
        }

        // 4. [Data] 读取房间数据 (加速访问)
        if (url.pathname.startsWith("/api/room")) {
            // 使用 D1
            const room = await env.DB.prepare("SELECT * FROM rooms WHERE id = ?").bind(1).first();
            return Response.json(room);
        }

        return new Response("Ultimate App API Ready");
    }
};
