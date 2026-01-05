# 11.13 VibeSDK (2025)

开发 AI 应用不仅是写后端 Prompt，更重要的是前端交互。
**VibeSDK** 是 Cloudflare 推出的全栈 AI 应用开发框架。

## 1. 概念

它有点像 Next.js，但专门为 AI 优化：
*   **Server-Driven UI**: 所有的 UI 组件 (Chat Bubble, Image Card) 可以直接从 Worker 后端流式传输回来。
*   **Streaming First**: 原生支持文字、图片、音频的流式并在。

## 2. 示例

```javascript
import { Vibe, Stream } from "@cloudflare/vibe";

export default {
  async fetch(req, env) {
    const stream = new Stream();
    
    // 异步生成内容
    (async () => {
        stream.write("# Hello\n");
        stream.write("I am generating an image for you...\n");
        
        // 调用 AI 生图
        const img = await env.AI.run("...");
        // 直接将图片组件推送到前端
        stream.pushComponent("ImageCard", { src: img });
        
        stream.close();
    })();
    
    return new Response(stream);
  }
}
```

Vibe 让全栈工程师能用纯 JS/TS 快速构建类似 ChatGPT 的复杂界面。

---

[下一节: 11.14 Constellation 自定义模型](../11.14-constellation/)
