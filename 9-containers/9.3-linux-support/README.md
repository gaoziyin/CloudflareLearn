# 9.3 完整 Linux 环境支持

Cloudflare Containers 提供了一个几乎完整的 Linux 用户空间。这意味着“只要能在 Linux 上跑，就能在这里跑”。

## 1. 支持的发行版 (Base Images)

你可以使用任何你喜欢的 Linux 发行版作为基础镜像：
*   **Alpine**: 推荐。体积极小 (< 10MB)，启动最快。
*   **Debian / Ubuntu**: 兼容性最好，适合需要复杂依赖的场景。
*   **Distroless**: Google 推出的无 Shell 镜像，最安全。

## 2. 语言运行时支持

这彻底打破了 Workers 只能用 JS/Wasm 的限制：

*   **Python**: 运行 Django, Flask, FastAPI, PyTorch, NumPy, Pandas。
*   **Go**: 编译成二进制直接运行，即使没有垃圾回收也能高效执行。
*   **Rust**: 虽然 Workers 也能跑 Rust (通过 Wasm)，但容器可以让你直接运行原生二进制，性能更好，且支持多线程。
*   **Java / JVM**: 是的，你甚至可以跑 Spring Boot！(虽然启动时间可能稍长)。
*   **PHP**: 迁移传统的 WordPress 或 Laravel 应用。
*   **Ruby**: Rails 应用。

## 3. 系统级依赖

在 Dockerfile 中，你可以安装任何系统库。

**示例：安装 FFmpeg 和 ImageMagick**
```dockerfile
FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y \
    ffmpeg \
    imagemagick \
    ghostscript \
    && rm -rf /var/lib/apt/lists/*
```
这在以前的 Workers 中几乎是不可能做到的（或者需要极其痛苦的 Wasm 编译过程）。

## 4. 文件系统

*   **/** (Root FS): 来源于你的镜像，是**只读**的（为了安全和快速启动）。
*   **/tmp**: 提供一定的可写临时空间（基于内存），用于处理上传的文件或临时数据。重启后清空。
*   **持久化**: 如果需要持久化数据，请使用 **R2** (对象存储) 或 **D1** (数据库) 或 **Workers KV**。你无法在本地文件系统持久保存数据。

---

[下一节: 9.4 Workers 编排与互联](../9.4-workers-orchestration/)
