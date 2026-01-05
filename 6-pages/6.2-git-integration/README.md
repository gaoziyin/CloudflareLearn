# 6.2 Git 集成与自动部署

> **学习目标**  
> - 掌握 GitHub/GitLab 与 Pages 的集成流程
> - 理解 Webhook 触发机制和自动部署原理
> - 学会配置构建设置和部署环境
> - 掌握分支部署和预览部署策略
> - 了解部署日志和故障排查方法

---

## 📚 什么是 Git 集成？

**Git 集成**是 Cloudflare Pages 最核心的功能之一，它让你能够：
- ✅ **自动部署**：推送代码即触发构建和发布
- ✅ **版本控制**：每次部署都对应一个 Git 提交
- ✅ **回滚能力**：轻松回退到任何历史版本
- ✅ **协作流程**：支持团队开发工作流
- ✅ **预览环境**：PR 自动生成预览链接

### 支持的 Git 平台

| 平台 | 支持状态 | 特性 |
|:-----|:-------:|:-----|
| **GitHub** | ✅ 完全支持 | 私有仓库、组织账户、GitHub Actions 兼容 |
| **GitLab** | ✅ 完全支持 | 自托管实例、CI/CD 集成 |
| **Bitbucket** | ⚠️ 有限支持 | 仅公开仓库（2026年） |

---

## 🔄 自动部署工作原理

```mermaid
sequenceDiagram
    participant Dev as 开发者
    participant Git as Git 仓库
    participant Hook as Webhook
    participant CF as Cloudflare Pages
    participant Build as 构建系统
    participant Edge as 边缘网络

    Dev->>Git: 1. git push origin main
    Git->>Hook: 2. 触发 Webhook 事件
    Hook->>CF: 3. POST /webhook<br/>{commit, branch, author}
    CF->>CF: 4. 验证签名
    CF->>Build: 5. 创建构建任务
    
    Build->>Git: 6. git clone --depth=1
    Build->>Build: 7. npm install
    Build->>Build: 8. npm run build
    
    alt 构建成功
        Build->>CF: 9. 上传构建产物
        CF->>Edge: 10. 分发到全球边缘
        Edge-->>Dev: 11. 访问新版本
        CF->>Git: 12. 更新部署状态 ✅
    else 构建失败
        Build->>CF: 9. 返回错误日志
        CF->>Git: 10. 标记部署失败 ❌
        CF->>Dev: 11. 发送邮件通知
    end
```

### 关键技术点

1. **Webhook 机制**
   - Git 平台在代码变更时发送 HTTP POST 请求
   - 包含提交信息、分支、作者等元数据
   - Cloudflare 验证请求签名确保安全

2. **浅克隆优化**
   - 使用 `git clone --depth=1` 只克隆最新提交
   - 大幅减少克隆时间（特别是大型仓库）
   - 节省构建环境存储空间

3. **增量构建缓存**
   - 缓存 `node_modules`、`.cache` 等目录
   - 后续构建复用缓存，提速 50-80%
   - 自动失效机制（依赖变更时）

---

## 🚀 首次集成步骤

### 前置准备

**1. 准备 Git 仓库**
```bash
# 初始化 Git 仓库
git init

# 添加远程仓库
git remote add origin https://github.com/username/my-project.git

# 提交代码
git add .
git commit -m "Initial commit"
git push -u origin main
```

**2. 项目结构示例**
```
my-project/
├── public/              # 静态资源
│   ├── index.html
│   ├── style.css
│   └── app.js
├── package.json         # 依赖管理
├── .gitignore          # Git 忽略文件
└── README.md           # 项目说明
```

### 详细集成流程

#### 步骤 1: 登录 Cloudflare Dashboard

