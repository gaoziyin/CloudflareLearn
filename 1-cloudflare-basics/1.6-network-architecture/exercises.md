# 1.6 练习题 - 全局网络架构

> 通过以下练习来巩固对 Cloudflare 网络架构的理解

---

## 📝 理论题

### 选择题

**1. Anycast 技术的核心特点是什么？**
- A. 一个 IP 只能对应一个服务器
- B. 多个服务器共享同一个 IP 地址
- C. 必须通过 DNS 实现负载均衡
- D. 只能在局域网中使用

<details>
<summary>点击查看答案</summary>

**答案: B**

Anycast 允许多个服务器共享同一个 IP 地址。当用户请求这个 IP 时，网络会根据 BGP 路由协议自动将请求路由到最近的服务器。
</details>

---

**2. Cloudflare 在 2025 年使用什么编程语言重构了核心网络栈？**
- A. Go
- B. C++
- C. Rust
- D. Python

<details>
<summary>点击查看答案</summary>

**答案: C**

Cloudflare 使用 Rust 重构了核心网络栈，带来了 20% 的性能提升，同时获得了内存安全和并发安全的保证。
</details>

---

**3. HTTP/3 使用的底层传输协议是什么？**
- A. TCP
- B. UDP (QUIC)
- C. SCTP
- D. HTTP/2

<details>
<summary>点击查看答案</summary>

**答案: B**

HTTP/3 基于 QUIC 协议，QUIC 运行在 UDP 之上。相比 TCP，QUIC 可以减少握手延迟，支持 0-RTT 连接恢复。
</details>

---

**4. Cloudflare 的 Tiered Cache 有几级缓存？它们分别是什么？**

<details>
<summary>点击查看答案</summary>

**答案**: 三级缓存

1. **L1 边缘缓存 (Edge Cache)** - 330+ 节点，距离用户最近
2. **L2 区域缓存 (Regional Tier)** - 区域核心节点
3. **L3 源站** - 只有约 10% 的请求到达源站

这种架构大大减少了源站压力。
</details>

---

**5. Rust 相比 C/C++ 的主要优势是什么？（多选）**
- A. 内存安全（编译时检查）
- B. 运行速度更快
- C. 并发安全（无数据竞争）
- D. 学习曲线更低
- E. 无需垃圾回收

<details>
<summary>点击查看答案</summary>

**答案: A, C, E**

Rust 的主要优势：
- ✅ 内存安全 - 编译器在编译时检查内存问题
- ✅ 并发安全 - 编译器强制线程安全
- ✅ 无需垃圾回收 - 通过所有权系统管理内存

关于 B：Rust 速度与 C/C++ 相当，不是更快
关于 D：Rust 学习曲线实际上比较陡峭
</details>

---

### 判断题

**6. Cloudflare 的每个边缘节点都运行完整的功能栈，包括 WAF、CDN、Workers 等。**

<details>
<summary>点击查看答案</summary>

**答案: 正确 ✅**

Cloudflare 采用"超级节点"设计，每个边缘节点都是一个完整的功能节点，可以处理所有类型的请求，而不是将请求转发到专门的服务器。
</details>

---

**7. Anycast 会导致 DDoS 攻击流量集中到单个节点。**

<details>
<summary>点击查看答案</summary>

**答案: 错误 ❌**

恰恰相反！Anycast 是天然的 DDoS 防护机制：

- 攻击流量会被自动分散到全球各个节点
- 每个节点只需处理部分流量
- 单个节点无法被集中攻击

这是 Cloudflare 能提供无限 DDoS 防护的关键技术之一。
</details>

---

**8. QUIC 协议可以实现 0-RTT 连接，即首次连接就无需握手延迟。**

<details>
<summary>点击查看答案</summary>

**答案: 部分正确 ⚠️**

- **首次连接**: 需要 1-RTT（比 TCP+TLS 的 2-3 RTT 快）
- **后续连接**: 可以使用 0-RTT 恢复连接

所以 0-RTT 主要用于重复访问，首次连接仍需一次往返。
</details>

---

## 💻 实践题

### 练习 1: 验证 Anycast

使用命令行工具验证 Cloudflare 的 Anycast 网络：

```bash
# 1. 查看 Cloudflare 的 IP 地址
nslookup cloudflare.com

# 2. 使用 traceroute 追踪路由
tracert cloudflare.com     # Windows
traceroute cloudflare.com  # Linux/Mac

# 3. 检查连接到哪个数据中心
curl -I https://cloudflare.com

# 查看 cf-ray 头部，格式为: xxxxxx-XXX
# 其中 XXX 是三字母的机场代码（如 SIN = 新加坡）
```

