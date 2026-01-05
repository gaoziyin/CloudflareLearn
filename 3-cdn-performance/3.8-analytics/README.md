# 3.8 缓存刷新与再验证（Purge / TTL / ETag / 304：让“更新”可控）

> 🎯 **学习目标**：搞懂缓存为什么“更新不及时”，并掌握三种最常见的更新手段：
> 1) 等 TTL 过期；2) 主动 Purge；3) 再验证（Revalidation：ETag/Last-Modified → 304）。

---

## 📚 目录

1. [一句话理解“缓存更新”](#1-一句话理解缓存更新)
2. [三种更新路径：TTL、Purge、再验证](#2-三种更新路径ttlpurge再验证)
3. [技术原理：ETag / Last-Modified / 304 是怎么工作的](#3-技术原理etag--last-modified--304-是怎么工作的)
4. [Cloudflare 场景：你会遇到的真实现象](#4-cloudflare-场景你会遇到的真实现象)
5. [最佳实践：版本化是王道](#5-最佳实践版本化是王道)
6. [排错：为什么 Purge 了还是旧的](#6-排错为什么-purge-了还是旧的)
7. [总结](#7-总结)

---

## 1. 一句话理解“缓存更新”

**缓存更新的难点：缓存是“为了快而记住旧答案”，而更新是“要求立刻忘掉旧答案”。**

所以缓存系统通常提供三类机制：
- 自动忘（TTL）
- 手动忘（Purge）
- 不确定时去问一嘴（再验证 Revalidation）

---

## 2. 三种更新路径：TTL、Purge、再验证

### 2.1 TTL 过期（最简单）

- 优点：不用额外操作
- 缺点：更新不“立即”，要等 TTL

适用：
- 可接受“延迟生效”的内容

### 2.2 Purge（主动清缓存）

- 优点：更新可以“立即”
- 缺点：会造成缓存瞬间失效 → 回源压力上升（短时间内 MISS 多）

适用：
- 发布/上线时需要立刻更新

### 2.3 再验证（Revalidation：304 Not Modified）

直觉：
- 缓存拿不准“我这份是不是最新”时，向源站发一个很轻量的询问
- 源站如果说“没变”，就回 `304`，缓存继续用旧内容（但确认过）

优势：
- 比“直接重新下载完整内容”省很多流量
- 更新更敏捷（不一定要等 TTL 完全过期）

---

## 3. 技术原理：ETag / Last-Modified / 304 是怎么工作的

### 3.1 ETag（内容指纹）

- 源站给响应一个 `ETag: "..."`
- 下次客户端/缓存带 `If-None-Match: "..."`
- 如果内容没变，源站返回 `304 Not Modified`（通常不带 body）

### 3.2 Last-Modified（最后修改时间）

- 源站给响应一个 `Last-Modified: ...`
- 下次带 `If-Modified-Since: ...`
- 没变则返回 `304`

### 3.3 304 的关键价值

- 304 让“确认更新”几乎不需要重新下载内容
- 对大资源（HTML、JS bundle）特别划算

---

## 4. Cloudflare 场景：你会遇到的真实现象

你常见到的现象：
- “我改了文件，但用户还看到旧的”

可能原因（从高频到低频）：
- 你给静态资源设置了长 TTL，且 URL 没变（没有版本化）
- 浏览器缓存（你以为是 CDN 没更新，其实是浏览器没刷新）
- CDN/边缘缓存还没过期（TTL 未到）
- 资源在不同缓存层（浏览器/CDN/上游）行为不同

所以：
- 排障要看响应头（cf-cache-status/age/cache-control/etag/last-modified）

---

## 5. 最佳实践：版本化是王道

如果你只记住一个“永不过时的最佳实践”：

- **静态资源用版本化 URL**（文件名 hash 或 query 版本）

例如：
- `/app.abc123.js`（推荐）
- `/app.js?v=abc123`

好处：
- 你可以放心把 TTL 设很长
- 更新时只要换版本号，天然绕开旧缓存

---

## 6. 排错：为什么 Purge 了还是旧的

按顺序排：
1) 你看的是否是浏览器缓存（无痕/禁用缓存做对照）
2) URL 是否真的一致（有无 www、协议、query）
3) 是否有多个边缘/多层缓存（上游缓存、服务端缓存）
4) 你的“更新”是不是没发布到源站（源站本身没变）

---

## 流程图与可视化 (Visual Diagrams)

## 1. 三种更新路径（简化）

```mermaid
flowchart TB
    A["用户请求资源"] --> C{缓存里有吗?}
    C -- 否 --> O1["MISS: 回源获取并写缓存"]
    C -- 是 --> V{是否需要更新?}

    V -- TTL 过期 --> O2["回源获取新内容"]
    V -- Purge 主动清理 --> O3["缓存被删除\n下一次必然 MISS"]
    V -- 再验证 --> R["带条件请求\nIf-None-Match/If-Modified-Since"]

    R --> S{内容变了吗?}
    S -- 没变 --> N304["304 Not Modified\n继续用缓存"]
    S -- 变了 --> N200["200 + 新内容\n更新缓存"]
```

---

## 2. ETag 再验证（请求/响应）

```mermaid
sequenceDiagram
    participant C as Client/CDN
    participant O as Origin

    C->>O: GET /app.js
    O-->>C: 200 + ETag: "abc"

    C->>O: GET /app.js\nIf-None-Match: "abc"
    alt 未修改
        O-->>C: 304 Not Modified
    else 已修改
        O-->>C: 200 + ETag: "def" + (new body)
    end
```

---

## 7. 总结

- 更新的三条路：等 TTL、Purge、再验证（304）。
- 最稳的发布策略：版本化 + 长 TTL。
- 排障要靠响应头证据链。

本章脚本：`examples/revalidation-inspector.js`（对同一 URL 发两次请求，第二次携带 If-None-Match/If-Modified-Since 观察 304）。
