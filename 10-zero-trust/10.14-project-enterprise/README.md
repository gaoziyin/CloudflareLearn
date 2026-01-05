# 10.14 实战项目：Acme Corp 企业安全架构

本节我们将模拟一家虚构公司 **Acme Corp**，使用 Terraform (Infrastructure as Code) 从零构建其 Zero Trust 架构。

## 1. 需求分析

*   **身份源**: 使用 GitHub 团队作为身份源。
*   **内部应用**:
    *   `wiki.acme.corp`: 所有人可访问。
    *   `finance.acme.corp`: 只有财务组可访问。
*   **网络接入**:
    *   所有 SSH 服务器关闭公网 22 端口，通过 Tunnel 访问。
*   **终端安全**:
    *   所有员工必须安装 WARP。
    *   禁止访问恶意软件和赌博网站。

## 2. 为什么用 Terraform?

在 Dashboard 上点点点虽然直观，但难以维护。使用 Terraform：
*   **版本控制**: 所有的安全策略都作为代码 (`.tf`) 存在 Git 里。
*   **可复用**: 轻松复制出一套 Staging 环境。
*   **灾难恢复**: 误删了配置？`terraform apply` 一键恢复。

## 3. Terraform 配置详解

请查看同级目录下的 `main.tf`。它演示了如何定义：
1.  **Access Application**: 定义 Wiki 和 Finance 应用。
2.  **Access Policy**: 定义访问规则 (GitHub Group)。
3.  **Tunnel**: 即使 Tunnel 也可以通过 Terraform 管理。

## 4. 运行步骤

1.  安装 Terraform。
2.  配置环境变量 `CLOUDFLARE_API_TOKEN`。
3.  `terraform init`
4.  `terraform plan` (预览变更)
5.  `terraform apply` (执行变更)

---
**恭喜完成 Module 10！**
你现在已经掌握了世界领先的 Zero Trust 架构。这不仅是技术的提升，更是安全思维的升维。
