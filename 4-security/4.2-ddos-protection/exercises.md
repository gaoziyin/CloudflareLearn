# 4.2 练习题 - DDoS 防护机制

> 目标：能把“被打了”说清楚（打在哪层、证据是什么、下一步怎么做）。

---

## 📝 理论题

### 选择题

**1. 应用层（L7）攻击最典型的特征是？**
- A. 纯带宽打满
- B. 看起来像正常 HTTP 请求，但专打昂贵接口
- C. 只会影响 DNS
- D. 一定来自同一个 IP

<details>
<summary>点击查看答案</summary>

**答案：B**
</details>

---

**2. “开了 Cloudflare 但源站仍被打挂”的常见原因是？**
- A. Cloudflare 必然失效
- B. 攻击者绕过 Cloudflare 直打源站 IP
- C. HTTP/3 有 bug
- D. DNSSEC 没开

<details>
<summary>点击查看答案</summary>

**答案：B**
</details>

---

## 💻 实践题

### 练习 1：用脚本分析访问日志的突增

脚本支持两种用法：

1) 不传文件：用内置样例数据跑一遍（看输出长什么样）

```bash
node .\4-security\4.2-ddos-protection\examples\log-spike-detector.js
```

2) 传入你自己的 Nginx/Apache 访问日志（combined 格式更常见）

```bash
node .\4-security\4.2-ddos-protection\examples\log-spike-detector.js <access.log>
```

观察并记录：
- 哪一分钟请求量最高？
- Top IP 是哪些？Top 路径是哪些？

---

### 练习 2：写一段处置建议（4 句以内）

假设你发现：
- `/api/search` 在 1 分钟内被请求了 20k 次
- Top IP 分布很散

写出你的建议：
- 你认为属于哪类 DDoS（L7/L4/流量型）
- 你会先采取哪 1 个防护动作（限速/挑战/规则）
- 你会如何避免误伤

---

### 练习 3：解释“证据链”

用 3 句话解释你会分别看：
- CDN/边缘侧什么信号
- 源站侧什么信号
- 浏览器侧什么信号
