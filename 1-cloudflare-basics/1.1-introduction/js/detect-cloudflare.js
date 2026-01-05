/**
 * 1.1 Cloudflare 检测工具
 * 用于检测目标网站是否使用 Cloudflare
 */

// 检测应答头中的 Cloudflare 标识
function detectCloudflareHeaders(headers) {
    const cfIndicators = {
        'cf-ray': 'Cloudflare 请求追踪 ID',
        'cf-cache-status': '缓存状态',
        'server': '服务器标识',
        'cf-request-id': '请求 ID',
    };

    const results = {};

    for (const [header, description] of Object.entries(cfIndicators)) {
        if (headers[header]) {
            results[header] = {
                value: headers[header],
                description: description
            };
        }
    }

    // 检查 server 头是否为 cloudflare
    const isCloudflare = headers['server']?.toLowerCase().includes('cloudflare')
        || headers['cf-ray'] !== undefined;

    return {
        isCloudflare,
        headers: results
    };
}

// 解析 CF-Ray 头信息
function parseCfRay(cfRay) {
    // CF-Ray 格式: <ray-id>-<colo>
    // 例如: 8f1234567890abcd-HKG
    if (!cfRay) return null;

    const parts = cfRay.split('-');
    if (parts.length !== 2) return null;

    return {
        rayId: parts[0],           // 请求唯一标识
        coloCode: parts[1],        // 数据中心代码
        description: `请求经过 ${parts[1]} 数据中心处理`
    };
}

// 常见的 Cloudflare 数据中心代码
const CLOUDFLARE_COLOS = {
    'HKG': '香港',
    'SIN': '新加坡',
    'NRT': '东京',
    'LAX': '洛杉矶',
    'SJC': '圣何塞',
    'ORD': '芝加哥',
    'LHR': '伦敦',
    'FRA': '法兰克福',
    'CDG': '巴黎',
    'AMS': '阿姆斯特丹',
    'SYD': '悉尼',
    'ICN': '首尔',
    'TPE': '台北',
    'KHH': '高雄',
    'BOM': '孟买',
    'PVG': '上海',
    'CAN': '广州',
};

// 示例使用
const exampleHeaders = {
    'cf-ray': '8f1234567890abcd-HKG',
    'cf-cache-status': 'HIT',
    'server': 'cloudflare',
    'content-type': 'text/html'
};

console.log('=== Cloudflare 检测示例 ===\n');

const detection = detectCloudflareHeaders(exampleHeaders);
console.log('是否使用 Cloudflare:', detection.isCloudflare ? '✅ 是' : '❌ 否');
console.log('\n检测到的 Cloudflare 头:');
for (const [header, info] of Object.entries(detection.headers)) {
    console.log(`  ${header}: ${info.value} (${info.description})`);
}

const rayInfo = parseCfRay(exampleHeaders['cf-ray']);
if (rayInfo) {
    console.log(`\nCF-Ray 解析:`);
    console.log(`  请求 ID: ${rayInfo.rayId}`);
    console.log(`  数据中心: ${rayInfo.coloCode} (${CLOUDFLARE_COLOS[rayInfo.coloCode] || '未知'})`);
}

// 导出供其他模块使用
module.exports = {
    detectCloudflareHeaders,
    parseCfRay,
    CLOUDFLARE_COLOS
};
