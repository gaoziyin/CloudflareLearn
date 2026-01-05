# 📝 练习作业 (Exercises)

通过以下练习，上手 D1 数据库。

## 练习 1: 创建你的第一个 D1 数据库
1. 运行 `npx wrangler d1 create d1-demo`。
2. 记录下控制台输出的 `database_id`。
3. 修改你的 `wrangler.toml` 文件（如果没有则新建），添加 D1 绑定配置。

## 练习 2: 初始化表结构 (Schema)
1. 创建一个名为 `schema.sql` 的文件。
2. 编写 SQL 语句创建一个 `products` 表：
   ```sql
   CREATE TABLE products (
       id INTEGER PRIMARY KEY,
       name TEXT NOT NULL,
       price REAL,
       stock INTEGER DEFAULT 0
   );
   ```
3. 插入几条初始化数据：
   ```sql
   INSERT INTO products (name, price, stock) VALUES ('Apple', 1.5, 100);
   INSERT INTO products (name, price, stock) VALUES ('Banana', 0.8, 200);
   ```
4. 使用 `--local` 参数在本地执行此 SQL：
   `npx wrangler d1 execute d1-demo --local --file=./schema.sql`

## 练习 3: 编写 Worker 读写数据库
1. 创建一个 Worker。
2. 实现 `GET /products` 接口：返回所有商品列表 (`SELECT * FROM products`)。
3. 实现 `POST /order` 接口：接收商品 ID，将其库存减 1 (`UPDATE products SET stock = stock - 1 WHERE id = ?`)。
4. 在本地 (`npm run dev`) 测试这两个接口。

## 💡 挑战任务: SQL 注入防护
尝试在你的 INSERT 语句中故意拼接字符串（例如 `const sql = "INSERTVal..." + userInput`），看看是否能在本地注入 SQL。
然后，改用参数绑定 (`.bind(...)`) 方式，验证它是如何防止注入的。
