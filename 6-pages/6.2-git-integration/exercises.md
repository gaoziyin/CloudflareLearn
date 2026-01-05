# 📝 6.2 练习题 - Git 集成与自动部署

通过这些练习，巩固你对 Git 集成和自动部署的理解。

---

## 💡 理论题

### 1. Webhook 机制理解（15分）

**问题**：解释 Webhook 在 Cloudflare Pages 自动部署中的作用，并说明安全验证的重要性。

<details>
<summary>💡 参考答案</summary>

**Webhook 的作用**：

1. **触发机制**
   - Git 平台（GitHub/GitLab）在代码变更时发送 HTTP POST 请求
   - 包含提交信息、分支、作者等元数据
   - 实时通知 Cloudflare Pages 代码已更新

2. **工作流程**
   ```
   代码推送 → Git 检测变更 → 触发 Webhook → 
   POST 请求到 Pages → 验证签名 → 开始构建
   ```

3. **安全验证的重要性**
   - **防止伪造请求**：使用 HMAC 签名验证请求来源
   - **防止恶意触发**：避免未授权的构建消耗资源
   - **保护敏感信息**：确保只有授权的 Git 平台可以触发部署

**验证机制**：
```javascript
// 伪代码示例
function verifyWebhook(request) {
  const signature = request.headers['X-Hub-Signature-256'];
  const payload = request.body;
  const secret = process.env.WEBHOOK_SECRET;
  
  const expectedSignature = hmac('sha256', secret, payload);
  
  if (signature !== expectedSignature) {
    throw new Error('Invalid signature');
  }
}
```

</details>

---

### 2. 构建缓存原理（20分）

**问题**：
1. 解释 Pages 如何实现构建缓存？
2. 缓存键（Cache Key）是如何生成的？
3. 什么情况下缓存会失效？

<details>
<summary>💡 参考答案</summary>

**1. 构建缓存实现**

Pages 缓存以下内容：
- `node_modules/` - 依赖包
- `.npm/` - npm 缓存
- `.cache/` - 构建工具缓存（如 Vite）
- `.next/cache/` - Next.js 缓存

**2. 缓存键生成**

```javascript
// 缓存键计算逻辑
const cacheKey = hash([
  readFile('package-lock.json'),  // 依赖锁定文件
  process.env.NODE_VERSION,        // Node.js 版本
  os.platform(),                   // 操作系统
  projectId                        // 项目 ID
]);

// 示例缓存键
// "npm-v8-node18-linux-a1b2c3d4e5f6..."
```

**3. 缓存失效情况**

| 情况 | 原因 | 影响 |
|:-----|:-----|:-----|
| `package-lock.json` 变化 | 依赖更新 | 完全重装 |
| Node.js 版本变更 | 运行时环境变化 | 完全重装 |
| 手动清除缓存 | 用户操作 | 下次全新构建 |
| 缓存过期（30天） | 自动清理 | 重新生成缓存 |

**优化建议**：
```json
// 锁定依赖版本，减少缓存失效
{
  "dependencies": {
    "react": "18.2.0",  // ✅ 精确版本
    "vue": "^3.3.0"     // ⚠️ 可能导致缓存失效
  }
}
```

</details>

---

### 3. 分支部署策略对比（20分）

**问题**：对比以下三种分支部署策略的优缺点，并说明适用场景。

| 策略 | 说明 |
|:-----|:-----|
| A | 所有分支都部署 |
| B | 仅主分支 + PR 预览 |
| C | 主分支 + 固定环境分支（staging, develop） |

<details>
<summary>💡 参考答案</summary>

**策略 A：所有分支都部署**

✅ **优点**：
- 每个分支都有独立环境
- 方便功能测试和演示
- 团队成员可以随时查看任何分支

❌ **缺点**：
- 消耗大量构建配额
- URL 管理混乱（太多子域名）
- 可能暴露未完成的功能

