# 11.15 实战项目：AI 知识库助手

本节我们将综合运用 **Workers AI**, **Vectorize**, **AI Gateway** 构建一个能够回答私有知识的聊天机器人。

## 1. 架构设计

```mermaid
graph TD
    User --> |1. Question| Worker
    Worker --> |2. Embed Question| AI[Embedding Model]
    Worker --> |3. Search Vectors| Vectorize[Vector DB]
    Vectorize --> |4. Top K Chunks| Worker
    Worker --> |5. Prompt + Context| LLM[Llama 3]
    LLM --> |6. Answer| Worker
    Worker --> |7. Stream Response| User
    
    subgraph Operations
    LLM -.-> |Logs| Gateway[AI Gateway]
    end
```

## 2. 核心代码

请查看 `src/index.js`。代码主要包含两个路径：
1.  `/admin/upload`: 用于上传文档，生成向量并存入数据库 (Indexing)。
2.  `/chat`: 用户对话接口，执行 RAG 流程 (Retrieval + Generation)。

## 3. 部署步骤

1.  **创建 Vectorize 索引**:
    ```bash
    npx wrangler vectorize create knowledge-base --dimensions=768 --metric=cosine
    ```
2.  **配置 wrangler.toml**: 绑定 AI 和 VECTORIZE。
3.  **部署**: `npx wrangler deploy`

## 4. 测试

先调用 POST `/admin/upload` 存入一些关于你公司的文本。
然后调用 POST `/chat` 提问，看看它是否能基于刚才上传的内容回答。

---
**恭喜完成 Module 11！**
你现在已经掌握了构建下一代 AI Native 应用的核心技能。
