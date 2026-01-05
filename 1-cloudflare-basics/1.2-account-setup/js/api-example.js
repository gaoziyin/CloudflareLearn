/**
 * 1.2 Cloudflare API Token 验证与基础操作示例
 * 演示如何使用 API Token 与 Cloudflare API 交互
 */

// 配置 - 从环境变量读取 Token（安全做法）
const CF_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;
const CF_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;

// API 基础 URL
const API_BASE = 'https://api.cloudflare.com/client/v4';

/**
 * 通用 API 请求函数
 */
async function cfApiRequest(endpoint, method = 'GET', body = null) {
    const options = {
        method,
        headers: {
            'Authorization': `Bearer ${CF_API_TOKEN}`,
            'Content-Type': 'application/json',
        },
    };

    if (body) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_BASE}${endpoint}`, options);
    return response.json();
}

/**
 * 验证 Token 是否有效
 */
async function verifyToken() {
    console.log('🔑 验证 API Token...\n');

    const result = await cfApiRequest('/user/tokens/verify');

    if (result.success) {
        console.log('✅ Token 状态:', result.result.status);
        console.log('   Token ID:', result.result.id);
    } else {
        console.log('❌ Token 验证失败:', result.errors);
    }

    return result;
}

/**
 * 获取账户信息
 */
async function getAccountInfo() {
    console.log('\n📋 获取账户信息...\n');

    const result = await cfApiRequest('/accounts');

    if (result.success) {
        for (const account of result.result) {
            console.log(`   账户名: ${account.name}`);
            console.log(`   账户ID: ${account.id}`);
            console.log(`   类型: ${account.type}`);
            console.log('');
        }
    }

    return result;
}

/**
 * 获取所有 Zone（网站）
 */
async function listZones() {
    console.log('🌐 获取网站列表...\n');

    const result = await cfApiRequest('/zones');

    if (result.success) {
        if (result.result.length === 0) {
            console.log('   暂无网站，请先添加网站');
        } else {
            for (const zone of result.result) {
                console.log(`   域名: ${zone.name}`);
                console.log(`   Zone ID: ${zone.id}`);
                console.log(`   状态: ${zone.status}`);
                console.log(`   套餐: ${zone.plan.name}`);
                console.log('   ---');
            }
        }
    }

    return result;
}

/**
 * 获取用户信息
 */
async function getUserInfo() {
    console.log('\n👤 获取用户信息...\n');

    const result = await cfApiRequest('/user');

    if (result.success) {
        const user = result.result;
        console.log(`   邮箱: ${user.email}`);
        console.log(`   用户名: ${user.username || '未设置'}`);
        console.log(`   两步验证: ${user.two_factor_authentication_enabled ? '✅ 已开启' : '❌ 未开启'}`);
        console.log(`   创建时间: ${user.created_on}`);
    }

    return result;
}

// 主程序
async function main() {
    console.log('='.repeat(50));
    console.log('    Cloudflare API 测试工具');
    console.log('='.repeat(50));

    // 检查 Token 是否配置
    if (!CF_API_TOKEN) {
        console.log('\n❌ 错误: 未设置 CLOUDFLARE_API_TOKEN 环境变量');
        console.log('\n请先设置环境变量:');
        console.log('  Windows (PowerShell):');
        console.log('    $env:CLOUDFLARE_API_TOKEN = "your-token-here"');
        console.log('  Linux/Mac:');
        console.log('    export CLOUDFLARE_API_TOKEN="your-token-here"');
        return;
    }

    try {
        // 执行各项检查
        await verifyToken();
        await getUserInfo();
        await getAccountInfo();
        await listZones();

        console.log('='.repeat(50));
        console.log('✅ API 测试完成！');
    } catch (error) {
        console.error('❌ 请求失败:', error.message);
    }
}

// 运行
main();

/*
 * 使用方法:
 * 
 * 1. 设置环境变量
 *    $env:CLOUDFLARE_API_TOKEN = "your-api-token"
 * 
 * 2. 运行脚本
 *    node api-example.js
 * 
 * 预期输出:
 * ==================================================
 *     Cloudflare API 测试工具
 * ==================================================
 * 🔑 验证 API Token...
 * 
 * ✅ Token 状态: active
 *    Token ID: xxxxxxxx
 * 
 * 👤 获取用户信息...
 * 
 *    邮箱: user@example.com
 *    两步验证: ✅ 已开启
 *    ...
 */

module.exports = {
    cfApiRequest,
    verifyToken,
    getAccountInfo,
    listZones,
    getUserInfo
};
