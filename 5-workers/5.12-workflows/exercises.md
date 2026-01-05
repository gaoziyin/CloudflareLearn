# 5.12 练习：Workflows

> 目标：把“可恢复的多步骤流程”写得更像生产系统。

## 练习 1：给每个 step 加 idempotency key

要求：
- 生成 `idempotencyKey = instanceId + stepName`
- 在 `reserveInventory` 和 `sendNotification` 中打印该 key
- 模拟“同一步重试”时，输出应一致

---

## 练习 2：实现指数退避 + 抖动（jitter）

当前示例可能只做固定延迟。

要求：
- 重试等待时间按：`baseMs * 2^attempt` 增长
- 加一点随机抖动（例如 0~100ms）

---

## 练习 3：增加一个“等待人工审批”的 step

要求：
- Step2.5：waitApproval
- 本地模拟：
  - 如果 `order.total > 1000`，进入 `WAITING_APPROVAL` 状态并暂停
  - 提供一个 CLI 命令或在代码里模拟“批准”后 resume

---

## 练习 4：实现取消（cancel）

要求：
- 支持把 workflow 标记为 `CANCELED`
- 被取消后 resume 不再继续跑后续步骤

---

## 练习 5：思考题

- 为什么工作流每一步都要幂等？
- 你会把哪些信息写进 workflow state 以便排障？