🎯 **适用场景**：
- 小型团队（2-5人）
- 分支数量可控
- 需要频繁演示原型

---

**策略 B：仅主分支 + PR 预览**

✅ **优点**：
- 节省构建资源
- PR 预览足够代码审查
- 生产环境单一稳定

❌ **缺点**：
- 开发分支无独立环境
- 需要创建 PR 才能预览
- 多环境测试不便

🎯 **适用场景**：
- 开源项目
- 严格的代码审查流程
- 资源预算有限

---

**策略 C：多环境部署**

✅ **优点**：
- 清晰的环境隔离
- 符合标准发布流程
- 便于渐进式测试

❌ **缺点**：
- 需要维护多个长期分支
- 配置相对复杂
- 需要规范的分支管理

🎯 **适用场景**：
- 企业级应用（推荐）
- 需要严格测试流程
- 多人协作项目

**最佳实践配置**：
```yaml
生产环境: main → my-app.pages.dev
预发布: staging → staging.my-app.pages.dev
开发环境: develop → dev.my-app.pages.dev
PR 预览: PR #123 → 123.my-app.pages.dev
```

</details>

---

### 4. 环境变量安全（15分）

**问题**：以下代码有什么安全问题？应该如何改进？

```javascript
// config.js
export const config = {
  apiKey: "sk-1234567890abcdef",
  databaseUrl: "postgresql://user:password@host:5432/db",
  stripeSecret: "sk_live_abc123"
};
```

<details>
<summary>💡 参考答案</summary>

**安全问题**：

❌ **1. 硬编码敏感信息**
- API 密钥、数据库密码直接写在代码中
- 提交到 Git 仓库后公开可见
- 任何有权限的人都能看到

❌ **2. 版本控制泄露**
- 即使后续删除，Git 历史中仍然存在
- 可以通过 `git log` 查看历史版本

❌ **3. 生产密钥暴露**
- 使用了生产环境密钥（`sk_live_`）
- 一旦泄露，影响生产系统

---

**正确做法**：

**方案 1: 使用环境变量**

```javascript
// config.js
export const config = {
  apiKey: import.meta.env.VITE_API_KEY,
  databaseUrl: import.meta.env.VITE_DATABASE_URL,
  stripeSecret: import.meta.env.VITE_STRIPE_SECRET
};

// .env.example（提交到 Git）
VITE_API_KEY=your-api-key-here
VITE_DATABASE_URL=your-database-url
VITE_STRIPE_SECRET=your-stripe-secret

// .env.local（不提交，添加到 .gitignore）
VITE_API_KEY=sk-actual-key
VITE_DATABASE_URL=postgresql://...
VITE_STRIPE_SECRET=sk_live_abc123
```

**方案 2: Pages 环境变量配置**

1. 在 Pages 控制台设置环境变量
2. 区分生产和预览环境
3. 不同环境使用不同密钥

```
生产环境变量:
VITE_STRIPE_SECRET=sk_live_production_key

预览环境变量:
VITE_STRIPE_SECRET=sk_test_preview_key
```

**方案 3: 使用 Cloudflare Secrets Store**

```javascript
// functions/api/config.js
export async function onRequest(context) {
  const { env } = context;
  
  // 从 Workers Secrets 中读取
  const apiKey = env.API_KEY;  // 更安全
  
  return new Response(JSON.stringify({ success: true }), {
    headers: { 'Content-Type': 'application/json' }
  });
}
```

**.gitignore 必须包含**：
```gitignore
.env.local
.env.*.local
.env.production
```

</details>

---

## 💻 实践题

### 5. 项目初始化与部署（30分）

**任务**：创建一个 React 项目并部署到 Cloudflare Pages。

**步骤**：
1. 创建 React 项目（使用 Vite）
2. 配置 Git 仓库
3. 连接到 Pages
4. 配置构建设置
5. 验证部署成功

