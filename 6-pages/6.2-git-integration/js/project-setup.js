// ========================================
// 示例 1: 基础项目结构
// ========================================

/*
my-project/
├── .git/                    # Git 仓库
├── .github/                 # GitHub 配置
│   └── workflows/          # GitHub Actions（可选）
├── public/                  # 静态资源
│   ├── favicon.ico
│   └── robots.txt
├── src/                     # 源代码
│   ├── index.html
│   ├── main.js
│   └── style.css
├── .gitignore              # Git 忽略文件
├── package.json            # 项目配置
├── package-lock.json       # 依赖锁定
├── vite.config.js          # 构建配置
└── README.md               # 项目说明
*/


// ========================================
// 示例 2: package.json 配置
// ========================================

// package.json
{
  "name": "my-cloudflare-site",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    // 开发服务器
    "dev": "vite",
    
    // 生产构建
    "build": "vite build",
    
    // 本地预览构建结果
    "preview": "vite preview",
    
    // 构建前检查
    "prebuild": "npm run lint",
    
    // Lint 检查
    "lint": "eslint . --ext .js,.jsx,.ts,.tsx",
    
    // 构建分析
    "analyze": "vite build --mode analyze"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.0.0",
    "eslint": "^8.50.0"
  }
}


// ========================================
// 示例 3: .gitignore 配置
// ========================================

// .gitignore
# 依赖
node_modules/
.pnp
.pnp.js

# 构建产物
dist/
build/
.next/
out/
.output/

# 开发
.vite/
.cache/
.temp/

# 环境变量（敏感信息）
.env.local
.env.*.local
.env.production

# 编辑器
.vscode/
.idea/
*.swp
*.swo
*~

# 操作系统
.DS_Store
Thumbs.db

# 日志
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# 测试
coverage/
.nyc_output/


// ========================================
// 示例 4: Vite 构建配置
// ========================================

// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const isProduction = mode === 'production';
  
  return {
    plugins: [react()],
    
    // 构建配置
    build: {
      // 输出目录
      outDir: 'dist',
      
      // 生成 sourcemap（开发时启用，生产时关闭）
      sourcemap: !isProduction,
      
      // 代码压缩
      minify: isProduction ? 'terser' : false,
      
      // Terser 配置
      terserOptions: {
        compress: {
          drop_console: isProduction, // 生产环境移除 console
          drop_debugger: true
        }
      },
      
      // Chunk 分割策略
      rollupOptions: {
        output: {
          manualChunks: {
            // 将 React 相关库打包到一起
            'react-vendor': ['react', 'react-dom'],
          }
        }
      },
      
      // 资源内联大小限制（小于 4KB 转为 base64）
      assetsInlineLimit: 4096,
      
      // 清除输出目录
      emptyOutDir: true
    },
    
    // 开发服务器配置
    server: {
      port: 3000,
      host: true, // 允许外部访问
      open: true  // 自动打开浏览器
    }
  };
});


// ========================================
// 示例 5: 环境变量处理
// ========================================

// .env.development
VITE_API_URL=http://localhost:8000/api
VITE_APP_NAME=My App (Dev)
VITE_ENABLE_DEBUG=true

// .env.production
VITE_API_URL=https://api.example.com
VITE_APP_NAME=My App
VITE_ENABLE_DEBUG=false

// 在代码中使用
// src/config.js
export const config = {
  apiUrl: import.meta.env.VITE_API_URL,
  appName: import.meta.env.VITE_APP_NAME,
  isDebug: import.meta.env.VITE_ENABLE_DEBUG === 'true',
  
  // Cloudflare Pages 自动注入的变量
  branch: import.meta.env.CF_PAGES_BRANCH,
  commitHash: import.meta.env.CF_PAGES_COMMIT_SHA,
  deploymentUrl: import.meta.env.CF_PAGES_URL
};


// ========================================
// 示例 6: 多环境判断逻辑
// ========================================

