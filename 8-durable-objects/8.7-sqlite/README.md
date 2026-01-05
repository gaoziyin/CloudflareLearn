# 8.7 SQLite 内置数据库 (2025 新功能)

Cloudflare 在 2024 年底推出了直接集成在 Durable Object 中的 **SQLite** 存储后端。这比传统的 Key-Value 存储 (`state.storage`) 强大得多。

> **注意**: 这是一个与 D1 不同的功能。简单来说：
> *   **D1**: 分布式 SQL 数据库，适合多读少写，全球复制。
> *   **DO SQLite**: 私有的、独占的 SQL 数据库，跟随 DO 实例，适合高频读写、强一致性。

## 1. 为什么在 DO 中用 SQL?

*   **复杂查询**: Key-Value 只能按 Key 查。SQL 可以 `WHERE age > 18 AND score > 90`。
*   **关系数据**: 可以建立多张表，进行 JOIN 操作。
*   **性能**: 数据就在 DO 实例的内存/本地磁盘中，零网络延迟。

## 2. API 使用

API 挂载在 `ctx.storage.sql` 上。

```javascript
export class MyDO {
  constructor(ctx, env) {
    this.sql = ctx.storage.sql;
    
    // 初始化表结构
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY, 
        name TEXT, 
        score INTEGER
      );
    `);
  }

  async fetch(req) {
    // 插入数据
    this.sql.exec("INSERT INTO users (name, score) VALUES (?, ?)", "Alice", 100);

    // 查询数据 (返回 Cursor)
    const cursor = this.sql.exec("SELECT * FROM users WHERE score > ?", 50);
    const results = [...cursor]; // 转换为数组
    
    return Response.json(results);
  }
}
```

## 3. 同步调用

注意到了吗？`this.sql.exec` **不需要 `await`**！
它是**同步**执行的。因为 SQLite 就在进程内部，没有任何网络开销，速度极快。这大大简化了代码逻辑。

## 4. 总结

DO + SQLite 是构建高性能、有状态后端的终极武器。它结合了无服务器的伸缩性和传统 SQL 数据库的查询能力。

---

[下一节: 8.8 自动休眠与生命周期](../8.8-hibernation/)
