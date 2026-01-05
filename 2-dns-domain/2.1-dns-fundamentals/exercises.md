# 2.1 练习题 - DNS 基础知识

> 通过以下练习来巩固对 DNS 基础知识的理解

---

## 📝 理论题

### 选择题

**1. DNS 的主要功能是什么？**
- A. 加密网络通信
- B. 将域名转换为 IP 地址
- C. 存储网页内容
- D. 防止网络攻击

<details>
<summary>点击查看答案</summary>

**答案: B**

DNS (Domain Name System) 的核心功能是将人类可读的域名（如 example.com）转换为计算机可识别的 IP 地址（如 93.184.216.34）。
</details>

---

**2. 以下哪种记录类型用于配置邮件服务器？**
- A. A 记录
- B. CNAME 记录
- C. MX 记录
- D. TXT 记录

<details>
<summary>点击查看答案</summary>

**答案: C**

MX (Mail Exchange) 记录专门用于指定处理该域名邮件的服务器。例如：
```
example.com  MX  10  mail.example.com
```
</details>

---

**3. TTL 的含义是什么？它的单位是什么？**
- A. 传输时间，毫秒
- B. 生存时间，秒
- C. 总延迟，分钟
- D. 流量限制，字节

<details>
<summary>点击查看答案</summary>

**答案: B**

TTL (Time To Live) 表示 DNS 记录可以被缓存的时间，单位是**秒**。

例如：TTL = 300 表示该记录可以被缓存 300 秒（5分钟）。
</details>

---

**4. 在域名 `blog.example.com` 中，哪个部分是子域名？**
- A. .com
- B. example
- C. blog
- D. blog.example

<details>
<summary>点击查看答案</summary>

**答案: C**

域名层级结构：
- `.com` - 顶级域 (TLD)
- `example` - 二级域 (SLD)
- `blog` - 子域名 (Subdomain)
</details>

---

**5. 递归解析器的作用是什么？**
- A. 存储域名的 DNS 记录
- B. 代替客户端完成全部 DNS 查询
- C. 管理顶级域名
- D. 加密 DNS 请求

<details>
<summary>点击查看答案</summary>

**答案: B**

递归解析器（如 1.1.1.1, 8.8.8.8）负责代替客户端完成整个 DNS 查询过程。它会依次查询根服务器、TLD 服务器、权威服务器，最终将结果返回给客户端。
</details>

---

### 判断题

**6. CNAME 记录可以直接指向 IP 地址。**

<details>
<summary>点击查看答案</summary>

**答案: 错误 ❌**

CNAME (Canonical Name) 记录只能指向另一个域名，不能直接指向 IP 地址。

正确示例：`www CNAME example.com`
错误示例：`www CNAME 93.184.216.34`（这是无效的）
</details>

---

**7. 一个域名可以同时有多个 A 记录指向不同的 IP。**

<details>
<summary>点击查看答案</summary>

**答案: 正确 ✅**

一个域名可以有多个 A 记录，这常用于负载均衡或故障转移：

```
example.com  A  93.184.216.34
example.com  A  93.184.216.35
example.com  A  93.184.216.36
```

DNS 会轮询返回这些 IP（Round-Robin）。
</details>

---

**8. 修改 DNS 记录后，全球所有用户会立即看到新记录。**

<details>
<summary>点击查看答案</summary>

**答案: 错误 ❌**

修改 DNS 记录后，由于 TTL 缓存机制，需要等待旧缓存过期后新记录才会生效。这个过程称为 DNS 传播，可能需要几分钟到 48 小时不等。

这就是为什么在计划变更前要提前降低 TTL。
</details>

---

## 💻 实践题

### 练习 1: DNS 查询

使用命令行工具完成以下查询：

```bash
# 1. 查询 cloudflare.com 的 A 记录
nslookup cloudflare.com

# 2. 查询 cloudflare.com 的 NS 记录
nslookup -type=NS cloudflare.com

# 3. 查询 cloudflare.com 的 MX 记录
nslookup -type=MX cloudflare.com

# 4. 使用 Cloudflare DNS (1.1.1.1) 查询
nslookup cloudflare.com 1.1.1.1
```

**记录你的查询结果**:

| 查询类型 | 结果 |
|:---------|:-----|
| A 记录 | |
| NS 记录 | |
| MX 记录 | |

<details>
<summary>点击查看参考答案</summary>

**示例结果**:

