# 2.6 练习题 - DNS over HTTPS（DoH）

> 目标：能把 DoH 当作“排错对照组”，并理解它的优缺点。

---

## 📝 理论题

### 选择题

**1. DoH 把 DNS 查询封装在什么协议里？**
- A. HTTP（明文）
- B. HTTPS（TLS）
- C. FTP
- D. SMTP

<details>
<summary>点击查看答案</summary>

**答案：B**

DoH = DNS over HTTPS。
</details>

---

**2. DoH 相对传统 DNS 的主要优势更接近哪项？**
- A. DNS 内容被加密传输，更难被旁路观察/篡改
- B. 一定更快
- C. 能替代 DNSSEC
- D. 能自动隐藏源站 IP

<details>
<summary>点击查看答案</summary>

**答案：A**

DoH 提供的是传输层的保护，不等于 DNSSEC。
</details>

---

**3. 企业网络里“强制使用本地 DNS 策略”时，全面启用 DoH 可能带来的问题是？**
- A. 无法访问 HTTPS
- B. 可能绕过本地 DNS 策略（审计/内网解析/分流）
- C. 让 TTL 失效
- D. 让 NS 记录消失

<details>
<summary>点击查看答案</summary>

**答案：B**

DoH 可能改变解析路径与管控边界。
</details>

---

## 💻 实践题

### 练习 1：对比本地 DNS 与 DoH 的结果

以 `cloudflare.com` 为例：

1) 本地 DNS：
```bash
nslookup -type=A cloudflare.com
```

2) DoH：
```bash
node .\2-dns-domain\2.6-dns-over-https\examples\doh-query.js cloudflare.com A
```

记录：
- 返回的 IP 是否完全一致？如果不一致，你认为更可能是什么原因：缓存/地域/策略？

---

### 练习 2：查询 TXT 并理解“多段 TXT”

```bash
node .\2-dns-domain\2.6-dns-over-https\examples\doh-query.js cloudflare.com TXT
```

回答：
- TXT 返回的数据是否可能很长？为什么有时会被拆段显示？

---

### 练习 3（可选）：用 DoH 排查“疑似 DNS 污染/劫持”

选择一个你怀疑本地解析不可信的域名（或在不同网络环境下对比）：

- 在网络 A 上做 `nslookup`
- 在网络 A 上做 `doh-query.js`
- 在网络 B 上重复

结论：
- 哪一个结果更一致？你更信任哪条解析路径？
