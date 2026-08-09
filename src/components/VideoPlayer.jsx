import { useEffect } from 'react'
import { thumbUrl } from '../data/projects'

export default function VideoPlayer({
  src,
  video,
  title,
  poster,
  autoPlay = false,
  muted = false,
  loop = true,
  playsInline = true,
  controls = true,
  className = '',
  rounded = true,
}) {
  const resolvedSrc = src || video?.src
  const resolvedTitle = title || video?.title || 'Video'
  const resolvedPoster = poster || video?.poster || (video ? thumbUrl(video) : undefined)

  const logDevEvent = (name, detail) => {
    if (import.meta.env.DEV) {
      console.log(`[VideoPlayer ${name}]`, resolvedSrc, detail || '')
    }
  }

  useEffect(() => {
    if (import.meta.env.DEV && resolvedSrc) {
      console.log(`[VideoPlayer Init] ${resolvedSrc}`)
    }
  }, [resolvedSrc])

  const handlePlay = (e) => {
    if (!muted) {
      const container = e?.target?.closest ? (e.target.closest('div') || e.target) : e?.target
      document.querySelectorAll('video').forEach(v => {
        if (container && container.contains && container.contains(v)) {
          return // Do not pause videos inside the currently playing container!
        }
        if (!v.muted && !v.paused) {
          v.pause()
        }
      })
    }
  }

  if (!resolvedSrc) {
    return null
  }

  // Background / Ambient player without controls overlay
  if (!controls) {
    return (
      <video
        src={resolvedSrc}
        autoPlay={autoPlay}
        muted={muted}
        loop={loop}
        playsInline={playsInline}
        controlsList="nodownload noplaybackrate noremoteplayback"
        disablePictureInPicture={true}
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        onPlay={(e) => { handlePlay(e); logDevEvent('playing') }}
        onLoadStart={() => logDevEvent('loadstart')}
        onLoadedMetadata={() => logDevEvent('loadedmetadata')}
        onCanPlay={() => logDevEvent('canplay')}
        onCanPlayThrough={() => logDevEvent('canplaythrough')}
        onWaiting={() => logDevEvent('waiting')}
        onStalled={() => logDevEvent('stalled')}
        onError={(e) => logDevEvent('error', e)}
        className={`absolute inset-0 w-full h-full object-cover overflow-hidden pointer-events-none select-none ${className}`}
      />
    )
  }

  // Native Video Player with complete Controls (Download disabled, Picture-in-Picture disabled, Right-click disabled)
  return (
    <div
      className={`video-ratio overflow-hidden select-none ${className}`}
      style={rounded ? undefined : { borderRadius: 0 }}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      <video
        src={resolvedSrc}
        poster={resolvedPoster || undefined}
        controls
        controlsList="nodownload noplaybackrate noremoteplayback"
        disablePictureInPicture={true}
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        autoPlay={autoPlay}
        muted={muted}
        loop={loop}
        playsInline={playsInline}
        preload="metadata"
        onPlay={(e) => { handlePlay(e); logDevEvent('playing') }}
        onCanPlay={(e) => logDevEvent('canplay', e)}
        onCanPlayThrough={(e) => logDevEvent('canplaythrough', e)}
        onWaiting={(e) => logDevEvent('waiting', e)}
        onStalled={(e) => logDevEvent('stalled', e)}
        onError={(e) => logDevEvent('error', e)}
        className="absolute inset-0 w-full h-full object-contain bg-black select-none"
      />
    </div>
  )
}
