# 11.8 AutoRAG 托管 RAG (2025)

在 11.7 节中，我们需要手动生成向量、插库、查询、再拼接 Prompt。这很繁琐。
**AutoRAG** 是 2025 年推出的全托管服务，将这个过程自动化了。

## 1. 概念

你只需要把文档（PDF, Markdown, HTML）扔给 AutoRAG。它会自动：
1.  **Chunking**: 切分文档。
2.  **Embedding**: 生成向量。
3.  **Indexing**: 存入 Vectorize。
4.  **Retrieval**: 当你提问时，自动检索相关片段。
5.  **Generation**: 自动调用 LLM 回答。

## 2. 使用方法

这主要通过 Dashboard 或 API 进行配置，而在 Worker 中调用非常简单：

```javascript
// 假设你已经在 Dashboard 上上传了 "Company Policy" 知识库
const response = await env.AI.run("@cf/meta/llama-3-8b-instruct", {
  prompt: "每年的年假有多少天？",
  context: {
    knowledge_base_id: "kb-123456" // 指定知识库 ID
  }
});
```

Workers AI 会在后台自动完成 "检索 + 增强" 的过程，直接给你最终答案。这大大降低了构建 AI 知识库应用的门槛。

---

[下一节: 11.9 AI Gateway](../11.9-ai-gateway/)
