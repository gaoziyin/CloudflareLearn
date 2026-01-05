# 📝 练习作业 (Exercises)

本章咱们来点硬核的：不再手写 SQL 字符串，而是用工程化的方式管理数据库变更。

## 练习 1: 建立版本控制 (First Migration)
1. 创建一个新的 D1 数据库 `task-db`。
2. 使用 `wrangler d1 migrations create` 命令生成第一个迁移文件。
3. 在生成的 SQL 文件中，编写建表语句 `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT, is_done BOOLEAN DEFAULT 0);`。
4. 将此迁移应用到 **本地** 环境 (`--local`)。
5. *验证*: 使用 `wrangler d1 execute task-db --local --command "SELECT * FROM sqlite_master"` 确认表已创建。

## 练习 2: 变更结构 (Schema Change)
1. 需求变更：任务需要一个 `priority` (优先级) 字段。
2. **严禁**直接修改上一个 SQL 文件（这是初学者最爱犯的错）。
3. 正确做法：创建**第二个**迁移文件 `wrangler d1 migrations create task-db add_priority`。
4. 编写 `ALTER TABLE tasks ADD COLUMN priority INTEGER DEFAULT 1;`。
5. 应用到本地。验证 `tasks` 表是否多了这一列。

## 练习 3: 种子数据与批量插入 (Seeding & Batching)
1. 创建一个 Worker。
2. 编写一个路由 `/init-data`，使用 `db.batch()` 一次性插入 5 条测试数据。
3. 对比测试：试着写一个循环，用 `await db.prepare().run()` 串行插入 5 次。
4. *思考*: 如果这两个 Worker 部署到美国，而你人在中国访问，哪种方式的延迟感更明显？

## 💡 挑战任务: 生产环境发布
1. 将刚才的两个迁移应用到 **Remote** (生产环境)。
2. 发布 Worker。
3. 访问 `/init-data` 初始化数据。
4. 使用 `wrangler d1 migrations list --remote` 查看生产环境的迁移历史。
