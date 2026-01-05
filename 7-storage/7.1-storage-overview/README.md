# 7.1 存储服务概览与选型

Cloudflare 提供了多种原生的存储解决方案，每种方案都针对特定的使用场景进行了优化。本章将帮助你理解这些服务的特点，并在实际开发中做出正确的选型。

## 1. 核心存储服务 (Core Storage Services)

### 🔵 Workers KV (Key-Value Storage)
- **定位**: 全球低延迟的键值存储。
- **特点**: "写少读多" (Read-heavy)。写入后可以在几十毫秒内同步到全球所有节点，读取速度极快。
- **适用场景**: 配置信息、用户 Session、路由规则、简单的缓存、静态资源引用。
- **一致性**: 最终一致性 (Eventual Consistency)。

### 🟠 R2 (Object Storage)
- **定位**: 兼容 S3 API 的对象存储。
- **特点**: 无出口流量费 (No Egress Fees)。适合存储大文件、非结构化数据。
- **适用场景**: 图片、视频、日志文件、备份、静态网站托管。
- **一致性**: 强一致性 (Strong Consistency)。

### 🟢 D1 (SQL Database)
- **定位**: 基于 SQLite 的 Serverless 关系型数据库。
- **特点**: 支持完整的 SQL 查询、事务、Join 操作。
- **适用场景**: 用户数据、订单系统、内容管理系统 (CMS)、复杂查询业务。
- **一致性**: 强一致性 (虽然是分布式读取，但写入经过主节点)。

### 🟣 Durable Objects (DO)
- **定位**: 有状态的计算单元 + 强一致性存储。
- **特点**: 全球单一实例 (Global Uniqueness)，适合实时协作。
- **适用场景**: 聊天室、多人游戏状态、协同编辑文档、库存计数器。
- **一致性**: 强一致性 (Transactional storage API)。

---

## 2. 选型指南 (Selection Guide)

| 需求特征 | 推荐服务 | 理由 |
|:---|:---|:---|
| **我们需要存储用户上传的头像和视频** | **R2** | 大文件存储，成本低，无流量费。 |
| **我们需要存储用户的配置，且全球读取速度要极快** | **Workers KV** | 边缘缓存优化，适合全网广播的数据。 |
| **我们需要一个关系型数据库来存订单和商品** | **D1** | 支持 SQL 关联查询，结构化数据首选。 |
| **我们需要开发一个实时的多人在线白板** | **Durable Objects** | 需要状态同步和 WebSocket 支持。 |
| **我们需要一个简单的计数器 (如网站访问量)** | **Durable Objects** | DO 的事务保证了计数的准确性（KV 可能会因并发写入丢失数据）。 |

---

## 3. 技术原理对比 (Technical Principles)

### 🌍 数据分布策略
- **KV**: 数据会被主动推送到频繁访问的边缘节点（热点缓存）。
- **R2**: 数据存储在创建 Bucket 时指定的区域（如北美、亚太），读取时通过 Cloudflare 全球网络加速。
- **D1**: 主数据库在特定位置，目前支持全球读取复制 (Read Replication) 以加速查询。
- **DO**: 对象实例存在于特定的某个节点（通常是第一个请求该对象的用户的最近节点），数据紧挨着计算。

---

## 4. 流程图 (Flowchart)

### 存储服务选型决策树

此图旨在帮助你在面对新需求时，快速定位应该使用哪种存储服务。

```mermaid
graph TD
    Start["🚀 开始选型"] --> Q1{"数据是非结构化的大文件吗?<br/>(图片/视频/日志)"}
    
    Q1 --Yes--> ResR2["🔶 R2 Object Storage"]
    
    Q1 --No--> Q2{"需要 SQL 关系查询吗?<br/>(Join/Transaction)"}
    
    Q2 --Yes--> ResD1["🟢 D1 Database"]
    
    Q2 --No--> Q3{"对全球读取延迟极其敏感吗?<br/>(读多写少)"}
    
    Q3 --Yes--> ResKV["🔵 Workers KV"]
    
    Q3 --No--> Q4{"需要强一致性或实时协作吗?<br/>(WebSocket/Lock)"}
    
    Q4 --Yes--> ResDO["🟣 Durable Objects"]
    
    Q4 --No--> ResKV
```

### 数据访问模型对比

展示不同服务的数据是如何被 Workers 访问的。

```mermaid
graph LR
    Worker[⚡ Worker]
    
    subgraph "KV (最终一致性)"
        Worker -->|Key| EdgeCache[边缘节点缓存]
        EdgeCache -.->|Miss| CentralKV[中心 KV]
    end
    
    subgraph "D1 (SQL)"
        Worker -->|SQL Query| D1Proxy[D1 Proxy]
        D1Proxy -->|Execute| SQLite[SQLite DB]
    end
    
    subgraph "R2 (S3 API)"
        Worker -->|GET /key| R2Gateway[R2 Gateway]
        R2Gateway -->|Stream| BlobStorage[Blob Storage]
    end
```

---

## 5. 总结 (Summary)

- Cloudflare 的存储生态已经非常完善，覆盖了 KV、对象存储、关系型数据库和强一致性状态管理。
- **没有万能的存储**，通常一个复杂的应用会混合使用多种存储（例如：图片存 R2，图片元数据存 D1，热门图片链接存 KV）。
- 选择正确的存储服务是构建高性能、低成本应用的关键第一步。

---

## 6. 教学理解 (Teaching Insights)

把它们想象成你办公室里的不同收纳工具：
- **KV** 就像是**便利贴**，贴在随手可得的地方，内容简单，看一眼就知道（读极快），但不适合写长篇大论。
- **R2** 就像是**档案柜**，专门放文件夹、大部头文件（对象），虽然取用稍微慢一点点，但是容量大且便宜。
- **D1** 就像是**Excel表格**，你可以进行筛选、排序、关联（SQL查询），非常有逻辑和结构。
- **DO** 就像是**会议室里的白板**，大家围在一起（实时协作），上面的内容随时在变，但每个人看到的必须是一样的（强一致性）。

---

[⬅️ 上一模块: Pages 应用开发](../../6-pages/README.md) | [下一章: Workers KV 入门 ➡️](../7.2-kv-basics/README.md)
