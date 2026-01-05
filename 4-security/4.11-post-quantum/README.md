# 4.11 Post-Quantum 后量子加密（PQC）：为“未来的量子计算”提前加固

> 目标：你能说清楚“量子威胁影响了什么（主要是密钥交换与公钥加密）”、为什么会出现“Harvest now, decrypt later（先抓包后解密）”，以及为什么很多系统会采用 **Hybrid（混合密钥交换）** 过渡；并能用一个小脚本理解“把多路共享秘密合成会话密钥”的基本方法。

## 1) 量子威胁到底威胁什么？

量子计算并不是“把所有密码都秒了”。它对不同算法的影响不一样：

- **公钥密码/密钥交换（高风险）**
  - 例如：RSA、传统椭圆曲线相关（常见于 TLS 的密钥交换/签名体系）
  - 原因：存在针对这类问题的量子算法（这里先不展开数学细节）
- **对称加密/哈希（相对更稳，但需要更长密钥/更强参数）**
  - 例如：AES、SHA-256
  - 通常认为量子会“降安全强度”，因此常见对策是提升密钥长度/参数

你在 Cloudflare/网站安全场景里最需要关心的是：

- **TLS 连接建立时的密钥交换**
- **证书与签名体系的迁移路径**

---

## 2) 为什么要提前做？Harvest Now, Decrypt Later

攻击者可以现在就：

1. 在链路上抓取加密流量（录下来）
2. 未来一旦具备足够的量子能力，就尝试解密历史流量

所以：

- “今天看起来安全”的连接，可能在未来变得可解。
- 对于需要长期保密的数据（PII、合同、医疗、密钥材料），这个风险更现实。

---

## 3) 迁移策略：Hybrid（混合）是现实世界的过渡方案

在完全切到 PQC 之前，很多系统会采用 **Hybrid Key Exchange** 的思路：

- 同时跑两套（或多套）密钥协商机制
- 把得到的共享秘密合成一个会话密钥

直觉上：

- 只要其中一套机制仍安全，会话密钥就仍然安全（取决于具体组合与 KDF 设计）
- 这能降低“新算法/新实现的未知风险”

在 Cloudflare 这类大规模平台上，Hybrid 的价值尤其大：

- 更容易渐进式上线
- 更容易观测兼容性与失败率
- 可回滚

---

## 4) 与 TLS 的关系（你需要记住的最小集合）

你不必把 TLS 细节背下来，但要抓住这几个点：

- TLS 握手阶段：双方要协商出一个**共享的会话密钥**
- Hybrid 思路：
  - 共享秘密 A（传统 ECDH 等）
  - 共享秘密 B（PQC KEM 等）
  - 通过 KDF（例如 HKDF）合成最终会话密钥

---

## 5) 代码示范：Hybrid 会话密钥的“合成”

本章示例脚本做两件事：

1. 用 Node 内置的 X25519 演示一次“经典密钥交换”得到共享秘密 `ecdhSecret`
2. 用随机数模拟一个“PQC 共享秘密” `pqcSecret`（只用于演示 KDF 组合，不代表真实 PQC 算法）
3. 把两者通过 HKDF 合成为 `sessionKey`

运行：

```bash
node .\4-security\4.11-post-quantum\examples\hybrid-session-key-demo.js
```

你会看到：

- 客户端与服务端的 `ecdhSecret` 相等
- `sessionKey` 由两路输入共同决定

---

## 6) 落地建议（偏工程化）

- 先识别“需要长期保密”的数据与链路（例如导出文件、备份、长期存档日志）
- 关注供应商/平台的 PQC/Hybrid 支持与发布节奏
- 迁移要先做可观测性：握手失败率、客户端兼容、性能开销

---

## 流程图与可视化 (Visual Diagrams)

## 图 1：Harvest now, decrypt later 的直觉

```mermaid
flowchart LR
  A[Today: capture encrypted traffic] --> B[Store ciphertext]
  B --> C[Future: stronger compute]
  C --> D[Attempt decryption]
  D --> E[Long-term secrets at risk]
```

---

## 图 2：Hybrid 密钥协商（抽象层）

```mermaid
flowchart TD
  C[Client] -->|Key agreement A| SA[Shared secret A]
  C -->|Key agreement B| SB[Shared secret B]
  SA --> KDF[HKDF / KDF combine]
  SB --> KDF
  KDF --> K[Session key]
  S[Server] --> SA
  S --> SB
```

---

## 图 3：TLS 视角的最小心智模型

```mermaid
sequenceDiagram
  participant Client
  participant Server
  Client->>Server: ClientHello (supported groups/params)
  Server->>Client: ServerHello (selected params)
  Note over Client,Server: Derive shared secrets (A and optionally B)
  Note over Client,Server: KDF combines secrets into traffic keys
  Client->>Server: Encrypted application data
  Server->>Client: Encrypted application data
```

---

## 小结

- 量子威胁主要冲击公钥体系（密钥交换/签名），对称与哈希更多是“降强度、需加固参数”。
- “先抓包后解密”让长期保密场景必须提前规划。
- 工程上常见过渡方案是 Hybrid：多路共享秘密 + KDF 合成会话密钥。
