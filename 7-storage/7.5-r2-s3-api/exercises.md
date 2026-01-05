# 📝 练习作业 (Exercises)

通过以下练习，验证 R2 的 S3 兼容性。

## 练习 1: 创建 API Token
1. 在 Cloudflare Dashboard 中创建一个拥有 **Admin Read & Write** 权限的 R2 API Token。
2. 记录下 `Access Key ID` 和 `Secret Access Key`（注意安全，不要提交到 Git）。
3. 找到你的 `Endpoint URL`。

## 练习 2: 使用 Node.js SDK 上传文件
1. 初始化一个新的 Node.js 项目 (`npm init -y`)。
2. 安装 AWS SDK v3: `npm install @aws-sdk/client-s3`。
3. 编写脚本 `upload.js`，实现读取本地文件并上传到 R2。
4. 运行脚本，通过 Dashboard 验证文件是否上传成功。

## 练习 3: 使用 Python Boto3 列出文件
1. 确保已安装 Python 和 Boto3 (`pip install boto3`)。
2. 编写脚本 `list.py`，连接到 R2 并打印出 Bucket 中所有的文件名。
3. 尝试修改脚本，删除一个指定文件。

## 💡 思考题
为什么在使用 SDK 连接 R2 时，`region` 参数通常可以填写为 "auto" 或 "weur" 等任意值？这与 AWS S3 有什么不同？
*(提示：思考 Global Anycast 网络)*
