# 5.5 练习：Routes 与 Triggers

## 一、选择题（单选）

1) 下列哪项最准确描述 Routes？
- A. Worker 的运行时引擎
- B. 决定哪些 URL 请求会进入 Worker
- C. 决定 Worker 的内存大小
- D. 自动生成 SSL 证书

2) Cron Triggers 的用途更接近：
- A. 把所有用户请求都重写
- B. 定时触发 Worker 执行维护/刷新类任务
- C. 自动识别爬虫
- D. 防 DDoS

答案：1-B；2-B

---

## 二、理解题

1) 用一句话区分“Worker 代码”和“路由/触发器配置”。

2) 如果你同时配置了 `example.com/*` 和 `example.com/api/*`，你认为 `/api/users` 应该命中哪个？为什么？

---

## 三、动手题：跑本章模拟器

运行：

```bash
node .\5-workers\5.5-routes-triggers\examples\route-trigger-sim.js
```

回答：

1) 哪些 URL 命中了 `api-only` 的 route？
2) 哪些 URL 命中了 `catch-all` 的 route？
3) cron `*/5 * * * *` 会给出哪些触发时间？（写出前 3 个即可）

---

## 四、改造题（必做）

在 `route-trigger-sim.js` 里新增一个 route：

- `assets-only`: `example.com/assets/*`

并新增两个测试 URL：

- `https://example.com/assets/app.js`
- `https://example.com/assets/img/logo.png`

要求：

- 这两个 URL 必须命中 `assets-only`

---

## 五、思考题（可选）

1) 为什么把 `/api/*` 的鉴权/限流放在 Worker（入口）比放在源站更省成本？
2) 你会把哪些任务放到 Cron 触发？哪些任务不适合？
