# 7.5 R2 S3 兼容 API (Compatibility API)

R2 最强大的特性之一是实现了 Amazon S3 API。这意味着你不仅可以在 Cloudflare Worker 中使用 R2，还可以在任何支持 S3 的平台、服务器或现有应用中使用 R2，作为低成本的存储后端。

## 1. 概念说明 (Concepts)

### 🔑 认证凭证 (Credentials)
为了在外部访问 R2，你需要创建专属的 API Token。
- **Access Key ID**: 相当于用户名。
- **Secret Access Key**: 相当于密码（不可公开）。
- **Endpoint**: API 的访问地址，格式为 `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`。

### 🛠️ 兼容性 (Compatibility)
R2 支持常用的 S3 操作，如：
- `ListBuckets`, `CreateBucket`, `DeleteBucket`
- `PutObject`, `GetObject`, `DeleteObject`, `CopyObject`
- `CreateMultipartUpload` (分片上传大文件)
- `HeadObject` (获取元数据)
- **注意**: 部分 S3 特有功能（如 Glacier 归档、S3 Select）R2 暂不支持或工作方式不同。

---

## 2. 技术原理 (Technical Principles)

### ✍️ 签名机制 (Signature V4)
Cloudflare R2 使用标准的 **AWS Signature V4** 签名算法来验证请求。
- 客户端使用 Secret Key 对请求头、路径、时间戳等信息进行哈希计算。
- Cloudflare 收到请求后，用同样的算法计算并比对。
- 这确保了请求在传输过程中未被篡改，且请求者拥有权限。

---

## 3. 配置指南 (Configuration Guide)

### 3.1 获取凭证
1. 登录 Dashboard -> R2 -> 右侧 **Manage R2 API Tokens**。
2. 点击 **Create API token**。
3. 权限选择 **Admin Read & Write** (或根据需要最小化权限)。
4. 复制 Access Key ID, Secret Access Key 和 Endpoint。

### 3.2 使用 AWS SDK for JS (Node.js)
```javascript
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const S3 = new S3Client({
  region: "auto",
  endpoint: "https://<ACCOUNT_ID>.r2.cloudflarestorage.com",
  credentials: {
    accessKeyId: "ACCESS_KEY_ID",
    secretAccessKey: "SECRET_ACCESS_KEY",
  },
});

await S3.send(new PutObjectCommand({
  Bucket: "my-bucket-name",
  Key: "hello.txt",
  Body: "Hello R2!",
}));
```

### 3.3 使用 Python (Boto3)
```python
import boto3

s3 = boto3.client('s3',
  endpoint_url = 'https://<ACCOUNT_ID>.r2.cloudflarestorage.com',
  aws_access_key_id = 'ACCESS_KEY_ID',
  aws_secret_access_key = 'SECRET_ACCESS_KEY',
  region_name = 'auto' # 必须指定，虽然 R2 自动处理
)

s3.upload_file('local.txt', 'my-bucket-name', 'remote.txt')
```

---

## 4. 流程图 (Flowchart)

### S3 API 签名与验证流程

此图展示了 client 端与 R2 Server 端如何通过 Signature V4 建立信任。

```mermaid
flowchart TD
    subgraph Client ["客户端 (SDK/Tool)"]
        Raw["原始请求 (PUT /file)"]
        Secret["Secret Key"]
        
        Calc["1. 计算哈希 (SHA-256)"]
        Sign["2. 生成签名 (Signature)"]
        Header["3. 添加 Authorization 头"]
        
        Raw --> Calc --> Sign --> Header
        Secret -.-> Sign
    end

    subgraph Server ["R2 服务器"]
        Recv["接收请求"]
        Verify["验证签名"]
        Process["处理请求"]
        
        Recv --> Verify
        Verify --"✅ 通过"--> Process
        Verify --"❌ 失败"--> 403["403 Forbidden"]
    end

    Header --> Recv
```

### 迁移架构对比

展示从 AWS S3 迁移到 Cloudflare R2 的架构变化（极小）。

```mermaid
flowchart LR
    App["应用服务器 (Node/Python/Go)"]
    
    subgraph Old ["原生 AWS S3"]
        S3["AWS S3 Bucket"]
    end
    
    subgraph New ["Cloudflare R2"]
        R2["R2 Bucket"]
    end

    App --"AWS SDK (Endpoint: aws.com)"--> S3
    
    style S3 fill:#ddd,stroke-dasharray: 5 5
    
    App --"AWS SDK (Endpoint: r2.cloudflarestorage.com)"--> R2
    
    style R2 fill:#9f9,stroke:#333
    linkStyle 1 stroke:#f00,stroke-width:2px,stroke-dasharray: 3 3
```

---

## 5. 总结 (Summary)

- **无缝迁移**: 将现有的 S3 应用迁移到 R2 通常只需要改 3 行代码 (Endpoint, Access Key, Secret Key)。
- **Region Auto**: 在配置 SDK 时，`region` 通常设置为 `auto`，因为 R2 是全球分布的。
- **工具生态**: 你可以使用 rclone, Cyberduck, Transmit 等任何支持 S3 的工具管理你的 R2 文件。

---

## 6. 教学理解 (Teaching Insights)

S3 API 就像是云存储界的 "USB C 接口"。
- AWS S3 是这个接口的发明者。
- Cloudflare R2 也完美支持了这个接口。
- 这意味着你买的任何"充电线"（AWS SDK, Boto3, rclone）都能插在 R2 上用，而且电费（流量费）全免！

---

[⬅️ 上一章: R2 对象存储入门](../7.4-r2-basics/README.md) | [下一章: 静态网站托管 ➡️](../7.6-static-hosting/README.md)
