import { execSync } from 'child_process';
import ffmpegPath from 'ffmpeg-static';
import fs from 'fs';
import path from 'path';

const videos = [
  {
    name: 'b-visuals-2.webp',
    url: 'https://media.cashback.marketing/videos/commercial/B-visuals%202.mp4'
  },
  {
    name: 'b-visuals.webp',
    url: 'https://media.cashback.marketing/videos/commercial/B-visuals.mp4'
  },
  {
    name: 'balance-4.webp',
    url: 'https://media.cashback.marketing/videos/commercial/Balance%204.mp4'
  },
  {
    name: 'vodafone-egypt.webp',
    url: 'https://media.cashback.marketing/videos/commercial/Vodafone%20Egypt.mp4'
  }
];

const outDir = path.resolve('public/thumbnails/commercial');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

console.log(`Extracting thumbnails using ffmpeg: ${ffmpegPath}`);

for (const vid of videos) {
  const outputPath = path.join(outDir, vid.name);
  console.log(`\nProcessing ${vid.name}...`);
  console.log(`URL: ${vid.url}`);

  // Seek to 00:00:01.5 to capture a clear non-black frame, capture 1 frame, scale width to 720 (preserving aspect ratio)
  const cmd = `"${ffmpegPath}" -ss 00:00:01.5 -i "${vid.url}" -vframes 1 -vf "scale=720:-1" -c:v libwebp -quality 85 -y "${outputPath}"`;
  
  try {
    execSync(cmd, { stdio: 'inherit' });
    console.log(`✓ Saved thumbnail: ${outputPath}`);
  } catch (err) {
    console.error(`✗ Error generating thumbnail for ${vid.name}:`, err.message);
    // Fallback try at 0.5s if 1.5s fails
    try {
      const fallbackCmd = `"${ffmpegPath}" -ss 00:00:00.5 -i "${vid.url}" -vframes 1 -vf "scale=720:-1" -c:v libwebp -quality 85 -y "${outputPath}"`;
      execSync(fallbackCmd, { stdio: 'inherit' });
      console.log(`✓ Saved fallback thumbnail: ${outputPath}`);
    } catch (err2) {
      console.error(`✗ Fallback failed for ${vid.name}:`, err2.message);
    }
  }
}

console.log('\nAll done!');
