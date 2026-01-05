# 5.11 练习：Cron Triggers

## 练习 1：自定义 run key 粒度

当前示例用“按分钟”做 run key。

要求：
- 改成按“cron 粒度”生成 run key
  - 例如 `0 * * * *`（整点）用 `YYYY-MM-DDTHH:00Z`
  - 例如 `*/5 * * * *` 用 `YYYY-MM-DDTHH:mmZ`（分钟）

提示：先做一个“最小可行”的规则：
- 如果 minute 字段是单个数字（如 `0`），粒度按小时
- 否则按分钟

---

## 练习 2：为任务增加失败重试友好的日志

要求：
- 每次任务执行输出结构化日志对象（JSON stringify）：
  - `runKey`
  - `cron`
  - `scheduledTime`
  - `result`（ok 或 error）

---

## 练习 3：实现一个“限时任务”

要求：
- 在 scheduled 里模拟一个耗时任务
- 若执行超过 200ms，标记为超时并返回错误

提示：用 `AbortController` 或 `Promise.race`。

---

## 练习 4：实现“最多并发 1 个”保护（可选）

要求：
- 如果上一次 scheduled 还没完成，本次直接跳过
- 输出 `SKIP_BUSY`

提示：这需要一个持久锁；本地演示可以用内存变量，但要理解生产中要用 Durable Objects 或其他一致性存储。

---

## 练习 5：思考题

- 为什么定时任务更需要幂等，而不是“我保证只触发一次”？
- 如果你用 KV 去重，会遇到什么一致性问题？怎么规避？
