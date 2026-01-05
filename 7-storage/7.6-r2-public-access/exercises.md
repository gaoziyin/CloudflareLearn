# 📝 练习作业 (Exercises)

本章练习不再聚焦于“搭建网站”，而是模拟真实的**内容分发**场景。

## 练习 1: 配置生产级图片 CDN
1. **上传**: 使用 Dashboard 或之前写的脚本，上传一张高清图片 `hd-wallpaper.jpg` 到 Bucket。
2. **绑定**: 将你的域名 `assets.your-domain.com` 绑定到该 Bucket (Custom Domain)。
3. **访问**: 在浏览器访问 `https://assets.your-domain.com/hd-wallpaper.jpg`。
4. **验证 CDN**:
   - 打开开发者工具 -> Network 面板。
   - 刷新页面第二次。
   - 检查 Response Headers：
     - `CF-Cache-Status`: 应该是 `HIT` 或 `REVALIDATED`。
     - `Age`: 应该大于 0。

## 练习 2: 缓存头控制 (Cache-Control)
1. **场景**: 你正在发布一个新版本的 Logo，文件名永远叫 `logo.png`。
2. **问题**: 如果不设置缓存，用户可能很久都看不到新 Logo。
3. **操作**:
   - 使用 `wrangler r2 object put` 或 AWS SDK 上传 `logo.png`。
   - **关键**: 在上传时指定 Metadata `Cache-Control: public, max-age=60` (测试用，60秒过期)。
4. **验证**:
   - 访问图片。
   - 等待 60 秒后再次访问，观察 CDN 是否向源站发起了重验证请求 (304 Not Modified)。

## 💡 挑战任务: 调试 R2.dev 限制
1. 开启 R2.dev 子域名。
2. 写一个简单的脚本，循环请求该 R2.dev 链接 100 次。
3. 观察会发生什么？(即使是公开访问，R2.dev 也有严格的每秒请求限制，这正是为什么生产环境必须用 Custom Domain 的原因)。
