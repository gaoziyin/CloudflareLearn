# 2.3 练习题 - 常用 DNS 记录类型

> 目标：做到“看到记录就知道它干什么”，并能用查询工具验证。

---

## 📝 理论题

### 选择题

**1. CNAME 记录的目标（Target）可以是下面哪一种？**
- A. IPv4 地址（203.0.113.10）
- B. 另一个域名（example.com）
- C. 端口号（443）
- D. 邮箱地址（admin@example.com）

<details>
<summary>点击查看答案</summary>

**答案：B**

CNAME 只能指向域名，不能指向 IP。
</details>

---

**2. 同一个主机名 `www` 已配置为 CNAME 后，下面哪种做法是错误的？**
- A. 再为 `www` 添加一个 A 记录
- B. 修改 CNAME 的目标域名
- C. 删除 CNAME 后再添加 A 记录
- D. 保持 `www` 仅有一条 CNAME

<details>
<summary>点击查看答案</summary>

**答案：A**

同名记录一旦是 CNAME，不能再同时存在其他类型记录。
</details>

---

**3. 以下哪类记录通常需要保持 DNS Only（灰云）？**
- A. MX
- B. A
- C. CNAME
- D. AAAA

<details>
<summary>点击查看答案</summary>

**答案：A**

邮件相关通常不应走代理（橙云）。
</details>

---

## 💻 实践题

### 练习 1：对照表理解 @ / www / 子域

假设你的域名是 `example.com`，写出下列 Name 对应的完整域名：

1) Name = `@`
2) Name = `www`
3) Name = `api`

<details>
<summary>点击查看参考答案</summary>

1) `example.com`
2) `www.example.com`
3) `api.example.com`
</details>

---

### 练习 2：用命令行查询 A/AAAA/CNAME/MX/TXT

以 `cloudflare.com` 或你自己的域名为例：

```bash
nslookup -type=A cloudflare.com
nslookup -type=AAAA cloudflare.com
nslookup -type=NS cloudflare.com
nslookup -type=MX cloudflare.com
nslookup -type=TXT cloudflare.com
```

你需要记录：
- 哪些类型返回了多个值？哪些只有一个？
- TXT 记录是否看起来“被拆段”？

---

### 练习 3：用本章脚本对比不同递归解析器

```bash
node .\2-dns-domain\2.3-record-types\examples\record-query.js cloudflare.com A 1.1.1.1
node .\2-dns-domain\2.3-record-types\examples\record-query.js cloudflare.com A 8.8.8.8
```

如果你发现两者返回不一致，回答：
- 更可能是 TTL 缓存差异，还是权威记录不同？为什么？

---

### 练习 4：设计一套“最小可用网站 + 邮箱”的记录

假设：
- 源站 IPv4：`203.0.113.10`
- 邮件服务要求：
  - MX：`mx1.mail.example.net`（10）
  - MX：`mx2.mail.example.net`（20）
  - SPF：`v=spf1 include:_spf.mail.example.net ~all`

请写出你会创建的记录表（Name/Type/Target/TTL/是否代理）。

<details>
<summary>点击查看参考答案</summary>

示例（TTL 自定；邮件保持灰云）：

- `@ A 203.0.113.10`（网站，可按需求决定橙云/灰云）
- `www CNAME @`（网站，可按需求决定橙云/灰云）
- `@ MX 10 mx1.mail.example.net`（灰云）
- `@ MX 20 mx2.mail.example.net`（灰云）
- `@ TXT v=spf1 include:_spf.mail.example.net ~all`（灰云）
</details>
