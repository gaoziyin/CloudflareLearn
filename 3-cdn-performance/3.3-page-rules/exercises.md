# 3.3 练习题 - Page Rules 页面规则

> 目标：练会三件事：写对匹配、排好顺序、能定位“为什么没生效/为什么循环”。

---

## 📝 理论题

### 选择题

**1. Page Rules 生效最关键的两个因素是？**
- A. 服务器 CPU 与内存
- B. URL 匹配是否正确 + 规则优先级/顺序
- C. 域名注册年限 + DNSSEC
- D. 图片大小 + JS 框架

<details>
<summary>点击查看答案</summary>

**答案：B**
</details>

---

**2. 下列哪一种设置最容易引发“动态页面缓存”带来的登录态/个性化内容错乱？**
- A. Always Use HTTPS
- B. Cache Everything
- C. Forwarding URL
- D. Disable Performance

<details>
<summary>点击查看答案</summary>

**答案：B**
</details>

---

## 💻 实践题

### 练习 1：写 3 条规则，且顺序正确

假设你的站点：
- `https://www.example.com/` 主站
- `https://www.example.com/api/*` API
- `https://www.example.com/assets/*` 静态资源

需求：
1) API 不缓存
2) assets 强缓存
3) 全站强制 HTTPS

请写出 3 条 Page Rules 的 pattern + 作用，并说明你为什么这样排序。

---

### 练习 2：分析一个重定向循环

你观察到浏览器提示“重定向次数过多”。

给出两条可能的规则组合（pattern + 目标），解释它们如何造成循环；再给出修复策略（调整顺序/修改 pattern/删除规则）。

---

### 练习 3：用脚本观察规则效果

对一个你配置了 Page Rules 的 URL 运行：

```bash
node .\3-cdn-performance\3.3-page-rules\examples\page-rule-inspector.js https://example.com/
```

记录并解释：
- 是否发生重定向？链路是怎样的？
- 响应头里是否出现与 Cloudflare 相关的标记（如 `cf-ray`）？
- 是否有缓存状态头（如 `cf-cache-status`）？
