# 10.11 DLP 数据防泄露 (Data Loss Prevention)

DLP 旨在防止敏感数据（PII、财务数据、代码）离开组织边界。它是 Gateway HTTP 过滤的一部分。

## 1. 扫描能力

当员工上传文件到 Google Drive，或者在 ChatGPT 里粘贴文本时，Gateway 会实时扫描 HTTP Body。

*   **预定义画像 (Profiles)**: Cloudflare 内置了常见的敏感数据模式。
    *   信用卡号 (Credit Card Numbers)
    *   社会安全号 (SSN)
    *   财务报表关键词

*   **自定义正则 (Custom Regex)**: 你可以定义特定的项目代号。
    *   `Project-X-Secret-.*`

## 2. 响应动作

当检测到敏感数据时：
*   **Block**: 直接阻断上传请求。
*   **Log**: 放行但记录日志（适合审计）。
*   **Strip (脱敏)**: 将敏感部分替换为 `***` (仍在 Beta)。

## 3. 示例场景：禁止像 ChatGPT 发送代码

越来越多的公司担心员工把私有代码粘贴给 AI。使用 DLP 可以缓解这个问题。

1.  **Profile**: Source Code (Cloudflare 能识别 Python/JS/Go 代码结构)。
2.  **Destination**: `openai.com`, `anthropic.com`。
3.  **Action**: Block。

这样，员工可以访问 ChatGPT 问一般问题，但一旦试图粘贴大段代码，请求就会被拦截。

---

[下一节: 10.12 CASB 云访问安全代理](../10.12-casb/)
