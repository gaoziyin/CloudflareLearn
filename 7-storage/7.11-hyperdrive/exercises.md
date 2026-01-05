# 📝 练习作业 (Exercises)

Hyperdrive 主要是配置工作，本练习模拟"旧应用改造"场景。

## 练习 1: 创建 Hyperdrive 配置
假设你有一个 AWS RDS 数据库。
1. **获取连接串**: 准备好你的数据库连接字符串（如果没有真实的，可以模拟一个 `postgres://u:p@db.com:5432/test`）。
2. **创建配置**: 运行 `npx wrangler hyperdrive create demo-hd --connection-string="..."`。
3. **记录 ID**: 保存命令输出的 Hyperdrive ID。

## 练习 2: 绑定 Worker
1. 打开 `wrangler.toml`。
2. 添加以下配置：
   ```toml
   [[hyperdrive]]
   binding = "HYPERDRIVE"
   id = "<练习1生成的ID>"
   ```

## 练习 3: 改造现有代码
假设你有一个使用 `node-postgres` (`pg`) 的老 Worker 代码：
```javascript
const client = new Client({
    host: 'db.old-server.com', // 旧做法：直接硬编码 host
    user: '...',
    password: '...'
});
```
**任务**: 将其修改为使用 Hyperdrive 加速。
1. 移除硬编码的 host/user/password。
2. 改为使用 `connectionString: env.HYPERDRIVE.connectionString`。
3. 关键点：思考为什么我们不需要手动修改 host 为 Cloudflare 的代理地址？(答案：Connection String 里会自动包含 Magic Proxy 地址)。

## 💡 挑战任务: 缓存调优
Hyperdrive 允许配置 `caching` 策略（默认开启）。
尝试通过 CLI 更新你的 Hyperdrive 配置，禁用缓存：
`npx wrangler hyperdrive update demo-hd --caching-disabled`
对比开启和关闭缓存后，重复执行 `SELECT * FROM big_table` 的耗时（可以通过 Worker 日志观察）。
