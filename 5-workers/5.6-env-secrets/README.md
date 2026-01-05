# 5.6 环境变量与 Secrets：把配置和密钥“正确地”交给 Worker

> 目标：你能区分 **配置（vars）** 与 **密钥（secrets）**；理解它们在 Worker 运行时如何注入；知道哪些内容可以写进配置文件，哪些必须用 secret 管理；并能写出“不会把密钥打进日志/代码仓库”的最小实践。

## 1) 先分清：vars vs secrets

### 1.1 vars（配置）是什么？

- 例如：`MODE=prod`、`API_BASE=https://api.example.com`、`FEATURE_X=true`
- 特点：
  - **可以出现在配置文件里**（如 `wrangler.toml` 的 `vars`）
  - 通常不敏感
  - 允许被多人/CI 查看

### 1.2 secrets（密钥）是什么？

- 例如：API Token、数据库密码、签名密钥、第三方 SDK 密钥
- 特点：
  - **不应该写进代码仓库**
  - 不应该输出到日志
  - 需要权限控制与轮换

一个最简单的判断：

- 泄露了只会影响功能 → 更像 vars
- 泄露了会造成账号/数据/资金风险 → 必须是 secrets

---

## 2) Workers 里 `env` 的意义

在 Worker 里你通常会看到：

```js
export default {
  async fetch(request, env, ctx) {
    // env.MODE, env.API_BASE, env.API_TOKEN ...
  }
}
```

心智模型：

- `env` 是“运行时注入的配置容器”
- 你把 Worker 看成函数：`fetch(request, env)`
- 同一份代码，换一套 env，就能跑在 dev/staging/prod

---

## 3) Wrangler 里怎么管理（记住最小集合）

> 你当前环境可能缺 `npx/npm`，所以本章不强制你实际跑 Wrangler；先把概念与习惯练对。

### 3.1 配置 vars（通常在 wrangler.toml）

示例（教学用）：

```toml
[vars]
MODE = "dev"
API_BASE = "https://api.example.com"
```

### 3.2 配置 secrets（通常用 wrangler secret）

典型操作：

- `wrangler secret put API_TOKEN`

它会提示你输入密钥，然后把密钥安全存储，运行时注入到 `env.API_TOKEN`。

---

## 4) 关键安全习惯（强烈建议照做）

- 不要把密钥写进：
  - Git 仓库
  - `.env`（除非你非常清楚怎么保护它，并且不会提交）
  - 日志
- 日志只输出“证据链”，不要输出“密钥本体”
  - 例如输出密钥长度、hash 前缀（不可逆）或标识
- 设计可轮换：
  - 支持同时存在新旧密钥一段时间
  - 失败时能快速回滚

---

## 5) 代码示范：本地模拟 env 注入与日志脱敏

示例脚本：`examples/env-secrets-demo.js`

它会演示：

- 如何把“配置”和“密钥”分开
- 如何做日志脱敏（只输出 `sha256` 前缀与长度）
- 如何做“环境分层”（dev/prod）

运行：

```bash
node .\5-workers\5.6-env-secrets\examples\env-secrets-demo.js
```

你也可以用系统环境变量覆盖：

- `CF_MODE`、`CF_API_BASE`、`CF_API_TOKEN`

---

## 图解：vars 与 secrets

### 图 1：运行时注入 env 的心智模型

```mermaid
flowchart LR
  CODE[Worker code] --> RUN[Runtime]
  VARS[vars config] --> RUN
  SECRETS[secrets store] --> RUN
  RUN --> ENV[env object]
  ENV --> FETCH[fetch handler]
```

### 图 2：日志安全

```mermaid
flowchart TD
  S[Secret value] --> N[Do not log plaintext]
  N --> FP[Log fingerprint and length]
  FP --> OBS[Observability]
```

### 图 3：环境分层

```mermaid
flowchart TD
  DEV[dev vars] --> MERGE[Merge]
  PROD[prod vars] --> MERGE
  MERGE --> ENV[env]
  ENV --> APP[Worker logic]
```

## 小结

- vars：配置，可写入配置文件；secrets：密钥，只能安全注入。
- `env` 是 Worker 的“配置入口”，同一份代码可运行在不同环境。
- 最重要的不是记命令，而是形成习惯：密钥不入库、不进日志、可轮换。
