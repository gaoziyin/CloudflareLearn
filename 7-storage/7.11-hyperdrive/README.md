# 7.11 Hyperdrive 数据库加速

如果你的业务必须使用传统的 MySQL/PostgreSQL (例如 AWS RDS)，但又想享受 Cloudflare Workers 的全球分布优势，**Hyperdrive** 将是你的救星。

## 1. 核心痛点 (The Problem)

### 🐌 光速与 TCP 握手
Worker 运行在边缘（离用户近，例如悉尼），但数据库通常固定在某个 Region（例如美国弗吉尼亚）。
- 每次 Worker 连接数据库，都要经历 3 次握手 + SSL 握手。
- 悉尼到美国往返一次（RTT）约 200ms。
- 建立一个连接至少需要 3-4 个 RTT，导致**每个请求光是连数据库就要 600ms+**。

### 🤯 连接耗尽
- Worker 是无状态的，且可能有成千上万个并发实例。
- 如果每个实例都直连数据库，瞬间就会把 Database 的连接池打爆（Too many connections）。

---

## 2. 解决方案 (The Solution)

**Hyperdrive** 是一个位于 Worker 和 Database 之间的智能代理层。

### 🚀 连接池 (Connection Pooling)
- Hyperdrive 会在 Cloudflare 的边缘节点长期维护与后端数据库的连接池。
- Worker 只需要连接本地的 Hyperdrive，**无需握手等待**，复用已有的长连接。

### 🧠 智能查询缓存 (Query Caching)
- 它可以缓存 SELECT 查询的结果（可配置 TTL）。
- 既然数据没变，为什么要跨洋去读数据库？直接从边缘返回！

---

## 3. 配置流程 (Configuration)

### 3.1 创建 Hyperdrive 配置
你需要告诉 Cloudflare 你的真实数据库在哪里。
```bash
npx wrangler hyperdrive create my-hyperdrive \
    --connection-string="postgres://user:password@database.host.com:5432/dbname"
```
*(注：Hyperdrive 目前主要支持 PostgreSQL及其兼容协议，如 Neon, CockroachDB, Google Cloud SQL)*

### 3.2 绑定 Worker
在 `wrangler.toml` 中：

```toml
[[hyperdrive]]
binding = "HYPERDRIVE"
id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

### 3.3 修改代码
无需修改业务逻辑，只需替换连接字符串。

```javascript
import { Client } from 'pg';

export default {
  async fetch(request, env) {
    // 关键点：使用 env.HYPERDRIVE.connectionString
    // 它看起来像 postgres://user:pass@hyperdrive.cloudflare...
    const client = new Client({
        connectionString: env.HYPERDRIVE.connectionString
    });
    
    await client.connect();
    
    // 这个查询会被加速（复用连接）甚至被缓存
    const result = await client.query('SELECT * FROM users');
    
    // 下面这行很重要：我们要断开 Worker 到 Hyperdrive 的连接，
    // 但 Hyperdrive 到数据库的连接会被保留复用。
    ctx.waitUntil(client.end());
    
    return Response.json(result.rows);
  }
};
```

---

## 4. 流程图 (Flowchart)

### 传统直连 vs Hyperdrive 加速

直观展示为何 Hyperdrive 能够消除握手延迟。

```mermaid
sequenceDiagram
    participant W as Worker (Sydney)
    participant HD as Hyperdrive (US Edge)
    participant DB as AWS RDS (Virginia)

    Note over W, DB: ❌ 传统连接 (慢)
    W->>DB: TCP SYN (200ms)
    DB-->>W: SYN ACK (200ms)
    W->>DB: ACK + SSL Hello (200ms)
    DB-->>W: SSL Handshake (200ms)
    W->>DB: 🔑 Auth Login (200ms)
    DB-->>W: ✅ Authenticated (200ms)
    Note right of W: ⏳ 耗时 1秒+ 还没开始查数据!
    W->>DB: SELECT * ...
    DB-->>W: Result

    Note over W, DB: ✅ Hyperdrive (快)
    Note right of HD: ⚡ 长连接池已建立 (Pooling)
    
    W->>HD: Connect (本地局域网级, <10ms)
    HD->>DB: 复用现有 TCP 连接 (0ms)
    
    alt 命中缓存
        HD-->>W: ⚡ 立即返回 Result (10ms)
    else这是新查询
        HD->>DB: SELECT * ...
        DB-->>HD: Result
        HD-->>W: Result
    end
```

### 架构拓扑 (Architecture)

```mermaid
flowchart TD
    subgraph Edge ["Cloudflare Global Network"]
        W1[Worker 1]
        W2[Worker 2]
        W3[Worker 3]
        HD[Hyperdrive Pooler & Cache]
    end
    
    subgraph Cloud ["Legacy Cloud (AWS/GCP)"]
        DB[(PostgreSQL)]
    end
    
    W1 --"虚拟连接"--> HD
    W2 --"虚拟连接"--> HD
    W3 --"虚拟连接"--> HD
    
    HD --"2~3 个物理连接"--> DB
    
    style HD fill:#FFD700,stroke:#333,stroke-width:2px,color:black
    style DB fill:#ddd,stroke:#333
```

---

## 5. 总结 (Summary)

- **Hyperdrive 不是数据库**，它是加速器。
- 它解决了 Serverless 访问传统数据库的两大难题：**延迟** 和 **连接数**。
- 它不仅能让查询变快（Pooling），还能让查询瞬间完成（Caching）。

---

## 6. 教学理解 (Teaching Insights)

### 大师比喻
把 Hyperdrive 想象成你在美国的**分公司经理**。
- **没有 Hyperdrive**: 你（悉尼 Worker）每次要办事，都得亲自坐飞机去美国总部（数据库），办完事再飞回来。
- **有 Hyperdrive**: 你在悉尼，直接给美国分公司经理（Hyperdrive 长连接）打电话。他在总部，直接把事办了告诉你结果。
- 如果事情（查询结果）是他之前就知道的（缓存），他在电话里立刻就告诉你了，根本不用去总部查档案。

---

[⬅️ 上一章: D1 与 ORM 集成](../7.10-d1-orm/README.md) | [下一章: Queues 消息队列 ➡️](../7.12-queues/README.md)
