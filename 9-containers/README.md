# Module 9: Cloudflare Containers (2025 新功能)

> **前言**: 这是一个面向未来的模块。在 2024 年之前，Cloudflare 主要依赖 Workers (V8 Isolate) 来提供计算能力。到了 2025 年，Cloudflare 终于补齐了最后一块拼图——**全功能容器支持 (Workers Containers)**。

## 📖 简介

Cloudflare Containers 允许你在 Cloudflare 的边缘网络中运行标准的 Docker 容器。这意味着你不再受限于 JavaScript/Wasm 环境，可以使用 Python, Go, Rust, Ruby, PHP 等任何语言，以及它们庞大的生态系统（如 numpy, pandas, ffmpeg）。

它不是要取代 Workers，而是与 Workers 互补：
*   **Workers**: 轻量级、纳秒级启动、高并发 IO 密集型任务。
*   **Containers**: 重量级、完整 Linux 环境、CPU/GPU 密集型任务、传统应用迁移。

## 🗺️ 章节概览

| 章节 | 名称 | 描述 |
|:---:|:---|:---|
| 9.1 | [Containers 核心概念](./9.1-containers-intro/) | Isolate 与 Container 的架构对比 |
| 9.2 | [容器部署基础](./9.2-deploy-basics/) | 编写 Dockerfile 并使用 Wrangler 部署 |
| 9.3 | [完整 Linux 环境支持](./9.3-linux-support/) | 运行 Python, Node.js 等传统运行时 |
| 9.4 | [Workers 编排与互联](./9.4-workers-orchestration/) | 使用 Service Bindings 让 Worker 调用容器 |
| 9.5 | [资源配置与优化](./9.5-resources-config/) | CPU、内存配置与自动扩缩容 |
| 9.6 | [机器学习工作负载](./9.6-ml-workloads/) | 运行 PyTorch/TensorFlow 模型 |
| 9.7 | [媒体处理应用](./9.7-media-processing/) | 使用 FFmpeg 处理音视频 |
| 9.8 | [实战项目：多语言微服务架构](./9.8-project-container-app/) | 结合 Worker 网关与 Python 后端的完整应用 |

## 🛠️ 前置准备

*   **Wrangler v3.50+**: 需要最新版 CLI 支持容器命令。
*   **Docker Desktop**: 本地开发和构建镜像需要。
*   **Workers Paid Plan**: 容器服务按 CPU/内存使用量计费，必须是付费账户。

---

> 💡 **大师的理解**: 如果说 Workers 是灵动的 *摩托车* (快速、敏捷)，那么 Containers 就是重型的 *卡车* (承载力强)。真正的高手懂得如何组合使用它们——用摩托车送快递(处理API请求)，用卡车搬家(处理数据分析)。
