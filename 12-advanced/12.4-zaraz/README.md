# 12.4 Zaraz (第三方工具管理)

现代网站通常会加载一堆第三方脚本：Google Analytics, Facebook Pixel, LinkedIn Insight, Hubspot Chat... 这些脚本会显著拖慢网站加载速度，并可能泄露用户隐私。

## 1. 原理

Zaraz 在**云端**运行这些工具，而不是在用户的浏览器里。

*   **传统**: 浏览器 -> Google Analytics Server.
*   **Zaraz**: 浏览器 -> Cloudflare Zaraz Worker -> Google Analytics Server API.

## 2. 优势

1.  **速度**: 浏览器只需要和 Cloudflare 建立一个连接。
2.  **隐私**: 你可以在 Zaraz 中拦截和脱敏数据（例如：在发给 Facebook 之前去掉用户的 Email）。
3.  **安全性**: 隐藏了第三方脚本的执行（防止 XSS）。

## 3. 使用

Zaraz 是免代码的 (No-code)。直接在 Dashboard -> Zaraz 中配置，选择拥有 "Add Tool"，填入你的 Tracking ID 即可。

---

[下一节: 12.5 Turnstile 智能验证码](../12.5-turnstile/)
