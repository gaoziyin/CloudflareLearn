# 3.5 练习题 - 压缩与传输优化（Brotli/Gzip）

> 目标：能用“头部 + 字节数”验证压缩是否生效，并理解 `Vary: Accept-Encoding` 对缓存的影响。

---

## 📝 理论题

### 选择题

**1. 下列哪一对头部用于“压缩能力协商/表示压缩结果”？**
- A. `Cache-Control` / `Age`
- B. `Accept-Encoding` / `Content-Encoding`
- C. `Host` / `Referer`
- D. `ETag` / `Last-Modified`

<details>
<summary>点击查看答案</summary>

**答案：B**
</details>

---

**2. 为什么经常会看到 `Vary: Accept-Encoding`？**
- A. 让 DNS 更快
- B. 避免缓存把 br 版本发给不支持 br 的客户端
- C. 强制浏览器禁用缓存
- D. 防止 301 缓存

<details>
<summary>点击查看答案</summary>

**答案：B**
</details>

---

## 💻 实践题

### 练习 1：对比 br 与 gzip（如果站点支持）

任选一个 HTML 或 JS 资源 URL，运行：

```bash
node .\3-cdn-performance\3.5-compression\examples\compression-inspector.js <url>
```

记录并回答：
- 三种请求（prefer br / prefer gzip / identity）下，`content-encoding` 分别是什么？
- `downloaded-bytes` 是否明显不同？

---

### 练习 2：识别“不该期待压缩”的资源

找一个图片 URL（jpg/png/webp），用同样脚本测试。

回答：
- 你是否观察到 `content-encoding`？
- 即使有压缩，下载字节数是否明显变化？为什么？

---

### 练习 3：解释命中率变化

假设你开启了 br + gzip，且响应带 `Vary: Accept-Encoding`。

用两句话解释：
- 为什么缓存命中率可能下降？
- 为什么这个下降通常是可以接受的？
