# 11.1 Workers AI 平台概览

## 1. 什么是 Workers AI?

Workers AI 是一个**推理即服务 (Inference-as-a-Service)** 平台。

*   **传统方式**: 你需要买 GPU 服务器，安装 CUDA 驱动，配置 PyTorch 环境，加载模型，通过 Flask 暴露 API... 非常痛苦。
*   **Workers AI**: Cloudflare 已经在全球数据中心部署了 GPU (主要是 NVIDIA A100/L40S)。你只需要调用一个函数 `env.AI.run()`，任务就会被分发到最近的有空闲 GPU 的节点执行。

## 2. 核心架构

Cloudflare 并不是在每个边缘节点通过 CPU 跑模型（那太慢了），而是采用 **Residency (驻留)** 架构。

```mermaid
graph TD
    User["用户 (北京)"] --> |请求| Edge["边缘节点 (北京)"]
    Edge --> |内部调度| GPU_Node["GPU 节点 (东京/新加坡)"]
    GPU_Node --> |加载模型| Model[Llama-3-8b]
    Model --> |推理结果| GPU_Node
    GPU_Node --> |返回| Edge
    Edge --> |返回| User
```

虽然存在一次内部跳转，但由于 Cloudflare 骨干网的优势，整体延迟依然极低 (通常 < 100ms)。

## 3. 模型库 (Model Catalog)

Cloudflare 托管了大量开源模型，涵盖：
*   **文本生成**: Llama 3, Mistral, Gemma
*   **语音识别**: Whisper
*   **图像生成**: Stable Diffusion XL
*   **文本嵌入**: BGE-M3 (用于向量搜索)
*   **翻译**: M2M100

你不需要自己上传这些模型，它们已经预加载在各种 GPU 节点的显存里了，随时待命。

## 4. 2025 新趋势：BYOM (Bring Your Own Model)

虽然主要是用托管模型，但 Cloudflare 现在也支持 **Custom Models (Upload via R2)**。只要是兼容 `.gguf` 或 `.onnx` 格式的模型，你可以上传到自己的 R2 Bucket，让 Workers AI 加载并运行。

---

[下一节: 11.2 AI 模型运行入门](../11.2-ai-models-basics/)
