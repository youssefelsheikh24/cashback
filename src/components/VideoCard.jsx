import { useState } from 'react'
import VideoModal from './VideoModal'
import { categoriesAr, thumbUrl } from '../data/projects'
import { useLang } from '../i18n/LanguageContext'

export default function VideoCard({ video, large = false }) {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  const posterUrl = thumbUrl(video)

  const handleImageError = (e) => {
    const img = e.currentTarget
    if (img.dataset.failed) {
      img.style.display = 'none'
      return
    }
    img.dataset.failed = 'true'
    if (img.src && img.src.includes('media.cashback.marketing/thumbnails/')) {
      const localPath = img.src.split('media.cashback.marketing')[1]
      img.src = localPath
    } else if (img.src && img.src.includes('/thumbnails/')) {
      const relPath = img.src.substring(img.src.indexOf('/thumbnails/'))
      img.src = `https://media.cashback.marketing${relPath}`
    }
  }

  return (
    <>
      <div
        className={`group relative cursor-pointer card-hover border border-white/10 overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl hover:shadow-brand-red/10 transition-all duration-300 select-none ${large ? 'col-span-2 row-span-2' : ''}`}
        style={{ background: 'rgb(var(--surface2-rgb))' }}
        onClick={() => setOpen(true)}
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
      >
        {/* Thumbnail / Image Preview */}
        <div className="relative overflow-hidden aspect-video bg-neutral-950 flex items-center justify-center">
          {posterUrl ? (
            <>
              {/* Ambient blurred backdrop matching image colors */}
              <img
                src={posterUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover blur-xl opacity-40 scale-110 pointer-events-none select-none"
                onError={handleImageError}
                onDragStart={(e) => e.preventDefault()}
              />
              {/* Main clear image — displayed at its full uncropped size within the frame */}
              <img
                src={posterUrl}
                alt="Video project"
                className="relative z-10 max-w-full max-h-full object-contain transition-transform duration-700 ease-out md:group-hover:scale-105 select-none"
                loading="lazy"
                onError={handleImageError}
                onDragStart={(e) => e.preventDefault()}
                onContextMenu={(e) => e.preventDefault()}
              />
            </>
          ) : video.src ? (
            <>
              <video
                src={`${video.src}#t=0.5`}
                preload="metadata"
                muted
                playsInline
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover blur-xl opacity-40 scale-110 pointer-events-none select-none"
              />
              <video
                src={`${video.src}#t=0.5`}
                preload="metadata"
                muted
                playsInline
                className="relative z-10 max-w-full max-h-full object-contain transition-transform duration-700 ease-out md:group-hover:scale-105 select-none pointer-events-none"
              />
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-neutral-900 via-neutral-800 to-black" />
          )}

          {/* Subtle dark overlay */}
          <div className="absolute inset-0 z-20 bg-black/20 md:bg-black/10 md:group-hover:bg-black/40 transition-colors duration-300 pointer-events-none" />

          {/* Duration */}
          {video.duration && (
            <span className="absolute top-3 right-3 z-30 text-[10px] font-mono text-white/80 bg-black/60 px-2 py-0.5 rounded-full" style={{ ['--fg-rgb']: '255 255 255' }}>
              {video.duration}
            </span>
          )}

          {/* Centered Play button overlay */}
          <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-white/90 bg-black/50 backdrop-blur-md flex items-center justify-center text-white shadow-xl shadow-black/40 md:opacity-0 md:group-hover:opacity-100 md:scale-90 md:group-hover:scale-100 group-hover:border-brand-red group-hover:bg-brand-red/80 transition-all duration-300 ease-out">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" className="ml-1 text-white">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            </div>
          </div>
        </div>

        {/* Info */}
        {(video.description || video.client || video.views || video.year) && (
          <div className="p-4">
            {video.description && <p className="text-[11px] text-brand-gray mb-3 line-clamp-2">{video.description}</p>}
            {(video.client || video.views || video.year) && (
              <div className="flex items-center justify-between pt-1 border-t border-white/5">
                <span className="text-[10px] text-brand-gray uppercase tracking-wider font-medium">{video.client}</span>
                <div className="flex items-center gap-3">
                  {video.views && (
                    <span className="flex items-center gap-1 text-[10px] text-brand-gray">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      {video.views}
                    </span>
                  )}
                  {video.year && <span className="text-[10px] text-brand-gray">{video.year}</span>}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bottom red line accent on hover */}
        <div className="absolute bottom-0 left-0 h-0.5 w-0 bg-brand-red group-hover:w-full transition-all duration-500" />
      </div>

      {open && <VideoModal video={video} onClose={() => setOpen(false)} />}
    </>
  )
}
