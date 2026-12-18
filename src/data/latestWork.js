import { videos } from './projects'

// "Our Latest Work" carousel on the home page: ids from projects.js, in display order.
// logo: client logo in public/latest-logos, as <logo>-dark.webp and <logo>-light.webp
const ITEMS = [
  { id: 1601, logo: 'tk-vr' },
  { id: 1602, logo: 'cafe-chantee' },
  { id: 1603, logo: 'vm' },
  { id: 1604, logo: 'drip-drop' },
]

export const latestWork = ITEMS
  .map(({ id, logo }) => ({ ...videos.find(v => v.id === id), logo }))
  .filter(w => w.src)
