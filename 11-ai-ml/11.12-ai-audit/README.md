# 11.12 AI Audit (Shadow AI Detection)

在企业中，员工可能私自将公司代码粘贴到 ChatGPT 或其他不知名的 AI 网站。这被称为 **Shadow AI (影子 AI)**。

## 1. 原理

AI Audit 利用 **Cloudflare Gateway** (参见 Module 10) 的能力，识别全公司网络流量中对 AI 服务的访问。

## 2. 功能

*   **Discovery (发现)**: 自动列出员工正在使用的所有 AI 工具 (OpenAI, Jasper, Midjourney...)。
*   **Risk Scoring (风险评分)**: Cloudflare 会给每个 AI 工具打分（基于其隐私政策、数据留存规则）。如果员工在用一个评分很低的小众 AI，系统会告警。
*   **Blocking (阻断)**: 一键禁止访问高风险的 AI 服务。

这是 Zero Trust 与 AI 安全的结合点。

---

[下一节: 11.13 VibeSDK](../11.13-vibesdk/)
