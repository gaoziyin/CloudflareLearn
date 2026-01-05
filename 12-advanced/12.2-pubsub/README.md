# 12.2 Cloudflare Pub/Sub (MQTT)

在 Module 8 中我们学了 DO WebSocket。虽然 WebSocket 很好，但对于低功耗 IoT 设备或大规模即时通讯，**MQTT** 协议更标准、更轻量。

## 1. 概念

Cloudflare Pub/Sub 是一个 **Serverless MQTT Broker**。
*   支持标准的 MQTT v3.1.1 / v5.0 协议。
*   客户端 (你的手机、传感器) 连接到 Cloudflare 边缘。
*   Cloudflare 处理消息的分发 (Publish/Subscribe)。

## 2. 与 Workers 集成

Pub/Sub 最强的地方在于它可以触发 Worker。

*   **IoT 场景**: 温度传感器发布消息到主题 `sensors/temp` -> 触发 Worker -> 写入 D1 数据库。
*   **Chat 场景**: 用户A发布消息到 `chat/room1` -> Broker 直接分发给该房间的其他在线用户 (无需 Worker 介入，极大降低成本)。

## 3. 配置示例

1.  **创建 Namespace**: `wrangler pubsub namespace create my-chat`
2.  **配置客户端**: 使用 MQTT.js 或 Paho MQTT 连接 `wss://<namespace>.cloudflare-pubsub.com`。

注意：你需要通过 Workers 生成 JWT (Json Web Token) 来让客户端进行身份验证连接。

---

[下一节: 12.3 Cloudflare Calls](../12.3-calls/)
