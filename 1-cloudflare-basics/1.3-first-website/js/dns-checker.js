/**
 * Cloudflare DNS 检查工具
 * 
 * 用于检查网站的 DNS 配置和 Cloudflare 代理状态
 * 
 * 使用方法:
 *   node dns-checker.js example.com
 * 
 * 功能:
 *   - 检查 NS 记录是否指向 Cloudflare
 *   - 检查响应头中的 Cloudflare 标识
 *   - 验证 SSL 证书状态
 */

const dns = require('dns').promises;
const https = require('https');
const http = require('http');

// Cloudflare NS 服务器的域名后缀
const CLOUDFLARE_NS_SUFFIX = '.ns.cloudflare.com';

// Cloudflare IP 范围（部分示例）
const CLOUDFLARE_IP_PREFIXES = [
    '103.21.244.',
    '103.22.200.',
    '103.31.4.',
    '104.16.',
    '104.17.',
    '104.18.',
    '104.19.',
    '104.20.',
    '104.21.',
    '104.22.',
    '104.23.',
    '104.24.',
    '104.25.',
    '104.26.',
    '104.27.',
    '108.162.',
    '131.0.72.',
    '141.101.',
    '162.158.',
    '172.64.',
    '172.65.',
    '172.66.',
    '172.67.',
    '173.245.',
    '188.114.',
    '190.93.',
    '197.234.',
    '198.41.'
];

/**
 * 检查 NS 记录
 */
