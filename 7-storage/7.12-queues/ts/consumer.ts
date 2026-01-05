interface Env {
    // 可能需要绑定其他资源，如 D1, R2 等
}

interface QueueMessage<T = unknown> {
    id: string;
    timestamp: number;
    body: T;
}

/**
 * Consumer Worker
 * 
 * 职责：从队列中批量处理消息（后台异步）。
 */
export default {
    async queue(batch: MessageBatch, env: Env): Promise<void> {
        // batch.messages 包含一批消息
        console.log(`Processing ${batch.messages.length} messages`);

        for (const message of batch.messages) {
            try {
                const data = message.body as QueueMessage;

                // 执行实际的业务逻辑
                // 例如：发送邮件、写入数据库、调用第三方 API 等
                console.log(`Processing message ${data.id} with payload:`, data.body);

                // 模拟处理耗时
                await new Promise((resolve) => setTimeout(resolve, 100));

                // 确认消息已处理
                message.ack();

            } catch (e) {
                const error = e as Error;
                console.error("Error processing message:", error.message);
                // 如果不调用 ack()，消息会重新进入队列
                message.retry();
            }
        }
    },
};
