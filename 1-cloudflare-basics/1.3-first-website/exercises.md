# 1.3 章节练习题

## 📝 选择题

### 1. 添加网站到 Cloudflare 时，应该输入什么？
- [ ] A. 完整的 URL（https://www.example.com）
- [ ] B. 子域名（www.example.com）
- [x] C. 根域名（example.com）
- [ ] D. IP 地址

### 2. 更改 NS 记录后，DNS 传播通常需要多长时间？
- [ ] A. 立即生效
- [ ] B. 1 分钟
- [x] C. 5 分钟到 48 小时
- [ ] D. 一周

### 3. 以下哪种 SSL 模式最安全，推荐用于生产环境？
- [ ] A. Off
- [ ] B. Flexible
- [ ] C. Full
- [x] D. Full (strict)

### 4. MX 记录（邮件服务器）应该使用什么代理状态？
- [ ] A. Proxied（橙云）
- [x] B. DNS only（灰云）
- [ ] C. 两者都可以
- [ ] D. 不需要设置

### 5. 如何验证网站已成功通过 Cloudflare 代理？
- [ ] A. 查看网站源代码
- [x] B. 检查响应头中的 cf-ray
- [ ] C. 查看网站 IP
- [ ] D. 打开浏览器控制台

### 6. 出现 "525 SSL handshake failed" 错误的最可能原因是？
- [ ] A. DNS 配置错误
- [x] B. 源站没有 SSL 证书
- [ ] C. 域名过期
- [ ] D. Cloudflare 服务故障

---

## 🔧 实践题

### 练习 1: 模拟添加网站流程

即使你暂时没有域名，也可以在 Cloudflare 控制台中模拟添加流程（不需要完成）。

1. 登录 Cloudflare Dashboard
2. 点击 "Add a Site"
3. 观察每个步骤的界面和选项
4. 记录 Cloudflare 分配的 NS 服务器名称

**记录你的观察：**
- [ ] Cloudflare 分配的 NS1: ________________
- [ ] Cloudflare 分配的 NS2: ________________
- [ ] Free 套餐包含的功能有哪些？

### 练习 2: DNS 记录设计

假设你有一个网站，需要配置以下服务：
- 主网站：example.com 和 www.example.com
- 博客：blog.example.com
- API 服务：api.example.com
- 邮件服务器：mail.example.com
- FTP 服务器：ftp.example.com

设计 DNS 记录表格：

| 类型 | 名称 | 内容 | 代理状态 | 原因 |
|:----|:-----|:-----|:--------:|:-----|
| | | | | |
| | | | | |
| | | | | |
| | | | | |
| | | | | |
| | | | | |

### 练习 3: 验证任意网站

使用命令行工具检查一个使用 Cloudflare 的网站：

```bash
# 步骤 1: 检查 DNS
nslookup cloudflare.com

# 步骤 2: 检查响应头
curl -I https://cloudflare.com
```

**记录结果：**
- [ ] 解析到的 IP 地址：________________
- [ ] cf-ray 值：________________
- [ ] server 头信息：________________
- [ ] cf-cache-status 值：________________

### 练习 4: SSL 模式对比

研究并填写下表：

| SSL 模式 | 用户→CF加密 | CF→源站加密 | 源站证书要求 | 安全等级 |
|:---------|:-----------:|:-----------:|:-------------|:--------:|
| Off | | | | |
| Flexible | | | | |
| Full | | | | |
| Full (strict) | | | | |

---

## 💡 思考题

1. **为什么需要更改 NS 记录而不是直接修改 A 记录指向 Cloudflare？**

2. **如果你的源站 IP 曾经暴露过，添加 Cloudflare 后应该怎么做？**

3. **为什么邮件服务器（MX 记录）不能使用橙云代理？**

4. **假设你有一个同时运行 Web 服务和 SSH 服务的服务器，应该如何配置 DNS？**

---

## ✅ 答案

<details>
<summary>点击查看选择题答案</summary>

1. C - 应该输入根域名，Cloudflare 会自动管理所有子域名
2. C - DNS 传播时间不定，通常 5 分钟到 48 小时
3. D - Full (strict) 要求源站有 CA 签发的有效证书，最安全
4. B - 邮件协议不是 HTTP，无法代理，必须使用 DNS only
5. B - cf-ray 是 Cloudflare 特有的请求追踪头
6. B - 525 错误表示 Cloudflare 无法与源站完成 SSL 握手

</details>

<details>
<summary>点击查看练习 2 答案</summary>

| 类型 | 名称 | 内容 | 代理状态 | 原因 |
|:----|:-----|:-----|:--------:|:-----|
| A | @ | 192.0.2.1 | 🟠 Proxied | 主网站需要 CDN 和安全防护 |
| A | www | 192.0.2.1 | 🟠 Proxied | 同上 |
| CNAME | blog | example.com | 🟠 Proxied | HTTP 服务，需要代理 |
| A | api | 192.0.2.1 | 🟠 Proxied | API 需要安全防护 |
| A | mail | 192.0.2.1 | ⚪ DNS only | 邮件服务不能代理 |
| MX | @ | mail.example.com | ⚪ DNS only | MX 记录不能代理 |
| A | ftp | 192.0.2.1 | ⚪ DNS only | FTP 不是 HTTP 协议 |

</details>

<details>
<summary>点击查看练习 4 答案</summary>

| SSL 模式 | 用户→CF加密 | CF→源站加密 | 源站证书要求 | 安全等级 |
|:---------|:-----------:|:-----------:|:-------------|:--------:|
| Off | ❌ | ❌ | 无 | 0/5 |
| Flexible | ✅ | ❌ | 无 | 1/5 |
| Full | ✅ | ✅ | 自签名即可 | 3/5 |
| Full (strict) | ✅ | ✅ | CA 签发的有效证书 | 5/5 |

</details>

<details>
<summary>点击查看思考题参考答案</summary>

1. **为什么更改 NS 而不是 A 记录？**
   - 更改 NS 让 Cloudflare 完全接管 DNS 管理
   - 可以自动启用所有 Cloudflare 功能
   - 更好的安全性和控制
   - 如果只改 A 记录，很多功能无法使用

2. **源站 IP 暴露后怎么办？**
   - 更换源站 IP 地址
   - 在新服务器上配置网站
   - 确保新 IP 不会通过其他途径泄露
   - 源站防火墙只允许 Cloudflare IP 访问

3. **为什么 MX 不能使用橙云？**
   - Cloudflare 代理只支持 HTTP/HTTPS 协议（端口 80/443）
   - 邮件使用 SMTP (25/587)、IMAP (143/993)、POP3 (110/995)
   - 这些协议无法通过 HTTP 代理
   - 使用橙云会导致邮件无法收发

4. **Web + SSH 服务器配置？**
   - Web 服务：设置 A 记录 @ 和 www，使用橙云
   - SSH 服务：设置单独的 A 记录（如 ssh.example.com），使用灰云
   - 或者通过 Cloudflare Tunnel 提供安全的 SSH 访问

</details>

---

## 🎯 学习检查清单

完成本章后，你应该能够：

- [ ] 将域名添加到 Cloudflare
- [ ] 在域名注册商更改 NS 记录
- [ ] 配置基本的 DNS 记录
- [ ] 区分何时使用橙云和灰云
- [ ] 选择正确的 SSL 加密模式
- [ ] 使用命令行验证 Cloudflare 配置
- [ ] 排查常见的 5XX 错误
