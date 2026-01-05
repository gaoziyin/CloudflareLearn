# 📝 练习作业 (Exercises)

通过以下练习，进阶掌握 KV 的元数据和列表功能。

## 练习 1: 写入带 Metadata 的数据
1. 创建一个新的 Worker 或复用之前的。
2. 编写一个函数，写入一个键 `user:alice`，Value 为 "Alice's Secret Data"。
3. 为其添加 Metadata: `{ role: "admin", level: 5 }`。
4. 部署并执行写入。

## 练习 2: 利用 Metadata 进行筛选
1. 编写代码，使用 `list()` 方法列出所有键。
2. 遍历结果，只打印出 Metadata 中 `role` 为 `admin` 的用户的 Key。
3. *思考*: 如果没有 Metadata，你需要怎么做？(必须 `get` 每一个 key 的 value 并解析 JSON，这被称为 N+1 问题，效率极低)。

## 练习 3: 实现分页逻辑
1. 模拟写入 15 个测试 Key (如 `test:1` 到 `test:15`)。
2. 调用 `list` 方法，设置 `limit: 5`。
3. 打印第一页的 Key 和返回的 `cursor`。
4. 使用这个 `cursor` 发起第二次 `list` 请求，打印第二页的 Key。

## 💡 挑战任务: 批量删除
编写一个脚本（Node.js 或 Worker），先使用 `list` 前缀搜索找出所有以 `temp:` 开头的键，然后构造批量删除的请求，一次性将它们清除。
*(提示：参考 Cloudflare API 文档中的 "Delete multiple token-value pairs")*
