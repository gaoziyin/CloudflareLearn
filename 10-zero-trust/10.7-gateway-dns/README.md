# 10.7 Secure Web Gateway: DNS 过滤

Secure Web Gateway (SWG) 是防火墙的现代替代品。它控制**员工访问互联网**的行为（Outbound Traffic），而不是控制外部访问内部（Inbound Traffic）。

## 1. DNS 过滤原理

这是第一道防线。当员工电脑尝试解析 `malware.com` 时：
1.  WARP 客户端劫持 DNS 请求。
2.  发送给 Cloudflare Gateway。
3.  Gateway 检查策略：
    *   如果是恶意软件域名 -> 返回 0.0.0.0 (拦截)。
    *   如果是正常域名 -> 返回真实 IP (放行)。

## 2. 上手配置

进入 Zero Trust Dashboard -> Gateway -> Firewall Policies -> **DNS**。

### 常用策略示例

1.  **拦截安全威胁 (默认建议)**
    *   **Rule**: Block Security Risks
    *   **Traffic**: `Security Categories` in {Malware, Phishing, Ransomware, Spyware}
    *   **Action**: **Block**

2.  **内容过滤 (办公室环境)**
    *   **Rule**: Block NSWF
    *   **Traffic**: `Content Categories` in {Adult Content, Gambling, Drugs}
    *   **Action**: **Block**

3.  **影子 IT 控制 (Shadow IT)**
    *   **Rule**: Block File Sharing
    *   **Traffic**: `App Categories` in {Dropbox, Box, Mega}
    *   **Action**: **Block** (强制员工只能用公司批准的 OneDrive)。

## 3. Block Page

当用户被拦截时，你可以展示一个自定义的拦截页面：“公司规定禁止访问赌博网站”，而不是冷冰冰的“无法连接”。

---

[下一节: 10.8 Gateway HTTP 策略](../10.8-gateway-http/)
