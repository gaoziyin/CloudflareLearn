// ========================================
// 示例1: 基础静态网站
// ========================================

// index.html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cloudflare Pages 示例</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <h1>🚀 欢迎来到 Cloudflare Pages</h1>
    <p>全球最快的静态网站托管平台</p>
  </header>
  
  <main>
    <section class="info">
      <h2>部署信息</h2>
      <ul>
        <li>部署时间: <span id="deploy-time"></span></li>
        <li>访问位置: <span id="location">加载中...</span></li>
        <li>延迟: <span id="latency"></span></li>
      </ul>
    </section>
    
    <section class="features">
      <h2>核心特性</h2>
      <div class="grid">
        <div class="card">
          <h3>⚡ 超快速度</h3>
          <p>330+ 全球数据中心</p>
        </div>
        <div class="card">
          <h3>🔒 自动 HTTPS</h3>
          <p>免费 SSL 证书</p>
        </div>
        <div class="card">
          <h3>🌍 全球 CDN</h3>
          <p>自动内容分发</p>
        </div>
        <div class="card">
          <h3>💰 慷慨免费</h3>
          <p>无限带宽</p>
        </div>
      </div>
    </section>
  </main>
  
  <footer>
    <p>Powered by Cloudflare Pages</p>
  </footer>
  
  <script src="app.js"></script>
</body>
</html>

// style.css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  line-height: 1.6;
  color: #333;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}

header {
  text-align: center;
  padding: 4rem 2rem;
  color: white;
}

header h1 {
  font-size: 3rem;
  margin-bottom: 1rem;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}

main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

section {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}

.info ul {
  list-style: none;
}

.info li {
  padding: 0.5rem 0;
  border-bottom: 1px solid #eee;
}

.info span {
  font-weight: bold;
  color: #667eea;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-top: 1.5rem;
}

.card {
  padding: 1.5rem;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-align: center;
  transition: transform 0.3s ease;
}

.card:hover {
  transform: translateY(-5px);
}

.card h3 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}

footer {
  text-align: center;
  padding: 2rem;
  color: white;
}

// app.js
// 获取部署信息
document.getElementById('deploy-time').textContent = new Date().toLocaleString('zh-CN');

// 测量延迟
const startTime = performance.now();
fetch('/api/ping')
  .then(() => {
    const latency = (performance.now() - startTime).toFixed(2);
    document.getElementById('latency').textContent = `${latency} ms`;
  })
  .catch(() => {
    document.getElementById('latency').textContent = '无法测量';
  });

// 获取访问位置（通过 Pages Function）
fetch('/api/location')
  .then(res => res.json())
  .then(data => {
    document.getElementById('location').textContent = 
      `${data.city}, ${data.country}`;
  })
  .catch(() => {
    document.getElementById('location').textContent = '未知';
  });


// ========================================
// 示例2: Pages Function - API 端点
// ========================================

// functions/api/ping.js
export async function onRequest() {
  return new Response('pong', {
    headers: {
      'Content-Type': 'text/plain',
      'Cache-Control': 'no-cache'
    }
  });
}

// functions/api/location.js
export async function onRequest(context) {
  const { request } = context;
  
  // Cloudflare 自动注入的地理位置信息
  const city = request.cf?.city || 'Unknown';
  const country = request.cf?.country || 'Unknown';
  const region = request.cf?.region || 'Unknown';
  const timezone = request.cf?.timezone || 'Unknown';
  const latitude = request.cf?.latitude || 'Unknown';
  const longitude = request.cf?.longitude || 'Unknown';
  
  return new Response(JSON.stringify({
    city,
    country,
    region,
    timezone,
    coordinates: { latitude, longitude }
  }), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=3600'
    }
  });
}


// ========================================
// 示例3: 环境变量使用
// ========================================

