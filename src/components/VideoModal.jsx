import { useEffect, useState, useRef } from 'react'
import VideoPlayer from './VideoPlayer'
import { useLang } from '../i18n/LanguageContext'

export default function VideoModal({ video, onClose }) {
  const { t } = useLang()
  const [animate, setAnimate] = useState(false)
  const modalRef = useRef(null)
  const isClosedRef = useRef(false)

  const handleClose = () => {
    if (isClosedRef.current) return
    isClosedRef.current = true
    setAnimate(false)
    setTimeout(onClose, 200)
  }

  useEffect(() => {
    // Trigger scale/fade-in transition on mount
    const timer = requestAnimationFrame(() => setAnimate(true))

    // Stop any previously playing unmuted videos outside this modal
    document.querySelectorAll('video').forEach(v => {
      if (modalRef.current && modalRef.current.contains(v)) return
      if (!v.paused && !v.muted) {
        v.pause()
      }
    })

    const onKey = e => {
      if (e.key === 'Escape') {
        handleClose()
      }
    }
    window.addEventListener('keydown', onKey)

    // Listen for iOS webkitendfullscreen event on video inside modal (when exiting native iOS player)
    const videoEl = modalRef.current?.querySelector('video')
    const handleIOSFullscreenEnd = () => {
      handleClose()
    }
    if (videoEl) {
      videoEl.addEventListener('webkitendfullscreen', handleIOSFullscreenEnd)
    }

    return () => {
      cancelAnimationFrame(timer)
      window.removeEventListener('keydown', onKey)
      if (videoEl) {
        videoEl.removeEventListener('webkitendfullscreen', handleIOSFullscreenEnd)
      }
    }
  }, [])

  return (
    <div
      ref={modalRef}
      className={`fixed inset-0 z-[200] flex flex-col items-center justify-center p-3 sm:p-6 transition-all duration-300 ${
        animate ? 'bg-black/90 backdrop-blur-xl opacity-100' : 'bg-black/0 backdrop-blur-none opacity-0'
      }`}
      onClick={handleClose}
      style={{
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)',
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
      }}
    >
      {/* 
        Fixed Close Button Pill positioned on viewport at z-[300]. 
        Positioned OUTSIDE the video element bounds & above WebKit touch layers so taps on iPhone / iOS Safari register 100% reliably.
      */}
      <button
        onClick={(e) => {
          e.stopPropagation()
          handleClose()
        }}
        onTouchEnd={(e) => {
          e.stopPropagation()
          e.preventDefault()
          handleClose()
        }}
        aria-label="Close modal"
        className="fixed z-[300] flex items-center gap-2 px-4 py-2.5 rounded-full bg-black/80 backdrop-blur-md border border-white/30 text-white hover:bg-brand-red hover:border-brand-red active:scale-95 transition-all duration-200 shadow-2xl"
        style={{
          top: 'calc(env(safe-area-inset-top, 0px) + 16px)',
          right: 'calc(env(safe-area-inset-right, 0px) + 16px)',
          touchAction: 'manipulation',
        }}
      >
        <span className="text-xs font-bold tracking-wider uppercase text-white/90">
          {t('Close', 'إغلاق')}
        </span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-white">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {/* Main Video Box */}
      <div
        className={`relative w-full max-w-5xl bg-black border border-white/10 rounded-2xl sm:rounded-3xl shadow-2xl shadow-black/90 overflow-hidden transform transition-all duration-300 ${
          animate ? 'scale-100 translate-y-0 opacity-100' : 'scale-95 translate-y-4 opacity-0'
        }`}
        onClick={e => e.stopPropagation()}
      >
        {/* Video Player Container */}
        <div className="relative bg-black aspect-video w-full">
          <VideoPlayer video={video} autoPlay={true} loop={false} rounded={false} />
        </div>
      </div>
    </div>
  )
}
