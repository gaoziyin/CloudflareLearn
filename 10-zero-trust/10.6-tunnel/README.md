# 10.6 Cloudflare Tunnel

Cloudflare Tunnel (原名 Argo Tunnel) 是安全暴露内网服务的终极方案。

## 1. 传统方式 vs Tunnel

*   **传统方式**: 在路由器上做端口映射 (Port Forwarding)，需要在防火墙上开洞 (Open Port 80/443)。这会暴露你的源站 IP，容易通过 Shodan 扫描到并遭受 DDoS 攻击。
*   **Cloudflare Tunnel**: 在你的内网服务器上运行一个轻量级守护进程 (`cloudflared`)。它会主动**向外**连接 Cloudflare 边缘节点。
    *   **不需要公网 IP**。
    *   **不需要开防火墙入站端口** (只出不进)。
    *   **隐藏源站 IP**。

```mermaid
graph LR
    User[用户] --> |HTTPS| Edge[Cloudflare Edge]
    subgraph Internal Network
        Daemon[cloudflared] --> |Outbound HTTP2/QUIC| Edge
        Daemon --> |Localhost| App[Web Server :8080]
    end
    
    style Internal Network fill:#e1f5fe
```

## 2. 安装与配置

推荐使用 **Named Tunnel** (云端管理) 模式。

1.  **安装 cloudflared**:
    ```bash
    # Linux / macOS
    brew install cloudflared
    # Windows
    winget install Cloudflare.cloudflared
    ```

2.  **登录**:
    ```bash
    cloudflared tunnel login
    ```

3.  **创建隧道**:
    ```bash
    cloudflared tunnel create my-secure-tunnel
    # 会生成一个 Tunnel ID (UUID) 和 credentials 文件
    ```

4.  **配置 DNS 路由**:
    ```bash
    # 将 wiki.example.com 指向这个隧道
    cloudflared tunnel route dns my-secure-tunnel wiki.example.com
    ```

5.  **运行隧道 (配置文件模式)**:
    创建 `config.yml`:
    ```yaml
    tunnel: <Tunnel-UUID>
    credentials-file: /root/.cloudflared/<Tunnel-UUID>.json
    
    ingress:
      - hostname: wiki.example.com
        service: http://localhost:8080
      - hostname: ssh.example.com
        service: ssh://localhost:22
      - service: http_status:404
    ```
    启动: `cloudflared tunnel run`

## 3. 私有网络路由 (Private Network Routing)

Tunnel 不仅可以暴露 HTTP，还可以暴露整个子网！
```bash
cloudflared tunnel route ip my-secure-tunnel 10.0.0.0/24
```
配合 WARP 客户端，员工就像连了 VPN 一样，直接访问 `10.x.x.x` 内网 IP。

---

[下一节: 10.7 Gateway DNS 过滤](../10.7-gateway-dns/)
