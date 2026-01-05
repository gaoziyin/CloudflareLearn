# 5.1 练习：Workers 概念与架构

## 一、选择题（单选）

1) Workers 最核心的能力是：
- A. 生成 TLS 证书
- B. 在边缘节点执行代码处理请求
- C. 自动把图片转 WebP
- D. 给所有请求加 WAF

2) Workers 最适合做哪类事情？
- A. 入口层鉴权/路由/请求改写
- B. 在单机上跑超大内存数据库
- C. 长时间离线批处理（数小时）
- D. 训练深度学习模型

3) Worker 的 `fetch(request, env, ctx)` 中，`request` 主要包含：
- A. 用户登录态
- B. 连接池
- C. URL、method、headers、body
- D. DNS 记录

答案：1-B；2-A；3-C

---

## 二、理解题

1) 用 3 句话描述一次请求经过 Workers 的路径（从用户到返回响应）。

2) 为什么把鉴权/限流做在边缘入口通常更划算？至少写 2 点原因。

---

## 三、动手题：跑本章示例脚本

运行：

```bash
node .\5-workers\5.1-workers-intro\examples\worker-intro-demo.js --port 8787
```

然后访问：

- `http://localhost:8787/`
- `http://localhost:8787/api/time`

回答：

1) 两个路径返回的内容有什么不同？

2) 找到响应头里的 `x-edge-demo`，它说明了什么？

3) 连续多次访问 `/api/time`，你能观察到缓存命中提示吗？（提示在响应头 `x-cache`）

---

## 四、扩展练习（可选）

在示例脚本里加一个路由：

- `GET /api/echo?msg=hello` → 返回 JSON `{ msg: "hello" }`

要求：

- 对 `msg` 做长度限制（比如最多 50 个字符）
- 超过限制返回 400
