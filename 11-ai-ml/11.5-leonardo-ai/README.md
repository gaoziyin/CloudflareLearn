# 11.5 Leonardo.Ai 集成 (2025)

Cloudflare 不仅支持开源模型，还在 2025 年推出了与顶级商业模型厂商的**原生集成**。

## 1. 为什么用 Leonardo?

虽然 Stable Diffusion 不错，但 **Leonardo.Ai** (Phoenix 模型) 在艺术审美、Logo 设计、游戏资产生成方面处于行业顶尖水平。
通过 Cloudflare 集成，你可以在 Workers 内部以极低延迟调用 Leonardo API，而无需担心复杂的鉴权和网络跳跃。

## 2. 使用方法

你需要在 Cloudflare Dashboard -> AI -> Partners 中绑定你的 Leonardo.Ai 账户。

```javascript
/* 
  调用方式几乎一样，只是模型名称变成了 partner 及其特定的输入格式
*/
const response = await env.AI.run(
  "@partner/leonardo/phoenix-v1", 
  {
    prompt: "A mystical forest logo, vector art, minimal",
    style: "LOGODESIGN"
  }
);
```

这开启了构建专业级设计工具的大门。

---

[下一节: 11.6 Deepgram 语音识别](../11.6-deepgram/)
