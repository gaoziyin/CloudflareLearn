# 3.8 练习题 - 缓存刷新与再验证

> 目标：能把“更新不生效”拆成三类手段，并用 304 验证再验证机制。

---

## 📝 理论题

### 选择题

**1. 下面哪一种机制最符合“确认没变就不重新下载内容”？**
- A. TTL 过期
- B. Purge Everything
- C. 再验证（ETag/If-None-Match → 304）
- D. DNSSEC

<details>
<summary>点击查看答案</summary>

**答案：C**
</details>

---

**2. 静态资源设置长 TTL 时，最推荐的更新方式是？**
- A. 每次都 Purge Everything
- B. 版本化 URL（文件名 hash 或版本参数）
- C. 禁用缓存
- D. 把 TTL 设成 0

<details>
<summary>点击查看答案</summary>

**答案：B**
</details>

---

## 💻 实践题

### 练习 1：用脚本观察 304

找一个很可能带 `etag` 或 `last-modified` 的资源（HTML/JS/CSS 通常有机会），运行：

```bash
node .\3-cdn-performance\3.8-analytics\examples\revalidation-inspector.js https://www.cloudflare.com/
```

回答：
- 第一次请求拿到了哪些验证信息（etag/last-modified）？
- 第二次请求是否返回 304？如果没有，可能原因是什么？

---

### 练习 2：设计发布策略

假设你有：
- `/assets/app.js`
- `/assets/app.css`

希望：
- CDN/浏览器都长缓存
- 发布后立刻更新

写出你的方案（两句话即可）：
- URL 怎么版本化
- TTL 你会怎么设（大概即可）

---

### 练习 3：解释“Purge 的代价”

用两句话解释：
- Purge 为什么会让一段时间内更慢？
- 什么时候 Purge 是合理的？
