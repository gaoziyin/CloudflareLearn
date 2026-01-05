# 🚀 实战步骤 (Implementation Steps)

按照以下步骤，从零创建一个 Remix 博客并部署到 Cloudflare Pages。

## 第一阶段：初始化项目

### 1. 创建 Remix 项目
在终端运行以下命令（确保 Node.js >= 18）：
```bash
npx create-remix@latest my-blog
# 交互式选择：
# - Install dependencies? Yes
# - Initialize a new git repository? Yes
# - App Server? Cloudflare Pages (非常关键！)
# - TypeScript? Yes (推荐)
```

### 2. 进入项目并安装依赖
```bash
cd my-blog
npm install
npm install marked # 用于解析 Markdown
```

## 第二阶段：核心代码实现

### 3. 创建文章数据加载器 (Loader)
在 `app` 目录下创建 `lib` 文件夹，新建 `posts.server.ts`：
*(此文件用于模拟从 GitHub API 拉取 Markdown)*
```typescript
export async function getPostContent(slug: string) {
    const url = `https://raw.githubusercontent.com/username/blog-posts/main/${slug}.md`;
    const res = await fetch(url);
    if (!res.ok) return null;
    return res.text();
}
```

### 4. 编写动态路由页面
创建或修改 `app/routes/posts.$slug.tsx`：
```tsx
import { json, type LoaderFunctionArgs } from "@remix-run/cloudflare";
import { useLoaderData } from "@remix-run/react";
import { marked } from "marked";

export const loader = async ({ params }: LoaderFunctionArgs) => {
  const { slug } = params;
  const content = await fetch(`https://raw.githubusercontent.com/cloudflare/cloudflare-docs/production/content/pages/index.md`); // 示例 URL
  const text = await content.text();
  const html = marked(text);
  return json({ slug, html });
};

export default function Post() {
  const { html } = useLoaderData<typeof loader>();
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
```

## 第三阶段：部署上线

### 5. 预览运行
```bash
npm run dev
# 访问 http://localhost:8788
```

### 6. 部署到 Cloudflare Pages
1. 将代码提交到 GitHub 仓库。
2. 登录 Cloudflare Dashboard -> Pages -> Connect to Git。
3. 选择 `my-blog` 仓库。
4. **Framework preset** 选择 `Remix`。
5. 点击 **Save and Deploy**。

## 💡 课后扩展
- 尝试给博客添加样式（Tailwind CSS）。
- 尝试实现一个首页（`_index.tsx`），列出所有文章标题。
- 尝试将数据源换成 Cloudflare D1 数据库。
