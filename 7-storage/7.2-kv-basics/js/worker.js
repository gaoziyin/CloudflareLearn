/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run "npm run dev" in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run "npm run deploy" to publish your worker
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);

        // 示例 1: 读取
        if (url.pathname === "/read") {
            const value = await env.MY_STORE.get("demo-key");
            return new Response(`Value is: ${value || "null"}`);
        }

        // 示例 2: 写入
        if (url.pathname === "/write") {
            await env.MY_STORE.put("demo-key", "Hello from Worker! " + Date.now());
            return new Response("Wrote to KV!");
        }

        // 示例 3: 简单的访问计数器
        const countKey = "visit-count";
        let count = await env.MY_STORE.get(countKey);
        count = parseInt(count || "0") + 1;

        // 写入新值，并设置 60 秒过期，不仅实现了计数，还是一个临时缓存
        await env.MY_STORE.put(countKey, count.toString(), { expirationTtl: 60 });

        return new Response(`You are visitor #${count}`);
    },
};
