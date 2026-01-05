# 6.5 自定义域名绑定

默认情况下，Pages 提供 `*.pages.dev` 子域名，但生产环境通常需要绑定自己的品牌域名。本章将讲解如何通过 CNAME 记录将自定义域名（如 `www.example.com`）指向 Cloudflare Pages，并自动获得 SSL 证书。

## 1. 概念说明 (Concepts)

### 🔗 自定义域名 (Custom Domain)
指你购买的、具有品牌标识的域名。将其与 Pages 项目绑定后，用户即可通过你的域名访问部署的网站。
- **顶级域名 (Apex Domain)**: 如 `example.com`。
- **子域名 (Subdomain)**: 如 `blog.example.com` 或 `www.example.com`。

### 📜 CNAME 展平 (CNAME Flattening)
传统 DNS 协议规定，顶级域名（Root Domain）通常只能设置 A 记录（IP地址），不能设置 CNAME。
Cloudflare 的 **CNAME Flattening** 技术打破了这一限制：
- 允许你在 `example.com` 上设置 CNAME 指向 `project.pages.dev`。
- Cloudflare DNS 会动态查询 `project.pages.dev` 的 IP，并未客户端返回 A 记录。
- **意义**: 使得绑定顶级域名到 PaaS 服务变得异常简单。

### 🔒 自动 SSL (Auto SSL)
一旦域名绑定成功，Cloudflare 会自动为该域名签发 SSL/TLS 证书。
- 无需手动购买或续期。
- 支持 HTTP/2 和 HTTP/3 (QUIC) 协议。
- 证书通常在几分钟内生效。

---

## 2. 技术原理 (Technical Principles)

### 🤝 绑定过程详解
1. **所有权验证**: 当你在 Pages 控制台添加 `blog.example.com` 时，Cloudflare 要求你添加一条 CNAME 记录。這不仅是指向流量，也是验证你拥有该域名的 DNS 控制权。
2. **边缘路由更新**: DNS 验证通过后，Cloudflare 会将该域名添加到全球边缘网络的路由表中。
3. **证书签发**: 系统向 CA（证书颁发机构，如 Google Trust Services 或 Let's Encrypt）申请证书，并分发到全球节点。

### 🔄 DNS 记录配置
| 域名类型 | 记录类型 | 名称 (Name) | 内容 (Content) | 代理状态 |
|:---|:---|:---|:---|:---|
| **子域名** | CNAME | `www` 或 `blog` | `project-name.pages.dev` | ✅ Proxied (橙云) |
| **顶级域名** | CNAME | `@` (代表根域名) | `project-name.pages.dev` | ✅ Proxied (橙云) |

*注意: 必须开启代理 (Proxied) 模式，Pages 才能处理请求并提供 SSL、缓存等功能。*

---

## 3. 操作流程 (Operation Flow)

### 3.1 在 Cloudflare 内部添加域名
如果你的域名 DNS 已经托管在 Cloudflare：
1. 进入 Pages 项目 > **Custom domains**。
2. 点击 **Set up a custom domain**。
3. 输入域名（如 `www.example.com`）。
4. Cloudflare 会自动检测并提示将为你添加 DNS 记录。
5. 点击 **Activate domain** 即可。

### 3.2 跨账户/外部 DNS 添加域名
如果域名托管在其他 DNS 服务商（如阿里云、腾讯云、GoDaddy）：
1. 在 Pages 项目中输入域名。
2. Pages 会显示需要添加的 CNAME 记录值。
3. 前往你的 DNS 服务商控制台，手动添加该 CNAME 记录。
4. 回到 Pages 点击验证。
*注意：外部 DNS 无法享受 Cloudflare 的 CDN 加速和 WAF 防护，仅作为回源指向。建议将 NS 迁移至 Cloudflare 以获得完整体验。*

