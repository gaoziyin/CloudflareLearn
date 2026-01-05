# 📝 练习作业 (Exercises)

通过以下练习，动手编写并部署你的第一个 Serverless Functions。

## 练习 1: Hello World
1. 在你的 Pages 项目根目录下创建一个 `functions` 文件夹（如果不存在）。
2. 在其中创建一个名为 `hello.js` 的文件。
3. 编写代码，使其返回 "Hello from Cloudflare Pages!"。
4. 本地启动项目（使用 `npx wrangler pages dev .`）或推送到 GitHub。
5. 访问 `/hello` 路径，验证是否看到了预期的响应。

## 练习 2: IP 查询服务
编写一个 Function，向用户返回他们当前的 IP 地址和所在的国家/地区。
*提示：这些信息通常包含在 Request Headers 或 Cloudflare 注入的 `request.cf` 对象中（但在本地开发环境中可能模拟不全）。*

**文件**: `functions/my-ip.js`
```javascript
export function onRequest(context) {
  // 尝试从 header 获取真实 IP
  const clientIP = context.request.headers.get("CF-Connecting-IP") || "Unknown";
  // Geo 信息通常在 request.cf 中 (仅生产环境有效)
  const country = context.request.cf ? context.request.cf.country : "Localhost";
  
  return new Response(`Your IP: ${clientIP}, Country: ${country}`);
}
```

## 练习 3: 带有参数的动态问候
创建一个动态路由 `functions/greet/[name].js`。
当用户访问 `/greet/Alice` 时，返回 "Hello, Alice!"。
当用户访问 `/greet/Bob` 时，返回 "Hello, Bob!"。

## 💡 挑战任务: 简易计数器 (需结合 KV 或 DO)
*注：此任务需要用到后续章节才学的存储知识，但你可以先尝试。*
如果我想做一个 API，每次访问都能记录访问次数，单靠 Functions 能实现吗？为什么？
*(提示：Functions 本身是无状态的，你需要外部存储来保存数据。)*
