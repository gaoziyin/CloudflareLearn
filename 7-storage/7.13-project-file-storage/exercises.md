# 📝 练习作业 (Exercises)

本实战练习要求你独立完成一个小型系统的搭建。

## 练习 1: 基础设施准备
1. **D1 Database**: 创建数据库 `file-db`，执行 SQL 初始化表结构 (参考 `examples/schema.sql`)。
2. **R2 Bucket**: 创建 Bucket `file-bucket`。
3. **Queue**: 创建 Queue `file-processing-queue`。

## 练习 2: API Worker 开发
1. 使用 `examples/wrangler.toml` 配置 Worker 的 Bindings。
2. 编写 `POST /upload` 接口：
   - 接收 FormData 中的文件。
   - 生成 UUID。
   - `PUT` 到 R2。
   - `INSERT` 到 D1 (status: 'pending')。
   - `SEND` 到 Queue。
3. 部署并使用 Postman/Curl 测试上传一张图片。

## 练习 3: Consumer Worker 开发
1. 编写 Queue Consumer。
2. 逻辑：
   - 获取 message body 中的 `fileId`。
   - (模拟) 假设处理成功。
   - `UPDATE` D1 中的状态为 'processed'。
3. 部署并观察：上传文件后，几秒钟内 D1 中的状态是否自动变成了 'processed'？

## 💡 挑战任务: 增加下载功能
1. 在 API Worker 中增加 `GET /files/:id` 接口。
2. 根据 ID 从 D1 查出文件名。
3. 从 R2 获取文件内容 (`env.MY_BUCKET.get(id)`).
4. 返回 Response，注意设置正确的 `Content-Type` 和 `Content-Disposition` 头，让浏览器能直接下载或预览图片。
