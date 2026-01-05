# 12.3 Cloudflare Calls (WebRTC)

构建一个像 Zoom 或 Google Meet 这样的实时音视频应用非常困难。你需要搭建 **SFU (Selective Forwarding Unit)** 服务器来转发媒体流，还要解决全球延迟问题。

**Cloudflare Calls** 就是一个全球分布式的 Serverless SFU。

## 1. 怎么工作?

它不处理信令 (Signaling)，它只处理媒体 (Media)。

1.  **Peer A (用户)**: 将自己的摄像头流 (MediaTrack) `Publish` 给 Cloudflare Calls API，获得一个 `trackId`。
2.  **Signaling**: 你的 Worker (通过 WebSocket) 将这个 `trackId` 告诉 Peer B。
3.  **Peer B (用户)**: 拿着 `trackId` 向 Cloudflare Calls 请求 `Subscribe`。
4.  **Calls**: 建立 Peer B 到边缘节点的 WebRTC 连接，将 Peer A 的画面转发给他。

**核心优势**: 解决了 WebRTC Mesh 模式下带宽爆炸的问题（N个人就要建立 N*(N-1) 个连接）。使用 Calls，每个人只需要建立 1 个上行连接和 N-1 个下行连接。

## 2. 适用场景

*   多人视频会议。
*   直播连麦。
*   在线教育白板协作 (+ 语音)。

---

[下一节: 12.4 Zaraz 第三方工具管理](../12.4-zaraz/)
