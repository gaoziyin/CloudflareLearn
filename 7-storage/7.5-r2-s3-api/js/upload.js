// examples/upload.js
// 运行前请安装依赖: npm install @aws-sdk/client-s3

import { S3Client, PutObjectCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";
// 注意：实际项目中请从环境变量读取密钥，不要硬编码！
const ACCESS_KEY_ID = "YOUR_ACCESS_KEY_ID";
const SECRET_ACCESS_KEY = "YOUR_SECRET_ACCESS_KEY";
const ACCOUNT_ID = "YOUR_ACCOUNT_ID";
const BUCKET_NAME = "demo-bucket";

const S3 = new S3Client({
    region: "auto",
    endpoint: `https://${ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
        accessKeyId: ACCESS_KEY_ID,
        secretAccessKey: SECRET_ACCESS_KEY,
    },
});

async function main() {
    try {
        console.log("Uploading file...");
        await S3.send(new PutObjectCommand({
            Bucket: BUCKET_NAME,
            Key: "s3-api-test.txt",
            Body: "Hello from AWS SDK!",
        }));
        console.log("Upload success!");

        console.log("Listing files:");
        const list = await S3.send(new ListObjectsV2Command({
            Bucket: BUCKET_NAME
        }));

        list.Contents?.forEach((file) => {
            console.log(` - ${file.Key} (${file.Size} bytes)`);
        });

    } catch (err) {
        console.error("Error:", err);
    }
}

main();
