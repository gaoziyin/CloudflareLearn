// 这是一个 Gateway Worker 的示例
// 它负责处理请求、验证身份，然后将繁重的计算任务转发给 Python 容器

export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        // 1. 简单的路由分发
        if (url.pathname.startsWith("/api/ai")) {

            // 可以在这里添加鉴权逻辑
            // const token = request.headers.get("Authorization");
            // if (!validate(token)) ...

            // 2. 这里的 'AI_SERVICE' 是指向 Python 容器的 Service Binding
            // 不需要构建完整的 https://... URL，只需要提供 Request 对象
            // Cloudflare 会自动走内部 RPC 通道
            try {
                const response = await env.AI_SERVICE.fetch(request);
                return response;
            } catch (e) {
                return new Response(`Container Error: ${e.message}`, { status: 500 });
            }
        }

        // 其他请求由 Worker 自己处理
        return new Response("Hello from Gateway Worker!");
    }
};
