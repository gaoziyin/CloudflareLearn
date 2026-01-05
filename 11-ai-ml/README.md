# Module 11: AI & Machine Learning

> **学习目标**：掌握 Cloudflare 强大的 Serverless AI 平台，从简单的文本生成到复杂的 RAG 应用，无需管理任何 GPU 基础设施。

## 📖 简介

欢迎来到 2026 年！Cloudflare 已经不仅仅是一个 CDN 或 WAF 厂商，它已经成为全球最大的 **边缘 AI 推理平台** 之一。

**Workers AI** 允许你在 Cloudflare 的全球边缘网络上运行最先进的开源模型（如 Llama 3, Stable Diffusion XL, Whisper）。你只需写几行 JavaScript 代码，就能调用强大的 GPU 算力。

## 🗺️ 章节概览

| 章节 | 名称 | 描述 |
|:---:|:---|:---|
| 11.1 | [Workers AI 平台概览](./11.1-workers-ai-intro/) | 理解全球 GPU 网络架构 |
| 11.2 | [AI 模型运行入门](./11.2-ai-models-basics/) | `env.AI.run()` 基础用法 |
| 11.3 | [文本生成 (LLMs)](./11.3-text-generation/) | 使用 Llama 3 构建聊天机器人 |
| 11.4 | [图像生成](./11.4-image-ai/) | Stable Diffusion XL 文生图 |
| 11.5 | [Leonardo.Ai 集成](./11.5-leonardo-ai/) | **(2025)** 使用顶级商业艺术模型 |
| 11.6 | [Deepgram 语音识别](./11.6-deepgram/) | **(2025)** 实时语音转文字 |
| 11.7 | [Vectorize 向量数据库](./11.7-vectorize/) | 存储语义向量，构建知识库 |
| 11.8 | [AutoRAG 托管 RAG](./11.8-autorag/) | **(2025)** 一键式知识检索增强生成 |
| 11.9 | [AI Gateway](./11.9-ai-gateway/) | AI 流量的可观测性、缓存与控制 |
| 11.10 | [MCP 多云协议](./11.10-mcp/) | **(2025)** 连接 AI Agent 协议标准 |
| 11.11 | [Firewall for AI](./11.11-firewall-ai/) | **(2025)** 防御 Prompt Injection 攻击 |
| 11.12 | [AI Audit](./11.12-ai-audit/) | **(2025)** 扫描 Shadow AI 使用情况 |
| 11.13 | [VibeSDK](./11.13-vibesdk/) | **(2025)** 快速构建 AI 应用 UI |
| 11.14 | [Constellation](./11.14-constellation/) | 在边缘运行自定义 ONNX 模型 |
| 11.15 | [实战项目：AI 聊天机器人](./11.15-project-ai-chatbot/) | 综合实战：打造你的私人助理 |

## 🛠️ 前置准备

*   **Workers Paid Plan**: 必须。Workers AI 按神经元 (Neurons) 计算量计费，虽然有免费额度，但生产环境建议付费。
*   **Wrangler**: 必须更新到最新版 (`v3.100+`) 以支持 2025 年的新功能。

---

> 💡 **大师的理解**: Cloudflare 的战略不是造最强的模型 (那是 OpenAI 的事)，而是做**最强的推理管道**。让模型离用户最近，延迟最低，且成本可控。这就是 "Region: Earth" 的 AI 版本。
