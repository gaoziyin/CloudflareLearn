import { defineConfig } from "drizzle-kit";

export default defineConfig({
    schema: "./src/db/schema.ts",
    out: "./drizzle",
    driver: "d1-http",
    dialect: "sqlite",
    // 可以在这里配置本地数据库路径，或者直接生成 SQL
});
