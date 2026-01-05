# 11.10 MCP 多云协议 (Multi-Cloud Protocol) (2025)

**MCP** 是 2025 年 AI Agent 领域的重大突破。它定义了一套标准协议，让 AI 代理（如 Cursor, Windsurf, AutoGPT）能够连接到远程的“工具”或“数据源”。

## 1. Cloudflare Workers as Tools

以前，要让这一 AI 助手调用你的 API，你需要写 OpenAPI Spec 并且手动配置。
现在，Cloudflare Workers 原生支持 MCP。你可以把任何 Worker 变成一个 **MCP Server**。

## 2. 示例：让 AI 助手查询你的数据库

```javascript
// Worker (MCP Server)
import { McpServer } from "@cloudflare/ai-utils";

const server = new McpServer({
  name: "My Database Tool",
  version: "1.0.0"
});

server.tool("query_users", "Query user database", async ({ sql }) => {
  // 执行 D1 查询
  return await env.DB.prepare(sql).all();
});

export default server;
```

当你在本地 IDE (支持 MCP) 中添加这个 Worker 的 URL 后，你的 AI 助手就能“看到”这个工具，并根据你的自然语言指令 ("查一下有多少活跃用户") 自动调用 Worker 执行 SQL 查询。

这打通了 Local AI 和 Edge Compute 的任督二脉。

---

[下一节: 11.11 Firewall for AI](../11.11-firewall-ai/)
