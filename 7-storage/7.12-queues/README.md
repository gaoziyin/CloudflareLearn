# 7.12 Queues 消息队列

当 Worker 处理高并发请求或耗时任务时，**Cloudflare Queues** 是解耦系统、实现"削峰填谷"的神器。

## 1. 核心概念 (Core Concepts)

### 📨 生产者与消费者 (Producer & Consumer)
- **Producer (生产者)**: 负责发送消息的 Worker。通常是面向用户的 API，要求响应极快。
- **Queue (队列)**: Cloudflare 托管的消息缓冲区。它会暂存消息，直到消费者准备好处理。
- **Consumer (消费者)**: 负责后台处理消息的 Worker。它不需要给用户返回 HTTP 响应，可以专心做脏累活（如发邮件、写数据库）。

### 🧊 缓冲与批处理 (Batching)
Queues 最大的优势是**自动批处理**。
- Producer 可能一秒钟发来 1000 条消息。
- Queues 不会启动 1000 个 Consumer，而是把消息攒成一个 **Batch**（例如 100 条）。
- Consumer 启动一次，在这个 Batch 里一口气处理完 100 条消息。这极大地提高了数据库写入效率和 IO 吞吐。

### ✅ 至少一次交付 (At-least-once Delivery)
- Cloudflare 保证每条消息至少被投递一次。
- 如果 Consumer 报错（抛出异常），Cloudflare 会自动重试该 Batch（或将消息拆分后重试）。

---

## 2. 配置流程 (Configuration)

### 2.1 创建队列
```bash
npx wrangler queues create my-queue
```

### 2.2 绑定 Producer Worker
在 `producer/wrangler.toml` 中：
```toml
[[queues.producers]]
 queue = "my-queue"
 binding = "MY_QUEUE"
```

### 2.3 绑定 Consumer Worker
在 `consumer/wrangler.toml` 中：
```toml
[[queues.consumers]]
  queue = "my-queue"
  max_batch_size = 100   # 每次最多处理 100 条
  max_batch_timeout = 5  # 或每 5 秒处理一次
```

---

## 3. 代码实战 (Coding)

### Producer (发送端)
```javascript
export default {
  async fetch(request, env) {
    const data = await request.json();
    
    // 发送单条消息
    await env.MY_QUEUE.send(data);
    
    // 或者批量发送 (更高效)
    // await env.MY_QUEUE.sendBatch([{ body: "msg1"}, { body: "msg2"}]);

    return new Response("Message Accepted", { status: 202 });
  }
};
```

### Consumer (接收端)
```javascript
export default {
  // 注意：这里是 queue 句柄，不是 fetch
  async queue(batch, env) {
    // batch.messages 包含了这一批次的所有消息
    console.log(`Received batch of ${batch.messages.length} messages`);

    for (const msg of batch.messages) {
      console.log("Processing:", msg.body);
      // 处理逻辑...
    }
    
    // 如果没有报错，Cloudflare 会认为本批次处理成功，从队列删除消息。
  }
};
```

---

## 4. 流程图 (Flowchart)

### 异步解耦流程 (Decoupling Workflow)

展示了引入队列后，用户请求路径是如何变短的。

```mermaid
sequenceDiagram
    participant User
    participant API as Producer Worker
    participant Q as Cloudflare Queue
    participant BG as Consumer Worker
    participant DB as D1 Database

    Note over User, DB: 同步模式 (慢，用户需等待)
    User->>API: 提交订单
    API->>DB: 写入订单 (50ms)
    API->>BG: 发送邮件 (500ms)
    BG-->>API: 完成
    API-->>User: 返回成功 (耗时 600ms+)

    Note over User, DB: 异步模式 (快，Queues)
    User->>API: 提交订单
    API->>Q: send() 任务入队 (5ms)
    API-->>User: 返回受理成功 (耗时 <10ms)
    
    Note right of Q: ⏳ 缓冲与堆积
    
    Q->>BG: 批量推送任务 (batch)
    BG->>DB: 批量写入
    BG->>BG: 异步发邮件
```

### 削峰填谷 (Peak Shaving)

当流量突然爆发时，Queue 如何保护下游数据库不被压垮。

```mermaid
flowchart LR
    Traffic["🌊 突发流量 (1000 req/s)"]
    Producer["Producer Worker (高并发)"]
    Queue[("🧱 Queue (大坝/缓冲)")]
    Consumer["Consumer Worker (受控速率)"]
    DB[("🛢️ Database (脆弱)")]

    Traffic --> Producer
    Producer --"快速入队"--> Queue
    
    Queue --"Max Batch: 100"--> Consumer
    Consumer --"平稳写入"--> DB
    
    style Queue fill:#f96,stroke:#333
    style DB fill:#fdd,stroke:#f00
```

---

## 5. 总结 (Summary)

- **Queues** 是系统解耦的关键组件。它让你的 API 能够瞬间响应用户，而将耗时操作（发邮件、AI 推理、写入 D1）异步化。
- **Batching** 是性能优化的核心。与其执行 100 次 `INSERT` 每次插 1 条，不如执行 1 次 `INSERT` 插 100 条。

---

## 6. 教学理解 (Teaching Insights)

### 大师视角：从"同步"到"异步"的思维跃迁
初级开发者习惯写同步代码：用户注册 -> 等待写入数据库 -> 等待发欢迎邮件 -> 返回成功。
这意味着用户要面对那无尽的 Loading 转圈。
大师级开发者会怎么做？
用户注册 -> **扔进队列** -> 立即返回 "注册受理中"。
后台的 Consumer 慢慢处理邮件和数据库。用户体验是秒开的，而服务器压力被队列平摊了。这就是 Queues 的价值。

---

[⬅️ 上一章: Hyperdrive 数据库加速](../7.11-hyperdrive/README.md) | [下一章: 实战项目：文件存储服务 ➡️](../7.13-project-file-storage/README.md)
