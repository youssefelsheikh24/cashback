import { videos } from './projects'

// "Our Latest Work" carousel on the home page: ids from projects.js, in display order.
const IDS = [1601, 1602, 1603, 1604]

export const latestWork = IDS.map(id => videos.find(v => v.id === id)).filter(Boolean)
