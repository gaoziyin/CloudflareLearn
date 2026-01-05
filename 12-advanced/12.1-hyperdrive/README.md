# 12.1 Hyperdrive 数据库加速

## 1. 痛点：Serverless 的数据库连接延迟

想象一下：
*   你的用户在 **悉尼**。
*   你的 Worker 运行在 **悉尼** 的边缘节点 (很快)。
*   但你的主数据库 (Postgres) 托管在 **美国东部** (AWS us-east-1)。

每次 Worker 查询数据库，都要跨越太平洋跑个来回 (Round Trip)，延迟高达 200ms+。如果一个请求需要查 5 次数据库，用户就要等 1 秒。

## 2. Hyperdrive 是什么?

Hyperdrive 是一个智能的数据库连接池和缓存代理，部署在 Cloudflare 的全球骨干网上。

它做两件事：
1.  **连接池 (Connection Pooling)**: 维护与源数据库的长连接，避免每次请求都进行昂贵的 TCP/TLS 握手。
2.  **选择性缓存 (Read Caching)**: 自动缓存 `SELECT` 查询的结果。

**效果**: 将 200ms 的查询变成了 < 10ms (如果命中缓存)。

## 3. 配置方法

1.  **创建 Hyperdrive**:
    ```bash
    npx wrangler hyperdrive create my-config --connection-string="postgres://user:pass@host:5432/db"
    ```
2.  **获取 ID** 并添加到 `wrangler.toml`:
    ```toml
    [[hyperdrive]]
    binding = "HYPERDRIVE"
    id = "cdb123..."
    ```
3.  **代码修改**:
    你不需要改 SQL 语句。只需要把数据库连接字符串替换为 Hyperdrive 提供的本地连接串。

    ```javascript
    import { Client } from 'pg';

    export default {
      async fetch(request, env) {
        // 使用 Hyperdrive 的 connectionString，而不是原始的数据库 URL
        const client = new Client({ connectionString: env.HYPERDRIVE.connectionString });
        await client.connect();
        
        // 这一步看起来像是在查远程数据库，实际上可能直接从悉尼的 Hyperdrive 缓存返回
        const result = await client.query('SELECT * FROM products');
        
        return Response.json(result.rows);
      }
    };
    ```

---

[下一节: 12.2 Pub/Sub (MQTT)](../12.2-pubsub/)
