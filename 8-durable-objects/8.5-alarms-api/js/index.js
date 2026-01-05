export class BatchProcessor {
    constructor(state, env) {
        this.state = state;
        this.storage = state.storage;
        this.env = env;
    }

    async fetch(request) {
        let url = new URL(request.url);
        if (url.pathname === "/log") {
            const data = await request.text();
            // 在内存中缓冲日志
            let logs = (await this.storage.get("logs")) || [];
            logs.push(data);
            await this.storage.put("logs", logs);

            // 如果没有活跃的 Alarm，设置一个 10 秒后触发
            let currentAlarm = await this.storage.getAlarm();
            if (currentAlarm == null) {
                console.log("Setting alarm for 10 seconds...");
                await this.storage.setAlarm(Date.now() + 10 * 1000);
            }

            return new Response("Logged");
        }
        return new Response("OK");
    }

    // 系统会自动调用这个方法
    async alarm() {
        console.log("Alarm triggered! Processing batch...");

        // 获取缓冲的日志
        let logs = (await this.storage.get("logs")) || [];

        // 模拟批量发送到后端/S3
        if (logs.length > 0) {
            console.log(`Uploading ${logs.length} logs to S3...`);
            // await uploadToS3(logs);

            // 清空缓冲区
            await this.storage.delete("logs");
        }
    }
}

export default {
    async fetch(request, env) {
        const id = env.BATCH_PROCESSOR.idFromName("logger");
        return env.BATCH_PROCESSOR.get(id).fetch(request);
    }
}
