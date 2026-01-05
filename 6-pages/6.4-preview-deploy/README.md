# 6.4 预览部署与分支部署

本章节将详细讲解 Cloudflare Pages 强大的预览部署功能，以及如何使用分支别名 (Branch Aliases) 来管理开发工作流。

## 1. 概念说明 (Concepts)

Cloudflare Pages 提供两种截然不同的部署环境，帮助你实现"开发-预览-发布"的现代工作流。

### 🌟 生产部署 (Production Deployment)
- **对应分支**: 通常是 `main` 或 `master` 分支。
- **访问地址**: 你的主域名（如 `example.com`）或 `your-project.pages.dev`。
- **特点**: 面向最终用户，稳定性要求最高。

### 👁️ 预览部署 (Preview Deployment)
- **对应分支**: 除生产分支以外的所有其他分支（如 `dev`, `feature/*`, `staging`）。
- **访问地址**: 每个 Pull Request 或分支都有唯一的、临时的 URL。
    - 格式：`https://<hash>.<project-name>.pages.dev`
- **特点**: 用于内部测试、代码审查或验收，不会影响现有的生产环境。

### 🔀 分支别名 (Branch Aliases)
Pages 会为每个分支自动创建一个固定的别名 URL。
- **格式**: `https://<branch-name>.<project-name>.pages.dev`
- **用途**: 拥有一个长期、固定的测试环境链接，而不是每次提交都变动的 hash 链接。

---

## 2. 技术原理 (Technical Principles)

### 🏗️ 基于 Git 的各种环境
Cloudflare Pages 深度集成了 Git 的工作流。当你开启"自动部署"时：

1. **Production**: 任何推送到 `Production branch` 的代码，都会触发构建并更新主域名。
2. **Preview**: 任何推送到其他分支的代码，或者创建 Pull Request 时，Pages 都会构建一个全新的、隔离的站点实例。

### 🛡️ 访问控制 (Access Control)
预览环境通常包含未发布的功能，不希望被公众访问。Cloudflare Access 可以轻松保护这些环境：
- 可以限制只有连接了公司 VPN 或拥有特定邮箱后缀的人才能访问预览链接。
- 生产环境通常保持公开。

---

## 3. 代码示范与配置 (Code & Configuration)

### 3.1 默认行为
无需额外配置，只要你连接了 Git 仓库：
- Push 到 `main` -> 更新 `https://my-app.pages.dev`
- Push 到 `new-feature` -> 生成 `https://new-feature.my-app.pages.dev` (分支别名) 和 `https://8f5g2...my-app.pages.dev` (本次提交特定快照)

### 3.2 配置分支构建控制
有时你不想让所有分支都触发构建（例如忽略仅修改文档的分支）。

在 **Settings** > **Builds & deployments** > **Configure Production deployments** 或 **Preview deployments** 中：

你可以开启或关闭 **Automatic deployments**，或者使用 **Path exclusions** (路径排除)。

**示例：忽略文档更新**
```text
*.md
docs/*
```
如果一次提交只修改了 Markdown 文件或 docs 目录，Pages 将跳过构建，节省资源。

### 3.3 检查环境信息 (Pages Functions)
在服务端代码中，你可以知道当前是运行在生产还是预览环境。

```javascript
// functions/api/info.js

export function onRequest(context) {
  const env = context.env; // 环境变量
  
  // CF_PAGES_BRANCH 是系统预置的环境变量
  const currentBranch = process.env.CF_PAGES_BRANCH; 
  // 注意：在 Workers 环境中通常通过 context.env 获取某些绑定，但 CF_PAGES_XXX 属于构建时注入的变量，
  // 对于 Functions，它们通常作为环境变量存在。
  // 更准确的方式是检查自定义的环境变量，或者在构建时将分支名注入到静态文件中。
  
  return new Response(`Current Branch: ${currentBranch}`);
}
```
*注：`CF_PAGES_BRANCH` 等变量主要在构建时可用。如果在 Runtime 需要判断，建议在构建命令中将其写入文件或注入到 `index.html` 的 meta 标签中。*

---

## 4. 流程图 (Flowchart)

### 多环境部署工作流

此图展示了从开发分支到生产环境的完整生命周期，以及 Pages 如何自动处理不同类型的部署。

```mermaid
graph TD
    subgraph "Git 仓库"
        A[main 分支] 
        B[dev 分支]
        C[feature-x 分支]
    end

    subgraph "Cloudflare Pages 构建系统"
        D{检测代码变更}
        E[生产构建 (Production)]
        F[预览构建 (Preview)]
    end

    subgraph "部署结果 (Deployments)"
        G((your-site.pages.dev))
        H(dev.your-site.pages.dev)
        I(feature-x.your-site.pages.dev)
        J(Unique Hash URL<br/>8f7a...your-site.pages.dev)
    end

    A -->|Push / Merge| D
    B -->|Push| D
    C -->|Push| D

    D -->|源自 Production Branch| E
    D -->|源自 其他分支| F

    E -->|更新| G
    F -->|更新| H
    F -->|更新| I
    F -->|生成快照| J

    style G fill:#9f9,stroke:#333,stroke-width:2px
    style H fill:#ff9,stroke:#333,stroke-width:1px
    style I fill:#ff9,stroke:#333,stroke-width:1px
    style J fill:#eee,stroke:#999,stroke-dasharray: 5 5
```

### Pull Request 预览流程

展示团队协作时，如何利用预览链接进行代码审查。

```mermaid
sequenceDiagram
    participant Dev as 👨‍💻 开发者
    participant Git as GitHub/GitLab
    participant Pages as ⚡ Cloudflare Pages
    participant Reviewer as 🕵️ 审查者

    Dev->>Git: Push 代码到 feature 分支
    Git->>Pages: 触发 Webhook
    Pages->>Pages: 构建并部署预览版
    Pages-->>Git: 返回预览链接 (Commit Status)
    Git-->>Dev: 显示部署成功 ✅
    
    Dev->>Git: 创建 Pull Request
    Git->>Reviewer: 通知代码审查
    Reviewer->>Pages: 点击预览链接访问
    Note over Reviewer, Pages: 在真实环境中测试功能
    Reviewer->>Git: Approve & Merge
    
    Git->>Pages: 触发 Production 构建
    Pages->>Pages: 部署到主域名
```

## 5. 总结 (Summary)

- **预览部署**让每一个 Pull Request 都拥有独立的测试环境，极大地提升了协作效率和代码质量。
- **分支别名**提供了稳定的非生产环境访问入口，适合长期进行的开发分支（如 `staging`）。
- 结合**访问策略**，可以安全地将新功能展示给内部团队，而不用担心泄密。
- 可以灵活配置**排除规则**，避免不必要的构建，优化资源使用。

---

## 6. 教学理解 (Teaching Insights)

把它想象成"平行宇宙"。生产环境是我们要维护的"主宇宙"，而每一个分支出来的预览部署就是一个"平行宇宙"。在这个平行宇宙里，你可以随意实验、破坏、重建，甚至邀请别人来参观，而完全不会影响到主宇宙的运行。当你觉得平行宇宙已经足够完美，通过 "Merge" 操作，就能将它合并回主宇宙。这就是现代 Web 开发最迷人的地方之一——零风险的实验环境。

---

[⬅️ 上一章: 构建配置与环境变量](../6.3-build-config/README.md) | [下一章: 自定义域名绑定 ➡️](../6.5-custom-domain/README.md)
