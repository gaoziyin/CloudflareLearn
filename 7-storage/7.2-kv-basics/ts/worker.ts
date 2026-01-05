interface Env {
    MY_KV: KVNamespace;
}

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        const url = new URL(request.url);
        const key = url.searchParams.get("key") || "default";

        // GET - 读取
        if (request.method === "GET") {
            const value = await env.MY_KV.get(key);
            if (!value) {
                return new Response("Key not found", { status: 404 });
            }
            return new Response(value);
        }

        // PUT - 写入
        if (request.method === "PUT") {
            const value = await request.text();
            await env.MY_KV.put(key, value);
            return new Response("Stored successfully");
        }

        // DELETE - 删除
        if (request.method === "DELETE") {
            await env.MY_KV.delete(key);
            return new Response("Deleted");
        }

        return new Response("Method not allowed", { status: 405 });
    }
};
