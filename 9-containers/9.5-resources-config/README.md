# 9.5 资源配置与优化

与标准 Workers (通常只有 128MB 内存和几十毫秒 CPU 时间) 不同，Containers 允许你配置更强大的资源。

## 1. 资源规格

在 `wrangler.toml` 中配置：

```toml
[container.resources]
# vCPU 核心数 (支持 0.1 到 4.0)
cpu = 1.0 

# 内存大小 (支持 128MB 到 8GB)
memory = "1GB" 
```

**可选规格**:
*   **Micro**: 0.1 vCPU / 128MB RAM (适合简单脚本)
*   **Small**: 0.5 vCPU / 512MB RAM (适合简单 Web Server)
*   **Medium**: 1.0 vCPU / 1GB RAM (通用计算)
*   **Large**: 2.0 vCPU / 4GB RAM (数据处理)
*   **X-Large**: 4.0 vCPU / 8GB RAM (机器学习推理)

## 2. 计费模式

Containers 的计费模型是 **Compute-Duration** (计算时长)。

*   **公式**: `vCPU数 * 运行时间(秒) * 单价` + `GB内存 * 运行时间(秒) * 单价`
*   **空闲**: 如果容器没有请求处理且处于 idle 状态，Cloudflare 会根据策略将其挂起 (Scale to Zero)，此时**不计费**。

## 3. 自动扩缩容 (Auto-Scaling)

Cloudflare 会根据并发请求数自动启动更多的容器实例。

*   **冷启动 (Cold Start)**: 从 0 到 1 个实例可能需要 500ms - 1s。
*   **热启动 (Warm Start)**: 只要有实例在运行，响应就是实时的。

**优化建议**:
1.  **减小镜像体积**: 使用 `alpine` 或 `distroless` 基础镜像。
2.  **减少启动工作**: 不要在启动时下载大文件，尽量打在镜像里。
3.  **保持预热**: 对于对延迟敏感的服务，可以使用定时触发器 (Cron Triggers) 每分钟 ping 一次，防止缩容到 0。

---

[下一节: 9.6 机器学习工作负载](../9.6-ml-workloads/)
