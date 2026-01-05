# 7.9 D1 全球读取复制 (Global Read Replication)

这是 D1 最具杀伤力的特性。对于绝大多数"读多写少"的 Web 应用（如博客、电商、CMS），它能将数据库读取延迟从几百毫秒降低到几毫秒。

## 1. 核心概念 (Core Concepts)

### 🌍 主从架构 (Primary & Replicas)
- **主节点 (Primary)**: 
    - 既然 D1 是基于 SQLite（单文件），那么物理上它必须存在于某个确定的数据中心（例如北美）。
    - 所有的**写操作 (INSERT/UPDATE/DELETE)** 都必须飞越重洋，到达这个主节点才能执行。
- **只读副本 (Read Replicas)**: 
    - Cloudflare 会自动（或根据配置）在全球其他区域创建数据库的副本。
    - **读操作 (SELECT)** 会被智能路由到离用户**最近**的副本。

### ⏳ 最终一致性 (Eventual Consistency)
- 数据写入主节点后，需要几十毫秒到几秒钟的时间同步到全球副本。
- 这意味着：你在 A 地刚插入一条数据，B 地的用户可能需要过一小会儿才能查到。
- **Session Consistency**: D1 提供了"会话一致性"保证。如果是同一个用户（同一个 Session）发起的请求，Cloudflare 能够确保他读到自己刚写入的数据（通过 Time Travel 令牌机制实现）。

---

## 2. 性能对比 (Performance)

假设你的主数据库在**纽约**：

| 用户位置 | 操作类型 | 无复制延迟 | 有复制延迟 | 备注 |
|:---|:---|:---|:---|:---|
| **纽约用户** | 读 (SELECT) | 5ms | 5ms | 就在本地读取 |
| **纽约用户** | 写 (INSERT) | 10ms | 10ms | 就在本地写入 |
| **东京用户** | 读 (SELECT) | **200ms** | **10ms** | ✅ 以前要跨洋，现在读本地副本 |
| **东京用户** | 写 (INSERT) | 200ms | 200ms | ❌ 写操作仍需跨洋 (无法避免物理定律) |

---

## 3. 如何开启 (How to Enable)

目前，D1 的读复制功能在逐步推出中。你可以通过 CLI 管理副本。

### 3.1 创建副本
如果你的主数据库在北美 (`wnam`)，你想在欧洲加速读取：

```bash
npx wrangler d1 migrations create my-db --location weur
# 注意：具体命令随 Wrangler 版本更新可能变化，通常是自动管理的
```
*(注：最新版 D1 已趋向于自动管理副本，无需手动指定区域。系统会根据流量热度自动“热扩容”。)*

### 3.2 检查状态
你可以检查 Worker 的日志，或者在代码中查看查询的元数据，看看请求是否命中了副本。

---

## 4. 流程图 (Flowchart)

### 全球复制拓扑 (Replication Topology)

展示了主节点与全球副本之间的数据流向。

```mermaid
flowchart TD
    subgraph NA ["🇺🇸 北美 (Primary Region)"]
        Primary[("👑 主数据库 (Primary DB)\n(RW)")]
    end
    
    subgraph EU ["🇪🇺 欧洲"]
        Replica1[("📄 副本 1\n(RO)")]
    end
    
    subgraph AS ["🇯🇵 亚洲"]
        Replica2[("📄 副本 2\n(RO)")]
    end

    UserA[用户 A (美国)] -->|写| Primary
    UserA -->|读| Primary
    
    UserB[用户 B (欧洲)] -->|写 (慢)| Primary
    UserB -->|读 (快)| Replica1
    
    UserC[用户 C (日本)] -->|写 (慢)| Primary
    UserC -->|读 (快)| Replica2

    Primary -.->|异步同步| Replica1
    Primary -.->|异步同步| Replica2
    
    style Primary fill:#f96,stroke:#333
    style Replica1 fill:#9f9
    style Replica2 fill:#9f9
```

### Session Consistency (会话一致性)

展示 Cloudflare 如何解决"刚刚写入却读不到"的问题。

```mermaid
sequenceDiagram
    participant User
    participant Worker
    participant Primary
    participant Replica

    User->>Worker: 1. POST /comment (写)
    Worker->>Primary: INSERT INTO comments...
    Primary-->>Worker: Commit Token (Ver: 101)
    Worker-->>User: 200 OK (Set-Cookie: d1-token=101)
    
    Note over User: 用户紧接着刷新页面

    User->>Worker: 2. GET /comments (带 Token: 101)
    Worker->>Replica: SELECT ... (要求版本 >= 101)
    
    alt 副本已同步
        Replica-->>Worker: 返回最新数据
    else 副本滞后
        Replica-->>Primary: (回源) 转发请求到主节点
        Primary-->>Worker: 返回最新数据
    end
    
    Worker-->>User: 展示最新评论
```

---

## 5. 总结 (Summary)

- **读写分离自动化**: 传统架构需要你手动配置读写分离中间件，D1 原生内置了这一能力。
- **物理定律不可违**: "写操作"永远受限于光速（到主节点的距离）。因此 D1 最适合**读多写少**的场景。
- **一致性权衡**: 在获得极速读取的同时，必须接受短暂的数据不一致（Eventual Consistency）。

---

## 6. 教学理解 (Teaching Insights)

### 大师视角：不仅仅是快
全球复制的另一个隐形优势是**高可用 (High Availability)**。
如果主节点所在的机房挂了，Cloudflare 可以迅速将某个副本提升 (Promote) 为主节点，从而实现故障转移。
这在传统运维中是需要一个 DBA 团队 24 小时待命才能做到的事，现在只需要一个命令。

---

[⬅️ 上一章: D1 SQL 操作与迁移](../7.8-d1-sql/README.md) | [下一章: D1 与 ORM 集成 ➡️](../7.10-d1-orm/README.md)
