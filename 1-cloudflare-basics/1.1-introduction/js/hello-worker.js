/**
 * 1.1 简单 Cloudflare Worker 示例
 * 这是一个最基础的 Worker，用于理解边缘计算概念
 */

export default {
    /**
     * 主入口函数 - 处理所有到达边缘节点的请求
     * @param {Request} request - 传入的 HTTP 请求
     * @param {Object} env - 环境变量和绑定
     * @param {Object} ctx - 执行上下文
     */
    async fetch(request, env, ctx) {
        // 获取请求信息
        const url = new URL(request.url);
        const cf = request.cf; // Cloudflare 特有的请求属性

        // 构建响应信息
        const info = {
            message: "🌍 欢迎来到 Cloudflare 边缘节点!",
            edge: {
                description: "此响应来自距离您最近的 Cloudflare 边缘服务器",
                colo: cf?.colo || "未知",         // 数据中心代码
                country: cf?.country || "未知",    // 用户所在国家
                city: cf?.city || "未知",          // 用户所在城市
            },
            request: {
                method: request.method,
                path: url.pathname,
                userAgent: request.headers.get("User-Agent"),
            },
            timestamp: new Date().toISOString(),
        };

        // 返回 JSON 响应
        return new Response(JSON.stringify(info, null, 2), {
            headers: {
                "Content-Type": "application/json;charset=UTF-8",
                "X-Powered-By": "Cloudflare Workers",
                // 自定义头，标识这是边缘响应
                "X-Edge-Location": cf?.colo || "unknown",
            },
        });
    },
};

/*
 * 预期输出示例:
 * 
 * {
 *   "message": "🌍 欢迎来到 Cloudflare 边缘节点!",
 *   "edge": {
 *     "description": "此响应来自距离您最近的 Cloudflare 边缘服务器",
 *     "colo": "HKG",
 *     "country": "HK",
 *     "city": "Hong Kong"
 *   },
 *   "request": {
 *     "method": "GET",
 *     "path": "/",
 *     "userAgent": "Mozilla/5.0 ..."
 *   },
 *   "timestamp": "2026-01-03T03:00:00.000Z"
 * }
 */
