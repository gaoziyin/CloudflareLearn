interface Env {
    AI: Ai;
}

interface ChatMessage {
    role: "system" | "user" | "assistant";
    content: string;
}

interface ChatRequest {
    messages: ChatMessage[];
}

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        if (request.method !== "POST") {
            return new Response("POST needed", { status: 405 });
        }

        const body = await request.json<ChatRequest>();
        // body.messages: [{ role: "user", content: "..." }]

        const response = await env.AI.run(
            "@cf/meta/llama-3-8b-instruct",
            {
                messages: body.messages || [],
                stream: true // 开启流式响应
            }
        );

        // response 是一个 ReadableStream
        // 我们可以直接返回它，浏览器/客户端会自动处理 SSE
        return new Response(response, {
            headers: {
                "content-type": "text/event-stream",
                "access-control-allow-origin": "*"
            }
        });
    }
};
