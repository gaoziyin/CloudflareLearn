# 2.2 练习题 - Cloudflare DNS 配置

> 建议按顺序做：先完成 NS 验证，再做记录配置与排错。

---

## 📝 理论题

### 选择题

**1. 想让 Cloudflare 成为 example.com 的权威 DNS，必须做的关键操作是什么？**
- A. 在 Cloudflare 添加一条 A 记录
- B. 在注册商把 NS 改为 Cloudflare 提供的 NS
- C. 把网站源站 IP 改为 Cloudflare IP
- D. 在浏览器里清除缓存

<details>
<summary>点击查看答案</summary>

**答案：B**

DNS 的“权威委派”由注册商处的 NS 设置决定。只有把 NS 指向 Cloudflare，Cloudflare 才会对外成为权威回答者。
</details>

---

**2. 下列哪类记录通常不应开启橙云代理（Proxied）？**
- A. www（网站）
- B. api（HTTP API）
- C. MX（邮件交换记录）
- D. static（静态资源）

<details>
<summary>点击查看答案</summary>

**答案：C**

MX/邮件相关一般要求 DNS Only（灰云），否则可能导致邮件投递异常。
</details>

---

**3. 你修改了 DNS 记录，但本机查询仍是旧值。最可能原因是什么？**
- A. Cloudflare DNS 宕机
- B. DNS 缓存仍未过期（TTL）
- C. 你的域名被封禁
- D. CNAME 记录非法

<details>
<summary>点击查看答案</summary>

**答案：B**

DNS 有多级缓存（本机/路由器/ISP 递归解析器）。记录变更是否“立刻可见”取决于 TTL 与缓存状态。
</details>

---

## 💻 实践题

### 练习 1：验证 NS 是否已切到 Cloudflare

1) 选一个你能控制的域名（或使用你练习用的测试域名）。

2) 使用 `nslookup` 查询 NS：
```bash
nslookup -type=NS example.com
```

3) 使用 PowerShell 再查一遍：
```powershell
Resolve-DnsName -Name example.com -Type NS
```

**你需要记录**：
- 看到的 NS 是什么？是否为 `*.ns.cloudflare.com`？

---

### 练习 2：添加最小可用的网站解析

目标：让 `example.com` 与 `www.example.com` 都能解析到同一个网站。

1) 在 Cloudflare DNS 里创建/确认：
- `@`：A/AAAA 指向你的源站
- `www`：CNAME 指向 `@`

2) 在本机验证：
```bash
nslookup example.com
nslookup www.example.com
```

3) 如仍显示旧值，尝试刷新本机缓存：
```bash
ipconfig /flushdns
```

---

### 练习 3：对比不同 DNS 服务器的解析结果（排查“看起来没生效”）

目标：用不同递归解析器对比结果，判断是缓存问题还是权威没更新。

1) 使用 Cloudflare 递归解析器：
```bash
nslookup www.example.com 1.1.1.1
```

2) 使用 Google 递归解析器：
```bash
nslookup www.example.com 8.8.8.8
```

3) 使用本章示例脚本（可选）：
```bash
node .\2-dns-domain\2.2-dns-configuration\examples\dns-verify.js example.com NS
node .\2-dns-domain\2.2-dns-configuration\examples\dns-verify.js www.example.com A
```

**你需要回答**：
- 1.1.1.1 和 8.8.8.8 的结果一致吗？如果不一致，更可能是哪一类问题：缓存 / 权威委派 / 记录配置？
