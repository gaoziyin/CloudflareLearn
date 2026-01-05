# 4.1 练习题 - SSL/TLS 证书配置

> 目标：能把常见 SSL 问题定位到“域名不匹配/过期/链不完整/模式选择错误”。

---

## 📝 理论题

### 选择题

**1. Cloudflare 的 Full (strict) 与 Full 的关键差别是？**
- A. Full 会强制 HSTS
- B. Strict 会验证源站证书是否可信/匹配域名/未过期
- C. Full 只能用 HTTP/1.1
- D. Strict 不支持自签证书

<details>
<summary>点击查看答案</summary>

**答案：B**
</details>

---

**2. Flexible 模式最常见的坑是？**
- A. DNS 解析慢
- B. 产生 HTTPS 重定向循环 + 回源不加密
- C. 只能走 HTTP/3
- D. 证书一定过期

<details>
<summary>点击查看答案</summary>

**答案：B**
</details>

---

## 💻 实践题

### 练习 1：用脚本检查证书信息

```bash
node .\4-security\4.1-ssl-tls\examples\tls-inspector.js https://www.cloudflare.com/
```

记录：
- TLS 版本
- cipher
- 证书 subject / issuer
- notBefore / notAfter

---

### 练习 2：解释“为什么证书对了还是报错”

请用三句话分别解释：
1) 域名不匹配（SNI/SAN）
2) 链不完整（缺中间证书）
3) 本地时间不准（导致误判过期）

---

### 练习 3：选模式

假设你：
- 源站已经有受信任证书（Let’s Encrypt 或 Cloudflare Origin CA）

问：
- Cloudflare SSL/TLS 模式应该选哪个？为什么？
