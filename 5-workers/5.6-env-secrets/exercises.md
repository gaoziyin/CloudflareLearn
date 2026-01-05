# 5.6 练习：环境变量与 Secrets

## 一、选择题（单选）

1) 下列哪项更适合做 vars（可写入配置文件）？
- A. 第三方支付 API 密钥
- B. `MODE=prod`
- C. JWT 签名密钥
- D. 数据库密码

2) 下列哪项是最危险的行为？
- A. 在日志里输出请求 id
- B. 在日志里输出 API_TOKEN 明文
- C. 在响应头里加 `content-type`
- D. 在代码里做参数长度校验

答案：1-B；2-B

---

## 二、理解题

1) 用一句话解释：为什么 secrets 不应该写进 `wrangler.toml` 或 Git 仓库？

2) 你会如何在日志里“证明自己用的是正确的密钥”，但又不泄露密钥？（写 2 种方法）

---

## 三、动手题：跑示例脚本

运行：

```bash
node .\5-workers\5.6-env-secrets\examples\env-secrets-demo.js
```

回答：

1) 脚本输出的 `tokenFingerprint` 是什么？为什么它比输出 token 明文更安全？

2) 在你的环境里，脚本默认运行的是 dev 还是 prod？你能通过设置 `CF_MODE` 改变它吗？

---

## 四、改造题（必做）

在脚本里新增一个配置项：

- `FEATURE_FLAG_X`（true/false）

要求：

- vars 可见：可以打印出来
- 当 `FEATURE_FLAG_X=true` 时，输出额外一行提示：`feature x enabled`

---

## 五、思考题（可选）

1) 如果你怀疑密钥泄露，最小应急流程是什么？（5 步）
2) 如何设计密钥轮换让业务不中断？（描述“双写/双验/灰度”思路即可）
