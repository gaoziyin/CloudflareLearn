# 7.8 D1 SQL 操作与迁移 (Operations & Migrations)

在真实的项目开发中，直接在 Dashboard 上运行 SQL 是不够的。我们需要版本控制、可回滚的变更管理以及高效的批量操作。本章将深入 D1 的工程化实践。

## 1. 概念说明 (Concepts)

### 🔄 数据库迁移 (Migrations)
- **定义**: 将数据库结构变更（Schema Changes）代码化、版本化。
- **机制**: D1 会在一个特殊的 `_cf_migrations` 表中记录已应用的迁移 ID。
- **好处**: 确保所有环境（开发、预演、生产）的数据库结构一致，且支持回滚。

### ⚡ 批量操作 (Batch Operations)
- **定义**: 将多条 SQL 语句打包成一个请求发送给 D1。
- **优势**: 
    - 显著减少网络往返延迟 (Round Trip Time)。
    - 原子性保证 (Implicit Transaction)，要么全成功，要么全失败。

---

## 2. 技术原理 (Technical Principles)

### 迁移文件结构
Migrations 是按顺序执行的 `.sql` 文件，通常位于项目根目录的 `migrations/` 文件夹下。
命名格式：`0000_name.sql`, `0001_add_column.sql` (Wrangler 会自动处理编号)。

### 本地开发 (Local Development)
Wrangler 可以在本地模拟 D1 环境。本地开发的所有更改都存储在 `.wrangler` 目录下的 SQLite 文件中，不会影响生产环境。

---

## 3. 操作流程 (Operation Flow)

### 3.1 管理迁移 (Managing Migrations)

**1. 创建迁移文件**:
```bash
npx wrangler d1 migrations create my-db create_users_table
```
这也将在 `migrations/` 下生成 `0001_create_users_table.sql`。

**2. 编写 SQL**:
```sql
-- migrations/0001_create_users_table.sql
-- Migration number: 0001 	 2024-01-01T00:00:00.000Z
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**3. 应用到本地 (测试)**:
```bash
npx wrangler d1 migrations apply my-db --local
```

**4. 应用到生产 (发布)**:
```bash
npx wrangler d1 migrations apply my-db --remote
```

### 3.2 批量操作 (Batching)
在 Worker 代码中，使用 `db.batch()` 提升性能。

```javascript
// ❌ 慢：串行执行 3 次
await env.DB.prepare("INSERT ...").run();
await env.DB.prepare("INSERT ...").run();
await env.DB.prepare("INSERT ...").run();

// ✅ 快：1 次网络请求执行 3 条
const stmt = env.DB.prepare("INSERT INTO logs (msg) VALUES (?)");
await env.DB.batch([
  stmt.bind("Log 1"),
  stmt.bind("Log 2"),
  stmt.bind("Log 3")
]);
```

### 3.3 数据备份与恢复
D1 提供了简单的快照功能。
- **导出**:
    ```bash
    npx wrangler d1 export my-db --remote --output=backup.sql
    ```
- **导入**:
    ```bash
    npx wrangler d1 execute my-db --remote --file=backup.sql
    ```

---

## 4. 流程图 (Flowchart)

### 数据库迁移生命周期 (Migration Lifecycle)

展示了一个 Schema 变更如何从开发者的电脑安全地同步到全球 D1 数据库。

```mermaid
sequenceDiagram
    participant Dev as 👨‍💻 开发者
    participant LocalSQLite as 💻 本地 SQLite
    participant Git as 📦 Git 仓库
    participant D1 as 🌍 生产环境 D1

    Note over Dev: 1. 创建迁移文件
    Dev->>Dev: wrangler d1 migrations create
    Note right of Dev: 生成 0001_add_column.sql

    Note over Dev: 2. 本地验证
    Dev->>LocalSQLite: migrations apply --local
    LocalSQLite-->>Dev: 执行成功

    Note over Dev: 3. 提交代码
    Dev->>Git: git commit & push

    Note over Dev: 4. 生产部署
    Dev->>D1: migrations apply --remote
    D1->>D1: 检查 _cf_migrations 表
    D1->>D1: 执行未应用的 SQL
    D1-->>Dev: ✅ 成功应用
```

### 批量操作性能对比 (Batching)

为何 Batch 如此重要？看网络往返次数 (RTT) 的对比。

```mermaid
flowchart LR
    subgraph Serial ["❌ 串行模式 (Serial)"]
        W1[Worker]
        D1a[D1]
        
        W1 --"REQ 1"--> D1a
        D1a --"ACK"--> W1
        W1 --"REQ 2"--> D1a
        D1a --"ACK"--> W1
        W1 --"REQ 3"--> D1a
        D1a --"ACK"--> W1
        
        Note1[3 x RTT]
    end

    subgraph Batch ["✅ 批量模式 (Batch)"]
        W2[Worker]
        D1b[D1]
        
        W2 --"Batch [REQ 1, 2, 3]"--> D1b
        D1b --"ACK [RES 1, 2, 3]"--> W2
        
        Note2[1 x RTT]
    end
    
    style Serial fill:#fdd,stroke:#333
    style Batch fill:#dfd,stroke:#333
```

---

## 5. 总结 (Summary)

- **Migrations** 是团队协作开发数据库的基石，**严禁**在生产环境直接手动执行 `ALTER TABLE`。
- **Batching** 是 D1 性能优化的第一把钥匙，能把网络延迟的影响降到最低。
- **Local First**: 所有的 SQL 变更都应先在本地验证通过，再推送到生产。

---

## 6. 教学理解 (Teaching Insights)

### 大师建议：不要过度设计
很多从 Docker 容器转过来的开发者会问："我怎么连接我的 DBeaver/DataGrip 到 D1？"
答案是：**目前不能直接连（除非用 HTTP 隧道）**。
D1 的设计理念是 **Infrastructure as Code**。你应该习惯用 SQL 文件和 `wrangler` CLI 来管理数据库，而不是依赖 GUI 工具手动点点点。这迫使你写出可复现的迁移脚本，从长远来看是更好的工程习惯。

---

[⬅️ 上一章: D1 数据库入门](../7.7-d1-basics/README.md) | [下一章: D1 全球读取复制 ➡️](../7.9-d1-global-replication/README.md)
