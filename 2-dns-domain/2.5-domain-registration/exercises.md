# 2.5 练习题 - 域名注册与转入

> 目标：把“改 NS”和“转移注册商”分清，并能做一次完整的迁移演练（至少纸面演练）。

---

## 📝 理论题

### 选择题

**1. 把域名的 NS 改为 Cloudflare 提供的 NS，最直接的效果是？**
- A. 域名的注册商变成 Cloudflare
- B. 域名续费由 Cloudflare 负责
- C. 域名的权威 DNS 变成 Cloudflare
- D. 域名所有权发生转移

<details>
<summary>点击查看答案</summary>

**答案：C**

改 NS 只改变权威 DNS 委派，不改变注册商。
</details>

---

**2. 域名转移（Transfer）通常必须具备哪两项条件？**
- A. 开启 DNSSEC + 开启 WAF
- B. 解锁域名 + 提供 Auth/EPP Code
- C. 删除所有 DNS 记录 + 清理缓存
- D. 把 TTL 改成 1 秒 + 开启代理

<details>
<summary>点击查看答案</summary>

**答案：B**

解锁（Transfer Lock off）+ Auth/EPP Code 是最常见的两项前置。
</details>

---

**3. 为了降低改 NS 带来的不可控“传播时间”，最实用的做法是？**
- A. 提前降低 TTL
- B. 把 CNAME 改成 A
- C. 把 MX 设为橙云
- D. 关闭 HTTPS

<details>
<summary>点击查看答案</summary>

**答案：A**

降低 TTL 可以缩短缓存保留时间，从而缩短变更“看起来生效”的时间。
</details>

---

## 💻 实践题

### 练习 1：用 RDAP 脚本查看域名状态与 NS

```bash
node .\2-dns-domain\2.5-domain-registration\examples\domain-rdap.js cloudflare.com
```

记录并解释：
- `status` 列表里有哪些？是否出现 `clientTransferProhibited`（常见转移锁标记）？
- nameservers 是哪些？

---

### 练习 2：做一次“改 NS 迁移”纸面演练

假设你要把 `example.com` 的 DNS 托管从旧厂商迁移到 Cloudflare：

1) 你会备份哪些信息？
2) 你会提前把哪些记录 TTL 调小？
3) 你如何验证迁移后网站与邮箱都没断？
4) 如果断了，你的回滚动作是什么？

---

### 练习 3（可选）：列出一次 Transfer 的检查清单

假设你要把域名从 A 注册商转到 B 注册商，写一个最小清单：
- 是否满足 60 天限制？
- 是否能拿到 Auth Code？
- 是否已解锁？
- 是否确认联系人邮箱可接收确认邮件？
- 是否安排在低峰操作？