**问题**: 
1. 你连接到了哪个 Cloudflare 数据中心？
2. 尝试使用 VPN 切换到其他地区，数据中心会变化吗？

<details>
<summary>点击查看参考</summary>

**常见数据中心代码**:
- SIN = 新加坡
- HKG = 香港
- NRT = 东京成田
- LAX = 洛杉矶
- SJC = 圣何塞
- LHR = 伦敦希思罗
- FRA = 法兰克福

通过不同 VPN 连接，你应该能看到 cf-ray 中的代码变化，证明 Anycast 将你路由到了最近的节点。
</details>

---

### 练习 2: HTTP/3 检测

检查网站是否支持 HTTP/3：

```bash
# 方法1: 使用 curl (需要支持 HTTP/3 的版本)
curl --http3 -I https://cloudflare.com

# 方法2: 检查响应头
curl -I https://cloudflare.com | grep -i alt-svc

# 如果响应包含 h3 或 h3-29，表示支持 HTTP/3
# alt-svc: h3=":443"; ma=86400
```

**或者使用在线工具**:
- https://http3check.net/
- https://www.http3.works/

<details>
<summary>点击查看参考答案</summary>

Cloudflare 的网站和所有代理的网站都支持 HTTP/3：

```
alt-svc: h3=":443"; ma=86400, h3-29=":443"; ma=86400
```

- `h3` 表示 HTTP/3 正式版
- `h3-29` 表示 HTTP/3 draft-29 版本
- `ma=86400` 表示该信息缓存 24 小时
</details>

---

### 练习 3: 网络延迟测试

测试到 Cloudflare 网络的延迟：

```bash
# 使用 ping 测试基础延迟
ping -n 10 cloudflare.com      # Windows
ping -c 10 cloudflare.com      # Linux/Mac

# 使用 Cloudflare 速度测试
# 访问: https://speed.cloudflare.com/
```

**记录以下指标**:
1. 平均延迟 (Latency)
2. 下载速度 (Download)
3. 上传速度 (Upload)
4. 抖动 (Jitter)

---

## 🎯 综合挑战

### 网络架构分析

**场景**: 你是一家全球电商公司的架构师，需要向管理层解释为什么选择 Cloudflare。

请用简洁的语言解释以下问题：

**1. 为什么 Anycast 对我们的全球用户有利？**

<details>
<summary>点击查看参考答案</summary>

**给管理层的解释**:

"无论用户在东京、纽约还是伦敦，他们访问我们网站时都会自动连接到最近的服务器。这就像我们在世界各地都开设了分店，顾客总是去最近的那家。

具体好处：
1. **更快的响应** - 用户无需等待跨洋数据传输
2. **更高的可靠性** - 一个节点故障不影响其他地区
3. **免费的 DDoS 防护** - 攻击流量会被全球分散"
</details>

**2. Rust 重构带来了什么业务价值？**

<details>
<summary>点击查看参考答案</summary>

**给管理层的解释**:

"Cloudflare 用更安全的技术重写了核心系统，这意味着：

1. **网站更快** - 响应速度提升 20%，用户体验更好
2. **更少的安全漏洞** - 减少 95% 的底层安全问题
3. **更稳定** - 系统崩溃的风险大大降低
4. **运营成本降低** - 服务器资源消耗减少 15%

相当于我们的服务商升级了基础设施，而我们不需要额外付费。"
</details>

**3. 画一个简化的流程图，展示用户请求如何通过 Cloudflare 到达我们的服务器。**

<details>
<summary>点击查看参考答案</summary>

```
用户请求流程 (简化版):

用户 (上海)
    │
    ▼
Cloudflare 上海节点
    │
    ├──▶ 安全检查 ─┐
    │              │
    ├──▶ 缓存检查 ─┤
    │              │
    └──────────────┴──▶ 返回响应 (如命中缓存)
                        │
                        ▼ (如需要)
                   源服务器 (AWS)
                        │
                        ▼
                   返回响应
```

**关键点**:
- 90% 的请求在 Cloudflare 边缘处理完成
- 只有 10% 的请求需要到达源站
- 所有恶意流量在边缘被阻挡
</details>

---

## ✅ 完成检查清单

- [ ] 我能解释 Anycast 的工作原理和优势
- [ ] 我了解 Cloudflare 边缘节点的功能栈
- [ ] 我知道 Rust 重构带来的改进
- [ ] 我理解 HTTP/3 和 QUIC 的优势
- [ ] 我能用简单语言向他人解释这些技术

---

> 🎉 恭喜完成模块 1 的全部学习！接下来进入 [模块 2: DNS 与域名管理](../../2-dns-domain/)