async function checkNS(domain) {
    console.log('\n📡 检查 NS 记录...');
    console.log('─'.repeat(50));

    try {
        const nsRecords = await dns.resolveNs(domain);
        console.log(`域名 ${domain} 的 NS 记录:`);

        let isCloudflare = false;
        nsRecords.forEach((ns, index) => {
            const cfStatus = ns.endsWith(CLOUDFLARE_NS_SUFFIX) ? '✅ Cloudflare' : '❌ 非 Cloudflare';
            console.log(`  ${index + 1}. ${ns} ${cfStatus}`);
            if (ns.endsWith(CLOUDFLARE_NS_SUFFIX)) {
                isCloudflare = true;
            }
        });

        return {
            success: true,
            records: nsRecords,
            isCloudflare
        };
    } catch (error) {
        console.log(`❌ 无法获取 NS 记录: ${error.message}`);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * 检查 A 记录
 */
async function checkA(domain) {
    console.log('\n🌐 检查 A 记录...');
    console.log('─'.repeat(50));

    try {
        const addresses = await dns.resolve4(domain);
        console.log(`域名 ${domain} 的 A 记录:`);

        let hasCloudflareIP = false;
        addresses.forEach((ip, index) => {
            const isCF = CLOUDFLARE_IP_PREFIXES.some(prefix => ip.startsWith(prefix));
            const cfStatus = isCF ? '🟠 Cloudflare IP' : '⚪ 非 Cloudflare IP';
            console.log(`  ${index + 1}. ${ip} ${cfStatus}`);
            if (isCF) hasCloudflareIP = true;
        });

        return {
            success: true,
            addresses,
            hasCloudflareIP
        };
    } catch (error) {
        console.log(`❌ 无法获取 A 记录: ${error.message}`);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * 检查 HTTP 响应头
 */
function checkHTTPHeaders(domain) {
    return new Promise((resolve) => {
        console.log('\n📋 检查 HTTP 响应头...');
        console.log('─'.repeat(50));

        const url = `https://${domain}`;
        console.log(`请求: ${url}`);

        const req = https.request(url, { method: 'HEAD' }, (res) => {
            const headers = res.headers;

            // 检查 Cloudflare 特有的头
            const cfRay = headers['cf-ray'];
            const cfCacheStatus = headers['cf-cache-status'];
            const server = headers['server'];
            const altSvc = headers['alt-svc'];

            console.log('\n响应状态:', res.statusCode);
            console.log('\n关键响应头:');
            console.log(`  Server: ${server || '未设置'}`);
            console.log(`  CF-Ray: ${cfRay || '未设置'}`);
            console.log(`  CF-Cache-Status: ${cfCacheStatus || '未设置'}`);

            const isCloudflare = !!(cfRay || (server && server.toLowerCase().includes('cloudflare')));

            if (isCloudflare) {
                console.log('\n✅ 确认: 该网站使用 Cloudflare 代理');

                if (cfRay) {
                    // CF-Ray 格式: <ray-id>-<datacenter>
                    const parts = cfRay.split('-');
                    if (parts.length >= 2) {
                        const datacenter = parts[parts.length - 1];
                        console.log(`  📍 数据中心: ${datacenter}`);
                    }
                }

                if (cfCacheStatus) {
                    const cacheExplanation = {
                        'HIT': '从缓存返回',
                        'MISS': '从源站获取',
                        'EXPIRED': '缓存过期，从源站获取',
                        'STALE': '返回过期缓存',
                        'BYPASS': '跳过缓存',
                        'DYNAMIC': '动态内容，不缓存',
                        'REVALIDATED': '重新验证后返回'
                    };
                    console.log(`  💾 缓存状态: ${cfCacheStatus} (${cacheExplanation[cfCacheStatus] || '未知'})`);
                }
            } else {
                console.log('\n❌ 该网站未使用 Cloudflare 代理');
            }

            resolve({
                success: true,
                statusCode: res.statusCode,
                cfRay,
                cfCacheStatus,
                server,
                isCloudflare
            });
        });

        req.on('error', (error) => {
            console.log(`\n❌ 请求失败: ${error.message}`);
            resolve({
                success: false,
                error: error.message
            });
        });

        req.setTimeout(10000, () => {
            req.destroy();
            console.log('\n❌ 请求超时');
            resolve({
                success: false,
                error: '请求超时'
            });
        });

        req.end();
    });
}

/**
 * 检查 SSL 证书
 */
function checkSSL(domain) {
    return new Promise((resolve) => {
        console.log('\n🔒 检查 SSL 证书...');
        console.log('─'.repeat(50));

        const options = {
            host: domain,
            port: 443,
            method: 'GET',
            rejectUnauthorized: true
        };

        const req = https.request(options, (res) => {
            const cert = res.socket.getPeerCertificate();

            if (cert && Object.keys(cert).length > 0) {
                console.log(`\n证书信息:`);
                console.log(`  主体: ${cert.subject?.CN || 'N/A'}`);
                console.log(`  颁发者: ${cert.issuer?.O || 'N/A'}`);
                console.log(`  有效期: ${cert.valid_from} 至 ${cert.valid_to}`);

                // 检查是否是 Cloudflare 证书
                const issuer = cert.issuer?.O || '';
                const isCloudflareSSL = issuer.toLowerCase().includes('cloudflare');

                if (isCloudflareSSL) {
                    console.log(`  🟠 Cloudflare 颁发的证书`);
                }

                resolve({
                    success: true,
                    subject: cert.subject?.CN,
                    issuer: cert.issuer?.O,
                    validFrom: cert.valid_from,
                    validTo: cert.valid_to,
                    isCloudflareSSL
                });
            } else {
                console.log('❌ 无法获取证书信息');
                resolve({
                    success: false,
                    error: '无法获取证书'
                });
            }
        });

        req.on('error', (error) => {
            console.log(`❌ SSL 检查失败: ${error.message}`);
            resolve({
                success: false,
                error: error.message
            });
        });

        req.setTimeout(10000, () => {
            req.destroy();
            resolve({
                success: false,
                error: '请求超时'
            });
        });

        req.end();
    });
}

/**
 * 生成总结报告
 */
function generateReport(domain, results) {
    console.log('\n');
    console.log('═'.repeat(50));
    console.log('📊 检查报告总结');
    console.log('═'.repeat(50));
    console.log(`\n域名: ${domain}\n`);

    const checks = [
        {
            name: 'NS 记录指向 Cloudflare',
            status: results.ns.isCloudflare
        },
        {
            name: 'A 记录解析到 Cloudflare IP',
            status: results.a.hasCloudflareIP
        },
        {
            name: 'HTTP 响应包含 CF-Ray',
            status: results.http.isCloudflare
        },
        {
            name: 'SSL 证书有效',
            status: results.ssl.success
        }
    ];

    checks.forEach((check, index) => {
        const icon = check.status ? '✅' : '❌';
        console.log(`  ${index + 1}. ${icon} ${check.name}`);
    });

    const allPassed = checks.every(c => c.status);

    console.log('\n' + '─'.repeat(50));
    if (allPassed) {
        console.log('🎉 该网站已正确配置 Cloudflare！');
    } else if (checks.some(c => c.status)) {
        console.log('⚠️  该网站部分使用了 Cloudflare');
    } else {
        console.log('ℹ️  该网站未使用 Cloudflare');
    }
    console.log('═'.repeat(50));
}

/**
 * 主函数
 */
async function main() {
    const domain = process.argv[2];

    if (!domain) {
        console.log('Cloudflare DNS 检查工具');
        console.log('─'.repeat(30));
        console.log('\n用法: node dns-checker.js <域名>');
        console.log('\n示例:');
        console.log('  node dns-checker.js cloudflare.com');
        console.log('  node dns-checker.js example.com');
        process.exit(1);
    }

    console.log('═'.repeat(50));
    console.log(`🔍 Cloudflare DNS 检查工具`);
    console.log(`📍 检查域名: ${domain}`);
    console.log('═'.repeat(50));

    // 执行所有检查
    const results = {
        ns: await checkNS(domain),
        a: await checkA(domain),
        http: await checkHTTPHeaders(domain),
        ssl: await checkSSL(domain)
    };

    // 生成报告
    generateReport(domain, results);
}

// 运行
main().catch(console.error);
