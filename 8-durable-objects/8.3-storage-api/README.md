# 8.3 状态持久化与存储 API

Durable Objects 的核心优势在于 `state.storage`。它提供了一个基于键值对的、强一致性的事务性存储系统。

## 1. 存储特性

*   **强一致性**: 你写入数据后，后续的读取一定能读到最新的数据。没有“最终一致性”的延迟。
*   **内存缓存**: DO 会自动在内存中缓存最近读取的数据，因此读取速度非常快（接近内存访问速度）。
*   **事务性**: 所有的读写操作默认都是原子的。如果通过 `storage.transaction()` 执行多个操作，要么全成功，要么全失败。

## 2. 常用 API 方法

所有方法都是异步的（返回 Promise），需要使用 `await`。

### 写入数据 `put`
```javascript
// 写入单个键值对
await this.storage.put("key", "value");

// 批量写入 (更高效)
await this.storage.put({
    "user:1": { name: "Alice", score: 100 },
    "user:2": { name: "Bob", score: 200 }
});
```
*   值可以是任何可序列化的 JSON 对象（字符串、数字、对象、数组）。

### 读取数据 `get`
```javascript
// 读取单个
let value = await this.storage.get("key");

// 读取多个 (返回一个 Map)
let values = await this.storage.get(["user:1", "user:2"]);
console.log(values.get("user:1").name); // Alice
```

### 删除数据 `delete`
```javascript
await this.storage.delete("key");
await this.storage.delete(["key1", "key2"]); // 批量删除
```

### 列出数据 `list`
这是最强大的功能之一，支持前缀搜索和排序。
```javascript
// 获取所有以 "user:" 开头的键
let users = await this.storage.list({ prefix: "user:" });

// 遍历结果
for (let [key, value] of users) {
    console.log(key, value);
}

// 分页、限制数量、反向排序
let recentLogs = await this.storage.list({
    start: "log:2024-01-01",
    end: "log:2024-01-02",
    limit: 10,
    reverse: true
});
```

## 3. 并发模型 (Input Gates)

Cloudflare 使用一种称为 **Input Gates** 的机制来保证数据安全，而无需显式锁。

*   当你的 DO 代码中没有 `await` 时，它是同步执行的，独占访问。
*   当你调用 `await` (例如 `await fetch(...)`) 时，DO 会暂停当前执行。
*   **但是在等待期间，DO 不会接受新的请求修改 state** (除非你显式允许)。
*   这防止了传统的“竞态条件” (Race Conditions)。

## 4. 示例：待办事项列表

我们将创建一个简单的 Todo List 后端。

```javascript
// 添加任务
async addTask(task) {
    const id = crypto.randomUUID();
    // 使用前缀 "task:" 方便后续 list 查询
    await this.storage.put(`task:${id}`, { ...task, id, done: false });
    return id;
}

// 获取所有任务
async getTasks() {
    const map = await this.storage.list({ prefix: "task:" });
    return Array.from(map.values());
}
```

---

[下一节: 8.4 WebSocket 实时通信](../8.4-websocket-realtime/)
