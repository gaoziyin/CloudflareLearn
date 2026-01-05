# 11.9 AI Gateway

除了 Workers AI，你可能还在用 OpenAI, Anthropic, HuggingFace 的 API。如何统一管理这些分散的 AI 调用？
**AI Gateway** 是一个反向代理，用于观察和控制所有的 AI 流量。

## 1. 核心功能

1.  **Analytics (分析)**: 谁调用了什么？花了多少 Token？成本是多少？
2.  **Caching (缓存)**: 如果两次提问一样，直接返回缓存结果，**省钱且速度极快**。
3.  **Rate Limiting (限流)**: 防止被用户刷爆 API Key。
4.  **Fallback (回退)**: 如果 OpenAI 挂了，自动切换到 Azure OpenAI 或 Anthropic。

## 2. 使用方法

你不需要改代码逻辑，只需要改 **Base URL**。

**原始 OpenAI 调用**:
```javascript
const openai = new OpenAI({
  apiKey: "sk-...",
  baseURL: "https://api.openai.com/v1"
});
```

**经过 AI Gateway**:
```javascript
const openai = new OpenAI({
  apiKey: "sk-...", // 依然是原来的 Key
  baseURL: "https://gateway.ai.cloudflare.com/v1/{account_id}/{gateway_id}/openai"
});
```
就这样！所有的流量现在都经过 Cloudflare，你可以在 Dashboard 上看到漂亮的图表，并开启缓存功能。

---

[下一节: 11.10 MCP 多云协议](../11.10-mcp/)
