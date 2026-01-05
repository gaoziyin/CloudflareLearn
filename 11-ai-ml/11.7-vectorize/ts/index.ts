interface Env {
    AI: Ai;
    VECTOR_DB: VectorizeIndex;
}

interface InsertRequest {
    text: string;
    id: string;
}

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        const url = new URL(request.url);

        // 1. 插入数据 (Insert)
        if (url.pathname === "/insert") {
            const { text, id } = await request.json<InsertRequest>();

            // 生成 Embedding
            const response = await env.AI.run("@cf/baai/bge-base-en-v1.5", {
                text: [text] // 接受数组
            });
            const vector = response.data[0];

            // 插入到 Vectorize
            await env.VECTOR_DB.insert([
                {
                    id: id,
                    values: vector,
                    metadata: { text: text } // 顺便把原始文本存为元数据，方便取回
                }
            ]);

            return new Response("Inserted");
        }

        // 2. 搜索 (Search)
        if (url.pathname === "/search") {
            const query = url.searchParams.get("q");
            if (!query) {
                return new Response("Missing query parameter", { status: 400 });
            }

            // 生成 Query 的向量
            const response = await env.AI.run("@cf/baai/bge-base-en-v1.5", {
                text: [query]
            });
            const queryVector = response.data[0];

            // 搜索最近的 3 个邻居
            const matches = await env.VECTOR_DB.query(queryVector, {
                topK: 3,
                returnMetadata: true
            });

            return Response.json(matches);
        }

        return new Response("Not Found", { status: 404 });
    }
};
