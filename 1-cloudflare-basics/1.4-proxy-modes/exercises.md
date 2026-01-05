# 1.4 练习题 - 代理模式（橙云/灰云）

> 通过以下练习来巩固对 Cloudflare 代理模式的理解

---

## 📝 理论题

### 选择题

**1. 以下哪种服务应该使用橙云（Proxied）模式？**
- A. 邮件服务器 (SMTP)
- B. 网站 (HTTPS)
- C. FTP 服务器
- D. SSH 服务

<details>
<summary>点击查看答案</summary>

**答案: B**

网站使用 HTTP/HTTPS 协议，可以通过 Cloudflare 代理获得 CDN 加速和安全防护。邮件、FTP、SSH 使用非 HTTP 协议，必须使用灰云模式。
</details>

---

**2. 使用橙云模式后，DNS 解析会返回什么 IP？**
- A. 源服务器的真实 IP
- B. Cloudflare 的 Anycast IP
- C. 用户本地的 IP
- D. 随机 IP

<details>
<summary>点击查看答案</summary>

**答案: B**

橙云模式下，DNS 解析返回 Cloudflare 的边缘节点 IP（Anycast IP），流量会先经过 Cloudflare 处理后再转发到源站。
</details>

---

**3. MX 记录默认使用什么代理模式？为什么？**

<details>
<summary>点击查看答案</summary>

**答案**: MX 记录默认且只能使用 **灰云（DNS Only）** 模式。

**原因**: 
- Cloudflare 代理只支持 HTTP/HTTPS 协议
- 邮件使用 SMTP(25)、POP3(110)、IMAP(143) 等端口
- 这些端口无法通过 Cloudflare 标准代理
</details>

---

**4. 橙云模式支持以下哪些 HTTPS 端口？（多选）**
- A. 443
- B. 8443
- C. 3000
- D. 2096
- E. 8080

<details>
<summary>点击查看答案</summary>

**答案: A, B, D**

Cloudflare 橙云模式支持的 HTTPS 端口: 443, 2053, 2083, 2087, 2096, 8443

端口 3000 和 8080 不在支持列表中（8080 是 HTTP 端口）。
</details>

---

### 判断题

**5. 使用橙云模式可以完全隐藏源站 IP 地址。**

<details>
<summary>点击查看答案</summary>

**答案: 不完全正确 ⚠️**

橙云模式会对使用该模式的记录隐藏源站 IP，但如果同时存在灰云记录指向同一服务器，源站 IP 仍然会暴露。需要配合其他措施（如服务器分离、防火墙配置）才能完全保护。
</details>

---

**6. 将记录从橙云切换到灰云后，变化会立即生效。**

<details>
<summary>点击查看答案</summary>

**答案: 不完全正确 ⚠️**

在 Cloudflare 端变化是即时的，但由于 DNS 缓存（TTL），用户端可能需要等待缓存过期后才能看到变化。根据 TTL 设置，可能需要几分钟到几小时。
</details>

---

## 💻 实践题

### 练习 1: 分析 DNS 配置

假设你有一个网站 `mysite.com`，需要配置以下服务：
- 主网站: www.mysite.com
- API 接口: api.mysite.com
- 邮件服务器: mail.mysite.com
- FTP 服务器: ftp.mysite.com
- 开发环境: dev.mysite.com

**任务**: 为每个服务选择合适的代理模式，并说明理由。

```
填写你的答案:

| 服务 | 子域名 | 代理模式 | 理由 |
|:-----|:------|:-------:|:-----|
| 主网站 | www | ? | |
| API接口 | api | ? | |
| 邮件服务器 | mail | ? | |
| FTP服务器 | ftp | ? | |
| 开发环境 | dev | ? | |
```

<details>
<summary>点击查看参考答案</summary>

| 服务 | 子域名 | 代理模式 | 理由 |
|:-----|:------|:-------:|:-----|
| 主网站 | www | 🟠 橙云 | HTTP网站，需要CDN加速和安全防护 |
| API接口 | api | 🟠 橙云 | HTTP API，可受益于WAF和DDoS防护 |
| 邮件服务器 | mail | ⚪ 灰云 | SMTP/IMAP协议，不支持代理 |
| FTP服务器 | ftp | ⚪ 灰云 | FTP协议，不支持代理 |
| 开发环境 | dev | 🟠/⚪ 皆可 | 推荐橙云；如需直接调试则用灰云 |

