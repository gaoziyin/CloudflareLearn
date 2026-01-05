# 2.4 练习题 - DNSSEC

> 目标：把 DNSSEC 的“为什么、怎么配、怎么验、出问题怎么退”真正跑一遍。

---

## 📝 理论题

### 选择题

**1. DNSSEC 主要解决什么问题？**
- A. 加密 DNS 查询内容
- B. 防止 DNS 记录被篡改/伪造（可验证真实性）
- C. 提升 DNS 解析速度
- D. 自动隐藏源站 IP

<details>
<summary>点击查看答案</summary>

**答案：B**

DNSSEC 提供真实性与完整性校验，不负责加密。
</details>

---

**2. 在 Cloudflare 开启 DNSSEC 后，必须到注册商做的关键步骤是什么？**
- A. 新增一条 TXT 记录
- B. 提交/添加 DS 记录
- C. 把 A 记录改成 Cloudflare IP
- D. 把 TTL 改成 1 秒

<details>
<summary>点击查看答案</summary>

**答案：B**

DS 在父域发布（通常通过注册商提交到 TLD），用于延伸信任链。
</details>

---

**3. 如果 DS 填错，最常见的用户侧表现是什么？**
- A. 域名解析为错误 IP（但能打开）
- B. 解析验证失败，常见为 SERVFAIL（表现为打不开）
- C. 邮件退信
- D. 网站变慢

<details>
<summary>点击查看答案</summary>

**答案：B**

DNSSEC 验证失败通常会导致解析器拒绝返回结果。
</details>

---

## 💻 实践题

### 练习 1：用 PowerShell 观察 DNSSEC 相关记录

以 `cloudflare.com` 或你自己的域名为例：

```powershell
Resolve-DnsName -Name cloudflare.com -Type A -DnssecOk
Resolve-DnsName -Name cloudflare.com -Type DNSKEY
Resolve-DnsName -Name cloudflare.com -Type DS
```

你需要记录：
- 开 `-DnssecOk` 时输出里是否出现 `RRSIG`？
- `DNSKEY`/`DS` 是否能查到？

---

### 练习 2：用 DoH 脚本查看 AD 标记

```bash
node .\2-dns-domain\2.4-dnssec\examples\dnssec-check.js cloudflare.com A
node .\2-dns-domain\2.4-dnssec\examples\dnssec-check.js cloudflare.com DNSKEY
```

你需要回答：
- 输出里的 `AD` 是 true 还是 false？这意味着什么？

---

### 练习 3（可选，实战）：给自己的域名开启 DNSSEC

前提：
- 你的域名 NS 已经指向 Cloudflare，且 zone 为 Active

步骤：
1) 在 Cloudflare 打开 DNSSEC 并记录 DS 参数
2) 去注册商提交 DS
3) 等待生效后用 `Resolve-DnsName -Type DS` 验证
4) 用 `-DnssecOk` 查询 A 记录，看是否带 RRSIG

风险提示：
- DS 填错可能导致解析失败；建议在低峰操作，并准备回滚。
