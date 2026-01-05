# 11.4 图像生成 (Stable Diffusion)

Workers AI 也支持强大的文生图 (Text-to-Image) 模型。

## 1. 核心模型

推荐使用 **Stable Diffusion XL Base 1.0**。它虽然大，但在 Cloudflare 全球 GPU 网络上运行也就是几秒钟的事。

*   **Model**: `@cf/stabilityai/stable-diffusion-xl-base-1.0`
*   **Input**: `prompt` (英文描述词)
*   **Output**: 二进制 PNG 图片数据。

## 2. 示例代码

```javascript
const response = await env.AI.run(
  "@cf/stabilityai/stable-diffusion-xl-base-1.0",
  {
    prompt: "Cyberpunk style city street, neon lights, rain, high detail",
    num_steps: 20 // 步数越多越精细，也越慢
  }
);

// response 是一个 ReadableStream (PNG)
// 可以直接返回给浏览器
return new Response(response, {
  headers: { "content-type": "image/png" }
});
```

---

[下一节: 11.5 Leonardo.Ai 集成](../11.5-leonardo-ai/)
