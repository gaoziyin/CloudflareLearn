# 4.11 练习：Post-Quantum / Hybrid

## 一、概念题

1) 用一句话解释什么是 “Harvest now, decrypt later”。

2) 为什么 Hybrid（混合密钥交换）在工程落地上很常见？至少说出 2 点原因。

3) 量子威胁对下面两类算法的影响有什么不同？

- 公钥密钥交换（如 ECDH/RSA 相关）
- 对称加密/哈希（如 AES/SHA-256）

---

## 二、动手题：跑脚本读输出

运行：

```bash
node .\4-security\4.11-post-quantum\examples\hybrid-session-key-demo.js
```

回答：

1) 为什么 `ecdhSecret(client)` 和 `ecdhSecret(server)` 必须相等？它代表了什么？

2) 脚本里 `pqcSecret` 是怎么来的？为什么 README 强调它只是“模拟”？

3) 如果把 `pqcSecret` 改成全 0（或固定值），对最终 `sessionKey` 的安全性意味着什么？（从“是否还依赖另一条密钥交换”的角度回答即可）

---

## 三、开放题：迁移检查清单

假设你在一个 Web 产品里要评估 PQC/Hybrid 的迁移，你会怎么做？写一个最小检查清单（5~8 条）。

建议包含：

- 哪些数据需要长期保密
- 客户端兼容
- 性能/握手耗时
- 观测指标与灰度
- 回滚策略