// functions/api/config.js
export async function onRequest(context) {
  const { env } = context;
  
  // 访问环境变量（在 Pages 控制台配置）
  return new Response(JSON.stringify({
    apiUrl: env.API_URL,
    environment: env.ENVIRONMENT || 'production',
    version: env.APP_VERSION || '1.0.0'
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
}


// ========================================
// 示例4: 表单处理
// ========================================

// functions/api/submit.js
export async function onRequestPost(context) {
  const { request } = context;
  
  try {
    const formData = await request.formData();
    const name = formData.get('name');
    const email = formData.get('email');
    const message = formData.get('message');
    
    // 验证输入
    if (!name || !email || !message) {
      return new Response(JSON.stringify({
        error: '所有字段都是必填的'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // 这里可以保存到数据库或发送邮件
    console.log('收到表单提交:', { name, email, message });
    
    return new Response(JSON.stringify({
      success: true,
      message: '表单提交成功！'
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    return new Response(JSON.stringify({
      error: '服务器错误'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}


// ========================================
// 示例5: 动态路由
// ========================================

// functions/api/users/[id].js
export async function onRequest(context) {
  const { params } = context;
  const userId = params.id;
  
  // 模拟数据库查询
  const users = {
    '1': { id: 1, name: 'Alice', role: 'Admin' },
    '2': { id: 2, name: 'Bob', role: 'User' },
    '3': { id: 3, name: 'Charlie', role: 'User' }
  };
  
  const user = users[userId];
  
  if (!user) {
    return new Response(JSON.stringify({
      error: '用户不存在'
    }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' }
    });
  }
  
  return new Response(JSON.stringify(user), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=300'
    }
  });
}


// ========================================
// 示例6: 集成 Workers KV
// ========================================

// functions/api/cache/[key].js
export async function onRequestGet(context) {
  const { params, env } = context;
  const key = params.key;
  
  // 从 KV 中读取数据
  const value = await env.MY_KV.get(key);
  
  if (!value) {
    return new Response(JSON.stringify({
      error: 'Key not found'
    }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' }
    });
  }
  
  return new Response(value, {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=60'
    }
  });
}

export async function onRequestPut(context) {
  const { params, request, env } = context;
  const key = params.key;
  const value = await request.text();
  
  // 写入 KV
  await env.MY_KV.put(key, value);
  
  return new Response(JSON.stringify({
    success: true,
    key,
    message: 'Value stored successfully'
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
}


// ========================================
// 示例7: 中间件模式
// ========================================

// functions/_middleware.js
export async function onRequest(context) {
  const { request, next } = context;
  
  // 1. 请求日志
  console.log(`[${new Date().toISOString()}] ${request.method} ${request.url}`);
  
  // 2. CORS 处理
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE',
        'Access-Control-Allow-Headers': 'Content-Type'
      }
    });
  }
  
  // 3. 执行下一个处理器
  const response = await next();
  
  // 4. 添加安全头
  const newHeaders = new Headers(response.headers);
  newHeaders.set('X-Content-Type-Options', 'nosniff');
  newHeaders.set('X-Frame-Options', 'DENY');
  newHeaders.set('X-XSS-Protection', '1; mode=block');
  
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: newHeaders
  });
}


// ========================================
// 示例8: 重定向规则
// ========================================

// functions/[[path]].js
export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  
  // 旧 URL 重定向到新 URL
  const redirects = {
    '/old-page': '/new-page',
    '/blog/post-1': '/articles/post-1',
    '/contact': '/about#contact'
  };
  
  if (redirects[url.pathname]) {
    return Response.redirect(
      new URL(redirects[url.pathname], url.origin).toString(),
      301  // 永久重定向
    );
  }
  
  // 继续正常处理
  return context.next();
}


// ========================================
// 示例9: 性能监控
// ========================================

// functions/api/stats.js
export async function onRequest(context) {
  const { request } = context;
  
  // 收集性能指标
  const metrics = {
    timestamp: Date.now(),
    url: request.url,
    method: request.method,
    userAgent: request.headers.get('User-Agent'),
    country: request.cf?.country,
    city: request.cf?.city,
    colo: request.cf?.colo,  // 边缘节点代码
    asn: request.cf?.asn,    // 自治系统号
    httpProtocol: request.cf?.httpProtocol,  // HTTP/2, HTTP/3
    tlsVersion: request.cf?.tlsVersion
  };
  
  return new Response(JSON.stringify(metrics, null, 2), {
    headers: { 'Content-Type': 'application/json' }
  });
}


// ========================================
// 示例10: wrangler.toml 配置
// ========================================

/*
name = "my-pages-project"
compatibility_date = "2026-01-01"

# Pages Functions 配置
[functions]
# 最大请求时间（毫秒）
max_duration = 30000

# KV 命名空间绑定
[[kv_namespaces]]
binding = "MY_KV"
id = "your-kv-namespace-id"

# D1 数据库绑定
[[d1_databases]]
binding = "DB"
database_name = "my-database"
database_id = "your-database-id"

# R2 存储桶绑定
[[r2_buckets]]
binding = "MY_BUCKET"
bucket_name = "my-bucket"

# 环境变量
[vars]
ENVIRONMENT = "production"
API_URL = "https://api.example.com"
*/