**要求**：
- 使用环境变量存储 API URL
- 显示构建信息（分支、提交哈希）
- 配置正确的 .gitignore

<details>
<summary>💡 参考答案</summary>

**步骤 1: 创建项目**

```bash
# 使用 Vite 创建 React 项目
npm create vite@latest my-pages-app -- --template react

cd my-pages-app
npm install
```

**步骤 2: 添加构建信息组件**

```javascript
// src/components/BuildInfo.jsx
import { useEffect, useState } from 'react';

export function BuildInfo() {
  const [info, setInfo] = useState(null);
  
  useEffect(() => {
    // 从构建时注入的信息中读取
    setInfo({
      branch: import.meta.env.VITE_CF_PAGES_BRANCH || 'local',
      commit: import.meta.env.VITE_CF_PAGES_COMMIT_SHA?.slice(0, 7) || 'unknown',
      apiUrl: import.meta.env.VITE_API_URL,
      buildTime: import.meta.env.VITE_BUILD_TIME
    });
  }, []);
  
  if (!info) return null;
  
  return (
    <div style={{ 
      padding: '1rem', 
      background: '#f0f0f0', 
      borderRadius: '8px',
      marginTop: '2rem'
    }}>
      <h3>构建信息</h3>
      <ul>
        <li>分支: {info.branch}</li>
        <li>提交: {info.commit}</li>
        <li>API: {info.apiUrl}</li>
        <li>构建时间: {info.buildTime}</li>
      </ul>
    </div>
  );
}
```

**步骤 3: 更新主组件**

```javascript
// src/App.jsx
import { BuildInfo } from './components/BuildInfo';

function App() {
  return (
    <div className="App">
      <h1>Cloudflare Pages 部署示例</h1>
      <p>欢迎来到我的第一个 Pages 项目！</p>
      <BuildInfo />
    </div>
  );
}

export default App;
```

**步骤 4: 配置环境变量**

```bash
# .env.development
VITE_API_URL=http://localhost:3000/api
VITE_BUILD_TIME=dev

# .env.production
VITE_API_URL=https://api.example.com
VITE_BUILD_TIME=${new Date().toISOString()}
```

**步骤 5: 配置 .gitignore**

```gitignore
# 依赖
node_modules

# 构建产物
dist
dist-ssr
*.local

# 环境变量
.env.local
.env.*.local

# 编辑器
.vscode
.idea

# 系统文件
.DS_Store
Thumbs.db
```

**步骤 6: 初始化 Git**

```bash
git init
git add .
git commit -m "Initial commit: React app with build info"
git branch -M main
git remote add origin https://github.com/username/my-pages-app.git
git push -u origin main
```

**步骤 7: 在 Pages 中配置**

```yaml
项目名称: my-pages-app
生产分支: main
构建命令: npm run build
输出目录: dist
环境变量:
  VITE_API_URL: https://api.example.com
  VITE_CF_PAGES_BRANCH: $CF_PAGES_BRANCH
  VITE_CF_PAGES_COMMIT_SHA: $CF_PAGES_COMMIT_SHA
  VITE_BUILD_TIME: $(date -u +"%Y-%m-%dT%H:%M:%SZ")
```

**步骤 8: 验证部署**

访问 `https://my-pages-app.pages.dev`，确认：
- ✅ 页面正常显示
- ✅ 构建信息正确
- ✅ API URL 指向生产环境

</details>

---

### 6. 多环境配置（35分）

**任务**：为你的项目配置三个环境：开发、预发布、生产。

**要求**：
1. 创建 `develop`、`staging`、`main` 三个分支
2. 每个环境使用不同的 API URL
3. 页面显示当前环境
4. 配置不同的构建优化策略

<details>
<summary>💡 参考答案</summary>

**步骤 1: 创建环境检测工具**

