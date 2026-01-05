# 5.10 RealtimeKit：实时音视频的“最小正确理解”

RealtimeKit 可以把“实时音视频”里最复杂、最容易踩坑的部分（媒体转发、规模化房间、网络穿透、QoS 等）托管起来，让你更专注在：
- **用户鉴权**（谁能进哪个房间）
- **房间/成员管理**（谁在线、谁在发言/共享屏幕）
- **业务协议**（麦克风开关、举手、主持人、白名单等）

> 本章目标：不纠结 WebRTC 的全部细节，用工程视角把链路拆成“控制面 vs 媒体面”，并给出一个 **可本地运行的模拟**：
> - 用 Worker 思路签发短期 token（不暴露密钥）
> - 用本地信令服务模拟“加入房间/交换 offer-answer/ICE”这类控制消息
> 
> 注意：本章示例**不会**真的采集摄像头/麦克风（这需要浏览器 + WebRTC 真实栈 + RealtimeKit 平台）。我们把它拆成你能跑得通、看得懂的“骨架”。

---

## 1. 一句话理解 RealtimeKit

把实时音视频系统拆成两块：

1) **控制面（Control Plane）**：
- 加入房间、成员列表
- 发布/订阅（我发音频、你订阅我的音频）
- 信令（offer/answer/ICE）
- 鉴权 token

2) **媒体面（Media Plane）**：
- 真正的音视频帧在网络里怎么走
- SFU/转发、带宽自适应、抗抖动

RealtimeKit 的价值：你自己写业务逻辑（控制面的一部分），**媒体面交给托管服务**。

---

## 2. 技术原理：为什么需要“信令 + 媒体”两条路

很多人误解：WebRTC = 视频流本身。

更准确：
- **媒体数据**（音视频帧）会走一条“高频、低延迟”的通道
- 但要建立这条通道，需要先交换一堆协商信息（这就是**信令**）

信令消息常见包括：
- `offer` / `answer`：双方描述自己能支持什么编解码/网络信息
- `ice` candidate：告诉对方“我可能从哪些地址能连到我”

信令怎么传？
- 常见是 WebSocket（也可以 HTTP、SSE、MQTT…）

RealtimeKit 通常会提供更完整的托管控制面能力，让你不用从零搭建这些机制。

---

## 3. Worker 在其中扮演什么角色（很关键）

一个很实用的架构是：
- 浏览器永远不直接拿到“RealtimeKit 的长期密钥”
- 浏览器需要加入房间时，先请求你的 Worker：
  - Worker 做鉴权（登录态/权限）
  - Worker 签发一个**短期 token**（比如 60 秒有效）
  - 浏览器拿 token 去连 RealtimeKit

这样即使 token 泄露：
- 也有过期时间
- 还能绑定房间/用户

本章示例会本地模拟这个 token 签发（HMAC 签名），让你理解它为什么安全、如何落地。

---

## 4. 本章示例（本地可跑）

在 `examples/` 里有两个重点：

- `token-worker.mjs`
  - Worker 风格的 token 签发函数：`mintToken({room, userId, ttlSeconds})`
  - 只演示原则：**短期、绑定房间、可验证**

- `local-sim.js`
  - 启动一个本地“控制面/信令服务”（HTTP + 轮询），不依赖第三方库
  - 模拟两个客户端加入同一房间，交换 `offer`/`answer`/`ice`
  - 同时演示：token 校验失败/过期会被拒绝

运行：

```bash
node .\5-workers\5.10-realtimekit\examples\local-sim.js
```

---

## 5. 最小最佳实践清单

- token **短期有效**（例如 60s）
- token **绑定房间 + 用户**（服务端可审计、可撤销）
- 控制面协议要“可回放”与“可观测”（日志里不打印敏感字段）
- 真正的媒体面问题（SFU、带宽、抖动、弱网）尽量交给托管能力

---

## 图解：RealtimeKit

### 图 1：控制面 vs 媒体面

```mermaid
flowchart LR
  subgraph ControlPlane[Control Plane]
    C[Client] -->|join room| W[Worker auth]
    W -->|mint short token| C
    C -->|signaling| SIG[Signaling]
  end

  subgraph MediaPlane[Media Plane]
    C2[Client] <--> RK[RealtimeKit SFU]
  end

  C --- C2
  SIG -. exchange offer answer ice .- RK
```

### 图 2：token 签发与校验（最小安全闭环）

```mermaid
sequenceDiagram
  participant U as User
  participant C as Browser
  participant W as Worker
  participant S as Signaling

  U->>C: Click Join
  C->>W: GET /token?room=...&user=...
  W-->>C: token (short ttl)
  C->>S: POST /join (token)
  S->>S: verify token
  S-->>C: joined
```

### 图 3：信令交换（offer answer ice）

```mermaid
sequenceDiagram
  participant A as Client A
  participant S as Signaling
  participant B as Client B

  A->>S: join room
  B->>S: join room

  A->>S: send offer to B
  S-->>B: deliver offer
  B->>S: send answer to A
  S-->>A: deliver answer

  A->>S: send ice
  S-->>B: deliver ice
  B->>S: send ice
  S-->>A: deliver ice
```

## 6. 小结

- RealtimeKit 不是“一个 API”，而是把实时音视频的复杂度分层托管。
- 你需要牢牢记住两条路：**控制面（信令/权限/房间）** 与 **媒体面（音视频帧）**。
- Worker 最常见的价值：**签发短期 token**，避免把长期密钥下发到客户端。
