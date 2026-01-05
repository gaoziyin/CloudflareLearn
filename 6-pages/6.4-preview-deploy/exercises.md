# 📝 练习作业 (Exercises)

通过以下练习，掌握 Pages 的多环境部署和分支管理能力。

## 练习 1: 创建预览部署
1. 确保你已经有一个连接了 GitHub 的 Pages 项目（可以使用之前的作业）。
2. 在本地 Git 仓库中创建一个新分支：`git checkout -b feature/preview-test`。
3. 修改 `index.html` 或任何页面内容，例如添加一行文字："This is a preview deployment."。
4. 提交更改并推送到 GitHub：`git push origin feature/preview-test`。
5. 登录 Cloudflare Dashboard，进入 Pages 项目详情页。
6. 观察 **Deployments** 列表，你应该能看到一个新的构建正在进行。
7. 构建完成后，点击 **Visit Audit URL** (那个包含 hash 的长链接) 和 **Branch Alias URL** (包含分支名的链接)，确认内容已更新，且与生产环境不同。

## 练习 2: 模拟 Pull Request 流程（选做）
1. 在 GitHub 上为你刚才推送的分支创建一个 Pull Request (PR)。
2. 观察 PR 页面底部的 Checks 部分，Cloudflare Pages 会自动添加一个评论，包含预览链接。
3. 从 PR 页面直接点击链接进行"审查"。

## 练习 3: 配置路径排除 (Path Exclusion)
1. 在项目根目录创建一个 `README.md` 文件（如果已存在则修改它）。
2. 在 Cloudflare Pages 设置中：**Settings** > **Builds & deployments** > **Configure Preview deployments**。
3. 在 **Path exclusions** 中添加 `*.md`。
4. 在本地修改 `README.md`，提交并推送到 `feature/preview-test` 分支。
5. 观察 Cloudflare Dashboard，确认是否**没有**触发新的构建（状态应为 Skipped 或不显示新记录）。
6. 修改 `index.html`，再次提交并推送。
7. 确认这次推送触发了新的构建。

## 💡 思考题
如果你的项目连接了后端数据库，预览环境和生产环境应该连接同一个数据库吗？如果不应该，你该如何结合上一章学到的"环境变量"来解决这个问题？