```javascript
// src/utils/env.js
export function getEnvironment() {
  const branch = import.meta.env.VITE_CF_PAGES_BRANCH;
  
  if (!branch) return 'local';
  if (branch === 'main') return 'production';
  if (branch === 'staging') return 'staging';
  if (branch === 'develop') return 'development';
  
  return 'preview';
}

export function getConfig() {
  const env = getEnvironment();
  
  const configs = {
    local: {
      apiUrl: 'http://localhost:8000',
      debug: true,
      analytics: false
    },
    development: {
      apiUrl: 'https://dev-api.example.com',
      debug: true,
      analytics: false
    },
    staging: {
      apiUrl: 'https://staging-api.example.com',
      debug: true,
      analytics: true
    },
    production: {
      apiUrl: 'https://api.example.com',
      debug: false,
      analytics: true
    },
    preview: {
      apiUrl: 'https://dev-api.example.com',
      debug: true,
      analytics: false
    }
  };
  
  return configs[env];
}
```

**步骤 2: 创建环境指示器组件**

```javascript
// src/components/EnvBadge.jsx
import { getEnvironment } from '../utils/env';

export function EnvBadge() {
  const env = getEnvironment();
  
  const colors = {
    local: '#9e9e9e',
    development: '#2196f3',
    staging: '#ff9800',
    production: '#4caf50',
    preview: '#9c27b0'
  };
  
  const labels = {
    local: '本地开发',
    development: '开发环境',
    staging: '预发布',
    production: '生产环境',
    preview: '预览'
  };
  
  return (
    <div style={{
      position: 'fixed',
      top: 10,
      right: 10,
      padding: '8px 16px',
      background: colors[env],
      color: 'white',
      borderRadius: '4px',
      fontWeight: 'bold',
      zIndex: 9999
    }}>
      {labels[env]}
    </div>
  );
}
```

**步骤 3: 配置不同的构建策略**

```javascript
// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const branch = process.env.CF_PAGES_BRANCH || 'local';
  
  // 根据分支决定构建策略
  const isProduction = branch === 'main';
  const isStaging = branch === 'staging';
  
  return {
    plugins: [react()],
    
    build: {
      // 生产环境完全优化，其他环境快速构建
      minify: isProduction ? 'terser' : 'esbuild',
      
      // 只有生产环境生成 sourcemap
      sourcemap: !isProduction,
      
      terserOptions: isProduction ? {
        compress: {
          drop_console: true,
          drop_debugger: true
        }
      } : {},
      
      // Chunk 策略
      rollupOptions: {
        output: {
          manualChunks: isProduction ? {
            'react-vendor': ['react', 'react-dom']
          } : undefined
        }
      }
    },
    
    define: {
      __APP_ENV__: JSON.stringify(branch),
      __BUILD_TIME__: JSON.stringify(new Date().toISOString())
    }
  };
});
```

**步骤 4: 创建分支**

```bash
# 创建开发分支
git checkout -b develop
git push -u origin develop

# 创建预发布分支
git checkout -b staging
git push -u origin staging

# 回到主分支
git checkout main
```

**步骤 5: Pages 配置**

在 Pages 控制台设置：

```yaml
生产分支: main
预览分支: All branches (staging, develop)

环境变量（生产）:
  NODE_ENV: production

环境变量（预览 - staging）:
  NODE_ENV: staging

环境变量（预览 - develop）:
  NODE_ENV: development
```

**步骤 6: 工作流程**

```bash
# 开发新功能
git checkout develop
# ... 开发代码 ...
git commit -m "feat: add new feature"
git push origin develop
# → 自动部署到 develop.my-app.pages.dev

# 准备发布
git checkout staging
git merge develop
git push origin staging
# → 自动部署到 staging.my-app.pages.dev

# 生产发布
git checkout main
git merge staging
git push origin main
# → 自动部署到 my-app.pages.dev
```

</details>

---

### 7. 故障排查实战（30分）

**场景 1**: 部署后页面空白，控制台没有错误