</details>

---

### 练习 2: 验证代理状态

使用命令行工具验证网站的代理状态：

```bash
# 1. 使用 nslookup 检查 DNS 解析
nslookup www.cloudflare.com

# 2. 使用 curl 检查响应头
curl -I https://www.cloudflare.com

# 观察并回答:
# - DNS 解析返回的 IP 是什么类型？
# - 响应头中有哪些 Cloudflare 特有的字段？
```

<details>
<summary>点击查看参考答案</summary>

**DNS 解析结果**: 返回 Cloudflare 的 Anycast IP（如 104.x.x.x 或 172.x.x.x）

**Cloudflare 响应头特征**:
```
server: cloudflare
cf-ray: xxxxxxx-XXX
cf-cache-status: HIT/MISS/DYNAMIC
```

这些响应头表明网站正在使用橙云代理模式。
</details>

---

### 练习 3: 问题诊断

**场景**: 用户反馈网站 `shop.example.com` 访问异常，你发现：
- 主域名 `example.com` 使用橙云，运行正常
- `shop.example.com` 使用灰云
- 源站遭受 DDoS 攻击

**问题：**
1. 为什么 `shop` 子域名会受到攻击？
2. 应该如何解决？

<details>
<summary>点击查看参考答案</summary>

**问题分析**:
1. `shop` 使用灰云模式，源站 IP 暴露
2. 攻击者通过此记录获取源站 IP
3. 直接对源站 IP 发起 DDoS 攻击

**解决方案**:
1. 将 `shop` 切换为橙云模式
2. 如果源站 IP 已泄露，考虑更换 IP
3. 源站防火墙配置只允许 Cloudflare IP
4. 审查所有灰云记录，确保无敏感服务

</details>

---

## 🎯 综合挑战

### 设计一个完整的 DNS 配置方案

**场景**: 你正在为一家创业公司配置 Cloudflare，他们的需求如下：
- 公司官网 (www)
- 电商平台 (shop)
- 客户 API (api)
- 内部邮件 (@company.com)
- SSH 管理 (ssh)
- 静态资源 CDN (static)
- 测试环境 (test)

**要求**:
1. 最大化安全性
2. 优化性能
3. 确保所有服务正常运行

请设计完整的 DNS 记录配置，包括代理模式选择和安全建议。

<details>
<summary>点击查看参考方案</summary>

**DNS 记录配置**:

```
| 类型 | 名称    | 代理模式 | 备注 |
|:-----|:-------|:-------:|:-----|
| A    | @      | 🟠      | 主域名重定向 |
| A    | www    | 🟠      | 官网 |
| A    | shop   | 🟠      | 电商平台 |
| A    | api    | 🟠      | API，启用Rate Limiting |
| A    | static | 🟠      | 静态CDN，设置长缓存 |
| A    | test   | 🟠      | 测试环境 |
| MX   | @      | ⚪      | 邮件路由 |
| A    | mail   | ⚪      | 邮件服务器（独立IP） |
| A    | ssh    | ⚪      | SSH管理（独立IP） |
```

**安全建议**:
1. 邮件和SSH服务器使用**独立IP**
2. Web服务器防火墙**只允许Cloudflare IP**
3. SSH使用**非标准端口** + 密钥认证
4. 启用 **Firewall Rules** 限制敏感地区访问
5. API 启用 **Rate Limiting** 防止滥用

</details>

---

## ✅ 完成检查清单

- [ ] 我能区分橙云和灰云的功能差异
- [ ] 我知道哪些服务必须使用灰云
- [ ] 我了解橙云支持的端口范围
- [ ] 我能使用命令行验证代理状态
- [ ] 我能为实际场景设计合理的配置方案

---

> 完成以上练习后，继续学习 [1.5 套餐计划对比与选择](../1.5-plans-comparison/)
