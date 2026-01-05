// examples/upload-with-cache.js
// 这个脚本演示了如何在上传时设置“大师级”的缓存头

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
// 请配置环境变量
const ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;
const BUCKET_NAME = "my-assets-bucket";

const S3 = new S3Client({
    region: "auto",
    endpoint: `https://${ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
        accessKeyId: ACCESS_KEY_ID,
        secretAccessKey: SECRET_ACCESS_KEY,
    },
});

async function uploadAssets() {
    // 1. 上传一个哈希过的静态资源 (永远缓存)
    await S3.send(new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: "css/style.a1b2c3d4.css",
        Body: "body { background: #000; }",
        ContentType: "text/css",
        CacheControl: "public, max-age=31536000, immutable" // 1年 + 不可变
    }));
    console.log("Uploaded immutable CSS.");

    // 2. 上传一个可变资源 (如头像，需频繁验证)
    await S3.send(new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: "users/avatar-123.jpg",
        Body: Buffer.from("...image data..."),
        ContentType: "image/jpeg",
        CacheControl: "public, max-age=3600, must-revalidate" // 1小时 + 必须验证
    }));
    console.log("Uploaded mutable Avatar.");
}

uploadAssets().catch(console.error);
