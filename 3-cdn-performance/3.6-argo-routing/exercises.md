# 3.6 练习题 - HTTP/3 与 QUIC

> 目标：能解释“为什么 HTTP/3 可能更快”，并能在真实站点上做最小验证。

---

## 📝 理论题

### 选择题

**1. HTTP/3 跑在什么之上？**
- A. TCP
- B. UDP（通过 QUIC）
- C. ICMP
- D. WebSocket

<details>
<summary>点击查看答案</summary>

**答案：B**
</details>

---

**2. 哪个头部常用于“宣告支持 HTTP/3（h3）”？**
- A. `alt-svc`
- B. `etag`
- C. `x-forwarded-for`
- D. `set-cookie`

<details>
<summary>点击查看答案</summary>

**答案：A**
</details>

---

## 💻 实践题

### 练习 1：用脚本看 h3 宣告

对一个你怀疑启用了 Cloudflare 的站点运行：

```bash
node .\3-cdn-performance\3.6-argo-routing\examples\http3-inspector.js https://www.cloudflare.com/
```

记录：
- 是否有 `alt-svc`？里面是否包含 `h3=`？
- `alpn` 输出是什么（h2 / http/1.1）？

---

### 练习 2：对比“同一域名不同资源”

选择同一站点的两个 URL：
- HTML 页面
- JS/CSS 静态资源

分别跑脚本，观察 `alt-svc` 是否一致。

---

### 练习 3：解释“为什么没用上 h3”

请用三句话解释可能原因：
1) 客户端不支持
2) 网络限制 UDP/443
3) 站点/边缘未启用或未对外宣告
