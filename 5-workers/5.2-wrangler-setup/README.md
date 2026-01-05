# 5.2 开发环境搭建（Wrangler CLI）：把 Worker 跑起来与发出去

> 目标：你能在本地完成 Workers 的最小开发闭环：安装 Wrangler → 登录/授权 → 本地 dev 预览 → 发布 deploy。并能理解 Wrangler 在做什么：它是 Workers 的“构建/预览/发布/配置”工具。

## 1) Wrangler 是什么？

Wrangler 是 Cloudflare Workers 的官方 CLI 工具，主要负责：

- 初始化项目（模板、目录结构）
- 本地开发与预览（`wrangler dev`）
- 发布到线上（`wrangler deploy`）
- 管理配置（路由、环境变量、绑定 KV/R2/D1/DO 等）

你可以把它当成 Workers 的“部署工具链”。

---

## 2) 你需要准备什么（Windows 友好版）

最小依赖：

- Node.js（建议 LTS）
- npm（Node 自带）或 pnpm/yarn（可选）

安装 Wrangler 的常见方式：

- 推荐：用 `npx` 直接运行（无需全局安装）
- 或者：全局安装 `wrangler`

---

## 3) 最小工作流（记住这 4 条命令就够用）

### 3.1 初始化项目

在你想放项目的目录里：

```bash
npx wrangler init my-worker
```

（首次运行会下载 wrangler，如果网络慢属于正常。）

### 3.2 本地预览

```bash
cd my-worker
npx wrangler dev
```

你会得到一个本地地址，用浏览器访问即可。

### 3.3 登录/授权

如果你要发布：

```bash
npx wrangler login
```

它会打开浏览器让你授权。

### 3.4 发布

```bash
npx wrangler deploy
```

发布成功会给你一个 `*.workers.dev` 或你配置的自定义路由地址。

---

## 4) `wrangler.toml` 是什么？

它是 Workers 项目的配置文件（类似“部署说明书”）。常见字段：

- `name`：Worker 名称
- `main`：入口文件路径
- `compatibility_date`：兼容日期（影响运行时行为）
- `vars`：环境变量
- `kv_namespaces` / `r2_buckets` / `d1_databases`：绑定资源

一个最小示例（教学用）：

```toml
name = "demo-worker"
main = "src/index.js"
compatibility_date = "2026-01-01"

[vars]
MODE = "dev"
```

---

## 5) 常见坑（优先排这几个）

- `npx wrangler --version` 失败：
  - 先确认 Node/npm 可用
  - 网络代理/公司网络可能影响下载
- `wrangler dev` 打不开：
  - 端口被占用（换端口或关闭占用进程）
  - 本机防火墙/安全软件拦截
- `wrangler deploy` 权限问题：
  - 先 `wrangler login`
  - 确认登录的是正确账号

---

## 6) 代码示范：用脚本做“环境体检”

本章提供一个 Node.js 小脚本 `wrangler-doctor.js`，用来快速检查：

- Node 版本
- npm 版本
- 是否能找到 `npx`
- 是否能运行 `npx wrangler --version`

运行：

```bash
node .\5-workers\5.2-wrangler-setup\examples\wrangler-doctor.js
```

它不会帮你安装任何东西，只输出诊断结论和下一步建议。

---

## 图解：Wrangler 工具链

### 图 1：最小开发闭环

```mermaid
flowchart LR
  A[Write code] --> B[wrangler dev]
  B --> C[Test in browser]
  C --> D{Ready?}
  D -->|no| A
  D -->|yes| E[wrangler deploy]
  E --> F[Production URL]
```

### 图 2：Wrangler 与配置文件

```mermaid
flowchart TD
  P[Workers project] --> T[wrangler.toml]
  P --> S[src/index.js]
  T --> DEV[dev settings]
  T --> DEP[deploy settings]
  T --> BIND[bindings: vars/KV/R2/D1/DO]
  DEV --> CMD1[wrangler dev]
  DEP --> CMD2[wrangler deploy]
  BIND --> RT[Runtime env]
```

### 图 3：发布前的授权

```mermaid
sequenceDiagram
  participant You
  participant Wrangler
  participant Cloudflare
  You->>Wrangler: wrangler login
  Wrangler->>Cloudflare: Open browser auth
  Cloudflare-->>Wrangler: Token/permission
  You->>Wrangler: wrangler deploy
  Wrangler->>Cloudflare: Upload bundle + config
  Cloudflare-->>You: Deployed URL
```

## 小结

- Wrangler 是 Workers 的工具链入口：init/dev/login/deploy。
- 先跑通最小闭环（本地 dev + deploy），后面再逐步加资源绑定与工程化配置。
