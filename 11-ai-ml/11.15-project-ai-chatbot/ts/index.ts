interface Env {
    AI: Ai;
    VECTOR_DB: VectorizeIndex;
}

interface UploadRequest {
    text: string;
}

interface ChatRequest {
    message: string;
}

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        const url = new URL(request.url);

        // --- 1. 知识录入接口 ---
        if (url.pathname === "/admin/upload" && request.method === "POST") {
            const { text } = await request.json<UploadRequest>();

            // Generate Embedding
            const response = await env.AI.run("@cf/baai/bge-base-en-v1.5", {
                text: [text]
            });

            // Insert into Vector DB
            await env.VECTOR_DB.insert([
                {
                    id: crypto.randomUUID(),
                    values: response.data[0],
                    metadata: { text: text }
                }
            ]);

            return new Response("Indexed");
        }

        // --- 2. 聊天接口 (RAG) ---
        if (url.pathname === "/chat" && request.method === "POST") {
            const { message } = await request.json<ChatRequest>();

            // A. Embed User Question
            const embedResponse = await env.AI.run("@cf/baai/bge-base-en-v1.5", {
                text: [message]
            });

            // B. Retrieve Context
            const matches = await env.VECTOR_DB.query(embedResponse.data[0], {
                topK: 3,
                returnMetadata: true
            });

            const context = matches.matches
                .map((m: any) => m.metadata.text)
                .join("\n");

            // C. Generate Answer with Context
            const systemPrompt = `你是一个助手。使用以下上下文回答用户问题。如果不知道，请说不知道。\n\n上下文:\n${context}`;

            const llmResponse = await env.AI.run("@cf/meta/llama-3-8b-instruct", {
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: message }
                ],
                stream: true
            });

            return new Response(llmResponse, {
                headers: { "content-type": "text/event-stream" }
            });
        }

        return new Response("Not Found", { status: 404 });
    }
};
