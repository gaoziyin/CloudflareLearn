# 3.5 压缩与传输优化（Brotli/Gzip：让同样的内容传更少字节）

> 🎯 **学习目标**：理解 HTTP 压缩的工作原理（`Accept-Encoding` ↔ `Content-Encoding`），知道 Brotli/Gzip 的差异与适用场景；能用响应头快速判断“有没有压缩、压缩是否被缓存正确”，并能在 Cloudflare 上理解压缩与缓存/HTML/静态资源的关系。

---

## 📚 目录

1. [一句话理解“压缩”](#1-一句话理解压缩)
2. [技术原理：协商与返回（Accept-Encoding / Content-Encoding）](#2-技术原理协商与返回accept-encoding--content-encoding)
3. [Brotli vs Gzip：差别与取舍](#3-brotli-vs-gzip差别与取舍)
4. [Cloudflare 场景：压缩在哪里发生](#4-cloudflare-场景压缩在哪里发生)
5. [缓存与正确性：为什么常见到 Vary: Accept-Encoding](#5-缓存与正确性为什么常见到-vary-accept-encoding)
6. [排错：为什么没压缩/为什么体积没变小/为什么命中率变差](#6-排错为什么没压缩为什么体积没变小为什么命中率变差)
7. [总结](#7-总结)

---

## 1. 一句话理解“压缩”

**压缩 = 在不改变语义的前提下，让网络上传输的字节数变少。**

适用对象通常是：
- HTML / CSS / JS / JSON / SVG 等文本类资源（收益明显）

不太适合/收益很小的：
- 已经压得很紧的二进制（JPEG/PNG/WebP/AVIF、视频等）

---

## 2. 技术原理：协商与返回（Accept-Encoding / Content-Encoding）

浏览器请求时会声明它支持的压缩算法：
- `Accept-Encoding: br, gzip, deflate`

服务器/CDN 选择一种并返回：
- `Content-Encoding: br`（表示响应体是 Brotli 压缩的）

你要记住两点：
- **请求头是“我会什么”**（Accept-Encoding）
- **响应头是“我给你什么”**（Content-Encoding）

---

## 3. Brotli vs Gzip：差别与取舍

简单结论（实操足够用）：
- **Brotli（br）**：通常压缩比更好（更省流量），但压缩更“费 CPU”
- **Gzip（gzip）**：兼容更广、实现成熟

常见策略：
- 浏览器支持 br 就优先 br
- 否则回退 gzip

---

## 4. Cloudflare 场景：压缩在哪里发生

在 Cloudflare 场景里，你可以把链路理解为：
- 客户端请求 → Cloudflare 边缘 →（缓存命中就直接返回）→（未命中就回源）

压缩可能发生在：
- 源站直接返回压缩内容（源站负责）
- 或 Cloudflare 边缘对可压缩内容做压缩（边缘负责，取决于配置/产品能力）

学习建议：
- 先学会“看结果”（头部与字节数），再纠结“到底谁做的”。

---

## 5. 缓存与正确性：为什么常见到 Vary: Accept-Encoding

如果同一个 URL 会因为不同 `Accept-Encoding` 返回不同的压缩版本，那么缓存需要区分这些版本。

因此你经常会看到：
- `Vary: Accept-Encoding`

它的含义是：
- **缓存时要把 Accept-Encoding 作为区分维度**，避免把 br 版本发给只支持 gzip 的客户端。

注意：
- 这会让缓存“版本数”增加（影响命中率），但通常是正确性必须付出的代价。

---

## 6. 排错：为什么没压缩/为什么体积没变小/为什么命中率变差

### 6.1 为什么没压缩？

按顺序查：
1) 请求是否带 `Accept-Encoding`（脚本/某些客户端可能没有）
2) 响应是否有 `Content-Encoding`
3) 资源类型是否适合压缩（图片通常不压缩或收益极小）

### 6.2 为什么体积没变小？

常见原因：
- 资源本来就很小（几十字节~几百字节）
- 资源已 minify/已是二进制
- 你比较的是 `Content-Length`（可能是压缩后长度） vs 未压缩长度（概念混淆）

实操建议：
- 用“实际下载字节数”对比（脚本会统计）。

### 6.3 为什么命中率变差？

常见原因：
- `Vary: Accept-Encoding` 让缓存拆成多版本

应对思路：
- 这是正常现象；重点是“正确性”优先。

---

## 流程图与可视化 (Visual Diagrams)

## 1. 压缩协商流程（Accept-Encoding → Content-Encoding）

```mermaid
sequenceDiagram
    participant B as Browser
    participant CF as Cloudflare/Origin

    B->>CF: GET /app.js\nAccept-Encoding: br, gzip
    alt 支持 br
        CF-->>B: 200 Content-Encoding: br
    else 仅支持 gzip
        CF-->>B: 200 Content-Encoding: gzip
    else 都不支持
        CF-->>B: 200 (no Content-Encoding)
    end
```

---

## 2. 缓存正确性：Vary 拆分版本

```mermaid
flowchart LR
    R1["同一 URL\n/app.js"] --> V{Accept-Encoding?}
    V -- br --> C1["缓存版本: br"]
    V -- gzip --> C2["缓存版本: gzip"]
    V -- identity --> C3["缓存版本: 未压缩"]

    Note["Vary: Accept-Encoding\n= 缓存按编码拆分\n正确性优先"]
    style Note fill:#f3f4f6,stroke:#333
```

---

## 7. 总结

- 压缩的目标：减少传输字节数，最适合文本资源。
- 核心头：`Accept-Encoding`（请求）与 `Content-Encoding`（响应）。
- `Vary: Accept-Encoding` 常见且通常是必须的正确性保障。

本章脚本：`examples/compression-inspector.js`（对比不同 Accept-Encoding 下的响应编码与下载字节数）。
