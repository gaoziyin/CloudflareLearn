# 5.17 Workers 性能优化：让边缘更快、更稳、更省

本章目标：用工程视角掌握 Worker 的性能优化“抓手”，并通过一个本地 benchmark 看到：哪些写法会让 CPU/延迟变差，哪些写法能明显改善。

你将学到：
- 先用观测（5.16）定位，再优化
- 边缘代码的常见瓶颈：CPU、冷启动、上游 RTT、序列化/拷贝、缓存未命中
- 低风险、高收益的优化：
  - 早返回（early return）
  - 缓存（memo / TTL）
  - 复用对象（避免重复 parse / regex 编译 / headers 反复复制）
  - 合理并发（Promise.all）
  - 流式响应（stream）

> 说明：真实 Cloudflare Workers 里还有更多细节（CPU time 限制、cache API、Smart Placement 等）。本章用“可跑的本地模拟”把你最常用的优化手法练熟。

---

## 1. 性能优化的正确顺序

1) **先测量**：没有指标的优化等于猜。
2) **先找最大头**：通常不是某一行代码，而是：
   - 上游慢
   - 缓存没命中
   - 不必要的重复工作
3) **先做低风险改动**：
   - 早返回
   - 缓存
   - 减少拷贝
4) **再考虑结构性改动**：
   - 拆分路由
   - 上游聚合
   - 状态/缓存下沉到 KV/DO

---

## 2. Worker 常见瓶颈（最小理解）

- **上游 RTT**：一次 fetch 往返就是几十到几百 ms，通常比 CPU 贵。
- **CPU 时间**：大量 JSON parse、复杂正则、频繁拷贝会吃 CPU。
- **冷启动/初始化**：把昂贵初始化放在请求里，会导致每次都慢。
- **内存/对象分配**：频繁创建大对象、反复 clone headers，容易拖慢。

---

## 3. 立刻可用的优化清单

### 3.1 早返回（early return）
- 对健康检查、静态响应、明显非法输入，尽快返回。

### 3.2 缓存（memo + TTL）
- 对计算结果、上游结果做短 TTL 缓存。
- 注意：缓存要考虑 key 的维度，避免高基数。

### 3.3 减少重复工作
- 正则预编译（放到模块顶层）
- JSON 只 parse 一次
- headers 不要无意义重复复制

### 3.4 合理并发
- 两个独立上游请求：用 `Promise.all` 并发，整体耗时接近较慢那一个。

---

## 4. 本章示例（本地可跑）

- `examples/optimized-worker.mjs`
  - 两条路径：
    - `/naive`：故意写得“浪费 CPU”
    - `/optimized`：使用缓存/复用/减少拷贝

- `examples/local-bench.mjs`
  - 连续打很多次请求，输出：
    - 平均耗时
    - p50/p95
    - 缓存命中率（从响应里读）

运行：

```bash
node .\5-workers\5.17-optimization\examples\local-bench.mjs
```

---

## 图解：性能优化

### 图 1：一次请求的主要耗时来源

```mermaid
flowchart LR
  REQ[Request] --> EDGE[Worker]
  EDGE --> CPU[CPU work]
  EDGE --> NET[Upstream fetch RTT]
  EDGE --> IO[KV or Storage IO]
  CPU --> OUT[Response]
  NET --> OUT
  IO --> OUT
```

### 图 2：缓存命中与未命中

```mermaid
flowchart TD
  IN[Request] --> KEY[Build cache key]
  KEY --> LOOK[Lookup cache]
  LOOK -->|hit| FAST[Return cached]
  LOOK -->|miss| WORK[Compute or fetch]
  WORK --> SAVE[Save cache]
  SAVE --> OUT[Return]
```

### 图 3：并发聚合（Promise.all）

```mermaid
flowchart LR
  W[Worker] --> A[Task A]
  W --> B[Task B]
  A --> J[Join]
  B --> J
  J --> R[Return]
```

## 5. 小结

- 性能优化的核心：先观测、再优化、优先解决最大头。
- 边缘最常见的收益点：减少不必要的工作 + 缓存 + 合理并发。
- 本章 benchmark 帮你把“写法差异”变成可见的时间差。
