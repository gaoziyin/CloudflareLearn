# 7.10 D1 与 ORM 集成 (Using Drizzle ORM)

手写 SQL 固然硬核，但在大型项目中，你需要类型安全、智能提示和更现代的开发体验。本章将介绍 **Drizzle ORM** —— 目前与 D1 配合最完美的开发伙伴。

## 1. 为什么是 Drizzle? (Why Drizzle?)

### ⚖️ 轻量级 (Lightweight)
- 传统的 ORM (如 TypeORM, Prisma) 往往运行时庞大，启动慢。
- Drizzle 被称为 "TypeScript SQL"，它的运行时几乎为零开销 (Zero Runtime Overhead)，非常适合边缘计算环境 (Worker Limit)。

### 🛡️ 类型安全 (Type Safety)
- 你的数据库 Schema 是用 TypeScript 定义的。
- 当你修改表结构时，TS 编译器会告诉你哪些代码可能会崩溃。
- 查询结果自动推导类型，告别 `any`。

### 🚀 原生支持 (Native D1 Support)
- Drizzle 官方第一方支持 Cloudflare D1，无需各种 hack 或转换层。

---

## 2. 配置流程 (Setup Flow)

### 2.1 安装依赖
```bash
npm install drizzle-orm drizzle-kit
```

### 2.2 定义 Schema
不再写 `.sql` 文件，而是写 `.ts` 文件。

```typescript
// db/schema.ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: integer('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
});
```

### 2.3 生成迁移 SQL
Drizzle Kit 会根据 TS 代码自动生成标准的 D1 迁移文件。
```bash
npx drizzle-kit generate:sqlite
```
这会在 `drizzle/` 目录下生成 `0000_xxxxx.sql`。

---

## 3. 代码实战 (Coding)

### 初始化连接
```typescript
import { drizzle } from 'drizzle-orm/d1';
import { users } from './db/schema';

export default {
  async fetch(request, env) {
    // 将原生的 env.DB 包装成 drizzle 对象
    const db = drizzle(env.DB);
    
    // 插入数据 (全类型提示!)
    await db.insert(users).values({
      name: "Master Developer",
      email: "master@example.com"
    }).run();

    // 查询数据 (自动补全!)
    const result = await db.select().from(users).all();
    
    return Response.json(result);
  }
};
```

---

## 4. 流程图 (Flowchart)

### 类型安全开发流 (Type-Safe Workflow)

展示了 Drizzle 如何在开发阶段就拦截错误，防止运行时崩溃。

```mermaid
flowchart TD
    subgraph Definition ["1. 定义阶段"]
        TS["schema.ts (TS定义)"]
    end
    
    subgraph Generation ["2. 生成阶段"]
        DKit["Drizzle Kit"]
        SQL["migration.sql"]
        META["drizzle/meta"]
    end
    
    subgraph Coding ["3. 编码阶段"]
        Editor["VS Code (补全/检查)"]
        UserCode["Worker 代码"]
    end
    
    subgraph Runtime ["4. 运行阶段"]
        Worker["Cloudflare Worker"]
        D1["D1 Database"]
    end

    TS --> DKit
    DKit --> SQL
    TS -.-> Editor
    
    Editor --"❌ 拼写错误? 报错!"--> UserCode
    Editor --"✅ 类型匹配"--> UserCode
    
    UserCode --"Deploy"--> Worker
    SQL --"Apply"--> D1
    Worker --"Execute"--> D1
```

### ORM vs Raw SQL 性能对比

Drizzle 的 Zero Runtime Overhead 原理。

```mermaid
flowchart LR
    subgraph Traditional ["传统 ORM (Prisma/TypeORM)"]
        Code1[代码调用] --> Engine[庞大的 Query Engine]
        Engine --> Parse[解析/转换]
        Parse --> Exec1[执行 SQL]
        
        style Engine fill:#fbb,stroke:#f00
    end
    
    subgraph Drizzle ["Drizzle ORM"]
        Code2[代码调用] --> Builder[极简 SQL Builder]
        Builder --> Exec2[执行 SQL]
        
        style Builder fill:#9f9,stroke:#0f0
    end
    
    Note[几乎无运行时损耗] --> Builder
```

---

## 5. 总结 (Summary)

- **Schema as Code**: 用 TypeScript 定义数据库结构，单一数据源。
- **Migration Generation**: 自动生成 `.sql`，无需手动去想 `CREATE TABLE` 语法。
- **DX (Developer Experience)**: 在 Worker 环境下，Drizzle 提供了接近原生 SQL 的性能和现代 TS 的开发体验。

---

## 6. 教学理解 (Teaching Insights)

### 大师建议：SQL 还是 ORM?
在 D1 的场景下，这个问题不再是二选一。
Drizzle 的设计理念非常独特，它不像传统 ORM 那样隐藏 SQL，而是拥抱 SQL。
`db.select().from(users).where(...)` 看上去就像是把 SQL 语句变成了函数调用。
**对于初学者**：手写 SQL 有助于理解数据库原理。
**对于生产项目**：强烈建议使用 Drizzle，因为长期维护一个没有类型检查的 SQL 字符串项目是维护者的噩梦。

---

[⬅️ 上一章: D1 全球读取复制](../7.9-d1-global-replication/README.md) | [下一章: Hyperdrive 数据库加速 ➡️](../7.11-hyperdrive/README.md)
