# 2.6 DNS over HTTPS（DoH）

> 🎯 **学习目标**：理解 DoH 解决什么问题、它和传统 DNS/DoT 的区别；学会用 Cloudflare 的 DoH 接口做查询与排错；理解 DoH 的部署形态与常见误区。

---

## 📚 目录

1. [DoH 解决什么问题](#1-doh-解决什么问题)
2. [传统 DNS vs DoH：差异在哪里](#2-传统-dns-vs-doh差异在哪里)
3. [DoH 的两种请求形式（JSON vs wireformat）](#3-doh-的两种请求形式json-vs-wireformat)
4. [Cloudflare DoH：你需要记住的两个地址](#4-cloudflare-doh你需要记住的两个地址)
5. [什么时候该用 DoH（以及什么时候不该）](#5-什么时候该用-doh以及什么时候不该)
6. [排错思路：用 DoH 判断“权威/缓存/网络劫持”](#6-排错思路用-doh-判断权威缓存网络劫持)
7. [代码示范：用 Node 发起 DoH 查询](#7-代码示范用-node-发起-doh-查询)
8. [总结](#8-总结)

---

## 1. DoH 解决什么问题

传统 DNS（UDP/53）有两个常见问题：

1) **容易被旁路观察与干预**
- DNS 请求通常是明文，网络中间设备能看到你查询了什么域名。
- 在某些网络环境下，DNS 可能被“污染/劫持”（返回错误结果）。

2) **难以穿越一些网络策略**
- 有的网络会拦截/重定向 UDP/53。

DoH（DNS over HTTPS）做了什么？
- 把 DNS 查询封装进 HTTPS（通常是 TCP/443）。

这带来的直接效果：
- DNS 查询在传输层面享受 TLS：更难被明文窥探与篡改。
- 走 443 端口，更容易穿透网络限制（也可能带来企业管理的冲突，见后文）。

---

## 2. 传统 DNS vs DoH：差异在哪里

| 维度 | 传统 DNS | DoH |
|---|---|---|
| 端口 | UDP/53（也可能 TCP/53） | HTTPS/443 |
| 传输安全 | 通常明文 | TLS 加密通道 |
| 可观察性 | 中间设备容易看到 | 中间设备更难直接看到具体域名 |
| 性能 | 通常更轻量 | 有 TLS/HTTP 额外开销（但可复用连接/HTTP2） |
| 管控 | 便于企业/家庭网关控制 | 可能绕过本地 DNS 策略（引发合规/运维问题） |

补充：
- DoT（DNS over TLS）是另一条路线：DNS 走 TLS（通常 853 端口），不经过 HTTP。
- 本章聚焦 DoH。

---

## 3. DoH 的两种请求形式（JSON vs wireformat）

DoH 标准（RFC 8484）主要描述的是：
- HTTP 请求携带 **DNS wire format**（二进制报文），常见为 `application/dns-message`。

但实践中很多服务也支持更易用的 **DNS JSON** 形式（更适合教学/调试）。

你需要知道的点：
- **JSON**：方便查看，但不是严格标准核心形态。
- **dns-message**：更通用、更“正统”，也更接近真实 DNS 报文。

本仓库示例脚本使用 JSON 形式，学习门槛最低。

---

## 4. Cloudflare DoH：你需要记住的两个地址

Cloudflare 常用 DoH 入口：

- **JSON API（适合快速调试）**
  - `https://cloudflare-dns.com/dns-query?name=example.com&type=A`
  - 需要 `Accept: application/dns-json`

- **标准 wireformat（更通用）**
  - `https://cloudflare-dns.com/dns-query`
  - `Accept: application/dns-message`

本章示例默认用 JSON API。

---

## 5. 什么时候该用 DoH（以及什么时候不该）

适合：
- 你怀疑 DNS 被污染/劫持，想用“可信递归解析器”验证真实结果。
- 你在公共网络里希望更少暴露 DNS 查询内容。

不适合/需谨慎：
- 企业/校园网络需要统一 DNS 策略（审计、内网域名解析、分流）。
- 你依赖本地 DNS 的“分地域/分运营商”策略，DoH 可能改变出口与结果。

一个实用原则：
- DoH 是“更强的传输层保护”，但也可能改变你的解析路径，排错时要把这一点考虑进去。

---

## 6. 排错思路：用 DoH 判断“权威/缓存/网络劫持”

当你遇到“我这里解析不对，但别人那里对”的情况：

1) 用本地默认 DNS 查询一次（nslookup/Resolve-DnsName）
2) 用 Cloudflare DoH 查询一次（本章脚本）

可能出现的结论：
- **本地 DNS ≠ DoH**：
  - 可能是本地网络 DNS 劫持/污染
  - 或者本地递归解析器缓存不同（TTL）
- **两者一致但仍打不开**：
  - 更像是网站链路/源站/代理配置问题，而不是 DNS

---

## 7. 代码示范：用 Node 发起 DoH 查询

见示例脚本：
- `examples/doh-query.js`

示例：
```bash
node .\2-dns-domain\2.6-dns-over-https\examples\doh-query.js example.com A
node .\2-dns-domain\2.6-dns-over-https\examples\doh-query.js example.com AAAA
node .\2-dns-domain\2.6-dns-over-https\examples\doh-query.js example.com TXT
```

---

## 流程图与可视化 (Visual Diagrams)

## 1. 传统 DNS 查询链路（UDP/53）

```mermaid
sequenceDiagram
    participant App as 🧩 应用/系统
    participant Resolver as 🔄 递归解析器(ISP/公共DNS)
    participant Auth as 🟢 权威DNS

    App->>Resolver: UDP/53 查询 example.com A
    Resolver->>Auth: 向权威查询
    Auth-->>Resolver: 返回 A 记录
    Resolver-->>App: 返回结果(可缓存)
```

---

## 2. DoH 查询链路（HTTPS/443）

```mermaid
sequenceDiagram
    participant App as 🧩 应用/脚本
    participant DoH as 🔒 DoH 服务器(HTTPS/443)
    participant Auth as 🟢 权威DNS

    App->>DoH: HTTPS GET/POST (DNS over HTTPS)
    DoH->>Auth: 查询权威(内部)
    Auth-->>DoH: 返回记录
    DoH-->>App: HTTPS 返回结果(JSON或dns-message)
```

---

## 3. DoH 作为排错对照组

```mermaid
flowchart TB
    Problem["现象: 你这里解析不对/打不开"] --> Local["本地DNS查询(nslookup)"]
    Problem --> DoHq["DoH查询(可信递归)"]

    Local --> Compare{结果一致?}
    DoHq --> Compare

    Compare -- 否 --> Suspicious["疑似: 缓存差异/地域策略/网络DNS干预"]
    Compare -- 是 --> NotDNS["更可能不是DNS问题\n转查源站/代理/HTTPS链路"]
```

---

## 8. 总结

- DoH = DNS 查询走 HTTPS（443），提升传输层隐私与抗干预能力。
- 它不等于“绝对安全”：
  - 仍要信任递归解析器本身
  - 仍可能被错误配置或策略冲突影响
- 排错时，DoH 是一个非常好用的“对照组”，用来判断问题在 DNS 还是在业务链路。
