/**
 * Consumer Worker
 * 
 * 职责：从队列批量拉取消息，慢慢处理。
 */
export default {
    async queue(batch, env) {
        console.log(`[Batch] Received ${batch.messages.length} messages`);

        // 批量处理的好处：比如我们可以把这 10 条消息拼成一个 SQL，只连一次数据库
        const logsToInsert = [];

        for (const msg of batch.messages) {
            console.log(`[Msg ${msg.id}] Processing:`, msg.body);

            logsToInsert.push(msg.body);

            // 显式确认消息已处理（虽然默认不报错就会自动确认，但显式确认是个好习惯）
            msg.ack();
        }

        // TODO: await env.DB.batch(logsToInsert...)
    },
};
