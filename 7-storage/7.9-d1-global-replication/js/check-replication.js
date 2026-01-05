/**
 * D1 Replication Check Worker
 * 
 * 展示如何通过查询元数据 (meta) 来观察查询性能。
 * 虽然不能直接看到 "Replica ID"，但极低的延迟通常意味着命中了本地副本。
 */

export default {
    async fetch(request, env) {
        const start = performance.now();

        // 执行一个只读查询
        const { results, meta } = await env.DB.prepare(
            "SELECT * FROM products LIMIT 5"
        ).all();

        const end = performance.now();
        const workerDuration = end - start;

        return Response.json({
            data: results,
            debug: {
                // 数据库内部执行时间 (毫秒)
                db_duration: meta.duration,
                // Worker 往返数据库的总耗时
                total_duration: workerDuration,
                // 教学说明：
                // 如果 total_duration 非常接近 db_duration (且都很小)，
                // 说明 Worker 和 Database 物理距离很近 -> 命中了本地副本！
                served_by_replica: workerDuration < 50 // 经验值：小于 50ms 通常意味着本地读取
            }
        });
    },
};
