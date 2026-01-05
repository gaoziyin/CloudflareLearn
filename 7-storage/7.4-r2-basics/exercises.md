# 📝 练习作业 (Exercises)

通过以下练习，上手 R2 的基本操作。

## 练习 1: 创建 R2 Bucket 并上传文件
1. 确保已通过 CLI 登录 (`wrangler login`)。
2. 运行命令创建一个名为 `demo-bucket` 的 Bucket：
   `npx wrangler r2 bucket create demo-bucket`
3. 准备一个文本文件 `hello.txt`。
4. **思考**: 如何通过 Wrangler CLI 直接上传这个文件？（查阅 `wrangler r2 object put --help`）

## 练习 2: 在 Worker 中读写 R2
1. 创建一个新的 Worker 项目。
2. 在 `wrangler.toml` 中配置 R2 绑定：
   ```toml
   [[r2_buckets]]
   binding = "MY_BUCKET"
   bucket_name = "demo-bucket"
   ```
3. 编写代码实现以下 API：
   - `PUT /upload`: 接收请求体并保存到 R2（文件名可用 URL 参数指定）。
   - `GET /file/xxx`: 从 R2 读取文件并返回。
   - `DELETE /file/xxx`: 删除文件。

## 练习 3: 实现一个简单的图床
1. 修改练习 2 的代码。
2. 允许用户上传图片（检查 `Content-Type` 是否为 `image/` 开头）。
3. 返回成功上传后的图片访问链接。
4. *进阶*: 尝试在上传时添加自定义 Metadata（如 `uploadedAt`）。

## 💡 挑战任务: 公开访问
默认情况下，R2 的 Bucket 是私有的。
尝试在 Dashboard 中配置 **"R2.dev Subdomain"** 或 **"Custom Domain"**，使得你的图片可以通过浏览器直接访问（无需经过 Worker 中转）。
