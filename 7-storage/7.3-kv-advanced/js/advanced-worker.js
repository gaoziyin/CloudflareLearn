export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        // 1. 写入带 Metadata 的数据
        if (url.pathname === "/init") {
            await env.MY_STORE.put("user:101", "User Data 101", {
                metadata: { role: "admin", active: true }
            });
            await env.MY_STORE.put("user:102", "User Data 102", {
                metadata: { role: "guest", active: false }
            });
            await env.MY_STORE.put("user:103", "User Data 103", {
                metadata: { role: "user", active: true }
            });
            return new Response("Initialized data with metadata");
        }

        // 2. 利用 Metadata 快速筛选 (无需读取 Value)
        if (url.pathname === "/actives") {
            const list = await env.MY_STORE.list({ prefix: "user:" });
            const activeUsers = [];

            for (const key of list.keys) {
                // key.metadata 已经包含了我们存进去的 JSON
                if (key.metadata && key.metadata.active === true) {
                    activeUsers.push(key.name);
                }
            }

            return new Response(JSON.stringify(activeUsers));
        }

        return new Response("Use /init or /actives");
    }
};
