# 3.7 练习题 - 性能测量与排障

> 目标：把“慢”拆成指标，形成一条可复现的排障链路。

---

## 📝 理论题

### 选择题

**1. TTFB 高通常更可能意味着什么？**
- A. 图片太大
- B. 后端/回源慢 或 缓存未命中
- C. CSS 太多
- D. DNSSEC 配置错误

<details>
<summary>点击查看答案</summary>

**答案：B**
</details>

---

**2. 下面哪个头最直接指示 Cloudflare 缓存状态？**
- A. `etag`
- B. `cf-cache-status`
- C. `set-cookie`
- D. `x-powered-by`

<details>
<summary>点击查看答案</summary>

**答案：B**
</details>

---

## 💻 实践题

### 练习 1：跑脚本建立 baseline

选一个 URL（建议 HTML 首页），运行：

```bash
node .\3-cdn-performance\3.7-speed-brain\examples\perf-inspector.js https://www.cloudflare.com/
```

记录：
- 总耗时（total ms）
- 近似 TTFB（ttfb ms）
- `cf-cache-status` / `age` / `cache-control`

---

### 练习 2：对比两类资源

选同一站点的：
- HTML 页面
- 一个 JS 或 CSS 静态资源

分别运行脚本，回答：
- 哪一个 TTFB 更高？为什么？
- 哪一个更可能 HIT？为什么？

---

### 练习 3：写一段“排障结论”

用 4 句以内写清楚：
- 你观察到了什么数据
- 你推断瓶颈在哪层
- 下一步最该做的一个动作是什么
