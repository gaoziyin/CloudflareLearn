# 5.9 练习：WebSocket

> 目标：在不依赖 wrangler 的前提下，靠本章的本地模拟器把“事件流/协议习惯/工程护栏”练熟。

## 练习 1：把欢迎语变成结构化 JSON

要求：
- 连接建立后服务端先发送 JSON：
  - `type: "welcome"`
  - `serverTime: ISO 字符串`
  - `version: "5.9"`
- 客户端收到后打印出来。

提示：在 `worker-ws-echo.mjs` 里发送 `JSON.stringify(obj)`。

---

## 练习 2：实现简单的命令协议

把消息当成命令：
- `ping` → 回复 `pong`（并带上当前时间）
- `echo:xxxx` → 回复 `xxxx`
- 其他消息 → 回复错误 JSON：`{error, code}`

要求：
- 错误码用 `BAD_COMMAND`

---

## 练习 3：实现“最大消息长度”保护

要求：
- 若收到的字符串长度超过 256：
  - 回复错误 JSON：`{error: "message too large", code: "MSG_TOO_LARGE"}`
  - 然后用 close code `1009` 关闭连接

---

## 练习 4：实现应用层心跳（可选）

要求：
- 客户端每 5 秒发一次 `ping`
- 服务端收到后回 `pong`
- 客户端若连续 2 次未收到 `pong`，主动关闭连接

提示：本章本地模拟器可跑通“定时器 + message”这条链路。

---

## 练习 5：思考题（写在 README 或笔记里）

- 为什么 Worker 里不建议用全局变量保存“所有连接列表”？
- 如果你要做“聊天室广播”，为什么 Durable Objects 常常是更合适的选择？
