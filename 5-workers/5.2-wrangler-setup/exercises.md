# 5.2 练习：Wrangler 开发环境搭建

## 一、概念题

1) 用一句话说明 Wrangler 的作用。

2) `wrangler dev` 和 `wrangler deploy` 的区别是什么？

3) `wrangler.toml` 通常用于配置哪些内容？至少写 3 类。

---

## 二、动手题：环境体检

运行：

```bash
node .\5-workers\5.2-wrangler-setup\examples\wrangler-doctor.js
```

记录输出并回答：

- 你的 Node / npm 版本是多少？
- `npx wrangler --version` 是否能跑通？如果不通，脚本给了什么建议？

---

## 三、动手题：跑通最小闭环（需要联网）

1) 初始化：

```bash
npx wrangler init my-worker
```

2) 本地预览：

```bash
cd my-worker
npx wrangler dev
```

3) 发布（可选）：

```bash
npx wrangler login
npx wrangler deploy
```

回答：

- `wrangler dev` 给你的 URL 是什么？
- 发布后你得到的线上地址是什么？

---

## 四、排错题（可选）

如果你在公司网络下 `npx` 下载失败，你会怎么排查？

提示方向：

- DNS / 代理 / 防火墙
- npm registry
- 用浏览器能否访问相关站点
- 换网络（手机热点）做对照实验
