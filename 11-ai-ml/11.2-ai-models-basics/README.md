# 11.2 AI 模型运行入门

运行 AI 模型比你想象的要简单得多。这一节我们将学习基础的 `env.AI.run()` 语法。

## 1. 绑定配置

首先，你需要在 `wrangler.toml` 中添加 AI 绑定。这会给你的 Worker 注入一个全局变量 `env.AI`。

```toml
[ai]
binding = "AI"
```

## 2. 基础语法

`env.AI.run(modelName, inputs)`

*   **modelName**: 字符串，指定你要用的模型（例如 `@cf/meta/llama-3-8b-instruct`）。
*   **inputs**: 对象，包含该模型所需的输入参数（prompt, image, etc.）。

## 3. 示例代码：情感分析

这是一个不需要 GPU 也会跑的很快的小模型，用于判断文本是正面的还是负面的。

```javascript
export default {
  async fetch(request, env) {
    const response = await env.AI.run(
      "@cf/huggingface/distilbert-sst-2-int8", // 模型名
      {
        text: "I love coding with Cloudflare Workers!" // 输入
      }
    );

    // response 格式:
    // [
    //   { label: "POSITIVE", score: 0.99 },
    //   { label: "NEGATIVE", score: 0.01 }
    // ]

    return Response.json(response);
  }
};
```

## 4. 如何查找模型?

*   **Cloudflare Dashboard**: AI -> Models 页面有完整的、可视化的列表。
*   **API**: 可以通过 API 获取最新的模型列表。
*   **命名规则**: `@cf/<vendor>/<model-name>`。

---

[下一节: 11.3 文本生成 (LLMs)](../11.3-text-generation/)
