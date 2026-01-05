# 3.4 练习题 - 图片优化（Image Optimization）

> 目标：能把“图片慢”拆成可执行的优化步骤，并能验证优化是否真的生效。

---

## 📝 理论题

### 选择题

**1. 图片优化的三大杠杆，按“通常收益从大到小”的排序是？**
- A. 压缩 → 尺寸 → 格式
- B. 尺寸 → 格式 → 压缩
- C. 格式 → 尺寸 → 压缩
- D. 格式 → 压缩 → 尺寸

<details>
<summary>点击查看答案</summary>

**答案：C**（通常格式收益最大，其次避免下大图，最后调质量）
</details>

---

**2. 如果响应会根据浏览器 `Accept` 返回不同格式，缓存层面最关键的头部是？**
- A. `Vary: Accept`
- B. `User-Agent`
- C. `Cookie`
- D. `Origin`

<details>
<summary>点击查看答案</summary>

**答案：A**
</details>

---

## 💻 实践题

### 练习 1：找出“下大图”的页面

任选你自己的一个页面，打开 DevTools → Network：
- 找出最大的一张图片
- 记录：图片原始尺寸、实际展示尺寸（可用 Elements 面板查看）

写一句话回答：
- 这张图是否“下大图”？如果是，正确做法是什么？

---

### 练习 2：用脚本对比 WebP/AVIF（如果站点支持）

```bash
node .\3-cdn-performance\3.4-image-optimization\examples\image-opt-inspector.js <image_url>
```

观察并记录：
- `content-type` 是否会在不同 `Accept` 下变化？
- 下载字节数是否明显下降？
- 响应是否包含 `vary: accept`？

---

### 练习 3：设计一条“可缓存且可更新”的图片缓存策略

假设你的图片 URL 是：
- `/images/banner.jpg`

你希望：
- 浏览器/边缘都长缓存
- 图片更新时能立刻生效

写出你的方案（两句话即可）：
- URL 怎么设计（版本化怎么做）
- 缓存 TTL 怎么设（大概即可）
