# 7.4 R2 对象存储入门

**Cloudflare R2** 是一种兼容 S3 API 的对象存储服务。它专为存储大量非结构化数据（如图片、视频、日志）而设计，最大的特点是**免出口流量费 (Zero Egress Fees)**。

## 1. 概念说明 (Concepts)

### 🪣 存储桶 (Buckets)
- 类似于文件系统中的"根文件夹"。
- 你的所有对象（文件）都必须存储在某个 Bucket 中。
- Bucket 名称在你的账号下必须唯一。

### 📄 对象 (Objects)
- 存储的基本单元，包含数据本身（Body）和元数据（Metadata）。
- 每个对象由 Key（路径，如 `images/logo.png`）和 Value（文件内容）组成。

### 🤝 S3 兼容性 (S3 Compatibility)
- R2 实现了 Amazon S3 API 的子集。这意味着你可以使用现有的 S3 工具（如 AWS SDK, boto3, rclone）直接操作 R2，只需修改 Endpoint 和密钥即可。
- 这极大地降低了迁移成本。

---

## 2. 技术原理 (Technical Principles)

### 🌍 位置与性能 (Location Hints)
- 虽然 R2 通过 Cloudflare 全球网络加速，但在创建 Bucket 时，你可以指定一个 **Location Hint**（如 `WNAM` - 北美西部, `APAC` - 亚太）。
- 这决定了数据主要存储的物理位置。建议选择离你主要用户群体或计算资源（Worker）最近的区域，以减少延迟。

### ⚡ 集成 Workers (Worker Integration)
R2 与 Workers 有原生集成。
- 通过绑定 (Binding)，Worker 可以像调用本地函数一样直接操作 R2（`PUT`, `GET`, `DELETE`），无需进行复杂的 HTTP 签名验证。
- 这种内部调用比通过公共 HTTPS API 调用更快、更安全。

---

## 3. 操作流程 (Operation Flow)

### 3.1 创建 Bucket
**CLI 方式**:
```bash
npx wrangler r2 bucket create my-bucket
```

**Dashboard 方式**:
R2 -> Create bucket -> 输入名称 -> Create bucket。

### 3.2 绑定到 Worker
在 `wrangler.toml` 中配置：

```toml
[[r2_buckets]]
binding = "MY_BUCKET"
bucket_name = "my-bucket"
```

### 3.3 代码中使用
绑定后，可以通过 `env.MY_BUCKET` 访问。

**常用 API**:
- `await env.MY_BUCKET.put(key, object)`: 上传
- `await env.MY_BUCKET.get(key)`: 下载 (返回 `R2ObjectBody`)
- `await env.MY_BUCKET.delete(key)`: 删除
- `await env.MY_BUCKET.list()`: 列出文件

---

## 4. 流程图 (Flowchart)

### Worker 与 R2 交互流程

此图展示了 Worker 如何通过 Binding 高效地与 R2 进行通信。

```mermaid
flowchart TD
    subgraph Worker ["Worker 运行时"]
        Code["用户代码 (JS/TS)"]
        Binding["R2 Binding (env.MY_BUCKET)"]
    end

    subgraph R2 ["R2 存储服务"]
        API["内部 API 网关"]
        Store["物理存储集群"]
    end

    Code --"put('img.png', data)"--> Binding
    Binding --"内部协议 (无公网开销)"--> API
    API --> Store

    Store --"数据流 (Stream)"--> API
    API --"ReadableStream"--> Binding
    Binding --> Code
```

### 外部工具 S3 兼容访问

展示外部客户端如何通过 S3 API 访问 R2。

```mermaid
flowchart LR
    Client["S3 客户端 (AWS CLI / rclone)"]
    
    subgraph Cloudflare
        Gateway["S3 API Gateway (https://<id>.r2.cloudflarestorage.com)"]
        Auth["认证模块 (Access Key / Secret Key)"]
        Bucket["R2 Bucket"]
    end

    Client --"S3 Request (Signed)"--> Gateway
    Gateway --> Auth
    Auth --"验证通过"--> Bucket
    Bucket --> Gateway
    Gateway --> Client
```

---

## 5. 总结 (Summary)

- **R2** 是 Cloudflare 生态中的海量存储解决方案，兼容 S3 且无出口费是其核心优势。
- **绑定 (Binding)** 让 Worker 操作 R2 变得异常简单且高性能。
- 无论是作为静态网站的后端存储，还是大型应用的数据湖，R2 都是极佳的选择。

---

## 6. 教学理解 (Teaching Insights)

想象一下 **R2** 就是一个无限容量的**云端硬盘**。
- **Bucket** 就是你在这个硬盘上创建的顶层文件夹。
- **S3 兼容性** 就像是这个硬盘支持通用的 "USB 协议"，不管你用什么电脑（工具/语言），只要支持 USB（S3 API），插上就能用。
- **Worker Binding** 就像是给你的电脑（Worker）装了一个专用驱动，不仅不用每次插拔输密码（签名），读写速度还飞快。

---

[⬅️ 上一章: KV 高级用法](../7.3-kv-advanced/README.md) | [下一章: R2 S3 兼容 API ➡️](../7.5-r2-s3-api/README.md)
