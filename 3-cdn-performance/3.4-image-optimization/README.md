# 3.4 图片优化（Image Optimization：更小、更快、但不变“丑”）

> 🎯 **学习目标**：理解图片为什么拖慢网站、优化的三大杠杆（格式/尺寸/压缩），并掌握 Cloudflare 上常见的图片优化能力（自动格式、压缩、按设备自适应、缓存配合）。

---

## 📚 目录

1. [图片性能的本质：字节数 + 往返次数](#1-图片性能的本质字节数--往返次数)
2. [三大杠杆：格式、尺寸、压缩](#2-三大杠杆格式尺寸压缩)
3. [浏览器是怎么“协商格式”的（Accept）](#3-浏览器是怎么协商格式的accept)
4. [Cloudflare 上常见的图片优化能力（思路版）](#4-cloudflare-上常见的图片优化能力思路版)
5. [缓存怎么配合：命中率与正确性](#5-缓存怎么配合命中率与正确性)
6. [常见坑与排错：为什么没变小/为什么变糊/为什么没命中](#6-常见坑与排错为什么没变小为什么变糊为什么没命中)
7. [总结](#7-总结)

---

## 1. 图片性能的本质：字节数 + 往返次数

页面慢，图片经常是头号嫌疑犯，因为：
- 图片通常是页面里“最大的资源”（KB/MB 级别）
- 同时图片数量可能很多（请求数多）

你要记住一个简单结论：
- **让图片更快，本质是让“传输的总字节数”更小，并尽可能让缓存命中。**

---

## 2. 三大杠杆：格式、尺寸、压缩

### 2.1 格式（Format）：最强杠杆

常见格式大致（从“节省字节”角度）：
- **AVIF / WebP**：通常比 JPEG/PNG 更省
- **JPEG**：照片类常用
- **PNG**：需要无损/透明，但字节往往更大
- **SVG**：矢量图（logo/图标）非常适合，通常很小

关键点：
- 能用现代格式（WebP/AVIF）就尽量用，但要考虑兼容性。

### 2.2 尺寸（Resize）：最容易被忽略

最大坑：
- 页面上展示 400×300 的图片，却下载了 4000×3000。

经验法：
- **按展示尺寸生成图片**，或者用响应式图片（不同屏幕下给不同尺寸）。

### 2.3 压缩（Quality）：最“看不见”的优化

两类压缩：
- 有损（JPEG/WebP/AVIF 的质量参数）：大幅减少体积，肉眼可能无感
- 无损（PNG 等）：体积减少有限

经验法：
- 优先让图片“看起来一样”，而不是追求“像素级完全一致”。

---

## 3. 浏览器是怎么“协商格式”的（Accept）

浏览器发请求时会带 `Accept` 头，告诉服务器它支持哪些格式，例如：
- `Accept: image/avif,image/webp,image/*,*/*`

服务器/边缘可以据此返回：
- 支持 AVIF → 返回 AVIF
- 不支持 → 回退 WebP / JPEG

一个重要细节：
- 如果响应会根据 `Accept` 变化，那么响应头通常需要带 `Vary: Accept`
- 否则缓存可能把“AVIF 版本”错给不支持 AVIF 的客户端（兼容性问题）

本章配套脚本会模拟不同 `Accept` 来对比 `content-type` 和下载字节数。

---

## 4. Cloudflare 上常见的图片优化能力（思路版）

不同套餐/产品线 UI 可能略有变化，这里强调“能力模型”：

1) **自动压缩（例如 Polish 思路）**
- 在边缘对图片做有损/无损压缩

2) **自动选择格式（例如 WebP/AVIF 思路）**
- 根据浏览器能力返回更省的格式

3) **按设备自适应（例如 Image Resizing / Images 思路）**
- 根据请求参数/规则，返回更合适的尺寸

4) **懒加载/按需加载（更多是前端配合）**
- 让首屏更快：先加载关键图，再加载非关键图

你可以把 Cloudflare 的价值理解为：
- **把“图片处理”从源站挪到边缘**，减少源站压力并提高一致性。

---

## 5. 缓存怎么配合：命中率与正确性

图片优化几乎一定要配合缓存，否则：
- 每次都要重新处理/重新传输

关键原则：
- 静态图片建议长缓存（Edge TTL）
- 版本化（文件名 hash 或 query 版本）是长缓存的安全前提

注意点：
- 如果你启用了“按 Accept 返回不同格式”，要关注 `Vary: Accept`
- 如果你按不同尺寸返回不同内容，缓存键必须包含尺寸维度（通常是路径/参数）

---

## 6. 常见坑与排错：为什么没变小/为什么变糊/为什么没命中

### 6.1 为什么没变小？

排查顺序：
1) 看 `content-type`：有没有变成 WebP/AVIF？
2) 看 `content-length`（或实际下载字节）：是否真的变小？
3) 看 `cache-control` / `cf-cache-status`：是不是每次都 MISS？

### 6.2 为什么变糊/有锯齿？

常见原因：
- 质量参数过低
- 缩放策略不合适（先压缩再放大）

经验：
- 优先按正确尺寸生成，再适度压缩

### 6.3 为什么没命中缓存？

常见原因：
- URL 每次都不同（带随机 query）
- `Vary` 导致拆分过多版本

---

## 流程图与可视化 (Visual Diagrams)

## 1. 图片优化的总体链路

```mermaid
flowchart TB
    B["浏览器请求图片"] --> H["携带 Accept\n(支持的格式列表)"]
    H --> CF["Cloudflare 边缘"]
    CF --> C{边缘缓存命中?}
    C -- 是 --> HIT["直接返回(可能是 WebP/AVIF)"]
    C -- 否 --> O["回源拿原图"]
    O --> OPT["边缘优化\n(压缩/转码/缩放)"]
    OPT --> STORE["写入边缘缓存"]
    STORE --> RESP["返回给浏览器"]
```

---

## 2. 格式协商（Accept → content-type）

```mermaid
sequenceDiagram
    participant B as Browser
    participant CF as Cloudflare

    B->>CF: GET /img/photo.jpg\nAccept: image/avif,image/webp,image/*
    alt 支持 AVIF
        CF-->>B: 200 content-type: image/avif\nvary: accept
    else 不支持 AVIF 但支持 WebP
        CF-->>B: 200 content-type: image/webp\nvary: accept
    else 都不支持
        CF-->>B: 200 content-type: image/jpeg
    end
```

---

## 3. 缓存正确性：为什么需要 Vary

```mermaid
flowchart LR
    A["请求1: Accept=avif"] --> K1["缓存版本A"]
    B["请求2: Accept=jpeg"] --> K2["缓存版本B"]

    Note["若响应会随 Accept 变化\n应使用 Vary: Accept\n避免错给不兼容客户端"]
    style Note fill:#f3f4f6,stroke:#333
```

---

## 7. 总结

- 图片优化的三大杠杆：**格式** > **尺寸** > **压缩**。
- 现代浏览器可通过 `Accept` 协商 WebP/AVIF；缓存要注意 `Vary: Accept`。
- Cloudflare 能把图片处理前移到边缘，但要和缓存策略配合。

本章脚本：`examples/image-opt-inspector.js`（对比不同 Accept 下的响应类型与字节数）。
