# 📝 练习作业 (Exercises)

本章我们将这套现代化的数据库开发流程跑通。

## 练习 1: 初始化 Drizzle 项目
1. 创建一个新的 Worker 项目：`npm create cloudflare@latest d1-drizzle-demo`。
2. 安装依赖：`npm install drizzle-orm drizzle-kit`。
3. 创建 `drizzle.config.ts` 配置文件（参考示例代码）。
4. 创建 `src/db/schema.ts`，定义一个 `posts` 表，包含 `id`, `title`, `content`, `published` (boolean) 字段。

## 练习 2: 生成并应用迁移
1. 运行 `npx drizzle-kit generate:sqlite`。
   - 观察 `drizzle/` 目录下生成的 SQL 文件内容。
2. 创建一个 D1 数据库：`npx wrangler d1 create drizzle-db`。
3. 应用迁移到本地：`npx wrangler d1 migrations apply drizzle-db --local`。
   - *注意*: 新版 Drizzle Kit 也可以直接推送，但为了符合 Cloudflare 最佳实践，建议仍使用 `wrangler migrations apply` 管理 SQL 文件。

## 练习 3: 使用 ORM 读写数据
1. 在 `src/index.ts` 中初始化 Drizzle。
2. 编写一个 POST 接口，接收 JSON 数据并插入到 `posts` 表。
   - 尝试故意把 `published` 字段传成字符串 "true" 而不是布尔值 `true`。
   - 观察 TypeScript 编译器是否会报错（这就是类型安全的魅力！）。
3. 编写一个 GET 接口，查询 `published = true` 的所有文章。

## 💡 挑战任务: 关系查询 (Relational Query)
1. 再定义一个 `comments` 表，包含 `post_id` 字段指向 `posts.id`。
2. 使用 Drizzle 的 [Relational Queries](https://orm.drizzle.team/docs/rqb) (Query Builder) 功能。
3. 尝试用类似 `db.query.posts.findMany({ with: { comments: true } })` 的语法，一次性查出文章及其所有评论。