<details>
<summary>💡 排查步骤</summary>

**可能原因**：
1. ❌ 路由配置错误（SPA 路由问题）
2. ❌ 输出目录配置错误
3. ❌ Base URL 配置问题

**解决方案**：

**1. 检查输出目录**
```bash
# 本地构建测试
npm run build
ls -la dist/

# 确认 index.html 在根目录
dist/
  ├── index.html  ✅
  ├── assets/
  └── ...
```

**2. 配置 SPA 路由**

对于 React Router 等 SPA：
- Pages 需要将所有路由重定向到 `index.html`

```javascript
// functions/[[path]].js
export async function onRequest(context) {
  // 所有非文件请求返回 index.html
  const url = new URL(context.request.url);
  
  if (!url.pathname.includes('.')) {
    return context.env.ASSETS.fetch(
      new URL('/index.html', url.origin)
    );
  }
  
  return context.next();
}
```

**3. 检查 base URL**

```javascript
// vite.config.js
export default {
  base: '/',  // 确保是根路径
}
```

</details>

---

**场景 2**: 构建超时（超过 20 分钟）

<details>
<summary>💡 解决方案</summary>

**优化措施**：

**1. 减少依赖**
```bash
# 分析包大小
npm run build -- --analyze

# 移除不必要的依赖
npm uninstall unused-package
```

**2. 优化构建配置**
```javascript
// vite.config.js
export default {
  build: {
    // 关闭 sourcemap（节省 50% 时间）
    sourcemap: false,
    
    // 使用更快的压缩器
    minify: 'esbuild',  // 比 terser 快 10 倍
    
    // 减少 chunk
    rollupOptions: {
      output: {
        manualChunks: undefined
      }
    }
  }
}
```

**3. 使用更快的包管理器**
```yaml
# Pages 配置
构建命令: pnpm build  # 比 npm 快 2-3 倍
```

**4. 缓存优化**
```json
{
  "scripts": {
    "build": "vite build --mode production"
  }
}
```

确保 `package-lock.json` 提交到仓库，利用缓存。

</details>

---

**场景 3**: 环境变量未生效

<details>
<summary>💡 排查清单</summary>

**检查项 1: 变量名前缀**
```javascript
// ❌ 错误
API_URL=https://api.example.com

// ✅ 正确（Vite）
VITE_API_URL=https://api.example.com

// ✅ 正确（Next.js）
NEXT_PUBLIC_API_URL=https://api.example.com
```

**检查项 2: 访问方式**
```javascript
// ❌ 错误
const apiUrl = process.env.VITE_API_URL;

// ✅ 正确（Vite）
const apiUrl = import.meta.env.VITE_API_URL;
```

**检查项 3: 重新部署**
- 修改环境变量后必须重新部署
- 在 Pages 控制台点击"重试部署"

**检查项 4: 环境区分**
```javascript
// 确认使用了正确的环境配置
console.log('Environment:', import.meta.env.MODE);
console.log('API URL:', import.meta.env.VITE_API_URL);
```

</details>

---

## 🎯 挑战题

### 8. 实现自动化部署流水线（50分）

**任务**：设计一个完整的 CI/CD 流程，包含：
1. 代码质量检查（ESLint）
2. 自动化测试
3. 构建优化
4. 部署后验证
5. Slack 通知

<details>
<summary>💡 参考方案</summary>

**方案架构**：

```mermaid
flowchart TD
    A[git push] --> B[GitHub Actions: 代码检查]
    B --> C{Lint 通过?}
    C -->|否| D[失败通知]
    C -->|是| E[运行测试]
    E --> F{测试通过?}
    F -->|否| D
    F -->|是| G[触发 Pages 构建]
    G --> H[Pages 自动构建]
    H --> I{构建成功?}
    I -->|否| D
    I -->|是| J[部署到边缘]
    J --> K[健康检查]
    K --> L{检查通过?}
    L -->|否| M[回滚]
    L -->|是| N[发送成功通知]
```

