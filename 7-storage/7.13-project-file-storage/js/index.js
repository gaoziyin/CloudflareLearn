/**
 * API Worker (Producer)
 */
export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        // 1. Upload Route
        if (request.method === "POST" && url.pathname === "/upload") {
            try {
                const formData = await request.formData();
                const file = formData.get("file");
                if (!file) return new Response("No file", { status: 400 });

                const id = crypto.randomUUID();

                // 1. Save to R2
                await env.MY_BUCKET.put(id, file);

                // 2. Save metadata to D1
                await env.DB.prepare(
                    "INSERT INTO files (id, filename, size, status) VALUES (?, ?, ?, 'pending')"
                ).bind(id, file.name, file.size).run();

                // 3. Trigger async processing
                await env.MY_QUEUE.send({ fileId: id });

                return Response.json({ id, status: "queued" });
            } catch (e) {
                return new Response(e.message, { status: 500 });
            }
        }

        // 2. List Route
        if (request.method === "GET" && url.pathname === "/files") {
            const { results } = await env.DB.prepare(
                "SELECT * FROM files ORDER BY created_at DESC LIMIT 20"
            ).all();
            return Response.json(results);
        }

        return new Response("Not Found", { status: 404 });
    },

    // Consumer Logic (Combined in same worker for simplicity)
    async queue(batch, env) {
        for (const msg of batch.messages) {
            console.log("Processing file:", msg.body.fileId);

            // Simulate processing time
            await new Promise(resolve => setTimeout(resolve, 500));

            // Update D1
            await env.DB.prepare(
                "UPDATE files SET status = 'processed' WHERE id = ?"
            ).bind(msg.body.fileId).run();

            msg.ack();
        }
    }
};
