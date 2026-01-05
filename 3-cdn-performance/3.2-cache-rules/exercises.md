# 3.2 练习题 - Cache Rules

> 目标：能写出合理的缓存策略，并能解释每条规则的“收益/风险”。

---

## 📝 理论题

### 选择题

**1. 缓存命中率和正确性最关键的分水岭概念是？**
- A. NS 记录
- B. 缓存键（Cache Key）
- C. 域名注册年限
- D. SSL 证书类型

<details>
<summary>点击查看答案</summary>

**答案：B**
</details>

---

**2. 对动态且带登录态的页面使用“Cache Everything”最可能造成什么后果？**
- A. 页面更安全
- B. 用户串号/缓存错内容
- C. DNS 解析失败
- D. 只能走 HTTP

<details>
<summary>点击查看答案</summary>

**答案：B**
</details>

---

## 💻 实践题

### 练习 1：设计一套最小缓存策略（3 条规则）

假设你的网站：
- 静态资源：`/assets/*`
- 页面：`/`、`/docs/*`
- API：`/api/*`

目标：
- 静态资源尽量 HIT
- 页面可接受 1 分钟内不更新
- API 不缓存

写出 3 条规则：匹配范围 + 动作（允许/绕过、TTL、是否调整缓存键）。

---

### 练习 2：用脚本对比缓存信号

对同一个 URL 做对照：

```bash
node .\3-cdn-performance\3.2-cache-rules\examples\cache-rule-tester.js https://www.cloudflare.com/ 3
```

观察并记录：
- `cf-cache-status` 是否变化？
- `age` 是否存在/递增？
- `cache-control` 是什么？

---

### 练习 3：解释“为什么一直 MISS”

请用三句话分别从下面角度解释可能原因：
1) 可缓存性（cache-control）
2) 缓存键（query/headers）
3) 规则（bypass/dynamic）
