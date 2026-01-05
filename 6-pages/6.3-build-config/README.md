# 6.3 构建配置与环境变量

本章节将深入讲解 Cloudflare Pages 的构建配置选项以及如何使用环境变量来管理不同环境下的敏感信息和配置参数。

## 1. 概念说明 (Concepts)

在部署静态网站或全栈应用时，**构建配置**和**环境变量**是两个核心概念：

### 🔧 构建配置 (Build Configuration)
告诉 Cloudflare Pages 如何将你的源代码"翻译"成浏览器可运行的静态文件。主要包含三个要素：
- **构建命令 (Build command)**: 例如 `npm run build`，用于执行打包任务。
- **构建输出目录 (Build output directory)**: 例如 `dist` 或 `build`，打包后生成的静态文件存放位置。
- **根目录 (Root directory)**: 如果你的项目在一个子文件夹中（如 Monorepo），需要指定项目的根路径。

### 🔑 环境变量 (Environment Variables)
环境变量是独立于代码之外的配置信息，通常以键值对 (Key-Value) 的形式存在。
- **用途**: 存储 API 密钥、数据库连接串、功能开关等敏感或动态数据。
- **安全**: 避免将敏感信息硬编码在代码仓库中。
- **灵活性**: 可以为生产环境 (Production) 和预览环境 (Preview) 设置不同的变量值。

---

## 2. 技术原理 (Technical Principles)

### 📦 构建流水线 (The Build Pipeline)
当你推送代码到 Git 仓库时，Cloudflare Pages 会触发以下自动化流程：
1. **克隆代码**: 拉取最新的 Git 提交。
2. **环境准备**: 准备构建环境（Node.js, Python 等版本）。
3. **注入变量**: 将控制台中配置的环境变量注入到构建环境中。
4. **依赖安装**: 执行 `npm install` 或 `yarn`。
5. **执行构建**: 运行你配置的 **Build command**。
6. **资源上传**: 将 **Build output directory** 中的文件上传到 Cloudflare 边缘网络。

### ⚡ 变量的生命周期
- **构建时变量 (Build-time)**: 在执行构建命令时可用。例如，前端框架（React/Vue）在打包时会将这些变量"烧录"进静态 JS 文件中。
- **运行时变量 (Runtime)**: 仅在 Pages Functions (服务端代码) 运行时可用。静态 HTML/JS 无法直接读取，因为它们运行在用户的浏览器中。

---

## 3. 代码示范 (Code Demonstration)

### 3.1 常用框架的构建配置
不同的前端框架有默认的配置习惯，Cloudflare Pages 通常会自动检测，但了解它们很有必要。

| 框架 | 构建命令 | 输出目录 |
|:---|:---|:---|
| **React (Create React App)** | `npm run build` | `build` |
| **Vue / Vite** | `npm run build` | `dist` |
| **Next.js (Static)** | `npx @cloudflare/next-on-pages` | `.vercel/output/static` |
| **Hugo** | `hugo` | `public` |

### 3.2 使用环境变量

#### 在 Pages Dashboard 中设置
1. 进入 Pages 项目设置 -> **Settings** -> **Environment variables**。
2. 点击 **Add variable**。
3. 输入 Key (如 `API_HOST`) 和 Value (如 `https://api.example.com`)。
4. 可以选择加密 (Encrypt) 以隐藏具体值。

#### 在前端代码中读取 (构建时)
**注意**: 大多数现代前端框架要求环境变量必须有特定前缀才能暴露给客户端代码，以防止意外泄露服务器密钥。

**Vite / Vue / React:**
创建一个 `.env` 文件 (仅用于本地开发，不要提交到 Git):
```bash
# 必须以 VITE_ 开头
VITE_API_URL=https://api.dev.com
```

在代码中使用:
```javascript
// Vite / Vue
console.log(import.meta.env.VITE_API_URL);

// Create React App
console.log(process.env.REACT_APP_API_URL);
```

#### 在 Functions (服务端) 中读取 (运行时)
Pages Functions 可以直接读取所有环境变量，无需前缀。

```javascript
// functions/api/data.js
export async function onRequest(context) {
  // 从 context.env 中读取
  const apiKey = context.env.SECRET_API_KEY;
  
  return new Response(`My API Key is: ${apiKey}`); // 仅作演示，不要在响应中返回密钥！
}
```

---

## 4. 流程图 (Flowchart)

### Pages 构建流程与变量注入

此图展示了从代码提交到最终部署过程中，构建配置和环境变量是如何发挥作用的。

```mermaid
graph TD
    A[🧑‍💻 开发者提交代码] -->|Git Push| B(GitHub/GitLab)
    B -->|Webhook| C[☁️ Cloudflare Pages 构建系统]
    
    subgraph "构建环境准备 (Build Environment)"
        D[拉取代码]
        E[🔑 注入环境变量]
        note1[Dashboard配置的变量<br/>例如: API_KEY, NODE_VERSION]
        E -.-> note1
    end
    
    C --> D
    D --> E
    E --> F{构建类型?}
    
    subgraph "构建过程 (Build Process)"
        F -->|前端框架| G[执行 Build Command]
        G -->|替换变量| H[生成静态文件]
        note2[process.env.REACT_APP_*<br/>import.meta.env.VITE_*]
        H -.-> note2
        
        F -->|Functions| I[准备 Serverless 环境]
        I -->|保留变量引用| J[部署 Functions]
        note3[运行时通过 context.env 读取]
        J -.-> note3
    end
    
    H --> K[🚀 部署到边缘网络]
    J --> K
    
    style C fill:#f96,stroke:#333,stroke-width:2px
    style E fill:#ff9,stroke:#333,stroke-width:2px
    style note1 fill:#fff,stroke:#999,stroke-dasharray: 5 5
    style note2 fill:#fff,stroke:#999,stroke-dasharray: 5 5
    style note3 fill:#fff,stroke:#999,stroke-dasharray: 5 5
```

## 5. 总结 (Summary)

- **构建配置**是连接源代码与部署站点的桥梁，确保设置正确的命令和输出目录至关重要。
- **环境变量**是管理配置和敏感数据的最佳实践，实现了代码与配置的分离。
- 区分**构建时变量**（前端打包使用，需特定前缀）和**运行时变量**（服务端 Functions 使用，更安全）是开发 Cloudflare Pages 应用的关键。

---

[⬅️ 上一章: Git 集成与自动部署](../6.2-git-integration/README.md) | [下一章: 预览部署与分支部署 ➡️](../6.4-preview-deploy/README.md)