### 3.3 www 跳转与重定向
通常我们希望 `example.com` 和 `www.example.com` 都能访问。
- 推荐做法：将其中一个作为**主域名**绑定到 Pages。
- 另一个域名使用 Cloudflare **Page Rules** 或 **Bulk Redirects** 进行 301 重定向到主域名。
- 或者：将两个域名都绑定到同一个 Pages 项目（Pages 支持多域名绑定）。

---

## 4. 流程图 (Flowchart)

### 用户访问自定义域名的流程

此图展示了当用户访问 `www.example.com` 时，DNS 解析和请求是如何流转到 Cloudflare Pages 的。

```mermaid
graph TD
    User[👤 用户浏览器]
    DNS_Resolver[🔎 DNS 解析器]
    CF_Edge[☁️ Cloudflare 边缘节点]
    Pages_Origin[📦 Pages 存储/运行时]

    User -->|1. 查询 www.example.com| DNS_Resolver
    DNS_Resolver -->|2. 返回 Cloudflare 泛播 IP| User
    
    User -->|3. HTTPS 请求 (SNI: www.example.com)| CF_Edge
    
    subgraph "Cloudflare 边缘网络"
        CF_Edge -->|4. SSL 终止 & 证书匹配| Cert_Check{证书有效?}
        Cert_Check --Yes--> Routing[路由匹配]
        Routing -->|匹配自定义域名| Project_Map[映射到 Pages 项目]
    end
    
    Project_Map -->|5.获取静态资源/执行代码| Pages_Origin
    Pages_Origin -->|6. 返回响应| CF_Edge
    CF_Edge -->|7. 返回内容| User
    
    style CF_Edge fill:#f96,stroke:#333,stroke-width:2px
    style Pages_Origin fill:#ff9,stroke:#333,stroke-width:2px
```

### 域名绑定与验证过程

展示在 Dashboard 添加域名后台发生的交互。

```mermaid
sequenceDiagram
    participant Dev as 👨‍💻 开发者
    participant Dash as Cloudflare Dashboard
    participant DNS as DNS 系统 (CF/外部)
    participant CA as 🔐 证书颁发机构 (Google/Let's Encrypt)
    participant Edge as 边缘网络

    Dev->>Dash: 添加域名 (example.com)
    Dash->>DNS: 检查 CNAME 记录
    
    alt DNS 正确
        DNS-->>Dash: 验证通过 ✅
        Dash->>CA: 申请 SSL 证书
        CA-->>Dash: 颁发证书
        Dash->>Edge: 分发证书 & 路由配置
        Edge-->>Dev: 状态: Active
    else DNS 错误
        DNS-->>Dash: 验证失败 ❌
        Dash-->>Dev: 提示添加 CNAME 记录
        Dev->>DNS: 添加/修正 CNAME
        Dev->>Dash: 重试验证
    end
```

## 5. 总结 (Summary)

- **自定义域名**是构建品牌形象的关键一步。
- 借助 **CNAME Flattening**，Cloudflare 完美解决了顶级域名 CNAME 指向的问题。
- 保持 **Proxied (橙云)** 状态至关重要，它是启用 Pages 所有高级功能（HTTPS, 缓存, Access, Workers 集成）的基础。
- Cloudflare 会自动管理 SSL 证书的生命周期，让开发者从运维琐事中解放出来。

---

## 6. 教学理解 (Teaching Insights)

很多初学者容易混淆 "DNS 解析" 和 "Web 服务器绑定"。
- **DNS 解析** 就像是把门牌号（域名）贴在某个地址（IP）上。
- **Web 服务器绑定** 就像是房子里的主人（服务器软件）必须知道这个门牌号是自家的，才会开门迎客。
Cloudflare Pages 的"自定义域名"设置，实际上同时完成了这两件事：它既自动配置了 DNS（如果你用 CF DNS），又配置了边缘服务器的 SNI 和 Host 识别，让请求能准确找到你的代码。

---

[⬅️ 上一章: 预览部署与分支部署](../6.4-preview-deploy/README.md) | [下一章: Pages Functions ➡️](../6.6-pages-functions/README.md)
