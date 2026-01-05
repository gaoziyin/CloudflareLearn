// 这是一个简单的 Pages Function 示例
// 访问地址: /api/demo

export function onRequest(context) {
    const { request, env } = context;
    const url = new URL(request.url);

    const data = {
        message: "Hello from Pages Functions!",
        method: request.method,
        path: url.pathname,
        timestamp: Date.now()
    };

    return new Response(JSON.stringify(data, null, 2), {
        headers: {
            "content-type": "application/json;charset=UTF-8"
        }
    });
}
