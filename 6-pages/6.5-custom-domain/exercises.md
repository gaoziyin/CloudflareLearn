# 📝 练习作业 (Exercises)

通过以下练习，学习如何将自定义域名绑定到 Cloudflare Pages 项目。

## 练习 1: 准备子域名 (无实际购买需求)
为了练习，你可以使用一个假设的域名，或者如果你有真实的域名，可以使用它。
1. 假设你的 Pages 项目地址是 `my-blog.pages.dev`。
2. 你想要绑定的域名是 `www.my-fake-domain.com`。
3. 请写出你需要添加的 DNS 记录：
   - **Type**: \_\_\_\_\_\_
   - **Name**: \_\_\_\_\_\_
   - **Target**: \_\_\_\_\_\_
   - **Proxy Status**: \_\_\_\_\_\_

*(自我检查答案: Type: CNAME, Name: www, Target: my-blog.pages.dev, Proxy Status: Proxied/Orange Cloud)*

## 练习 2: 绑定过程模拟
1. 登录 Cloudflare Dashboard。
2. 进入你的 Pages 项目，点击 **Custom domains** 标签页。
3. 点击 **Set up a custom domain**。
4. 输入你的域名（如果你有真实域名，可以尝试绑定一个不使用的子域名，如 `test.yourdomain.com`）。
5. 观察 Cloudflare 提示的 DNS 配置步骤。
6. 如果域名不在 Cloudflare，尝试在你的 DNS 提供商处添加记录并完成验证（这可能需要几分钟到几小时生效）。
7. **验证 HTTPS**: 绑定成功后，尝试用 `https://` 访问该域名，点击浏览器地址栏的小锁图标，查看证书的颁发者（应该是 Cloudflare Inc. 或 Google Trust Services）。

## 练习 3: 思考题 - 顶级域名解析
如果你想将 `apex-domain.com` (不带 www) 绑定到 Pages，你需要添加什么类型的记录？
- A. A 记录指向某个 IP
- B. CNAME 记录指向 `.pages.dev` (依赖 CNAME Flattening)
- C. TXT 记录

*(答案: B。虽然标准 DNS 不允许根域名 CNAME，但 Cloudflare 支持这样做。)*

## 💡 进阶挑战 (有条件的话)
尝试配置从 `example.com` 到 `www.example.com` 的重定向。
1. 将 `www.example.com` 绑定到 Pages。
2. 在 Cloudflare DNS 将 `example.com` (A记录) 指向 192.0.2.1 (这是一个保留 IP，或者使用 Cloudflare 的占位 IP)。
3. 使用 **Bulk Redirects** 或 **Redirect Rules** 创建规则：当访问 `example.com/*` 时，重定向到 `https://www.example.com/$1`。
