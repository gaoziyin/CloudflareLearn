/**
 * R2 Bucket Worker Example
 * 
 * 1. 确保 wrangler.toml 中已配置 [[r2_buckets]]
 * 2. 绑定名称为: MY_BUCKET
 */

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const key = url.pathname.slice(1); // 去掉开头的 /

        // 首页提示
        if (!key) {
            return new Response("Usage: GET /key, PUT /key, DELETE /key");
        }

        switch (request.method) {
            case "PUT":
                // 直接将请求体写入 R2
                await env.MY_BUCKET.put(key, request.body, {
                    httpMetadata: {
                        contentType: request.headers.get("content-type") || "application/octet-stream"
                    }
                });
                return new Response(`Put ${key} successfully!`);

            case "GET":
                // 从 R2 获取对象
                const object = await env.MY_BUCKET.get(key);

                if (object === null) {
                    return new Response("Object Not Found", { status: 404 });
                }

                // 返回对象内容，记得带上 Content-Type 等头信息
                const headers = new Headers();
                object.writeHttpMetadata(headers);
                headers.set("etag", object.httpEtag);

                return new Response(object.body, {
                    headers,
                });

            case "DELETE":
                await env.MY_BUCKET.delete(key);
                return new Response("Deleted!");

            default:
                return new Response("Method Not Allowed", {
                    status: 405,
                    headers: { Allow: "PUT, GET, DELETE" },
                });
        }
    },
};
