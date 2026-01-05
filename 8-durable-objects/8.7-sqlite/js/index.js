export class GameLeaderboard {
    constructor(state, env) {
        this.sql = state.storage.sql;

        // 初始化表
        this.sql.exec(`
      CREATE TABLE IF NOT EXISTS scores (
        userId TEXT PRIMARY KEY,
        username TEXT,
        points INTEGER
      );
    `);
    }

    async fetch(request) {
        const url = new URL(request.url);

        if (url.pathname === "/update") {
            const { userId, username, points } = await request.json();

            // 更新分数 (同步执行，极快)
            this.sql.exec(`
        INSERT INTO scores (userId, username, points)
        VALUES (?, ?, ?)
        ON CONFLICT(userId) DO UPDATE SET points = points + ?
      `, userId, username, points, points);

            return new Response("Updated");
        }

        if (url.pathname === "/top10") {
            // 查询前10名
            const cursor = this.sql.exec(`
        SELECT username, points FROM scores 
        ORDER BY points DESC 
        LIMIT 10
      `);

            // Cursor 是迭代器，展平为数组
            return Response.json([...cursor]);
        }

        return new Response("Not Found", { status: 404 });
    }
}

export default {
    async fetch(request, env) {
        // 全球排行榜 (单例)
        const id = env.LEADERBOARD.idFromName("global");
        return env.LEADERBOARD.get(id).fetch(request);
    }
}
