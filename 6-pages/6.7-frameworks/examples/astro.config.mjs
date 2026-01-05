import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
    // 启用 SSR 模式
    output: 'server',

    // 使用 Cloudflare 适配器
    adapter: cloudflare({
        // 允许访问 Cloudflare 特有的 binding (KV, D1, etc.)
        mode: 'directory',
        runtime: {
            mode: 'local',
            type: 'pages',
        }
    }),
});
