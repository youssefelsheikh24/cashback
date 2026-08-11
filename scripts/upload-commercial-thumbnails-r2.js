import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const accountId = process.env.R2_ACCOUNT_ID;
const accessKeyId = process.env.R2_ACCESS_KEY_ID;
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
const bucketName = process.env.R2_BUCKET_NAME || 'cashback-media';

if (!accountId || !accessKeyId || !secretAccessKey) {
  console.error('Missing R2 environment variables in .env');
  process.exit(1);
}

const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

const filesToUpload = [
  'b-visuals-2.webp',
  'b-visuals.webp',
  'balance-4.webp',
  'vodafone-egypt.webp',
];

async function upload() {
  console.log(`Uploading ${filesToUpload.length} thumbnails to R2 bucket "${bucketName}"...`);
  
  for (const filename of filesToUpload) {
    const localPath = path.resolve('public/thumbnails/commercial', filename);
    const r2Key = `thumbnails/commercial/${filename}`;

    if (!fs.existsSync(localPath)) {
      console.error(`File not found: ${localPath}`);
      continue;
    }

    const fileStream = fs.readFileSync(localPath);
    console.log(`Uploading ${filename} (${fileStream.length} bytes) to ${r2Key}...`);

    try {
      await r2.send(
        new PutObjectCommand({
          Bucket: bucketName,
          Key: r2Key,
          Body: fileStream,
          ContentType: 'image/webp',
          CacheControl: 'public, max-age=31536000, immutable',
        })
      );
      console.log(`✓ Successfully uploaded: https://media.cashback.marketing/${r2Key}`);
    } catch (err) {
      console.error(`✗ Error uploading ${filename}:`, err);
    }
  }

  console.log('\nAll uploads finished!');
}

upload();
