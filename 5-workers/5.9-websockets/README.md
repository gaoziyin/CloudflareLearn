# 5.9 WebSocket：在 Worker 上实现实时通信

本章目标：用最少的概念，搞清楚 **WebSocket 是怎么从 HTTP 升级出来的**，以及在 **Cloudflare Workers** 里如何用 `WebSocketPair` 快速写出一个可靠的实时连接（echo / 广播的雏形 / 心跳 / 关闭码）。

> 你当前环境里 `wrangler` 可能不可用，所以本章示例分两部分：
> 1) **Worker 写法**：贴近线上（`WebSocketPair`）。
> 2) **本地可运行自检**：用 Node.js 做一个“WebSocketPair 行为模拟器”，验证事件流、发送与关闭逻辑。

---

## 1. WebSocket 是什么

WebSocket 是一种 **建立在 TCP 之上的全双工** 通信协议：
- 连接建立后，客户端与服务端都可以随时主动发送消息。
- 相比 HTTP 的“请求-响应”，WebSocket 更适合：聊天、协同编辑、实时通知、在线游戏状态、实时看板等。

它的关键点不是“换了个端口”，而是：
- **先用 HTTP 发起一次升级请求（Upgrade）**
- 服务器同意后，连接变为 WebSocket，后续帧不再是 HTTP 报文

---

## 2. 关键原理：HTTP Upgrade（升级握手）

浏览器建立 WebSocket 时，第一步会发出类似这样的请求（概念化）：

- `GET /ws`
- `Upgrade: websocket`
- `Connection: Upgrade`
- `Sec-WebSocket-Key: ...`

服务端若同意，返回：
- 状态码 `101 Switching Protocols`
- `Upgrade: websocket`

从这以后，这条 TCP 连接就被“切换”到 WebSocket 协议。

在 Workers 里，你通常不需要手写 `Sec-WebSocket-Accept` 的计算；平台提供了 `WebSocketPair` 来帮你建立一对“连接两端”。

---

## 3. Workers 里的 WebSocket 心智模型

在 Cloudflare Workers：
- 你的入口依然是 `fetch(request, env, ctx)`
- 如果 `request.headers.get('Upgrade') === 'websocket'`，你就走 WebSocket 分支
- 创建 `new WebSocketPair()`，得到一对 socket：`client` 与 `server`
- **你在 Worker 里拿到的是 server 端**，通常要 `server.accept()` 并绑定事件
- 把 **client 端** 塞进 `Response` 返回（状态 101），浏览器拿到的就是那条连接

核心伪代码：

```js
const pair = new WebSocketPair();
const client = pair[0];
const server = pair[1];
server.accept();
server.addEventListener('message', (evt) => server.send(evt.data));
return new Response(null, { status: 101, webSocket: client });
```

---

## 4. 实战：一个可靠的 Echo（带欢迎语、关闭码）

本章给你两个文件：
- `examples/worker-ws-echo.mjs`：Worker 写法（贴近线上）
- `examples/local-sim.js` + `examples/ws-pair-sim.js`：Node 本地自检（不用 wrangler）

你会看到几个工程化要点：
- 对非 WebSocket 请求返回普通 HTTP（例如 `/health`）
- 对 WebSocket：
  - `accept()` 后先发欢迎语（可用于版本号/协议信息）
  - 收到文本就原样 echo
  - 收到 `close` 时记录原因并主动关闭（演示 close code）

---

## 5. 常见坑与最佳实践（简明版）

- **别忘了 accept**：Workers 里 `server.accept()` 是必须的。
- **消息类型**：`message` 可能是字符串或二进制；教学示例先处理字符串。
- **心跳**：很多真实系统会做 ping/pong 或应用层心跳，避免中间网络设备静默断开。
- **广播与状态**：Worker 是无状态实例，别把“连接列表”当成永远存在。
  - 需要广播：常用 Durable Objects 或专门的状态层。

---

## 6. 小结

- WebSocket 用一次 HTTP Upgrade 把连接切换到全双工。
- Workers 里用 `WebSocketPair`：server 端在 Worker 内处理事件，client 端随 `101` 响应返回。
- 本章示例用 Node 模拟 `WebSocketPair` 行为，保证你在没有 wrangler 的环境下也能跑通逻辑。

下一章如果继续（例如广播、房间、鉴权），我们会引入更“接近生产”的状态管理方式（通常是 Durable Objects）。
