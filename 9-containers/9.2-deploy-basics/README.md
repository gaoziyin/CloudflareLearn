# 9.2 容器部署基础

部署一个 Container Worker 比标准 Worker 稍微复杂一点点，因为它涉及到 Docker 镜像的构建。

## 1. 核心流程

1.  **编写 Dockerfile**: 定义你的运行环境。
2.  **配置 wrangler.toml**: 告诉 Cloudflare 这是一个容器项目。
3.  **构建 & 部署**: `npx wrangler deploy` (Wrangler 会自动处理 Docker 构建和上传！)。

## 2. Dockerfile 示例

这是一个简单的 Python HTTP 服务器示例：

```dockerfile
# 使用官方轻量级 Python 镜像
FROM python:3.9-slim

# 设置工作目录
WORKDIR /app

# 复制文件
COPY . .

# 安装依赖
RUN pip install flask

# 暴露端口 (Cloudflare 会自动代理这个端口)
EXPOSE 8080

# 启动命令
# 注意：必须监听 0.0.0.0，不能是 127.0.0.1
CMD ["python", "app.py"]
```

## 3. wrangler.toml 配置

这是 2025 年的新语法：

```toml
name = "my-first-container"
main = "dockerfile" # 以前是 src/index.js，现在指向 dockerfile 模式
compatibility_date = "2025-01-01"

[container]
dockerfile = "./Dockerfile" # 指定 Dockerfile 路径
context = "."               # 构建上下文
```

## 4. 部署命令

```bash
# 只要这一行！
npx wrangler deploy
```

当你运行这个命令时，Wrangler 会：
1.  自动在本地运行 `docker build`。
2.  将构建好的镜像推送到 Cloudflare 的私有镜像仓库。
3.  更新 Edge 配置，指向新镜像。

## 5. 常见陷阱

*   **端口监听**: 你的程序**必须**监听 `0.0.0.0`。如果监听 `localhost`，外部无法访问。
*   **构建架构**: Cloudflare 边缘节点是 `x86_64` (AMD64) 架构。如果你在 Apple Silicon (M1/M2/M3) 上开发，Wrangler 会自动使用 `docker buildx` 进行跨平台构建，但请确保你的基础镜像支持 AMD64。

---

[下一节: 9.3 完整 Linux 环境支持](../9.3-linux-support/)
