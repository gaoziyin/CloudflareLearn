# 9.1 Containers 核心概念

## 1. 为什么我们需要容器？

虽然 Cloudflare Workers (V8 Isolates) 极其优秀，但它有天生的局限性：
1.  **环境限制**: 只能运行 JS/Wasm，无法直接使用 `pip install numpy` 或 `apt-get install ffmpeg`。
2.  **文件系统**: 只有只读文件系统，没有 `/tmp` 之外的可写空间，也没有完整的 POSIX 支持。
3.  **计算时长**: 即使是 Unbound Worker，也有一定的 CPU 时间限制，不适合跑长达几分钟的批处理任务。

Cloudflare Containers 通过引入**轻量级微虚拟机 (MicroVM)** 技术解决了这些问题。

## 2. 架构对比

### Workers (V8 Isolate)
*   **启动速度**: < 5ms (冷启动)
*   **内存开销**: 极低 (多个 Isolate 共享同一个进程)
*   **安全性**: 进程内沙箱
*   **适用**: API 网关、SSR 渲染、简单胶水代码

### Containers (MicroVM)
*   **启动速度**: ~200ms - 1s (取决于镜像大小)
*   **内存开销**: 较高 (独立的 Linux 内核/用户空间)
*   **安全性**: 硬件虚拟化 (KVM/Firecracker 级别隔离)
*   **适用**:这是一个完整的 Linux Server！你可以跑任何能在 Docker 里跑的东西。

```mermaid
graph TD
    subgraph Edge_Node [边缘节点物理机]
        subgraph Workers_Runtime [Workers 运行时]
            I1[Isolate A]
            I2[Isolate B]
            I3[Isolate C]
        end
        
        subgraph Container_Runtime [容器运行时]
            VM1[MicroVM 1 <br> Python API]
            VM2[MicroVM 2 <br> FFmpeg Worker]
        end
    end
    
    Workers_Runtime -.-> |共享进程资源| Edge_Node
    VM1 -- |硬件虚拟化边界| --> Edge_Node
    VM2 -- |硬件虚拟化边界| --> Edge_Node
    
    style Workers_Runtime fill:#e1f5fe
    style Container_Runtime fill:#fff3e0
```

## 3. 全球分布

与 Workers 一样，Containers 也是**无服务器 (Serverless)** 的。
你不需要管理 EC2 或 Kubernetes 集群。你只需要提交 Docker 镜像，Cloudflare 会根据流量自动在**区域性数据中心** (Regional Hubs) 启动你的容器。

> **注意**: 鉴于容器镜像较大，目前 Containers 主要在核心区域节点运行（而非所有边缘节点），以保证缓存命中率和启动速度。

## 4. 总结

Cloudflare Containers 是为了填补 Workers 在重计算和多语言支持上的空白。

---

[下一节: 9.2 容器部署基础](../9.2-deploy-basics/)
