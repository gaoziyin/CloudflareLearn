// app/routes/_index.tsx 示例
import type { MetaFunction } from "@remix-run/cloudflare";

export const meta: MetaFunction = () => {
    return [
        { title: "My Cloudflare Blog" },
        { name: "description", content: "Built with Remix and Pages" },
    ];
};

export default function Index() {
    return (
        <div style={{ fontFamily: "system-ui, sans-serif", lineHeight: "1.8", maxWidth: "600px", margin: "0 auto", padding: "2rem" }}>
            <h1 className="text-3xl font-bold underline">Welcome to My Blog</h1>
            <p className="mt-4">
                This blog is entirely server-side rendered at the edge, powered by Cloudflare Pages and Remix.
            </p>
            <ul className="list-disc mt-8 pl-6">
                <li>
                    <a href="/posts/hello-world" className="text-blue-600 hover:underline">
            Read my first post ->
                    </a>
                </li>
            </ul>
        </div>
    );
}
