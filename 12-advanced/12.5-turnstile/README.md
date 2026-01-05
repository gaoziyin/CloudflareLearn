# 12.5 Turnstile 智能验证码

reCAPTCHA 需要用户点红绿灯、找斑马线，体验极差。
Turnstile 是 Cloudflare 推出的**免交互**验证码。它通过检查浏览器环境、Canvas 指纹和少量的工作量证明 (PoW) 来区分人和机器。

## 1. 前端集成

获取 Site Key，然后在 HTML 中添加：

```html
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
<div class="cf-turnstile" data-sitekey="你的SiteKey"></div>
```

用户提交表单时，表单数据里会多一个 `cf-turnstile-response` 字段。

## 2. 后端验证 (Worker)

你必须在服务器端验证这个 Token 是否有效。查看 `src/index.js` 代码。

```javascript
// 验证 URL: https://challenges.cloudflare.com/turnstile/v0/siteverify
// 需要 POST: secret (Secret Key) 和 response (Token)
```

**大师提示**: 总是把 Turnstile 放在重操作（如发送短信验证码、注册写库）之前，可以节省大量遭受攻击的成本。

---

[下一节: 12.6 Email Routing](../12.6-email-routing/)
