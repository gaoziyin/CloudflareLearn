# 2.4 DNSSEC 安全扩展（从原理到 Cloudflare 配置）

> 🎯 **学习目标**：理解 DNSSEC 解决的安全问题（DNS 欺骗/缓存投毒），掌握“签名链路”与 DS 记录的含义，并能在 Cloudflare 上正确开启 DNSSEC、验证是否生效。

---

## 📚 目录

1. [DNSSEC 到底解决什么问题](#1-dnssec-到底解决什么问题)
2. [DNSSEC 的核心思路：给 DNS 答案做“可验证的签名”](#2-dnssec-的核心思路给-dns-答案做可验证的签名)
3. [关键记录：DNSKEY / RRSIG / DS（看懂就不怕配置）](#3-关键记录dnskey--rrsig--ds看懂就不怕配置)
4. [信任链：从根域到你的域名](#4-信任链从根域到你的域名)
5. [在 Cloudflare 开启 DNSSEC（最短路径）](#5-在-cloudflare-开启-dnssec最短路径)
6. [如何验证 DNSSEC 是否生效（Windows 也能做）](#6-如何验证-dnssec-是否生效windows-也能做)
7. [常见故障与回滚策略](#7-常见故障与回滚策略)
8. [总结](#8-总结)

---

## 1. DNSSEC 到底解决什么问题

普通 DNS 有一个“先天缺点”：
- DNS 回答**默认不带可验证的真实性证明**。

这带来的典型风险：
- **DNS 欺骗 / 缓存投毒**：攻击者让递归解析器缓存错误记录，把用户引到假网站。

DNSSEC（DNS Security Extensions）要解决的是：
- 让解析器能验证：“我拿到的 DNS 答案**确实来自权威 DNS**，而且**未被篡改**”。

注意：DNSSEC **不加密** DNS 内容。
- 它做的是“真实性与完整性校验”，不是“保密”。

---

## 2. DNSSEC 的核心思路：给 DNS 答案做“可验证的签名”

你可以把 DNSSEC 理解成：

- 权威 DNS 对某条记录（更准确说：对某个 RRset）生成数字签名
- 递归解析器拿到记录后，利用公钥验证签名

如果验证通过：
- 解析器就能确信这份答案没被改过、来源可信

如果验证失败：
- 解析器会把结果当作不可信（通常返回 SERVFAIL，客户端表现为“域名解析失败”）

---

## 3. 关键记录：DNSKEY / RRSIG / DS（看懂就不怕配置）

DNSSEC 会引入一些新记录（你不一定要每天配置它们，但要看得懂）：

### 3.1 DNSKEY（公钥）

- 含义：域名 zone 的公钥（实际上会有 KSK/ZSK 的区分）
- 用途：给解析器一个“验证签名用的公钥”

### 3.2 RRSIG（签名）

- 含义：对某个 RRset 的签名（例如对 A 记录集合签名）
- 用途：解析器用 DNSKEY 校验它

### 3.3 DS（Delegation Signer，委派签名摘要）

这是 DNSSEC 配置的“关键动作点”。

- DS 记录不是放在你的 zone 里
- 它放在**父域**（通常通过注册商提交到 TLD）

直觉上：
- 父域用 DS 来“指向/绑定”子域的公钥（或其摘要）
- 这样就把信任链往下延伸了一步

一句话记忆：
- **在 Cloudflare 开 DNSSEC 会生成 DS；你要把 DS 交给注册商**。

---

## 4. 信任链：从根域到你的域名

DNSSEC 的“可信”不是凭空来的，它靠一条链：

- 根域（.）信任锚（Trust Anchor）
- TLD（比如 .com）
- 你的域名（example.com）
- 你的具体记录（A/AAAA/CNAME/MX/TXT...）

只要链条中任何一段断了：
- 验证就失败
- 用户可能表现为“突然全站打不开”（尤其是依赖验证的解析器）

所以 DNSSEC 最重要的实践原则是：
- **要么配对完整（Cloudflare 开 + 注册商 DS 配好），要么就不要开**。

---

## 5. 在 Cloudflare 开启 DNSSEC（最短路径）

前提：你的域名已经把 NS 委派到 Cloudflare（zone 已 Active）。

步骤（概念上）：

1) 在 Cloudflare 控制台找到 DNSSEC 开关并开启
2) Cloudflare 会生成一组 DS 参数（包括 Key Tag、Algorithm、Digest Type、Digest）
3) 去你的注册商，在“DNSSEC/DS 记录”处把这组 DS 填进去
4) 等待 DS 在 TLD 生效（这也是一种“传播”，通常比普通记录慢一些）

你要有心理预期：
- DS 生效需要时间
- 生效后，如果你填错 DS，会造成解析验证失败（表现为 SERVFAIL）

---

## 6. 如何验证 DNSSEC 是否生效（Windows 也能做）

### 6.1 PowerShell：Resolve-DnsName + DNSSEC OK

PowerShell 支持带 DNSSEC OK 的查询：

```powershell
# 查询 A 记录，并请求 DNSSEC 相关数据
Resolve-DnsName -Name example.com -Type A -DnssecOk

# 查询 DS（如果父域已发布 DS）
Resolve-DnsName -Name example.com -Type DS

# 查询 DNSKEY（如果 zone 已签名）
Resolve-DnsName -Name example.com -Type DNSKEY
```

说明：
- `-DnssecOk` 表示请求包含 DNSSEC 相关记录（例如 RRSIG）
- 不同 Windows 版本/网络环境显示字段可能略有差异

### 6.2 用 DoH JSON 快速检查（脚本示例）

本章提供示例脚本：
- `examples/dnssec-check.js`

它会：
- 请求带 `do=1` 的 DoH 解析
- 输出 `AD`（Authenticated Data，已验证）标记以及 Answer

---

## 7. 常见故障与回滚策略

### 7.1 常见故障

- **只在 Cloudflare 开了 DNSSEC，但注册商没填 DS**
  - 结果：验证链断
- **DS 填错**（KeyTag/Algorithm/DigestType/Digest 任一不一致）
  - 结果：验证失败，常见为 SERVFAIL
- **更换 DNS 托管商或重新生成密钥后没更新 DS**
  - 结果：DS 指向旧密钥，链断

### 7.2 回滚策略（安全第一）

如果你怀疑 DNSSEC 导致解析失败，最稳妥的回滚路径是：

1) 去注册商删除/禁用 DS
2) 等待 DS 撤销传播完成
3) 再在 Cloudflare 里关闭 DNSSEC

原因：
- DNSSEC 的关键在父域 DS；先处理 DS 能更快恢复验证链的正常状态

---

## 流程图与可视化 (Visual Diagrams)

## 1. 没有 DNSSEC 的风险（概念示意）

```mermaid
sequenceDiagram
    participant U as 👤 用户
    participant R as 🔄 递归解析器
    participant A as 🟢 权威DNS
    participant X as 🟥 攻击者

    U->>R: 解析 www.example.com
    alt 被投毒/欺骗
        X-->>R: 返回伪造IP(钓鱼站)
        R-->>U: 返回伪造IP
    else 正常
        R->>A: 询问权威
        A-->>R: 返回真实IP
        R-->>U: 返回真实IP
    end
```

---

## 2. DNSSEC 验证流程（DNSKEY + RRSIG）

```mermaid
flowchart TB
    Query["递归解析器查询记录"] --> Answer["收到RRset + RRSIG"]
    Answer --> GetKey["获取DNSKEY(公钥)"]
    GetKey --> Verify{验证签名通过?}

    Verify -- 是 --> OK["可信答案(可缓存/返回)"]
    Verify -- 否 --> Fail["验证失败(SERVFAIL/拒绝)"]
```

---

## 3. 信任链（根域 → TLD → 你的域名）

```mermaid
flowchart LR
    Root["根域(.) 信任锚"] --> TLD["TLD(.com) DNSKEY"]
    TLD --> DS["example.com 的 DS(在父域发布)"]
    DS --> ChildKey["example.com DNSKEY"]
    ChildKey --> Sig["RRSIG(对A/MX/TXT等签名)"]
```

---

## 4. Cloudflare 开启 DNSSEC 的配置链路

```mermaid
flowchart TB
    CF["Cloudflare: 开启DNSSEC"] --> DSOut["Cloudflare生成DS参数"]
    DSOut --> Registrar["注册商: 提交DS到父域"]
    Registrar --> Live["TLD发布DS(信任链接上)"]
    Live --> Validate["递归解析器验证DNSSEC"]
```

---

## 8. 总结

- DNSSEC 解决的是“DNS 答案真假与是否被篡改”的问题，不负责加密。
- 核心三件套：DNSKEY（公钥）、RRSIG（签名）、DS（父域的委派绑定）。
- Cloudflare 开 DNSSEC 后一定要去注册商提交 DS，否则信任链不完整。
- 验证建议：PowerShell `Resolve-DnsName -DnssecOk` + 查询 DS/DNSKEY；也可用 DoH 脚本辅助。

下一节如果你愿意，我们可以拿你自己的域名做一次“安全上线流程”：先降低 TTL、再开 DNSSEC、再验证与回滚演练。
