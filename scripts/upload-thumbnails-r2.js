import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'

dotenv.config()

const accountId = process.env.R2_ACCOUNT_ID
const accessKeyId = process.env.R2_ACCESS_KEY_ID
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY
const bucketName = process.env.R2_BUCKET_NAME || 'cashback-media'

if (!accountId || !accessKeyId || !secretAccessKey) {
  console.error('Missing R2 environment variables in .env')
  process.exit(1)
}

const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
})

function getFilesRecursively(dir) {
  let results = []
  const list = fs.readdirSync(dir)
  list.forEach(file => {
    const filePath = path.join(dir, file)
    const stat = fs.statSync(filePath)
    if (stat && stat.isDirectory()) {
      results = results.concat(getFilesRecursively(filePath))
    } else if (file.endsWith('.webp')) {
      results.push(filePath)
    }
  })
  return results
}

async function uploadAll() {
  const thumbnailsDir = path.resolve('public/thumbnails')
  if (!fs.existsSync(thumbnailsDir)) {
    console.error('public/thumbnails directory does not exist')
    process.exit(1)
  }

  const allFiles = getFilesRecursively(thumbnailsDir)
  console.log(`Found ${allFiles.length} WebP thumbnail files in public/thumbnails...`)

  let successCount = 0
  let failCount = 0

  for (const filePath of allFiles) {
    const relativePath = path.relative(path.resolve('public'), filePath).replace(/\\/g, '/')
    const r2Key = relativePath // e.g. thumbnails/gym/gymz-edit.webp
    const fileBuffer = fs.readFileSync(filePath)

    console.log(`Uploading ${r2Key} (${fileBuffer.length} bytes)...`)

    try {
      await r2.send(
        new PutObjectCommand({
          Bucket: bucketName,
          Key: r2Key,
          Body: fileBuffer,
          ContentType: 'image/webp',
          CacheControl: 'public, max-age=31536000, immutable',
        })
      )
      console.log(`  ✓ Uploaded: https://media.cashback.marketing/${r2Key}`)
      successCount++
    } catch (err) {
      console.error(`  ✗ Failed to upload ${r2Key}:`, err.message || err)
      failCount++
    }
  }

  console.log('\n==================================================')
  console.log(`R2 Upload Complete: ${successCount} uploaded, ${failCount} failed.`)
  console.log('==================================================')
}

uploadAll()
