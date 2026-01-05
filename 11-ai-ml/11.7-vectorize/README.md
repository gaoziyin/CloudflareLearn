# 11.7 Vectorize 向量数据库

要让 AI "拥有记忆" 或 "理解特定领域的知识"，我们需要 **RAG (检索增强生成)**。而 RAG 的核心是向量数据库。

**Vectorize** 是 Cloudflare 原生的、全球分布的向量数据库。

## 1. 核心概念

*   **Embedding (嵌入)**: 将一段文本（如 "Cloudflare is fast"）转化为一个长长的数字数组（向量，如 `[0.1, 0.9, -0.5, ...]`)。意思相近的文本，向量距离也很近。
*   **Index (索引)**: 存储这些向量并支持快速且相似性查询的结构。

## 2. 工作流

1.  **用户提问**: "如何重置密码？"
2.  **生成向量**: 调用 Embedding 模型将问题转为向量。
3.  **查询**: 去 Vectorize 数据库找最相似的 3 个文档片段。
4.  **生成**: 将找到的文档片段 + 问题，一起扔给 LLM 生成答案。

## 3. 代码示例

查看 `src/index.js` 了解如何插入和查询向量。

1.  **创建索引**: `npx wrangler vectorize create my-index --dimensions=768 --metric=cosine`
2.  **绑定**: 在 `wrangler.toml` 配置 `[[vectorize]]`。

---

[下一节: 11.8 AutoRAG 托管 RAG](../11.8-autorag/)