| 查询类型 | 结果 |
|:---------|:-----|
| A 记录 | 104.16.132.229, 104.16.133.229 |
| NS 记录 | ns3.cloudflare.com ~ ns7.cloudflare.com |
| MX 记录 | mailstream-east.mxrecord.io, mailstream-west.mxrecord.io |

你的结果可能略有不同，这是因为 Cloudflare 使用 Anycast 和负载均衡。
</details>

---

### 练习 2: 理解域名层级

分析以下域名的层级结构：

1. `www.example.com`
2. `api.v2.example.org`
3. `mail.cn.example.net`

**填写表格**:

| 域名 | 根域 | TLD | SLD | 子域名 |
|:-----|:----:|:---:|:---:|:------|
| www.example.com | | | | |
| api.v2.example.org | | | | |
| mail.cn.example.net | | | | |

<details>
<summary>点击查看答案</summary>

| 域名 | 根域 | TLD | SLD | 子域名 |
|:-----|:----:|:---:|:---:|:------|
| www.example.com | . | .com | example | www |
| api.v2.example.org | . | .org | example | v2, api (多级) |
| mail.cn.example.net | . | .net | example | cn, mail (多级) |

</details>

---

### 练习 3: 设计 DNS 配置

**场景**: 你需要为公司域名 `mycompany.com` 设计 DNS 配置，需求如下：
- 主网站: www.mycompany.com → 服务器 IP: 203.0.113.10
- 后台系统: admin.mycompany.com → 服务器 IP: 203.0.113.20
- 邮件服务: 使用 Google Workspace
- 域名验证: Google 要求添加一条 TXT 记录

**设计你的 DNS 记录**:

```
| 名称  | 类型 | 值                              | TTL   |
|:------|:-----|:--------------------------------|:------|
| ?     | ?    | ?                               | ?     |
```

<details>
<summary>点击查看参考答案</summary>

```
| 名称  | 类型  | 值                                    | TTL   |
|:------|:------|:--------------------------------------|:------|
| @     | A     | 203.0.113.10                          | 3600  |
| www   | A     | 203.0.113.10                          | 3600  |
| admin | A     | 203.0.113.20                          | 3600  |
| @     | MX    | 10 aspmx.l.google.com                 | 3600  |
| @     | MX    | 20 alt1.aspmx.l.google.com            | 3600  |
| @     | TXT   | "google-site-verification=xxxxx"      | 3600  |
| @     | TXT   | "v=spf1 include:_spf.google.com ~all" | 3600  |
```

**说明**:
- 主域名和 www 都指向主服务器
- admin 子域名指向后台服务器
- MX 记录使用 Google 邮件服务器
- TXT 记录包含 Google 验证和 SPF
</details>

---

## 🎯 综合挑战

### DNS 故障排查

**场景**: 用户反馈无法访问 `shop.example.com`，但 `www.example.com` 正常。

**排查步骤**:

```bash
# 1. 检查 shop 子域的 DNS 解析
nslookup shop.example.com

# 2. 对比 www 的 DNS 解析
nslookup www.example.com

# 3. 检查是否使用 Cloudflare
nslookup -type=NS example.com
```

**可能的原因是什么？如何解决？**

<details>
<summary>点击查看参考答案</summary>

**可能原因**:

1. **shop 子域 DNS 记录不存在**
   - 检查是否添加了 shop 的 A 或 CNAME 记录
   - 解决：添加相应记录

2. **DNS 记录配置错误**
   - IP 地址错误
   - CNAME 指向了错误的域名
   - 解决：修正记录值

3. **DNS 传播未完成**
   - 刚添加的记录还未生效
   - 解决：等待 TTL 过期，或使用不同 DNS 服务器测试

4. **橙云/灰云配置问题**
   - 可能 shop 使用了灰云但服务器防火墙拦截
   - 解决：检查代理设置和服务器防火墙

**排查命令**:
```bash
# 使用不同 DNS 测试传播
nslookup shop.example.com 1.1.1.1
nslookup shop.example.com 8.8.8.8

# 检查详细记录
nslookup -debug shop.example.com
```
</details>

---

## ✅ 完成检查清单

- [ ] 我能解释 DNS 的基本概念和作用
- [ ] 我知道常见 DNS 记录类型的用途
- [ ] 我理解 DNS 查询的完整流程
- [ ] 我能使用 nslookup 进行 DNS 查询
- [ ] 我了解 TTL 的作用和设置建议

---

> 完成以上练习后，继续学习 [2.2 Cloudflare DNS 配置详解](../2.2-dns-configuration/)
