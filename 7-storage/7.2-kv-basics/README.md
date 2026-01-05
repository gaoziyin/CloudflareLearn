# 7.2 Workers KV 入门

**Workers KV (Key-Value)** 是 Cloudflare 提供的全球分布式的键值存储服务。它旨在为 Workers 脚本提供低延迟的数据访问。

## 1. 概念说明 (Concepts)

### 🔑 命名空间 (Namespace)
KV 存储的基本单位是命名空间。你可以把它想象成一个独立的数据库或字典。
- 一个账号可以创建多个命名空间（如 `PROD_CONFIG`, `DEV_CACHE`）。
- 每个命名空间包含无数个 Key-Value 对。

### 🌍 最终一致性 (Eventual Consistency)
KV 采用"最终一致性"模型。
- **读取优先**: KV 专为高频读取设计。读取操作可以从最近的边缘节点直接响应，速度极快。
- **写入延迟**: 当你写入或修改数据时，更改需要传播到全球网络（可能需要几秒到一分钟）。
- **影响**: 这意味着在某一时刻，不同地区的用户可能会读到旧数据。不适合需要强一致性的场景（如银行转账），但非常适合配置分发、重定向规则、页面缓存等。

---

## 2. 技术原理 (Technical Principles)

### 🔥 冷热数据分离
- **冷数据**: 存储在中心的持久化存储层。
- **热数据**: 当某个 Key 被频繁访问时，Cloudflare 会自动将其缓存到该区域的边缘节点内存中。
- 当 Worker 读取 KV 时：
  1. 检查本地边缘节点缓存（命中 = 0ms 延迟）。
  2. 如果未命中，回源到中心存储拉取（有延迟），并缓存到本地。

### ⏳ 过期时间 (TTL)
KV 支持为每个键设置过期时间 (Time-to-Live)。
- `expiration`: 指定具体的 Unix 时间戳过期。
- `expirationTtl`: 指定多少秒后过期（至少 60 秒）。
- 数据过期后会自动删除，非常适合做缓存。

---

## 3. 操作流程 (Operation Flow)

### 3.1 创建命名空间
**CLI 方式 (推荐)**:
```bash
npx wrangler kv:namespace create "MY_STORE"
```
这会输出一段配置 ID，需要复制到 `wrangler.toml` 中。

**Dashboard 方式**:
Workers & Pages -> KV -> Create a namespace。

### 3.2 绑定到 Worker
在 `wrangler.toml` 中配置：

```toml
[[kv_namespaces]]
binding = "MY_STORE"
id = "xxxx-xxxx-xxxx-xxxx" # 你的 Namespace ID
```

### 3.3 代码中使用
绑定后，你可以通过 `env.MY_STORE` (Module Syntax) 或全局变量 `MY_STORE` (Service Worker Syntax) 访问。

**常用 API**:
- `await env.MY_STORE.put(key, value)`: 写入
- `await env.MY_STORE.get(key)`: 读取
- `await env.MY_STORE.delete(key)`: 删除
- `await env.MY_STORE.list()`: 列出所有键

---

## 4. 流程图 (Flowchart)

### KV 读/写传播机制

此图展示了 KV 是如何在全球网络中工作的，特别是一致性模型。

```mermaid
flowchart TD
    subgraph Write ["写入流程 (Write)"]
        UserW["✍️ 写请求"] --> EdgeW["边缘节点 A"]
        EdgeW --> Central["🏢 中心存储 (Central Store)"]
        Central -.->|"异步传播 (Async Propagate)"| EdgeR1["边缘节点 B"]
        Central -.->|异步传播| EdgeR2["边缘节点 C"]
    end

    subgraph Read ["读取流程 (Read)"]
        UserR["👀 读请求"] --> EdgeR2
        EdgeR2 --> Cache{"检查本地缓存?"}
        
        Cache --Hit--> Return["🚀 立即返回"]
        Cache --Miss--> Fetch["⏳ 从中心拉取"]
        Fetch --> Return
    end

    style Central fill:#f96,stroke:#333
    style EdgeW fill:#9f9,stroke:#333
    style EdgeR2 fill:#9f9,stroke:#333
```

---

## 5. 总结 (Summary)

- **Workers KV** 是构建边缘应用的基石，解决了无状态 Worker 如何持久化数据的问题。
- **读多写少** 是 KV 的黄金法则。
- 绑定（Binding）是连接 Worker 代码和 KV 存储的桥梁，必须在配置文件中正确定义。

---

## 6. 教学理解 (Teaching Insights)

你可以把 KV 想象成全球连锁便利店的**货架**。
- **中心仓库** 是所有货物的源头（持久化存储）。
- **便利店** 是边缘节点。
- 当某个商品（Key）在某家店卖得很好（被频繁读取），店长就会多进一些货放在货架最显眼的地方（热点缓存）。
- 当总部决定更换商品包装（更新 Value）时，通知所有分店下架旧货上架新货需要一点时间（最终一致性），这期间部分顾客可能还会买到旧包装的商品。

---

[⬅️ 上一章: 存储服务概览](../7.1-storage-overview/README.md) | [下一章: KV 高级用法与最佳实践 ➡️](../7.3-kv-advanced/README.md)