**实现代码**：

**1. GitHub Actions 工作流**

```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  quality-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run ESLint
        run: npm run lint
      
      - name: Run Tests
        run: npm test -- --coverage
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3

  build-preview:
    needs: quality-check
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Build project
        run: |
          npm ci
          npm run build
      
      - name: Comment PR
        uses: actions/github-script@v6
        with:
          script: |
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: '✅ Build preview ready!'
            })
```

**2. 部署后验证脚本**

```javascript
// scripts/health-check.js
async function healthCheck() {
  const baseUrl = process.env.DEPLOY_URL;
  
  const checks = [
    { name: 'Homepage', path: '/' },
    { name: 'API', path: '/api/health' },
    { name: 'Assets', path: '/assets/logo.png' }
  ];
  
  for (const check of checks) {
    try {
      const response = await fetch(`${baseUrl}${check.path}`);
      if (!response.ok) throw new Error(`Status: ${response.status}`);
      console.log(`✅ ${check.name}`);
    } catch (error) {
      console.error(`❌ ${check.name}: ${error.message}`);
      process.exit(1);
    }
  }
}

healthCheck();
```

**3. Slack 通知集成**

```javascript
// functions/api/deploy-webhook.js
export async function onRequestPost(context) {
  const { request, env } = context;
  const deployment = await request.json();
  
  // 发送到 Slack
  await fetch(env.SLACK_WEBHOOK, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: deployment.status === 'success'
              ? '✅ *部署成功!*'
              : '❌ *部署失败!*'
          }
        },
        {
          type: 'section',
          fields: [
            { type: 'mrkdwn', text: `*项目:*\n${deployment.project}` },
            { type: 'mrkdwn', text: `*分支:*\n${deployment.branch}` },
            { type: 'mrkdwn', text: `*提交:*\n${deployment.commit.slice(0, 7)}` },
            { type: 'mrkdwn', text: `*URL:*\n<${deployment.url}|访问网站>` }
          ]
        }
      ]
    })
  });
  
  return new Response('OK');
}
```

**4. 配置 package.json**

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext .js,.jsx,.ts,.tsx",
    "lint:fix": "eslint . --ext .js,.jsx,.ts,.tsx --fix",
    "test": "vitest",
    "test:ci": "vitest run --coverage",
    "health-check": "node scripts/health-check.js"
  }
}
```

**5. 完整工作流程**

```bash
# 开发者推送代码
git push origin develop

# 1. GitHub Actions 触发
#    - ESLint 检查
#    - 运行测试
#    - 构建验证

# 2. Pages 自动部署
#    - 克隆代码
#    - 安装依赖
#    - 执行构建
#    - 全球分发

# 3. 部署后验证
#    - 健康检查
#    - 性能测试

# 4. 通知团队
#    - Slack 消息
#    - 邮件通知
#    - GitHub 状态更新
```

</details>

---

## 📊 评分标准

| 题型 | 题号 | 分值 | 难度 |
|:-----|:----:|:----:|:----:|
| 理论题 | 1-4 | 70分 | ⭐⭐ |
| 实践题 | 5-7 | 95分 | ⭐⭐⭐ |
| 挑战题 | 8 | 50分 | ⭐⭐⭐⭐⭐ |

**总分**: 215分  
**建议用时**: 120-150分钟

---

## 🎯 学习建议

1. **理论先行**：理解 Git 集成和 Webhook 机制
2. **动手实践**：真实部署一个项目
3. **问题驱动**：通过排查问题加深理解
4. **优化提升**：学习构建优化技巧

**通过标准**：
- 理论题：≥ 50分 → 概念清晰
- 实践题：≥ 60分 → 能够实践
- 挑战题：≥ 30分 → 掌握高级技巧

完成练习后，尝试部署一个真实项目到 Pages！🚀
