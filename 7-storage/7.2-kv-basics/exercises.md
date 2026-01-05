# 📝 练习作业 (Exercises)

通过以下练习，掌握 Workers KV 的基本操作。

## 练习 1: 使用 CLI 创建和写入 KV
1. 确保你已经安装了 `wrangler` 工具。
2. 运行命令创建一个名为 `TEST_KV` 的命名空间：
   `npx wrangler kv:namespace create "TEST_KV"`
3. 复制输出的 `id`，稍后会用到。
4. 使用 CLI 写入一个键值对：
   `npx wrangler kv:key put --binding=TEST_KV "hello" "world"`
   *(注意：如果你的 wrangler 版本较新，可能需要指定 --namespace-id 而不是 --binding)*
5. 读取刚才写入的值：
   `npx wrangler kv:key get --binding=TEST_KV "hello"`

## 练习 2: 在 Worker 中使用 KV
1. 创建一个新的 Worker 项目：`npm create cloudflare@latest` (类型选择 Hello World Worker)。
2. 修改 `wrangler.toml`，添加你在练习 1 中创建的 KV 绑定。
3. 修改代码，实现一个简单的计数器：
   - 每次请求，从 KV 读取 `counter`。
   - 如果不存在，设为 0。
   - 将其 +1 并写回 KV。
   - 返回当前的计数。
   *(提示：KV 的读取和写入都是异步的，记得用 await)*

## 练习 3: 设置过期时间
1. 修改你的 Worker 代码。
2. 在写入 `counter` 时，设置 `expirationTtl: 60` (60秒后过期)。
3. 部署并访问，确认计数器在增加。
4. 等待 1 分钟后再访问，观察计数器是否重置。

## 💡 思考题
为什么 KV 不适合用来做实时库存扣减（例如抢购 iPhone）？结合"最终一致性"原理思考。
