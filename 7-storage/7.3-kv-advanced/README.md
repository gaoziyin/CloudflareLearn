# 7.3 KV 高级用法与最佳实践

掌握了基础读写后，本章将深入探讨 KV 的高级功能，如批量操作、元数据、以及如何在大规模生产环境中优化 KV 的性能。

## 1. 核心概念 (Advanced Concepts)

### 🏷️ 元数据 (Metadata)
在写入 Value 的同时，你可以附带一个不超过 1024 字节的 JSON 对象作为元数据。
- **用途**: 存储数据的辅助信息，如过期时间戳、作者、Hash 值、Content-Type。
- **优势**: `list` 操作时会一并返回元数据，**无需读取 Value 即可获取信息的摘要**。这对于构建目录、索引非常高效。

### 📋 列表与分页 (Listing & Pagination)
KV 提供了 `list()` 方法来枚举键。
- **前缀搜索 (prefix)**: 类似文件夹的功能，可以只列出以 `/users/` 开头的键。
- **分页 (cursor)**: 每次最多返回 1000 个键。如果更多，会返回一个 `cursor`，用于请求下一页。

### ⚙️ 批量操作 (Bulk Operations)
虽然 Worker 运行时 API 不支持一次性写入多个 Key，但你可以通过 REST API 或 Wrangler CLI 进行批量写入和删除。
- 适合数据迁移、初始化缓存预热。

---

## 2. 最佳实践 (Best Practices)

### 🚀 性能优化
1. **利用 Metadata 避免读 Value**: 如果你只需要知道文件的大小或类型，将其存入 Metadata。`list` 操作比 `get` 便宜且快（因为不需要传输 Value 的大数据）。
2. **Key 的设计**:
   - 避免使用自增 ID (1, 2, 3...)，因为它们可能会落到同一个分片上，导致热点问题。
   - 推荐使用随机 ID 或 Hash (UUID, SHA-256)，使数据均匀分布在不同分片。
   - 若需"文件夹"结构，使用 `/` 分隔，如 `user:123:profile`。

### 🛡️ 一致性处理
- **Cache API 配合**: KV 自身是最终一致的。如果你需要短暂的强一致性（例如防止用户刷新页面看到旧数据），可以将 KV 响应放入 Cache API 中，并设置极短的 TTL。
- **不要用于计数器**: 就像之前提到的，高并发写入会导致数据丢失。计数请使用 Durable Objects。

---

## 3. 代码示范 (Code Examples)

### 3.1 使用 Metadata 存储文件信息
```javascript
// 写入图片及其元数据
await env.IMAGES.put("avatar.png", imageBuffer, {
  metadata: {
    size: 1024,
    type: "image/png",
    uploadedBy: "user_123"
  }
});

// 列出并筛选
const list = await env.IMAGES.list({ limit: 10 });
for (const key of list.keys) {
  console.log(`File: ${key.name}, Size: ${key.metadata.size}`);
  // 注意：这里完全没有调用 get()，节省了流量和时间
}
```

### 3.2 分页遍历所有 Key
```javascript
let cursor = null;

do {
  const result = await env.MY_KV.list({
    prefix: "users/",
    limit: 1000,
    cursor: cursor,
  });

  for (const key of result.keys) {
    // 处理每一个 Key
  }

  // 更新游标，如果为 null 则表示遍历完成
  cursor = result.list_complete ? null : result.cursor;
} while (cursor);
```

### 3.3 批量写入 (REST API / Wrangler)
```bash
# data.json 格式: [ {"key": "k1", "value": "v1"}, {"key": "k2", "value": "v2"} ]
npx wrangler kv:bulk put data.json --binding=MY_KV
```

---

## 4. 流程图 (Flowchart)

### List 操作与 Metadata 优化

此图展示了 `list` 操作如何仅通过元数据就满足业务需求，避免了昂贵的 `get` 操作。

```mermaid
flowchart TD
    subgraph Client ["Worker 客户端"]
        Req["list(prefix='img/', limit=10)"]
    end

    subgraph Server ["KV 存储系统"]
        Index["索引层 (Index Layer)"]
        Storage["存储层 (Storage Layer)"]
        
        Index --包含--> Meta["Key + Metadata (JSON)"]
        Storage --包含--> Value["Value (大文件/数据)"]
    end

    Req --> Index
    Index --"直接返回 Keys & Metadata"--> Res["{ keys: [ {name:'img/1', metadata:{...}} ] }"]
    
    Res --> Client
    
    style Storage fill:#ddd,stroke-dasharray: 5 5
    style Index fill:#9f9,stroke:#333
    style Res fill:#fff,stroke:#333,stroke-width:2px
```

### Pagination 分页逻辑

展示如何使用 Cursor 遍历海量数据。

```mermaid
flowchart LR
    Start["开始遍历"] --> Req1["list(limit=1000)"]
    Req1 --> Server1["KV Server"]
    Server1 --> Res1["返回 1000 Keys + Cursor A"]
    
    Res1 --> Check{"Complete?"}
    Check --No--> Req2["list(cursor='Cursor A')"]
    Req2 --> Server2["KV Server"]
    Server2 --> Res2["返回下一批 + Cursor B"]
    
    Res2 --> Check
    Check --Yes--> Done["完成"]

    style Res1 fill:#ff9,stroke:#333
    style Res2 fill:#ff9,stroke:#333
```

---

## 5. 总结 (Summary)

- **Metadata** 是 KV 的隐藏杀手锏，善用它可以极大地提升列表展示类业务的性能。
- **分页 (Pagination)** 是处理海量 Key 的必经之路，务必处理好 `cursor`。
- **Key 的命名** 直接关系到系统的扩展性，建议采用层级结构但保持随机分布。

---

## 6. 教学理解 (Teaching Insights)

把 KV 想象成一个**巨大的图书馆**。
- **Key** 是索书号。
- **Value** 是书的内容。
- **Metadata** 是贴在书脊上的标签（书名、作者、页数）。
- 当你想找"所有哈利波特系列的书"时，你只需要在书架间走动（`list`），看书脊上的标签（`metadata`），而不需要把每一本书都取下来翻开看（`get`）。这显然快得多！
- 如果书架上的书太多，通过一次只能看 1000 本，看完这排书架（一页），管理员会给你一个路标（`cursor`），告诉你下一排书架在哪。

---

[⬅️ 上一章: Workers KV 入门](../7.2-kv-basics/README.md) | [下一章: R2 对象存储入门 ➡️](../7.4-r2-basics/README.md)
