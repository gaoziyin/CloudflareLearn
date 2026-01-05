export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        // --- 1. 知识录入接口 ---
        if (url.pathname === "/admin/upload" && request.method === "POST") {
            const { text } = await request.json();

            // Generate Embedding
            const { data } = await env.AI.run("@cf/baai/bge-base-en-v1.5", {
                text: [text]
            });

            // Insert into Vector DB
            await env.VECTOR_DB.insert([
                {
                    id: crypto.randomUUID(),
                    values: data[0],
                    metadata: { text: text }
                }
            ]);

            return new Response("Indexed");
        }

        // --- 2. 聊天接口 (RAG) ---
        if (url.pathname === "/chat" && request.method === "POST") {
            const { message } = await request.json();

            // A. Embed User Question
            const { data } = await env.AI.run("@cf/baai/bge-base-en-v1.5", {
                text: [message]
            });

            // B. Retrieve Context
            const matches = await env.VECTOR_DB.query(data[0], {
                topK: 3,
                returnMetadata: true
            });

            const context = matches.matches.map(m => m.metadata.text).join("\n");

            // C. Generate Answer with Context
            const systemPrompt = `You are a helpful assistant. Use the following context to answer the user's question. If you don't know, say so.\n\nContext:\n${context}`;

            const response = await env.AI.run("@cf/meta/llama-3-8b-instruct", {
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: message }
                ],
                stream: true
            });

            return new Response(response, {
                headers: { "content-type": "text/event-stream" }
            });
        }

        return new Response("Not Found", { status: 404 });
    }
}
