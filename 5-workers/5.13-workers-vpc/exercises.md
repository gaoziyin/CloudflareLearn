# 5.13 练习：Workers VPC（用策略思维写安全私网访问）

> 这些练习围绕一个核心：让 Worker 只能访问“你允许的私网资源”，并且可审计。

## 练习 1：实现路径级别 allowlist

要求：
- 只允许访问私有上游的：
  - `/internal/health`
  - `/internal/profile`
- 访问其他路径（如 `/internal/admin`）一律拒绝（返回 403 + `POLICY_DENY`）

---

## 练习 2：实现方法限制

要求：
- 私网访问只允许 `GET`
- 若客户端通过 Worker 发起 `POST`，直接拒绝

---

## 练习 3：把策略拒绝写进结构化日志

要求：
- 输出 JSON 日志，包含：
  - `event: "vpc_deny"`
  - `targetUrl`
  - `reason`

提示：不要输出 token。

---

## 练习 4：实现“服务名到上游地址”的映射（模拟服务发现）

要求：
- 客户端请求 `/api/private?service=profile&path=/internal/profile`
- Worker 根据 `service` 选择对应的 upstream base（本地用 Map 模拟即可）

---

## 练习 5：思考题

- 为什么“把内网服务直接暴露到公网 + WAF”往往不如“私网保持私有 + 边缘网关访问”？
- 如果 Worker 被攻击者控制，哪些策略可以降低横向移动风险？