// src/utils/env.js
export function getEnvironment() {
  const branch = import.meta.env.CF_PAGES_BRANCH;
  const url = import.meta.env.CF_PAGES_URL;
  
  // 判断环境
  if (!branch) {
    return 'local'; // 本地开发
  }
  
  if (branch === 'main') {
    return 'production'; // 生产环境
  }
  
  if (branch === 'staging') {
    return 'staging'; // 预发布
  }
  
  if (url?.includes('.pages.dev')) {
    return 'preview'; // 预览部署
  }
  
  return 'development'; // 开发环境
}

// 使用示例
import { getEnvironment } from './utils/env';

const env = getEnvironment();

if (env === 'production') {
  // 生产环境配置
  console.log = () => {}; // 禁用日志
} else {
  // 开发环境配置
  console.log('Debug mode enabled');
}


// ========================================
// 示例 7: GitHub Actions 集成（可选）
// ========================================

// .github/workflows/test.yml
/*
name: Run Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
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
    
    - name: Run linter
      run: npm run lint
    
    - name: Run tests
      run: npm test
    
    - name: Build project
      run: npm run build
*/


// ========================================
// 示例 8: 自定义构建脚本
// ========================================

// scripts/build.js
import { build } from 'vite';
import fs from 'fs/promises';

async function customBuild() {
  console.log('🚀 Starting custom build...');
  
  // 1. 清理旧的构建产物
  await fs.rm('dist', { recursive: true, force: true });
  
  // 2. 执行 Vite 构建
  await build();
  
  // 3. 生成构建信息文件
  const buildInfo = {
    buildTime: new Date().toISOString(),
    branch: process.env.CF_PAGES_BRANCH || 'local',
    commit: process.env.CF_PAGES_COMMIT_SHA || 'unknown',
    version: process.env.npm_package_version
  };
  
  await fs.writeFile(
    'dist/build-info.json',
    JSON.stringify(buildInfo, null, 2)
  );
  
  console.log('✅ Build completed!');
  console.log('Build info:', buildInfo);
}

customBuild().catch(err => {
  console.error('❌ Build failed:', err);
  process.exit(1);
});

// package.json 中使用
// "scripts": {
//   "build": "node scripts/build.js"
// }


// ========================================
// 示例 9: 部署状态检查
// ========================================

// scripts/check-deployment.js
async function checkDeployment() {
  const deploymentUrl = process.env.CF_PAGES_URL;
  
  if (!deploymentUrl) {
    console.log('Not running in Cloudflare Pages');
    return;
  }
  
  console.log('Checking deployment...');
  
  try {
    const response = await fetch(`${deploymentUrl}/build-info.json`);
    const info = await response.json();
    
    console.log('✅ Deployment successful!');
    console.log('Build info:', info);
    
    // 可以添加健康检查
    const healthCheck = await fetch(`${deploymentUrl}/api/health`);
    if (healthCheck.ok) {
      console.log('✅ Health check passed');
    } else {
      console.warn('⚠️ Health check failed');
    }
    
  } catch (error) {
    console.error('❌ Deployment check failed:', error);
    process.exit(1);
  }
}

checkDeployment();


// ========================================
// 示例 10: Webhook 通知处理
// ========================================

// functions/api/deploy-notify.js
export async function onRequestPost(context) {
  const { request, env } = context;
  
  try {
    // 验证 webhook 签名（安全性）
    const signature = request.headers.get('X-Cloudflare-Signature');
    const body = await request.text();
    
    // 解析部署信息
    const payload = JSON.parse(body);
    const { deployment, project } = payload;
    
    // 发送到 Slack
    if (env.SLACK_WEBHOOK_URL) {
      await fetch(env.SLACK_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: deployment.status === 'success' 
            ? '✅ 部署成功！' 
            : '❌ 部署失败！',
          attachments: [{
            color: deployment.status === 'success' ? 'good' : 'danger',
            fields: [
              { title: '项目', value: project.name, short: true },
              { title: '分支', value: deployment.branch, short: true },
              { title: 'URL', value: deployment.url },
              { title: '提交', value: deployment.commit_hash.slice(0, 7) }
            ]
          }]
        })
      });
    }
    
    return new Response('OK', { status: 200 });
    
  } catch (error) {
    console.error('Webhook processing failed:', error);
    return new Response('Error', { status: 500 });
  }
}


