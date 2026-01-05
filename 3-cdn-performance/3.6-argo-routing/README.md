# 3.6 HTTP/3 与 QUIC（更少握手、更抗丢包）

> 🎯 **学习目标**：搞懂 HTTP/3 为什么会更快（QUIC 基于 UDP + TLS 1.3 + 0-RTT 思想），它解决了 HTTP/2 的哪些痛点（队头阻塞），以及在 Cloudflare 上你如何“确认是否启用/是否在用”。

---

## 📚 目录

1. [一句话理解 HTTP/3](#1-一句话理解-http3)
2. [HTTP/1.1 vs HTTP/2 vs HTTP/3：差别在哪里](#2-http11-vs-http2-vs-http3差别在哪里)
3. [技术原理：QUIC 做了什么](#3-技术原理quic-做了什么)
4. [Cloudflare 场景：启用与验证思路](#4-cloudflare-场景启用与验证思路)
5. [常见误区与排错](#5-常见误区与排错)
6. [总结](#6-总结)

---

## 1. 一句话理解 HTTP/3

**HTTP/3 = 跑在 QUIC 上的 HTTP。**

再翻译成人话：
- HTTP/1.1、HTTP/2 都跑在 TCP 上
- HTTP/3 跑在 QUIC 上，而 QUIC 跑在 UDP 上

所以 HTTP/3 的“快”，很多来自 QUIC 这层对连接建立与丢包恢复的优化。

---

## 2. HTTP/1.1 vs HTTP/2 vs HTTP/3：差别在哪里

### 2.1 HTTP/1.1：多连接并发，开销大

- 浏览器为了并行下载资源，经常会开很多 TCP 连接
- 每条连接都要握手、慢启动，成本高

### 2.2 HTTP/2：单连接多路复用，但仍受 TCP 约束

HTTP/2 的关键能力：
- **多路复用（multiplexing）**：同一条连接上并行传多个“流”

但 TCP 有一个底层特性：
- 发生丢包时，TCP 会阻塞后续数据的交付（队头阻塞）

结果：
- HTTP/2 解决了“应用层队头阻塞”（1.1 的串行问题）
- 但仍可能被 **TCP 层队头阻塞** 影响

### 2.3 HTTP/3：把多路复用下沉到传输层（QUIC）

HTTP/3 的核心直觉：
- 既然你要多路复用，那就让传输层原生支持“流”，避免 TCP 的队头阻塞。

---

## 3. 技术原理：QUIC 做了什么

你不需要背协议细节，只要掌握这几件事：

1) **基于 UDP**
- UDP 本身不保证可靠
- QUIC 在 UDP 之上自己实现可靠传输与拥塞控制

2) **TLS 1.3 一体化**
- QUIC 把加密握手与传输层结合起来
- 在很多场景下可以减少握手往返

3) **连接迁移（Connection Migration）**
- 例如手机从 Wi‑Fi 切到 4G，TCP 往往要重连
- QUIC 可以更平滑地迁移连接（体验更稳）

4) **更好的丢包恢复体验（常见场景）**
- 同一连接上某个流丢包，不一定拖累其他流的交付

---

## 4. Cloudflare 场景：启用与验证思路

### 4.1 启用思路（概念层）

在 Cloudflare 控制台里通常会有类似：
- HTTP/3 (with QUIC)

开启后，边缘可能会通过响应头 `alt-svc` 告诉浏览器：
- “我支持 h3，你下次可以用 h3 来连”

### 4.2 验证思路（你真的用上了吗）

验证通常分两步：

1) **看是否“宣告”支持**
- 观察响应头是否包含 `alt-svc: h3=...`

2) **看是否“实际使用”**
- 浏览器 DevTools 的 Protocol 列
- 或抓包工具

本仓库的脚本会做两件事：
- 打印 `alt-svc`（是否宣告 h3）
- 打印 TLS ALPN 协商结果（是否使用 h2 / http/1.1）

> 说明：Node 的内置 https 客户端通常不直接跑 HTTP/3，所以脚本侧重点是“宣告 h3”与“当前协商到的 h2/1.1”。

---

## 5. 常见误区与排错

### 5.1 看到 alt-svc ≠ 当前就在用 h3

`alt-svc` 更像是：
- “我支持 h3，你下次可以试试”

是否真的切到 h3，取决于：
- 客户端是否支持
- 网络策略（有些网络会限制 UDP/443）

### 5.2 网络封禁 UDP/443

表现：
- 浏览器一直退回 h2/h1

处理：
- 不要强求 h3；h2 依然很好

### 5.3 只在某些边缘节点生效

不同地区/节点可能行为略不同。

---

## 流程图与可视化 (Visual Diagrams)

## 1. HTTP/1.1 → HTTP/2 → HTTP/3（直觉版）

```mermaid
flowchart LR
    H1["HTTP/1.1\n多连接并发"] --> H2["HTTP/2\n单连接多路复用\n仍基于 TCP"] --> H3["HTTP/3\n基于 QUIC(UDP)\n多路复用下沉"]
```

---

## 2. h3 宣告与回退（简化）

```mermaid
sequenceDiagram
    participant B as Browser
    participant CF as Cloudflare

    B->>CF: 第一次请求（通常 h2/h1）
    CF-->>B: 200 + alt-svc: h3
    Note over B,CF: alt-svc 通常包含 h3 参数（端口 443、有效期等）
    Note over B: 记住“支持 h3”，下次尝试用 h3

    B->>CF: 后续请求（尝试 h3）
    alt UDP/443 可用且双方支持
        CF-->>B: 200（HTTP/3）
    else 网络限制或不支持
        CF-->>B: 回退到 HTTP/2 或 HTTP/1.1
    end
```

---

## 3. 验证思路：宣告 vs 实际使用

```mermaid
flowchart TB
    A["看到 alt-svc 吗?"] -->|是| B["表示: 宣告支持 h3"]
    A -->|否| C["可能未启用或未宣告"]

    D["DevTools Protocol\n或抓包"] --> E["确认: 实际是否在用 h3"]

    B --> D
    C --> D
```

---

## 6. 总结

- HTTP/3 的“快”主要来自 QUIC：减少握手成本、减轻队头阻塞影响、连接迁移更稳。
- Cloudflare 上验证要分清：**宣告支持（alt-svc）** vs **实际使用（Protocol）**。

本章脚本：`examples/http3-inspector.js`（打印 `alt-svc` 与 ALPN）。
