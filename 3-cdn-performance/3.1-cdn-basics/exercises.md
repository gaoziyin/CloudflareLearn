# 3.1 练习题 - CDN 工作原理

> 目标：能用“链路 + 缓存 + 头部”三件套解释 CDN 的行为。

---

## 📝 理论题

### 选择题

**1. CDN 最核心带来的收益更接近哪两项？**
- A. 就近访问降低延迟 + 缓存减少回源
- B. 自动修复所有源站故障 + 永久免费
- C. 自动加密所有数据 + 自动生成内容
- D. 自动替换域名注册商 + 自动续费

<details>
<summary>点击查看答案</summary>

**答案：A**

CDN 的核心是边缘分发与缓存。
</details>

---

**2. 如果一个资源每次请求 URL 都不一样（比如带时间戳参数），最可能造成什么？**
- A. 缓存命中率下降（每个 URL 都是新资源）
- B. DNS 失效
- C. HTTPS 自动降级
- D. NS 记录被删除

<details>
<summary>点击查看答案</summary>

**答案：A**

缓存键通常包含 URL 与查询参数。
</details>

---

**3. 你看到 `CF-Cache-Status: BYPASS` 更可能意味着？**
- A. 边缘命中缓存
- B. 资源没有缓存并回源
- C. 缓存被规则/头/策略绕过
- D. DNS 解析失败

<details>
<summary>点击查看答案</summary>

**答案：C**

BYPASS 表示绕过缓存。
</details>

---

## 💻 实践题

### 练习 1：观察 Cloudflare 缓存相关头

选择一个走 Cloudflare 的站点（例如你自己的站点），运行：

```bash
node .\3-cdn-performance\3.1-cdn-basics\examples\cdn-inspector.js https://www.cloudflare.com/
```

记录并解释：
- `cf-cache-status` 是什么？
- `age` 是否存在？
- `cache-control` 是什么？

---

### 练习 2：重复请求，看状态是否变化

同一个 URL 连续请求 3 次，观察：
- 是否从 `MISS` 变为 `HIT`（不保证一定发生，取决于站点策略）
- `age` 是否递增（如果有）

---

### 练习 3：解释一个“明明开了 CDN 但我感觉没快”的案例

请用 3 句话分别从下面三个角度解释可能原因：

1) 链路：是否真的走到 CDN
2) 缓存：是否可缓存/是否命中
3) 回源：MISS 时源站是否慢
