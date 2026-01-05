# 8.6 事务与强一致性

Durable Objects 的另一个强大特性是**ACID 事务**支持。

## 1. 强一致性 (Strong Consistency)

与通过最终一致性模型运行的 D1 不同（D1 目前是 Read Replication），Durable Objects 的存储在实例内部是**立即一致**的。

*   当你 `put` 一个值后，下一行代码 `get` 它，绝对能拿到最新的值。
*   不存在“同步延迟”。

## 2. 事务模型 (Transaction)

DO 的 `state.storage.transaction(callback)` 允许你将多个读写操作捆绑在一起。

```javascript
await this.storage.transaction(async (txn) => {
    // 1. 读取余额
    let balance = await txn.get("balance");
    
    // 2. 扣款
    if (balance >= 10) {
        await txn.put("balance", balance - 10);
        await txn.put("log", "Purchased item");
    } else {
        throw new Error("Insufficient funds"); // 自动回滚
    }
});
```
*   **原子性**: 要么全部执行，要么因为报错全部撤销。
*   **隔离性**: 在事务执行期间，没有其他请求可以修改这些数据。

## 3. Input Gates (输入门)

Cloudflare 使用一种独特的机制来保证单线程下的并发安全。

*   **问题**: JavaScript 是单线程的，但如果你 `await fetch()`，线程就会挂起去等待网络 IO。这时候如果有新的请求进来怎么办？
*   **Input Gates**: DO 默认会**暂停**接收新的请求，直到当前的 `await` 返回并完成执行。
    *   这保证了在一段代码执行期间，状态不会莫名其妙被改变。
    *   但这会阻塞性能。
*   **优化**: 如果你确定在 `await` 期间可以安全处理其他请求，可以使用 `storage.get/put` 的并发特性，或者手动配置 Gates。

## 4. 总结

DO 的事务模型非常适合处理金融数据、库存扣减等对一致性要求极高的场景。你不需要配置复杂的数据库锁，因为 DO 的**单线程 + 事务 API** 天生就是安全的。

---

[下一节: 8.7 SQLite 内置数据库](../8.7-sqlite/)
