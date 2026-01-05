export default {
    async fetch(request, env) {
        if (request.method !== "POST") {
            return new Response("Method Not Allowed", { status: 405 });
        }

        const { prompt } = await request.json();

        // 1. 检查缓存 (使用 KV)
        // 假设 prompt 是唯一的 cache key
        const cachedImage = await env.IMAGE_CACHE.get(prompt, "arrayBuffer");
        if (cachedImage) {
            console.log("Cache Hit!");
            return new Response(cachedImage, {
                headers: { "Content-Type": "image/png" }
            });
        }

        console.log("Cache Miss. Calling Container...");

        // 2. 调用 Container (Microservice)
        // 注意：我们通过 HTTP 将 prompt 传给容器
        // Service Binding 的 fetch 就像普通的 fetch
        const containerReq = new Request("http://backend/generate", {
            method: "POST",
            body: JSON.stringify({ prompt }),
            headers: { "Content-Type": "application/json" }
        });

        const response = await env.AI_BACKEND.fetch(containerReq);

        if (!response.ok) {
            return new Response("Generation Failed", { status: 500 });
        }

        // 3. 写入缓存
        const imageBuffer = await response.arrayBuffer();
        // 缓存 1 小时
        await env.IMAGE_CACHE.put(prompt, imageBuffer, { expirationTtl: 3600 });

        return new Response(imageBuffer, {
            headers: { "Content-Type": "image/png" }
        });
    }
}
