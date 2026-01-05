export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        // 1. 插入数据 (Insert)
        if (url.pathname === "/insert") {
            const { text, id } = await request.json();

            // 生成 Embedding
            const { data } = await env.AI.run("@cf/baai/bge-base-en-v1.5", {
                text: [text] // 接受数组
            });
            const vector = data[0];

            // 插入到 Vectorize
            await env.VECTOR_DB.insert([
                {
                    id: id,
                    values: vector,
                    metadata: { text: text } // 顺便把原始文本存如元数据，方便取回
                }
            ]);

            return new Response("Inserted");
        }

        // 2. 搜索 (Search)
        if (url.pathname === "/search") {
            const query = url.searchParams.get("q");

            // 生成 Query 的向量
            const { data } = await env.AI.run("@cf/baai/bge-base-en-v1.5", {
                text: [query]
            });
            const queryVector = data[0];

            // 搜索最近的 3 个邻居
            const matches = await env.VECTOR_DB.query(queryVector, {
                topK: 3,
                returnMetadata: true
            });

            return Response.json(matches);
        }
    }
};
