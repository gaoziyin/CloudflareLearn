# 3.3 Page Rules 页面规则（匹配、优先级与典型用法）

> 🎯 **学习目标**：理解 Page Rules 的“匹配模型”和“优先级”，会用它实现常见需求：强制 HTTPS、重定向、缓存策略、绕过缓存/安全等；同时能避免最常见的误配导致全站缓存/循环重定向。

---

## 📚 目录

1. [Page Rules 是什么（一句话）](#1-page-rules-是什么一句话)
2. [它的工作方式：URL 匹配 + 按顺序应用](#2-它的工作方式url-匹配--按顺序应用)
3. [匹配规则：通配符 `*` 怎么理解](#3-匹配规则通配符--怎么理解)
4. [优先级：为什么“顺序”比“你以为的”更重要](#4-优先级为什么顺序比你以为的更重要)
5. [最常用的几类设置（你会用就够了）](#5-最常用的几类设置你会用就够了)
6. [典型场景配方（可直接照抄思路）](#6-典型场景配方可直接照抄思路)
7. [排错：重定向循环、缓存异常、规则不生效](#7-排错重定向循环缓存异常规则不生效)
8. [总结](#8-总结)

---

## 1. Page Rules 是什么（一句话）

**Page Rules = 对“匹配到的 URL”应用一组 Cloudflare 行为开关。**

你可以把它理解成“按 URL 分类的策略表”：
- 访问某些路径：强制 HTTPS
- 访问某些路径：做 301/302 重定向
- 访问某些路径：提高/降低缓存、甚至 Cache Everything
- 访问某些路径：关闭性能/安全特性（谨慎）

---

## 2. 它的工作方式：URL 匹配 + 按顺序应用

Page Rules 的核心是两件事：

1) **匹配**：用你配置的 pattern 去匹配请求 URL
2) **应用**：按规则顺序（优先级）应用设置

非常重要的现实：
- 当多个规则都能匹配时，**顺序决定生死**。
- 规则写得再对，顺序不对也可能完全无效。

本章流程图见：`3-cdn-performance/3.3-page-rules/diagrams.md`。

---

## 3. 匹配规则：通配符 `*` 怎么理解

Page Rules 的 URL pattern 常见写法（示例域名）：

- `https://example.com/*`
  - 匹配根域下所有路径
- `*example.com/*`
  - 更宽松：协议/子域都可能匹配（具体以控制台提示为准）
- `https://www.example.com/images/*`
  - 只匹配 images 目录

通配符的直觉：
- `*` 表示“任意字符串（可为空）”

**最常见坑**：
- 你以为匹配的是“路径”，但实际 pattern 里可能包含协议/主机名。
- 你只写了 `example.com/*`，结果没有匹配到 `https://www.example.com/*`。

建议：
- 初学优先写全：`https://www.example.com/*`，更可控。

---

## 4. 优先级：为什么“顺序”比“你以为的”更重要

当同时匹配：
- “更具体的规则”不一定自动赢（取决于产品的优先级模型）。
- 实操上要假设：**靠顺序决定**，把更精确、更关键的放前面。

一个典型错误：
- 你先写了 `https://example.com/*` 做重定向
- 又写了 `https://example.com/api/*` 想绕过

如果顺序反了，就会出现：
- API 请求也被重定向（甚至重定向循环）

经验法则：
- **更精确的 URL 规则放前面**
- **“全站兜底”的规则放最后**

---

## 5. 最常用的几类设置（你会用就够了）

### 5.1 Always Use HTTPS（强制 HTTPS）

用途：
- 把 `http://` 自动引导到 `https://`

提示：
- 强制 HTTPS 一般属于“全站兜底规则”。

### 5.2 Forwarding URL（301/302 重定向）

用途：
- 旧路径迁移到新路径
- `example.com` → `www.example.com`

坑点：
- 最容易造成“循环重定向”，尤其是同时使用多条跳转规则时。

### 5.3 Cache Level / Edge Cache TTL / Browser Cache TTL（缓存相关）

常见场景：
- 静态资源目录缓存更久
- 某些路径不缓存

特别提醒（非常重要）：
- **Cache Everything 很强但很危险**：
  - 可能把原本“动态页面”（带用户态、带 Cookie）也缓存了
  - 造成“用户看到别人的内容”或登录态错乱

所以：
- 只有在你确定该路径是“真正静态”的时候才用 Cache Everything。

### 5.4 Disable Security / Disable Performance（谨慎）

用途：
- 临时排查某些问题

风险：
- 可能降低站点安全与性能；建议只针对小范围路径，且设置好回滚。

---

## 6. 典型场景配方（可直接照抄思路）

### 场景 A：全站强制 HTTPS

- Pattern：`http://example.com/*`（或对 www 同样配置）
- Action：Always Use HTTPS

### 场景 B：根域跳转到 www（SEO 常见）

- Pattern：`https://example.com/*`
- Action：Forwarding URL (301)
- Target：`https://www.example.com/$1`（如果控制台支持捕获组/引用）

> 注意：不同控制台对 `$1` 的支持/写法可能不同；如果不确定，就用最简单的固定跳转先跑通。

### 场景 C：静态资源目录强缓存

- Pattern：`https://www.example.com/assets/*`
- Action：Cache Level = Cache Everything（仅静态）
- Action：Edge Cache TTL = 1 month（示意）

### 场景 D：API 明确不缓存

- Pattern：`https://api.example.com/*` 或 `https://www.example.com/api/*`
- Action：Cache Level = Bypass

---

## 7. 排错：重定向循环、缓存异常、规则不生效

### 7.1 规则不生效

按顺序排：

1) pattern 是否真的匹配请求 URL（协议/子域/路径）
2) 是否有更靠前的规则先命中并覆盖了你期待的行为
3) 是否浏览器缓存了 301（强刷/无痕做对照）

### 7.2 重定向循环

常见原因：
- A 规则把 `example.com` 跳到 `www.example.com`
- B 规则又把 `www.example.com` 跳回 `example.com`

### 7.3 缓存“异常”

常见原因：
- 对动态页面使用了 Cache Everything
- 缓存键里包含 Query 或 `Vary`，导致你以为“同一个资源”其实被拆成很多份

本章提供一个脚本帮助你观察重定向链路与缓存相关响应头：
- `examples/page-rule-inspector.js`

---

## 流程图与可视化 (Visual Diagrams)

## 1. Page Rules 评估流程（简化模型）

```mermaid
flowchart TB
    Req["请求 URL 进入 Cloudflare"] --> Match["按顺序检查 Page Rules"]
    Match --> Hit{某条规则匹配?}
    Hit -- 否 --> Default["使用默认行为/其他规则体系"]
    Hit -- 是 --> Apply["应用该规则的设置\n(HTTPS/重定向/缓存/安全...)" ]
    Apply --> Resp["返回响应"]
```

---

## 2. 规则顺序的重要性（示意）

```mermaid
flowchart LR
    R1["规则1: https://example.com/*\n(全站兜底)"] --> R2["规则2: https://example.com/api/*\n(更精确)"]
    Note1["正确做法:\n更精确的放前面"]

    style Note1 fill:#f3f4f6,stroke:#333
```

---

## 3. 重定向循环的典型形成方式

```mermaid
sequenceDiagram
    participant B as 🌐 浏览器
    participant CF as 🟠 Cloudflare

    B->>CF: GET https://example.com/
    CF-->>B: 301 -> https://www.example.com/
    B->>CF: GET https://www.example.com/
    CF-->>B: 301 -> https://example.com/
    Note over B,CF: 循环直到浏览器报错
```

---

## 8. 总结

- Page Rules 的关键：**pattern 匹配正确 + 顺序正确**。
- 最常用三件套：强制 HTTPS、301/302 跳转、路径级缓存策略。
- Cache Everything 谨慎用；动态内容缓存风险很高。
- 排错优先：检查匹配、检查顺序、检查浏览器 301 缓存。

下一章（3.4）会更深入地讲图片优化/压缩等性能手段，和缓存策略如何配合。
