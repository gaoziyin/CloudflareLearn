# 11.3 文本生成 (LLMs)

这是最热门的领域。我们将使用 Llama 3 来构建一个聊天接口。

## 1. 消息格式

LLM 通常接受一个 `messages` 数组，包含对话历史：

```javascript
const messages = [
    { role: "system", content: "你是一个乐于助人的编程助手。" },
    { role: "user", content: "如何反转一个二叉树？" }
];
```

## 2. 流式响应 (Streaming)

LLM 生成回复需要时间。如果等待全部生成完再返回，用户体验会很差。我们使用 **Server-Sent Events (SSE)** 来流式传输每一个生成的 Token。

Workers AI 原生支持流式输出：`stream: true`。

## 3. 实战代码

请查看同级目录下的 `src/index.js`。我们将实现一个支持流式传输的 Chat API。

### 关键参数

*   `max_tokens`: 生成的最大长度。
*   `temperature`: 随机性 (0.0 = 确定性, 1.0 = 创造性)。
*   `stream`: 是否开启流式传输。

## 4. 2025 新模型推荐

*   **Llama 3 (8B)**: 速度快，性能强，通用首选。
*   **Mistral Large**: 逻辑推理能力更强。
*   **Qwen 2 (通义千问)**: 中文能力极佳。

---

[下一节: 11.4 图像生成](../11.4-image-ai/)