访问 [Cloudflare Dashboard](https://dash.cloudflare.com/)，导航到 **Pages** 部分。

#### 步骤 2: 创建新项目

点击 **"创建项目"** → **"连接到 Git"**

#### 步骤 3: 授权 Git 平台

```mermaid
flowchart LR
    A[选择 Git 平台] --> B{GitHub 或 GitLab?}
    B -->|GitHub| C[GitHub OAuth 授权]
    B -->|GitLab| D[GitLab OAuth 授权]
    C --> E[选择仓库访问权限]
    D --> E
    E --> F[授权完成]
    
    style C fill:#e3f2fd
    style D fill:#fff3e0
    style F fill:#c8e6c9
```

**授权范围说明**：
- **所有仓库**：Cloudflare 可访问你的所有仓库
- **仅选定仓库**：推荐！仅授权特定项目

#### 步骤 4: 选择仓库

在列表中找到你的项目仓库，点击 **"开始设置"**。

#### 步骤 5: 配置构建设置

这是最关键的步骤！需要告诉 Pages 如何构建你的项目。

```yaml
项目名称: my-awesome-site
生产分支: main
构建命令: npm run build
输出目录: dist
根目录: /
Node.js 版本: 18
```

**常见框架的构建配置**：

| 框架 | 构建命令 | 输出目录 | 安装命令 |
|:-----|:---------|:---------|:---------|
| **React (Vite)** | `npm run build` | `dist` | `npm install` |
| **Vue (Vite)** | `npm run build` | `dist` | `npm install` |
| **Next.js** | `next build` | `.next` | `npm install` |
| **Nuxt 3** | `nuxt build` | `.output/public` | `npm install` |
| **Astro** | `astro build` | `dist` | `npm install` |
| **SvelteKit** | `vite build` | `build` | `npm install` |
| **Gatsby** | `gatsby build` | `public` | `npm install` |
| **Hugo** | `hugo` | `public` | - |
| **纯静态** | 留空 | `public` 或 `/` | 留空 |

#### 步骤 6: 高级设置（可选）

```javascript
// 环境变量设置
VITE_API_URL = https://api.example.com
NEXT_PUBLIC_GA_ID = G-XXXXXXXXXX
NODE_ENV = production

// 根目录设置
// 如果你的项目在子目录，例如 /frontend
Root directory: frontend

// Node.js 版本
// 支持: 12.18.0, 14.x, 16.x, 18.x, 20.x
Node.js version: 18
```

#### 步骤 7: 保存并部署

点击 **"保存并部署"**，Pages 将：
1. 验证仓库访问权限
2. 克隆仓库代码
3. 执行构建命令
4. 部署到全球边缘网络

**首次部署通常需要 2-5 分钟**。

---

## 📊 构建过程详解

### 构建环境

Pages 提供的构建环境：

```bash
# 操作系统
Ubuntu 20.04 LTS

# 预装工具
- Git 2.x
- Node.js (可选版本)
- npm 8.x
- yarn 1.x
- pnpm 7.x
- Python 3.8
- Go 1.19
- Rust 1.65

# 资源限制
CPU: 2 核心
内存: 2GB
磁盘: 5GB
最长时间: 20 分钟（免费版）
```

### 构建生命周期

```mermaid
stateDiagram-v2
    [*] --> Queued: 推送代码
    Queued --> Initializing: 分配资源
    
    Initializing --> Cloning: 环境就绪
    Cloning --> Installing: git clone 完成
    Installing --> Building: 依赖安装完成
    
    Building --> Success: 构建成功
    Building --> Failed: 构建失败
    
    Success --> Deploying: 准备部署
    Deploying --> Live: 全球分发
    Live --> [*]
    
    Failed --> [*]: 发送通知
    
    note right of Cloning
        使用浅克隆
        --depth=1
    end note
    
    note right of Installing
        缓存 node_modules
        提速 50-80%
    end note
    
    note right of Building
        执行 package.json
        scripts.build
    end note
```

### 实际构建日志示例

```bash
14:23:01.234  Cloning repository...
14:23:02.456  ✓ Clone completed (1.2s)
14:23:02.500  
14:23:02.500  Installing dependencies
14:23:02.501  $ npm install
14:23:03.789  
14:23:03.790  added 234 packages in 1.3s
14:23:03.800  
14:23:03.800  Building application
14:23:03.801  $ npm run build
14:23:04.000  
14:23:04.001  > my-app@1.0.0 build
14:23:04.002  > vite build
14:23:04.500  
14:23:04.501  vite v4.5.0 building for production...
14:23:05.234  ✓ 45 modules transformed.
14:23:06.123  dist/index.html                  0.82 kB
14:23:06.124  dist/assets/index-a1b2c3d4.js   123.45 kB │ gzip: 45.67 kB
14:23:06.125  dist/assets/index-e5f6g7h8.css   12.34 kB │ gzip:  3.45 kB
14:23:06.200  ✓ built in 1.7s
14:23:06.300  
14:23:06.300  ✓ Build completed successfully!
14:23:06.400  
14:23:06.400  Deploying to Cloudflare's global network...
14:23:08.567  ✓ Deployment complete!
14:23:08.600  
14:23:08.600  ✨ Success! Your site is live at:
14:23:08.601  https://abc123.my-project.pages.dev
```

---

## 🌿 分支部署策略

Pages 支持为不同分支创建独立部署环境。

### 部署模型

```mermaid
gitGraph
    commit id: "初始提交"
    branch develop
    checkout develop
    commit id: "开发功能 A"
    commit id: "完成功能 A"
    
    checkout main
    branch hotfix
    checkout hotfix
    commit id: "修复 Bug"
    
    checkout main
    merge hotfix id: "合并修复" tag: "v1.0.1"
    
    checkout develop
    commit id: "开发功能 B"
    
    checkout main
    merge develop id: "发布 v1.1" tag: "v1.1.0"
```

**对应的 Pages 部署 URL**：

| 分支 | URL | 用途 |
|:-----|:----|:-----|
| `main` | `https://project.pages.dev` | 生产环境 |
| `develop` | `https://develop.project.pages.dev` | 开发环境 |
| `hotfix` | `https://hotfix.project.pages.dev` | 紧急修复 |
| `feature-x` | `https://feature-x.project.pages.dev` | 功能分支 |

### 配置分支部署

**方法 1: 控制台配置**

1. 进入 Pages 项目设置
2. 导航到 **"构建 & 部署"** → **"分支部署"**
3. 选择部署策略：
   - ✅ **所有分支**：每个分支都部署
   - ✅ **生产分支 + 预览分支**：推荐
   - ✅ **仅生产分支**：只部署主分支

**方法 2: 使用配置文件**

```yaml
# .cloudflare/pages.yaml
production:
  branch: main
  
preview:
  branches:
    - develop
    - staging
  
  # 正则表达式匹配
  patterns:
    - feature/*
    - bugfix/*
```

---

## 🔍 预览部署（Preview Deployments）

预览部署是 Pages 最强大的功能之一，让每个 **Pull Request** 都有独立的预览环境。

### 工作流程

```mermaid
flowchart TD
    A[开发者创建 PR] --> B[Pages 检测到 PR]
    B --> C[自动触发构建]
    C --> D[生成唯一预览 URL]
    D --> E[在 PR 中添加评论]
    E --> F{团队成员审查}
    
    F -->|通过| G[合并到主分支]
    F -->|需要修改| H[推送新提交]
    
    G --> I[生产环境更新]
    H --> C
    
    style D fill:#fff3e0
    style E fill:#e3f2fd
    style I fill:#c8e6c9
```

### 预览 URL 格式

```
# Pull Request 预览
https://<pr-number>.<project>.pages.dev

# 提交哈希预览
https://<commit-hash>.<project>.pages.dev

# 示例
https://123.my-blog.pages.dev          # PR #123
https://a1b2c3d.my-blog.pages.dev      # 提交 a1b2c3d
```

### GitHub 集成示例

当你创建 PR 时，Pages 会自动添加评论：

```markdown
### ✅ Deploy Preview ready!

🔗 **Preview URL**: https://123.my-blog.pages.dev
📝 **Built from**: `feature/new-design` @ `a1b2c3d`
⏱️ **Build time**: 2m 34s

**Latest commit**: Add new landing page design
```

### 环境区分

在代码中区分生产和预览环境：

```javascript
// 检测是否为预览部署
const isPreview = window.location.hostname.includes('.pages.dev');

if (isPreview) {
  // 预览环境配置
  console.log('Running in preview mode');
  // 可以使用测试 API、显示调试信息等
} else {
  // 生产环境配置
  console.log('Running in production');
}
```

---

## ⚙️ 高级构建配置

### 自定义构建命令

```json
// package.json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "build:pages": "vite build --mode production",
    "preview": "vite preview"
  }
}
```

Pages 构建配置：
```yaml
构建命令: npm run build:pages
```

### 环境变量

**在构建时注入环境变量**：

```javascript
// vite.config.js
export default {
  define: {
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    __COMMIT_HASH__: JSON.stringify(process.env.CF_PAGES_COMMIT_SHA)
  }
}
```

**Cloudflare 自动注入的环境变量**：

| 变量名 | 说明 | 示例值 |
|:------|:-----|:------|
| `CF_PAGES` | 是否在 Pages 构建 | `1` |
| `CF_PAGES_BRANCH` | 当前分支 | `main` |
| `CF_PAGES_COMMIT_SHA` | 提交哈希 | `a1b2c3d...` |
| `CF_PAGES_URL` | 部署 URL | `https://abc.pages.dev` |
| `NODE_VERSION` | Node.js 版本 | `18.0.0` |

**使用示例**：

```javascript
// 在应用中访问构建信息
export function getBuildInfo() {
  return {
    branch: process.env.CF_PAGES_BRANCH,
    commit: process.env.CF_PAGES_COMMIT_SHA,
    url: process.env.CF_PAGES_URL
  };
}
```

### 多阶段构建

```bash
# 安装阶段缓存优化
npm ci --prefer-offline --no-audit

# 构建优化
NODE_ENV=production npm run build

# 构建后处理
npm run postbuild
```

---

## 🔐 安全最佳实践

### 1. 保护敏感信息

**❌ 错误做法**：
```javascript
// ⚠️ 不要在代码中硬编码密钥！
const API_KEY = "sk-1234567890abcdef";
```

**✅ 正确做法**：
```javascript
// 使用环境变量
const API_KEY = import.meta.env.VITE_API_KEY;
```

在 Pages 控制台配置环境变量，而不是写在代码里。

### 2. 环境变量最佳实践

```bash
# .env.example（提交到 Git）
VITE_API_URL=https://api.example.com
VITE_APP_NAME=My App

# .env.local（不提交，添加到 .gitignore）
VITE_API_KEY=actual-secret-key
```

```gitignore
# .gitignore
.env.local
.env.*.local
```

### 3. 构建安全检查

```json
// package.json
{
  "scripts": {
    "prebuild": "npm audit --audit-level=moderate",
    "build": "vite build"
  }
}
```

---

## 📈 部署监控与日志

### 查看部署历史

在 Pages 控制台，你可以看到：
- ✅ 所有部署记录
- ✅ 每次部署的提交信息
- ✅ 构建日志
- ✅ 部署状态（成功/失败）
- ✅ 预览 URL

### 部署通知

配置部署通知（Settings → Notifications）：
- 📧 **邮件通知**：构建失败时发送
- 🔔 **Webhook 通知**：发送到 Slack/Discord
- 🔗 **GitHub 状态**：PR 中显示部署状态

### Webhook 通知示例

```javascript
// Slack Webhook 配置
POST https://hooks.slack.com/services/T00/B00/XXX

{
  "text": "🚀 部署成功！",
  "attachments": [{
    "color": "good",
    "fields": [
      { "title": "项目", "value": "my-blog", "short": true },
      { "title": "分支", "value": "main", "short": true },
      { "title": "URL", "value": "https://my-blog.pages.dev" }
    ]
  }]
}
```

---

## 🐛 常见问题与故障排查

### 问题 1: 构建失败 - 依赖安装错误

**错误日志**：
```bash
npm ERR! code ERESOLVE
npm ERR! ERESOLVE unable to resolve dependency tree
```

**解决方案**：
```bash
# 方法 1: 使用 --legacy-peer-deps
npm install --legacy-peer-deps

# 方法 2: 锁定依赖版本
# 在 package.json 中使用精确版本
"react": "18.2.0"  # 而不是 "^18.2.0"

# 方法 3: 提交 package-lock.json
git add package-lock.json
git commit -m "Lock dependencies"
```

### 问题 2: 构建超时

**错误信息**：
```
Build exceeded maximum duration of 20 minutes
```

**优化方案**：
```javascript
// 1. 减少构建内容
// vite.config.js
export default {
  build: {
    // 关闭源码映射（减少 50% 构建时间）
    sourcemap: false,
    
    // 关闭代码压缩（构建时）
    minify: false,  // 使用 Cloudflare 边缘压缩
    
    // 减少 chunk 分割
    rollupOptions: {
      output: {
        manualChunks: undefined
      }
    }
  }
}

// 2. 使用更快的包管理器
# 在 Pages 设置中切换到 pnpm
构建命令: pnpm build
```

### 问题 3: 输出目录配置错误

**症状**：部署成功但访问 404

**检查清单**：
```bash
# 1. 确认构建命令正确执行
npm run build  # 本地测试

# 2. 检查构建产物位置
ls -la dist/   # 或 build/, public/ 等

# 3. 确认 index.html 在输出目录根部
dist/
  ├── index.html  ✅ 正确
  ├── assets/
  └── ...

dist/
  └── dist/
      └── index.html  ❌ 错误（嵌套）
```

### 问题 4: 环境变量未生效

**检查项**：
```javascript
// 1. 确认变量名前缀正确
// Vite 项目
VITE_API_URL  ✅
API_URL       ❌ (不会注入到客户端)

// Next.js 项目
NEXT_PUBLIC_API_URL  ✅
API_URL              ❌

// 2. 重新部署（环境变量修改后需重新部署）

// 3. 检查访问方式
// Vite
import.meta.env.VITE_API_URL  ✅
process.env.VITE_API_URL      ❌

// Next.js
process.env.NEXT_PUBLIC_API_URL  ✅
```

---

## 🎯 最佳实践总结

### 1. Git 工作流

```mermaid
flowchart LR
    A[本地开发] --> B[feature 分支]
    B --> C[提交代码]
    C --> D[创建 PR]
    D --> E[预览部署]
    E --> F[团队审查]
    F --> G[合并到 main]
    G --> H[生产部署]
    
    style E fill:#fff3e0
    style H fill:#c8e6c9
```

### 2. 分支命名规范

```bash
main              # 生产环境
develop           # 开发环境
staging           # 预发布环境

feature/xxx       # 新功能
bugfix/xxx        # Bug 修复
hotfix/xxx        # 紧急修复
```

### 3. 提交信息规范

```bash
feat: 添加用户登录功能
fix: 修复导航栏样式问题
docs: 更新 README
style: 格式化代码
refactor: 重构 API 调用逻辑
perf: 优化图片加载性能
test: 添加单元测试
chore: 更新依赖版本
```

### 4. 构建优化

```json
{
  "scripts": {
    // 开发环境
    "dev": "vite --host",
    
    // 生产构建
    "build": "vite build",
    
    // 构建前检查
    "prebuild": "npm run lint && npm run test",
    
    // 构建后分析
    "postbuild": "npm run analyze"
  }
}
```

### 5. 缓存策略

```javascript
// 充分利用构建缓存
// 1. 锁定依赖版本（package-lock.json）
// 2. 避免频繁修改依赖
// 3. 使用缓存友好的构建工具（Vite, esbuild）
```

---

## 🔄 回滚策略

### 方法 1: 使用 Pages 控制台

1. 进入 **"部署"** 页面
2. 找到之前的成功部署
3. 点击 **"回滚到此版本"**

### 方法 2: Git 回滚

```bash
# 查看历史提交
git log --oneline

# 回滚到指定提交
git revert <commit-hash>
git push origin main

# 或强制回退（谨慎使用）
git reset --hard <commit-hash>
git push -f origin main
```

### 方法 3: 分支切换

```bash
# 临时切换生产分支
# Pages 设置 → 更改生产分支
main → previous-stable
```

---

## 📊 性能监控

### 集成 Web Analytics

```html
<!-- 添加 Cloudflare Web Analytics -->
<script defer src='https://static.cloudflareinsights.com/beacon.min.js' 
        data-cf-beacon='{"token": "your-token"}'></script>
```

### 构建时间优化

| 优化措施 | 效果 |
|:--------|:-----|
| 使用 `pnpm` 替代 `npm` | -30% |
| 关闭 sourcemap | -50% |
| 缓存 node_modules | -70% |
| 减少依赖数量 | -20% |

---

## 🎓 小结

### 核心要点

1. **Git 集成原理**
   - Webhook 触发自动部署
   - 浅克隆 + 增量缓存优化构建
   - 支持 GitHub、GitLab

2. **部署策略**
   - 生产分支：稳定版本
   - 预览分支：开发测试
   - PR 预览：独立评审环境

3. **构建配置**
   - 正确设置构建命令和输出目录
   - 合理使用环境变量
   - 优化构建性能

4. **故障排查**
   - 查看构建日志
   - 环境变量检查
   - 输出目录验证

### 下一步学习

- **6.3**: 深入学习构建配置与环境变量
- **6.4**: 掌握预览部署的高级用法
- **6.5**: 绑定自定义域名

恭喜你完成 6.2 的学习！现在你已经掌握了 Pages 的 Git 集成和自动部署，可以开始实践了！🚀
