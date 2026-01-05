# 📝 练习作业 (Exercises)

为了巩固对 Cloudflare Pages 构建配置和环境变量的理解，请完成以下练习。

## 练习 1: 配置构建命令
假设你有一个使用 React (Vite) 的项目。
1. 在项目根目录下创建一个名为 `package.json` 的文件（如果不存在）。
2. 在 `scripts` 字段中添加一个构建脚本 `"build": "vite build"`。
3. 登录 Cloudflare Dashboard，找到你的 Pages 项目。
4. 进入 **Settings** > **Builds & deployments** > **Build configurations**。
5. 验证 **Build command** 是否设置为 `npm run build`。
6. 验证 **Build output directory** 是否设置为 `dist`。

## 练习 2: 设置环境变量
1. 在 Cloudflare Dashboard 中，进入 **Settings** > **Environment variables**。
2. 添加一个名为 `SITE_TITLE` 的变量，值为 `My Awesome Cloudflare Site`。
3. 添加另一个名为 `SECRET_TOKEN` 的变量，值为 `123456`，并点击 **Encrypt** 按钮将其加密。
4. 重新部署你的项目（Deployment > Retry deployment），查看控制台日志，确认构建过程中是否能看到非加密变量，且看不到加密变量。

## 练习 3: 分环境配置
1. 为生产环境 (Production) 设置 `API_URL` 为 `https://api.production.com`。
2. 为预览环境 (Preview) 设置 `API_URL` 为 `https://api.staging.com`。
3. 创建一个新的 Git 分支 `feature/test-env` 并推送。
4. 访问 Cloudflare Pages 生成的预览链接，检查应用是否使用了 `https://api.staging.com`（如果你在代码中输出了这个变量）。

## 💡 挑战任务
尝试在 `wrangler.toml` 文件中配置本地开发的环境变量，并使用 `wrangler pages dev` 命令在本地启动项目，验证变量是否生效。
