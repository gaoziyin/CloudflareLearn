# 📝 练习作业 (Exercises)

由于 D1 的全球复制是自动管理的，本练习侧重于验证和理解。

## 练习 1: 指定主位置 (Locality)
1. 创建一个新的数据库，但这次明确指定**主节点**位置：
   `npx wrangler d1 create global-db --location wnam` (北美西部)
2. 思考：如果你的大部分客户在新加坡，应该把主节点设在哪里？

## 练习 2: 验证读取源 (Served By)
1. 编写一个 Worker，执行简单查询 `SELECT 1;`。
2. 打印 `d1.prepare(...).all()` 返回对象的 `meta` 字段。
3. 观察 `meta.served_by` (如果存在) 或 `meta.duration`。
4. 在 Cloudflare Dashboard -> D1 即可以看到"Read rows" 和 "Write rows" 的地理分布统计。

## 💡 挑战任务: 模拟 Session Consistency
假设你正在做一个论坛评论区。
1. 用户 A 提交了评论 (Write)。
2. 你返回了 `Success`。
3. 用户 A 立即回调获取评论列表 (Read)。
4. 如果没有 Session Consistency，用户可能会看不到刚才的评论（因为还没同步到副本）。
5. 查阅 Cloudflare 文档，了解 Worker 是如何自动处理这个问题的（默认开启）。尝试在本地模拟这种"写入后立即读取"的场景。
