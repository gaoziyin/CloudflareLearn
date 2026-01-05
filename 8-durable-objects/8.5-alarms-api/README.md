# 8.5 Alarms API 定时器

Durable Objects 允许你设置**闹钟 (Alarms)**，在未来的某个时间点唤醒 DO 实例执行代码。

## 1. 用途
*   **清理任务**: 例如 1 小时后删除过期的游戏房间。
*   **重试机制**: 操作失败后，设置 5 秒后重试。
*   **批处理**: 收集一堆数据，每 10 分钟写入一次数据库。

## 2. API 方法

### 设置闹钟
```javascript
// 设置一个具体的时间戳 (毫秒)
// 如果已经有闹钟，会被新的覆盖
await this.state.storage.setAlarm(Date.now() + 10 * 1000); // 10秒后
```

### 删除闹钟
```javascript
await this.state.storage.deleteAlarm();
```

### 获取当前闹钟
```javascript
let currentAlarm = await this.state.storage.getAlarm();
```

### 处理闹钟
你需要实现 `alarm()` 方法。
```javascript
export class MyDO {
    // ...
    async alarm() {
        console.log("Alarm triggered!");
        // 执行清理工作...
        
        // 也可以在这里设置下一个闹钟，形成循环任务
        // await this.state.storage.setAlarm(Date.now() + 60 * 1000);
    }
}
```

## 3. 注意事项
*   每个 DO 实例同一时间只能有一个活跃的 Alarm。
*   Alarm 即使在 DO 被销毁或服务器重启后依然有效（它被持久化存储了）。
*   Alarm 触发时，不计入 Worker 的请求配额，但会计入 CPU 时间。

---

[下一节: 8.6 事务与强一致性](../8.6-transactions/)