// ========================================
// 示例 11: 构建优化 - 动态导入
// ========================================

// src/components/HeavyComponent.jsx
// 使用动态导入减少初始包大小
export default function App() {
  const [HeavyComponent, setHeavyComponent] = React.useState(null);
  
  React.useEffect(() => {
    // 只在需要时加载
    import('./HeavyComponent').then(module => {
      setHeavyComponent(() => module.default);
    });
  }, []);
  
  return (
    <div>
      <h1>My App</h1>
      {HeavyComponent && <HeavyComponent />}
    </div>
  );
}


// ========================================
// 示例 12: Monorepo 配置示例
// ========================================

// 项目结构
/*
my-monorepo/
├── packages/
│   ├── web-app/
│   │   ├── src/
│   │   ├── package.json
│   │   └── vite.config.js
│   └── admin-panel/
│       ├── src/
│       ├── package.json
│       └── vite.config.js
├── package.json
└── pnpm-workspace.yaml
*/

// pnpm-workspace.yaml
/*
packages:
  - 'packages/*'
*/

// Pages 项目配置
/*
项目 1: Web App
- Root directory: packages/web-app
- Build command: pnpm run build
- Output directory: dist

项目 2: Admin Panel
- Root directory: packages/admin-panel
- Build command: pnpm run build
- Output directory: dist
*/


// ========================================
// 示例 13: 部署后验证脚本
// ========================================

// scripts/post-deploy-verify.js
async function verifyDeployment() {
  const baseUrl = process.env.CF_PAGES_URL;
  
  const checks = [
    { name: 'Homepage', path: '/', expectStatus: 200 },
    { name: 'API Health', path: '/api/health', expectStatus: 200 },
    { name: 'Static Assets', path: '/assets/logo.png', expectStatus: 200 },
    { name: '404 Page', path: '/non-existent', expectStatus: 404 }
  ];
  
  console.log('🔍 Verifying deployment...\n');
  
  for (const check of checks) {
    try {
      const response = await fetch(`${baseUrl}${check.path}`);
      const passed = response.status === check.expectStatus;
      
      console.log(
        passed ? '✅' : '❌',
        check.name,
        `(${response.status})`
      );
      
      if (!passed) {
        process.exitCode = 1;
      }
    } catch (error) {
      console.log('❌', check.name, '(Error:', error.message, ')');
      process.exitCode = 1;
    }
  }
  
  console.log('\n' + (process.exitCode ? '❌ Verification failed' : '✅ All checks passed'));
}

verifyDeployment();


// ========================================
// 示例 14: Git Hooks 配置
// ========================================

// .husky/pre-commit
/*
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

# Lint 检查
npm run lint

# 类型检查（如果使用 TypeScript）
npm run type-check

# 运行测试
npm test
*/

// .husky/commit-msg
/*
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

# 验证提交信息格式
npx --no -- commitlint --edit $1
*/

// commitlint.config.js
/*
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat',     // 新功能
        'fix',      // Bug 修复
        'docs',     // 文档
        'style',    // 格式
        'refactor', // 重构
        'perf',     // 性能优化
        'test',     // 测试
        'chore'     // 构建/工具
      ]
    ]
  }
};
*/


// ========================================
// 示例 15: 构建性能分析
// ========================================

// vite.config.js - 添加构建分析
import { defineConfig } from 'vite';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    // 生成构建分析报告
    visualizer({
      filename: './dist/stats.html',
      open: true,
      gzipSize: true,
      brotliSize: true
    })
  ],
  
  build: {
    // 输出构建信息
    reportCompressedSize: true,
    
    // Chunk 大小警告阈值
    chunkSizeWarningLimit: 500
  }
});


// ========================================
// 使用说明
// ========================================

/*
这些示例涵盖了：

1. 项目结构和配置文件
2. 构建配置和优化
3. 环境变量管理
4. CI/CD 集成
5. 部署验证和通知
6. Monorepo 支持
7. 性能优化技巧

使用建议：
- 根据项目需求选择合适的配置
- 从简单配置开始，逐步添加高级功能
- 测试所有配置在 Pages 环境中正常工作
- 定期检查和更新依赖版本
*/
