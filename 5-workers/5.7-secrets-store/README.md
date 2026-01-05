# 5.7 Secrets Store 密钥存储：把“密钥”从部署流程里抽离出来

> 目标：你能理解 Secrets Store 解决的问题：**密钥集中托管、按需取用、权限最小化、审计与轮换**；并能用本章脚本理解“取密钥 = 网络读取 + 可缓存 + 版本可轮换”的工程形态。

> 说明：Cloudflare 的 Secrets Store 属于平台能力，具体 UI/命令/权限模型会随版本迭代。本章以**通用的安全工程原则**讲清楚“为什么要这么做、怎么用才安全”，并用本地脚本模拟核心机制。

---

## 1) 为什么还需要 Secrets Store？5.6 的 secrets 不够吗？

在 5.6 我们学了：

- vars（配置）可以写进配置文件
- secrets（密钥）不能入库、不能进日志

但很多团队会进一步遇到这些问题：

- **密钥散落**：不同环境、不同服务各存一份，难统一治理
- **轮换成本高**：改一次密钥要改很多地方，发布也更频繁
- **权限过大**：开发/CI 可能拿到超出所需的密钥
- **审计困难**：谁在什么时候用了哪个密钥？

Secrets Store 的价值：

- 把密钥集中托管成“受控资源”
- Worker 运行时按需读取，不把密钥绑死在发布物里

---

## 2) 心智模型：密钥是“数据”，不是“代码配置”

你可以把 Secrets Store 当成：

- 一个受控的 K/V 存储（key → secret value）
- 具备权限控制、版本/轮换、审计

Worker 侧的典型使用方式是：

1. 请求进来
2. Worker 需要调用上游（需要 API token）
3. Worker 从 Secrets Store 读取 token（可短缓存）
4. 使用 token

关键点：

- **密钥不在代码仓库**
- **密钥不在构建产物**
- **密钥可独立轮换**（尽量不需要重新发布代码）

---

## 3) 你应该怎么设计“取密钥”这件事？

### 3.1 最小权限（Least Privilege）

- Worker A 只允许读它需要的密钥集合
- 读权限与写权限分离

### 3.2 缓存（Cache）

- 取密钥通常有网络开销
- 常见做法是：
  - **短 TTL 缓存**（例如 30 秒 / 1 分钟）
  - 避免每个请求都远程取一次

### 3.3 轮换（Rotation）

推荐“可平滑切换”的策略：

- 密钥有版本：v1、v2
- 一段时间内允许 v1/v2 并存
- 验证/调用失败时可以回退或做兼容

---

## 4) 本章示例：Secrets Store 模拟器

示例脚本：`examples/secrets-store-sim.js`

它会演示：

- 一个“受控的 secrets store”（内存模拟）
- `getSecret(name)` 有网络延迟 + TTL 缓存
- `rotateSecret(name)` 生成新版本
- Worker 侧读取 secret 时只打印 fingerprint（不打印明文）

运行：

```bash
node .\5-workers\5.7-secrets-store\examples\secrets-store-sim.js
```

你会看到：

- 第一次读取：MISS（模拟远程拉取）
- 过一会再读：HIT（命中缓存）
- 轮换后：拿到新版本（并展示“版本变化”）

---

## 5) 常见误区

- “把密钥放到 KV 就行了”
  - KV 适合配置/缓存/数据，不等于密钥托管系统；密钥需要更严格的权限与审计模型。
- “日志里打印一下方便排查”
  - 方便一次，风险长期。请用 fingerprint/长度等方式替代。
- “轮换=立刻把旧密钥删掉”
  - 更稳的是双版本并存一段时间，避免因客户端/上游传播延迟导致故障。

---

## 图解：Secrets Store

### 图 1：从“写死在配置里”到“运行时按需读取”

```mermaid
flowchart LR
  A[Worker code] --> B[Needs secret]
  B --> C[Secrets Store]
  C --> D[Return secret value]
  D --> E[Use secret to call upstream]
```

### 图 2：缓存减少读取开销

```mermaid
flowchart TD
  R[Request] --> G[getSecret]
  G --> H{Cache hit?}
  H -->|yes| C1[Return cached value]
  H -->|no| N[Remote fetch]
  N --> S[Store in cache with TTL]
  S --> C2[Return value]
```

### 图 3：轮换（新旧并存）

```mermaid
flowchart LR
  V1[Secret v1] --> USE1[Workers use]
  V2[Secret v2] --> USE2[Workers use]
  ROT[Rotate] --> V2
  NOTE[Grace period] --> USE1
  NOTE --> USE2
```

## 小结

- Secrets Store 的核心不是“存字符串”，而是：集中治理、最小权限、审计与可轮换。
- Worker 侧的关键工程点：按需读取 + 短缓存 + 不泄露日志 + 平滑轮换。
