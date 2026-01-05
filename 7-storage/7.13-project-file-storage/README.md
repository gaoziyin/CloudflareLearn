# 7.13 项目实战：极简文件存储服务 (Project: File Storage Service)

本章我们将 Cloudflare 存储四剑客 (R2, D1, Queues, KV) 融会贯通，构建一个生产级的文件存储服务。

## 1. 项目需求 (Requirements)

我们要构建一个类似 S3 的精简版服务，但增加了业务属性：
1. **上传接口**: 用户上传图片，返回一个唯一 ID。
2. **元数据管理**: 记录文件名、大小、上传者 ID、上传时间 (存入 D1)。
3. **异步处理**: 图片上传后，异步触发“图片压缩”或“水印处理”任务 (通过 Queues)。
4. **下载/预览**: 通过 CDN 加速分发图片 (通过 R2 Public Access)。

## 2. 架构设计 (Architecture)

### 组件交互
- **API Worker**: 处理用户的 HTTP 请求 (Upload/List)。
- **R2 Bucket**: 存储原始文件和处理后的文件。
- **D1 Database**: 存储文件索引 (File Index)。
- **Queue**: 削峰填谷，解耦上传和处理逻辑。
- **Consumer Worker**: 监听 Queue，执行 CPU 密集型任务（如图像处理）。

### 数据流
1. 用户 `POST /upload` -> API Worker。
2. API Worker -> 存 R2 (Raw) -> 写 D1 (Pending) -> 发送 Queue 消息 -> 立即返回 202 Accepted。
3. Queue -> Consumer Worker -> 读取 R2 -> 处理图片 -> 存 R2 (Processed) -> 更新 D1 (Completed)。

### 架构图示 (Architecture Diagrams)

#### 系统架构图 (System Architecture)

展示了 API Worker 和 Consumer Worker 如何协作完成任务。

```mermaid
flowchart TD
    User["👤 用户"]
    
    subgraph "Frontend Layer"
        API["🌐 API Worker\n(Producer)"]
    end
    
    subgraph "Storage Layer"
        R2[("🪣 R2 Bucket\n(Raw Files)")]
        D1[("🛢️ D1 Database\n(Metadata)")]
    end
    
    subgraph "Async Layer"
        Q[("📨 Queue")]
        Consumer["⚙️ Consumer Worker\n(Processor)"]
    end

    User --"POST /upload"--> API
    
    API --"1. Put Object"--> R2
    API --"2. Insert 'pending'"--> D1
    API --"3. Send Message"--> Q
    API --"4. 202 Accepted"--> User
    
    Q --"5. Batch Trigger"--> Consumer
    Consumer --"6. Update 'processed'"--> D1
    Consumer -.->|"7. Get Object (Optional)"| R2
```

#### 状态机流转 (Status Lifecycle)

文件状态在系统中的流转过程。

```mermaid
stateDiagram-v2
    [*] --> uploaded: API 接收文件
    uploaded --> pending: 写入 D1
    pending --> queued: 发送 Queue
    queued --> processing: Consumer 获取任务
    processing --> processed: 处理成功
    processing --> failed: 处理失败 (重试耗尽)
    processed --> [*]
```

---

## 3. 数据库设计 (Schema)

使用 **D1** 存储元数据。

```sql
-- schema.sql
CREATE TABLE files (
  id TEXT PRIMARY KEY,           -- UUID
  filename TEXT NOT NULL,        -- 原始文件名
  size INTEGER NOT NULL,         -- 字节大小
  status TEXT DEFAULT 'pending', -- pending, processed, failed
  uploader_id TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 4. 核心代码结构 (Code Structure)

我们将使用 **Monorepo** 风格，在一个项目中包含两个 Worker（或者通过路由区分）。为简单起见，这里展示核心逻辑。

### 4.1 上传接口 (API Worker)
```javascript
// src/api.js
import { worker } from './utils';

export default {
  async fetch(request, env) {
    if (request.method === 'POST') {
      const formData = await request.formData();
      const file = formData.get('file');
      const fileId = crypto.randomUUID();

      // 1. 存入 R2
      await env.MY_BUCKET.put(fileId, file);

      // 2. 写入数据库 (标记为处理中)
      await env.DB.prepare(
        "INSERT INTO files (id, filename, size, status) VALUES (?, ?, ?, 'pending')"
      ).bind(fileId, file.name, file.size).run();

      // 3. 发送异步任务
      await env.PROCESS_QUEUE.send({ fileId, action: 'compress' });

      return Response.json({ id: fileId, status: 'uploaded' });
    }
    // ... GET /files (List)
  }
};
```

### 4.2 后台处理 (Consumer Worker)
```javascript
// src/consumer.js
export default {
  async queue(batch, env) {
    for (const msg of batch.messages) {
      const { fileId } = msg.body;
      
      // 1. 从 R2 读取原始文件
      const rawObj = await env.MY_BUCKET.get(fileId);
      
      // 2. (模拟) 图像处理耗时操作
      await new Promise(r => setTimeout(r, 1000)); 
      
      // 3. 更新数据库状态
      await env.DB.prepare(
        "UPDATE files SET status = 'processed' WHERE id = ?"
      ).bind(fileId).run();
      
      msg.ack();
    }
  }
};
```

---

## 5. 项目总结

这个实战项目展示了 **Cloudflare Serverless 架构的最佳实践**：
- **存算分离**: 文件归 R2，元数据归 D1。
- **异步解耦**: 耗时逻辑不阻塞用户主流程。
- **全球分布**: 无论是 Worker 代码、R2 资产还是 D1 读副本，都自动在全球边缘就近服务用户。

这是从“写代码”到“架构设计”的质的飞跃。

---

[⬅️ 上一章: Queues 消息队列](../7.12-queues/README.md) | [下一模块: 8. 数据库服务 (D1) ➡️](../../8-database/README.md)
