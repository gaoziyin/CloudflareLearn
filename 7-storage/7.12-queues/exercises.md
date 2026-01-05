# 📝 练习作业 (Exercises)

本章练习将模拟一个真实的"异步写入"场景。

## 练习 1: 创建队列与 Producer
1. 运行 `npx wrangler queues create practice-queue`。
2. 创建一个 Producer Worker (`producer.js`)。
3. 在 `wrangler.toml` 中配置 `[[queues.producers]]`。
4. 编写代码，接收 POST 请求中的 `{"email": "..."}`，并将其发送到队列。

## 练习 2: 创建 Consumer
1. 创建一个 Consumer Worker (`consumer.js`)。
2. 在 `wrangler.toml` 中配置 `[[queues.consumers]]`。
3. 编写 `async queue(batch, env)` 函数，简单的 `console.log` 打印收到的 Email。
4. **关键点**: 启动 `npx wrangler tail` 查看实时日志。
5. 触发 Producer，观察 Consumer 几秒后打印出日志。

## 练习 3: 模拟失败重试 (Retry)
1. 修改 Consumer 代码，让它故意抛出错误：`throw new Error("Simulated Failure")`。
2. 发送一条消息。
3. 观察日志：Cloudflare 会自动重试这次交付（通常你会看到多条错误日志）。
4. *思考*: 如果这条消息是"扣款请求"，重试会导致重复扣款吗？如何保证**幂等性 (Idempotency)**？

## 💡 挑战任务: 批处理性能测试
1. 修改 Consumer 的 `max_batch_size` 为 100。
2. 写一个脚本，并发向 Producer 发送 500 个请求。
3. 观察 Consumer 的日志：它是一条一条打印，还是一次性打印出 100 条？
4. 尝试计算这种批处理方式对比单次处理的吞吐量提升。
