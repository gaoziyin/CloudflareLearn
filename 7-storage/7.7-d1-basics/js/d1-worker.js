export default {
    async fetch(request, env) {
        const { pathname } = new URL(request.url);

        // 1. 获取所有商品
        if (pathname === "/api/products") {
            const { results } = await env.DB.prepare(
                "SELECT * FROM products ORDER BY price DESC"
            ).all();
            return Response.json(results);
        }

        // 2. 添加新商品 (POST)
        if (pathname === "/api/products" && request.method === "POST") {
            const { name, price, stock } = await request.json();

            const info = await env.DB.prepare(
                "INSERT INTO products (name, price, stock) VALUES (?, ?, ?)"
            )
                .bind(name, price, stock)
                .run();

            return Response.json({ success: true, created: info });
        }

        // 3. 简单的搜索 (查询参数绑定)
        if (pathname === "/api/search") {
            const url = new URL(request.url);
            const query = url.searchParams.get("q");
            // 这里的 ? 是占位符，避免 SQL 注入
            const { results } = await env.DB.prepare(
                "SELECT * FROM products WHERE name LIKE ?"
            )
                .bind(`%${query}%`)
                .all();
            return Response.json(results);
        }

        return new Response("Not Found", { status: 404 });
    },
};
