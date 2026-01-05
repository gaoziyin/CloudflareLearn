interface Env {
    MY_QUEUE: Queue;
}

interface QueueMessage {
    id: string;
    payload: unknown;
    timestamp: number;
}

/**
 * Producer Worker
 * 
 * 职责：接收 HTTP 请求，快速响应，将任务扔进队列。
 */
export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        if (request.method !== "POST") {
            return new Response("Method Not Allowed", { status: 405 });
        }

        try {
            const body = await request.json();

            // 1. 发送消息到队列
            const message: QueueMessage = {
                id: crypto.randomUUID(),
                payload: body,
                timestamp: Date.now()
            };

            await env.MY_QUEUE.send(message);

            // 2. 立即返回成功，不需要等待 Consumer 处理
            return new Response("Accepted", { status: 202 });

        } catch (e) {
            const error = e as Error;
            return new Response("Error: " + error.message, { status: 500 });
        }
    },
};
