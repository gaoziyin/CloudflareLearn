# 3.1 CDN 工作原理（从“为什么要 CDN”到“缓存命中”）

> 🎯 **学习目标**：理解 CDN 的本质（就近分发 + 缓存），掌握“请求如何走、缓存如何决定、为什么会 MISS/EXPIRED/BYPASS”，并能通过响应头快速判断 CDN 是否在工作。

---

## 📚 目录

1. [CDN 到底是什么（一句话）](#1-cdn-到底是什么一句话)
2. [请求链路：用户 → 边缘 → 源站](#2-请求链路用户--边缘--源站)
3. [缓存命中（HIT）是怎么发生的](#3-缓存命中hit是怎么发生的)
4. [缓存键（Cache Key）：CDN 眼里“同一个资源”怎么定义](#4-缓存键cache-keycdn-眼里同一个资源怎么定义)
5. [TTL 与缓存策略：Cache-Control/Expires 的作用](#5-ttl-与缓存策略cache-controlexpires-的作用)
6. [浏览器缓存 vs CDN 缓存：两层缓存别混了](#6-浏览器缓存-vs-cdn-缓存两层缓存别混了)
7. [Cloudflare 常见缓存状态（CF-Cache-Status）怎么读](#7-cloudflare-常见缓存状态cf-cache-status怎么读)
8. [排错速查：为什么我开了 CDN 还是慢/还是 MISS](#8-排错速查为什么我开了-cdn-还是慢还是-miss)
9. [总结](#9-总结)

---

## 1. CDN 到底是什么（一句话）

**CDN（Content Delivery Network）= 把内容放到离用户更近的边缘节点，并通过缓存减少回源。**

你可以把它理解为：
- “全球很多个离你很近的中转站（Edge）”
- 先问中转站有没有你要的内容；有就直接给（快）
- 没有就去源站拿一次，然后存下来（下次更快）

---

## 2. 请求链路：用户 → 边缘 → 源站

当用户访问 `https://www.example.com/logo.png`：

1) 用户先通过 DNS 得到一个“就近的边缘 IP”（Anycast 常见实现方式）。
2) 请求到达离用户最近/最合适的 CDN 边缘节点。
3) 边缘节点检查缓存：
   - 命中：直接返回
   - 未命中：向源站拉取（回源），再返回

关键点：
- **CDN 不等于“把你的服务器搬到全世界”**。
- 它更多是“把你的内容缓存到全世界”。

---

## 3. 缓存命中（HIT）是怎么发生的

想要 HIT，通常需要满足：

- 资源是可缓存的（静态资源最典型：图片/CSS/JS）
- 缓存键一致（同一个 URL、同一套关键请求属性）
- 缓存未过期（TTL 还有效）

常见导致 MISS 的原因：
- 响应头禁止缓存：`Cache-Control: no-store`/`private`
- 资源带上了每次都变的参数（例如 `?t=1699999999`）
- 源站每次返回不同内容，但没正确设置缓存策略

---

## 4. 缓存键（Cache Key）：CDN 眼里“同一个资源”怎么定义

CDN 判断“是否同一个资源”，靠的是缓存键。

最基础的缓存键通常包含：
- **URL（含路径）**：`/logo.png`
- **Query String（查询参数）**：`?v=123`
- **Host**：`www.example.com`

有时还会受下面因素影响：
- 请求方法（GET/HEAD 通常可缓存，POST 通常不缓存）
- 某些 `Vary` 头（例如按 `Accept-Encoding`、`Accept-Language` 分版本）

直觉：
- 如果你把版本号放在 `?v=xxx`，CDN 会把不同版本当作不同资源缓存。

---

## 5. TTL 与缓存策略：Cache-Control/Expires 的作用

**TTL（Time To Live）** = 这份缓存可以被认为“新鲜”的时间。

常见响应头：

- `Cache-Control: max-age=3600`
  - 表示 3600 秒内可直接用缓存
- `Cache-Control: no-store`
  - 表示不要缓存
- `Expires: <HTTP-date>`
  - 旧式的过期时间，仍可能出现

实践经验：
- 静态资源建议较长 TTL（并配合版本化文件名/参数）。
- 动态接口一般更谨慎（很多场景直接不缓存）。

---

## 6. 浏览器缓存 vs CDN 缓存：两层缓存别混了

你访问一个资源，可能同时被两层缓存影响：

- **浏览器缓存**：你本机（或浏览器）保存的缓存
- **CDN 缓存**：CDN 边缘节点保存的缓存

所以当你“改了内容但没生效”时，要分别判断：
- 是浏览器还在用旧缓存？
- 还是 CDN 还在用旧缓存？

实用方法：
- 观察响应头（`age`、`cf-cache-status` 等）
- 用无痕窗口/强刷/禁用缓存做对照

---

## 7. Cloudflare 常见缓存状态（CF-Cache-Status）怎么读

你在 Cloudflare 代理下常见看到：

- `HIT`：边缘命中缓存
- `MISS`：未命中，回源取并可能写入缓存
- `EXPIRED`：缓存过期，回源取新内容
- `BYPASS`：绕过缓存（规则/头/配置导致）
- `DYNAMIC`：动态内容，通常不缓存

> 不同站点/策略下出现的状态不同；关键是学会“把状态映射到原因”。

本章提供脚本可以直接打印这些头部，见 `examples/cdn-inspector.js`。

---

## 8. 排错速查：为什么我开了 CDN 还是慢/还是 MISS

按顺序排：

1) **是否真的走到了 CDN？**
- 看 `server`/`cf-ray`/`cf-cache-status` 等头

2) **资源是否可缓存？**
- 看 `Cache-Control` 是否允许缓存

3) **缓存键是否稳定？**
- URL、查询参数、是否有 `Vary` 拆分

4) **是否被规则绕过？**
- 某些路径/响应头/认证内容会 BYPASS

5) **回源是否慢？**
- MISS 时一定会回源，源站慢会放大体验问题

---

## 流程图与可视化 (Visual Diagrams)

## 1. CDN 请求链路（命中 vs 未命中）

```mermaid
sequenceDiagram
    participant U as 👤 用户
    participant E as 🌐 CDN 边缘节点(Edge)
    participant O as 🖥️ 源站(Origin)

    U->>E: 请求 /logo.png

    alt 缓存命中(HIT)
        E-->>U: 直接返回缓存内容
    else 缓存未命中(MISS)
        E->>O: 回源获取 /logo.png
        O-->>E: 返回内容 + 缓存头
        E-->>U: 返回内容
        Note over E: 写入边缘缓存
    end
```

---

## 2. 两层缓存：浏览器缓存 vs CDN 缓存

```mermaid
flowchart TB
    User["用户浏览器"] --> BrowserCache["浏览器缓存\n(本机)"]
    BrowserCache -->|未命中| Edge["CDN边缘缓存\n(全网)" ]
    Edge -->|未命中| Origin["源站" ]

    style BrowserCache fill:#f3f4f6,stroke:#333
    style Edge fill:#e5f0ff,stroke:#333
    style Origin fill:#ffe6e6,stroke:#333
```

---

## 3. 缓存键（Cache Key）概念图

```mermaid
flowchart LR
    Req["请求: https://www.example.com/logo.png?v=123"] --> Key["Cache Key\nHost + Path + Query + (Vary...)" ]
    Key --> Cache["Edge Cache 查找" ]
    Cache --> Result{命中?}
    Result -- 是 --> Hit["HIT" ]
    Result -- 否 --> Miss["MISS -> 回源" ]
```

---

## 9. 总结

- CDN 的核心是：**边缘节点 + 缓存**。
- 判断是否生效：先看链路是否走边缘，再看缓存状态。
- 想要高命中：让资源可缓存、缓存键稳定、TTL 合理。
- 排错：用响应头把“现象”快速定位到“原因”。

下一节（3.2）会把缓存策略做成可配置的规则（Cache Rules），并讲如何精确控制哪些内容缓存、缓存多久、缓存键怎么定。
