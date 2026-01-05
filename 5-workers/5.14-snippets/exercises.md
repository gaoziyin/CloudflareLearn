# 5.14 练习：Snippets

## 练习 1：实现更严格的路径匹配

要求：
- 只有当路径以 `/api/` 开头时，才注入请求头 `x-internal-auth`。
- 其他路径不注入。

---

## 练习 2：实现“按 UA 拦截”

要求：
- 若 `user-agent` 包含 `BadBot`，直接返回 403 JSON：
  - `code: "BOT_BLOCK"`
  - `error: "blocked"`

---

## 练习 3：统一添加安全响应头

要求：
- 在 `onResponse` 里加上：
  - `x-content-type-options: nosniff`
  - `referrer-policy: no-referrer`

---

## 练习 4：实现“重定向”

要求：
- 访问 `/docs` 时返回 302，跳转到 `/docs/index.html`。

---

## 练习 5：思考题

- 为什么 Snippet 的逻辑要尽量纯粹、可预测？
- 你会如何设计“回滚”？（提示：把变更范围做小、加标记头、灰度）
