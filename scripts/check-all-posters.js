import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import https from 'https'
import { videos } from '../src/data/projects.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.resolve(__dirname, '..')
const publicThumbnailsDir = path.join(rootDir, 'public', 'thumbnails')

function checkUrl(url) {
  return new Promise((resolve) => {
    const req = https.request(url, { method: 'HEAD', timeout: 5000 }, (res) => {
      resolve(res.statusCode)
    })
    req.on('error', () => resolve(0))
    req.on('timeout', () => { req.destroy(); resolve(0) })
    req.end()
  })
}

async function runCheck() {
  console.log(`Checking ${videos.length} videos...`)
  let missingPosterCount = 0
  let missingLocalCount = 0
  let remote404Count = 0

  const categoriesMap = new Map()

  for (const v of videos) {
    const cat = v.category || 'Unknown'
    if (!categoriesMap.has(cat)) {
      categoriesMap.set(cat, { total: 0, missingPoster: 0, missingLocal: 0, remote404: 0 })
    }
    const catStats = categoriesMap.get(cat)
    catStats.total++

    if (!v.poster) {
      missingPosterCount++
      catStats.missingPoster++
      console.log(`[MISSING POSTER PROP] ID ${v.id} (${v.category}): ${v.src}`)
      continue
    }

    // Check local file
    const match = v.poster.match(/media\.cashback\.marketing\/thumbnails\/(.+)$/)
    if (match) {
      const localRel = decodeURIComponent(match[1])
      const fullLocalPath = path.join(publicThumbnailsDir, ...localRel.split('/'))
      if (!fs.existsSync(fullLocalPath) || fs.statSync(fullLocalPath).size === 0) {
        missingLocalCount++
        catStats.missingLocal++
        console.log(`[MISSING LOCAL FILE] ID ${v.id} (${v.category}): ${localRel}`)
      }
    } else {
      console.log(`[NON-R2 POSTER] ID ${v.id} (${v.category}): ${v.poster}`)
    }

    // Check remote URL status
    const status = await checkUrl(v.poster)
    if (status !== 200) {
      remote404Count++
      catStats.remote404++
      console.log(`[REMOTE 404/ERR ${status}] ID ${v.id} (${v.category}): ${v.poster}`)
    }
  }

  console.log('\n==================================================')
  console.log('CATEGORY BREAKDOWN')
  console.log('==================================================')
  for (const [cat, stats] of categoriesMap.entries()) {
    console.log(`${cat.padEnd(20)}: ${stats.total} videos | missingPoster: ${stats.missingPoster} | missingLocal: ${stats.missingLocal} | remote404: ${stats.remote404}`)
  }

  console.log('\n==================================================')
  console.log(`TOTAL VIDEOS: ${videos.length}`)
  console.log(`MISSING POSTER PROP: ${missingPosterCount}`)
  console.log(`MISSING LOCAL FILE: ${missingLocalCount}`)
  console.log(`REMOTE 404/ERR: ${remote404Count}`)
  console.log('==================================================')
}

runCheck()
