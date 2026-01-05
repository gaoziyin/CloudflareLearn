# 1.2 章节练习题

## 📝 选择题

### 1. 开启两步验证（2FA）时，推荐使用哪种方式？
- [ ] A. 短信验证码
- [x] B. TOTP 验证器应用（如 Google Authenticator）
- [ ] C. 邮箱验证码
- [ ] D. 不需要开启

### 2. API Token 和 API Key 的区别是什么？
- [ ] A. 没有区别
- [x] B. Token 可以限制权限范围，Key 是完全权限
- [ ] C. Key 更安全
- [ ] D. Token 已经废弃

### 3. 创建 API Token 时，应该遵循什么原则？
- [x] A. 最小权限原则，只给需要的权限
- [ ] B. 给全部权限方便使用
- [ ] C. 使用 All zones 范围
- [ ] D. 不设置过期时间

### 4. 控制台的两种视图模式分别是？
- [ ] A. 管理员视图和用户视图
- [x] B. 账户视图和网站视图
- [ ] C. 免费视图和付费视图
- [ ] D. 简化视图和高级视图

### 5. 以下哪个是正确的 Token 存储方式？
- [ ] A. 写在代码里方便使用
- [ ] B. 提交到 Git 仓库备份
- [x] C. 使用环境变量存储
- [ ] D. 截图保存在手机相册

---

## 🔧 实践题

### 练习 1: 完成账户注册与安全设置

按照以下清单完成账户设置：

- [ ] 注册 Cloudflare 账户
- [ ] 验证邮箱
- [ ] 开启两步验证（2FA）
- [ ] 保存备份码到安全位置

### 练习 2: 熟悉控制台导航

找到以下功能的位置，记录导航路径：

| 功能 | 导航路径 |
|:----|:---------|
| 查看账户 API Token | |
| 查看计费信息 | |
| 访问 Workers 管理 | |
| 查看 R2 存储 | |

### 练习 3: 创建 API Token

1. 创建一个只读权限的 API Token
2. 使用以下 PowerShell 命令验证 Token

```powershell
# 设置 Token
$env:CF_TOKEN = "你的Token"

# 验证 Token
$headers = @{ "Authorization" = "Bearer $env:CF_TOKEN" }
Invoke-RestMethod -Uri "https://api.cloudflare.com/client/v4/user/tokens/verify" -Headers $headers
```

记录返回结果：
```
status: _______________
id: _______________
```

### 练习 4: 使用键盘快捷键

尝试以下快捷键并记录作用：

| 快捷键 | 作用 |
|:------|:-----|
| `Cmd/Ctrl + K` | |
| `?` | |

---

## 💡 思考题

1. **为什么建议使用 TOTP 而不是短信验证？** 短信验证有什么安全风险？

2. **API Token 设置 IP 限制有什么好处？** 在什么场景下应该使用？

3. **如果 Token 不小心泄露了，应该怎么办？** 列出处理步骤。

---

## ✅ 答案

<details>
<summary>点击查看选择题答案</summary>

1. B - TOTP 更安全，短信容易被 SIM 卡劫持
2. B - Token 支持细粒度权限控制，Key 是全权限（不推荐）
3. A - 最小权限原则是安全最佳实践
4. B - 账户视图管理所有网站，网站视图管理单个网站
5. C - 环境变量是存储密钥的标准做法

</details>

<details>
<summary>点击查看练习 2 导航路径</summary>

| 功能 | 导航路径 |
|:----|:---------|
| 查看账户 API Token | 右上角头像 → My Profile → API Tokens |
| 查看计费信息 | 左侧边栏 → Manage Account → Billing |
| 访问 Workers 管理 | 左侧边栏 → Workers & Pages |
| 查看 R2 存储 | 左侧边栏 → R2 Object Storage |

</details>

<details>
<summary>点击查看思考题参考答案</summary>

1. **短信验证风险**:
   - SIM 卡劫持（攻击者说服运营商转移你的号码）
   - 短信拦截（技术手段截获短信）
   - 信号延迟或无法接收
   - TOTP 是本地生成，不依赖网络传输

2. **IP 限制好处**:
   - 即使 Token 泄露，攻击者也无法从其他 IP 使用
   - 适用于固定服务器 IP 的 CI/CD 场景
   - 增加一层防护

3. **Token 泄露处理步骤**:
   - 立即在控制台删除/禁用该 Token
   - 检查 Audit Log 是否有异常操作
   - 如果有异常，撤销受影响的更改
   - 创建新 Token 并更新使用该 Token 的服务
   - 审查泄露原因，避免再次发生

</details>

---

## 🎯 学习检查清单

完成本章后，你应该能够：

- [ ] 成功注册并登录 Cloudflare 账户
- [ ] 开启两步验证并保存备份码
- [ ] 熟悉控制台的主要功能区域
- [ ] 区分账户视图和网站视图
- [ ] 创建和验证 API Token
- [ ] 使用键盘快捷键快速导航
