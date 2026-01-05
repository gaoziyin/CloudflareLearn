# 9.8 实战项目：多语言微服务架构

本节我们将构建一个完整的、生产级的微服务架构。

## 1. 架构设计

我们将构建一个 "AI 图像生成服务"。

*   **Gateway (Worker)**: JS 编写。负责鉴权、Rate Limiting、缓存生成的图片。
    *   *技术*: Workers, KV, Service Bindings.
*   **Generator (Container)**: Python 编写。运行 Stable Diffusion 模型 (简化为 Mock) 或复杂的图像处理。
    *   *技术*: Containers, Flask, PyTorch (模拟).

```mermaid
graph TD
    User[用户] --> |POST /generate| Gateway(Worker Gateway)
    Gateway --> |Check Cache| KV[(Workers KV)]
    Gateway -- Miss --> |Service Binding| Container(Python Container)
    Container --> |Generate Image| Model[AI Model]
    Container --> |Return Image| Gateway
    Gateway --> |Cache Image| KV
    Gateway --> |Response| User
```

## 2. 目录结构

```text
9.8-project-container-app/
├── gateway/ (Worker)
│   ├── src/index.js
│   └── wrangler.toml
└── backend/ (Container)
    ├── app.py
    ├── Dockerfile
    ├── requirements.txt
    └── wrangler.toml
```

## 3. 核心代码

### Backend (Python Container)
这是一个模拟的重计算服务。它接收 Prompt，实际上返回一个占位图，但模拟了 2 秒的计算延迟。

### Gateway (Worker)
这是面向用户的接口。它通过 Service Binding 调用 Backend。

## 4. 部署指南

1.  **部署 Backend**:
    ```bash
    cd backend
    npx wrangler deploy
    ```

2.  **部署 Gateway**:
    ```bash
    cd gateway
    npx wrangler deploy
    ```
    *确保 `wrangler.toml` 中的 `services` 绑定名称配置正确。*

---
**恭喜完成 Module 9！**
现在你已经精通了 Cloudflare 最前沿的混合计算架构。
