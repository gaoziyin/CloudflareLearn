# 7.7 D1 数据库入门

**Cloudflare D1** 是 Cloudflare 推出的首个 Serverless SQL 数据库。它基于 **SQLite** 构建，运行在 Cloudflare 的全球边缘网络上。

## 1. 概念说明 (Concepts)

### 🧩 Serverless SQL
- D1 让你无需配置服务器、无需管理集群，直接使用标准的 SQL 语句读写数据。
- 就像 Cloudflare Workers 重新定义了计算，D1 重新定义了数据库。

### 🔋 基于 SQLite (Powered by SQLite)
- D1 的底层引擎是 SQLite，这意味着它非常轻量、快速，且兼容大多数你熟悉的 SQL 语法。
- 与传统 SQLite（单文件）不同，D1 是建立在 Cloudflare 分布式存储层之上的，能够自动备份和恢复。

### 🌐 全球分布与读复制 (Global Distribution & Read Replication)
- **主节点 (Primary)**: 每个数据库有一个主节点负责写入，位于离用户最近的区域。
- **只读副本 (Read Replicas)**: D1 会自动在全球创建只读副本。当 Worker 发起查询时，会就近读取副本，实现毫秒级响应。

---

## 2. 技术原理 (Technical Principles)

### Bindings (绑定)
和 KV、R2 一样，D1 也通过 **Bindings** 与 Workers 连接。
- 在 Worker 代码中，你操作的是一个 `D1Database` 对象。
- 这个对象代理了底层的 SQL 执行请求。

### 事务 (Transactions)
D1 支持 ACID 事务。你可以使用 `db.batch()` 批量执行语句，或者在未来的 API 中使用更复杂的事务控制。

---

## 3. 操作流程 (Operation Flow)

### 3.1 创建数据库
**CLI 方式 (推荐)**:
```bash
npx wrangler d1 create my-db
```
这会输出 `database_id`，一定要记下来。

### 3.2 配置 Wrangler
在 `wrangler.toml` 中添加：

```toml
[[d1_databases]]
binding = "DB" # Worker 代码中使用的变量名
database_name = "my-db"
database_id = "xxxx-xxxx-xxxx" # 刚才生成的 ID
```

### 3.3 初始化表结构 (Schema)
创建一个 `.sql` 文件（如 `schema.sql`）：
```sql
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE,
  name TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
**执行初始化**:
```bash
# 本地测试环境
npx wrangler d1 execute my-db --local --file=./schema.sql

# 生产环境
npx wrangler d1 execute my-db --remote --file=./schema.sql
```

### 3.4 代码中使用
```javascript
export default {
  async fetch(request, env) {
    // 插入数据
    await env.DB.prepare("INSERT INTO users (email, name) VALUES (?, ?)")
      .bind("user@example.com", "User A")
      .run();

    // 查询数据
    const { results } = await env.DB.prepare("SELECT * FROM users").all();
    
    return Response.json(results);
  }
};
```

---

## 4. 流程图 (Flowchart)

### D1 读/写分离架构

此图展示了 D1 如何通过主从复制实现高性能读取。

```mermaid
flowchart TD
    subgraph Edge ["边缘网络 (Global Edge)"]
        WorkerR["Worker (Read)"]
        WorkerW["Worker (Write)"]
        Replica["🌍 只读副本 (Read Replica)"]
    end

    subgraph Core ["主区域 (Primary Region)"]
        Primary["🔒 主数据库 (Primary DB)"]
    end

    WorkerW --"写入 (INSERT/UPDATE)"--> Primary
    Primary --"异步复制 (Replication)"--> Replica
    
    WorkerR --"读取 (SELECT)"--> Replica
    Replica --"极速响应 (Low Latency)"--> WorkerR
    
    style Primary fill:#f96,stroke:#333
    style Replica fill:#9f9,stroke:#333
```

### D1 开发工作流

展示从本地开发到生产部署的流程。

```mermaid
sequenceDiagram
    participant Dev as 👨‍💻 开发者
    participant Local as 💻 本地环境 (Miniflare)
    participant Remote as ☁️ 生产环境 (Cloudflare)

    Note over Dev: 1. 编写 SQL (schema.sql)
    
    Dev->>Local: wrangler d1 execute --local
    Local->>Local: 创建本地 SQLite 文件 (.sqlite)
    Note over Local: 本地测试通过
    
    Dev->>Remote: wrangler d1 execute --remote
    Remote->>Remote: 应用变更到云端 D1
    
    Dev->>Remote: wrangler deploy (Worker 代码)
    Remote-->>Dev: 🚀 部署完成
```

---

## 5. 总结 (Summary)

- **D1** 填补了 Cloudflare 在关系型数据库领域的空白。
- 它是 **SQLite** 的云原生版本，兼具轻量和全球分布的优势。
- **Schema 管理** 是 D1 开发的重要一环，建议使用 Migration 文件来管理数据库变更。

---

## 6. 教学理解 (Teaching Insights)

### 🧐 为什么选择 D1 (Why D1)?
很多开发者看到 SQLite 会下意识觉得"这是玩具"。
但作为网络开发大师，你需要明白：**在边缘计算场景下，传统的 MySQL/PostgreSQL 连接池是灾难**。
*   传统 DB: 建立 TCP 连接 -> 握手 -> 认证 -> 查询。这个过程比查询本身还慢。
*   D1: **基于 HTTP 的无连接查询**。Worker 直接像调用 API 一样调用 D1，没有连接池爆炸的风险，且数据就在"家门口"（边缘节点副本）。

D1 不是为了替代 AWS RDS，而是为了**让数据紧挨着计算**。对于读多写少的高并发应用（CMS、电商详情页），D1 是目前架构上的最优解。

[⬅️ 上一章: R2 公开访问与 CDN 集成](../7.6-r2-public-access/README.md) | [下一章: D1 SQL 操作与迁移 ➡️](../7.8-d1-sql/README.md)
