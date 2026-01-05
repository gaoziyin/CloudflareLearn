# 4.9 练习：API 安全防护

## 一、选择题（单选）

1) API 相比网页更容易被滥用的核心原因更接近：
- A. API 只能走 HTTP/1.1
- B. API 更稳定、更适合自动化规模调用
- C. API 一定没有鉴权
- D. API 一定比网页慢

2) AuthN 与 AuthZ 的关系正确的是：
- A. AuthN=你能干什么，AuthZ=你是谁
- B. AuthN=你是谁，AuthZ=你能干什么
- C. 两者完全一样
- D. 两者只在浏览器里存在

3) 防重放常见的组合是：
- A. 只检查 User-Agent
- B. timestamp + nonce + signature
- C. 只开 gzip
- D. 只做缓存

答案：1-B；2-B；3-B

---

## 二、实践题

### 练习 1：运行签名请求演示脚本

运行：

```bash
node .\4-security\4.9-api-security\examples\signed-request-demo.js
```

回答：

- 哪些场景会被拒绝？拒绝原因分别是什么？
- 为什么“篡改 body”会导致签名失败？

### 练习 2：为 `/api/orders` 设计一套防护策略（文字即可）

要求：

- 需要登录/Token
- 防止重放与批量刷单
- 对异常输入（超大 body、缺字段）拒绝

写出：

- AuthN 方案（token / key / 签名）
- AuthZ 粒度（角色/资源）
- 输入验证规则（Content-Type/大小/schema）
- 速率限制维度（user/key/ip + path）
- 证据链（request id + 拒绝原因分类）

### 练习 3：排错题：为什么 401/403/429？

给出一个排错流程（≤ 8 步），要求能区分：

- 401：缺失/无效身份
- 403：权限不足或签名不匹配
- 429：频率超限

### 练习 4：最小权限

假设你有三种 token：

- A：只能读订单
- B：只能创建订单
- C：管理员（读写）

请写出你会如何设计权限映射（文字即可），并说明为什么这样更安全。
