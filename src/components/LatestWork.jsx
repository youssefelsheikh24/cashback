import { useCallback, useEffect, useRef, useState } from 'react'
import { latestWork } from '../data/latestWork'
import { useLang } from '../i18n/LanguageContext'
import { Orn } from '../christmas/Xmas'

const N = latestWork.length
const SWIPE = 45 // px of horizontal drag that counts as a swipe

// Position relative to the centre: -1 left, 0 centre, 1 right, 2+ hidden.
const offsetOf = (i, active) => ((i - active + 1 + N) % N) - 1

const slideStyle = d => {
  if (d === 0) return { transform: 'translateX(-50%)', zIndex: 3, opacity: 1 }
  if (d === 1 || d === -1) return { transform: `translateX(${-50 + d * 74}%) scale(0.8)`, zIndex: 2, opacity: 0.55 }
  return { transform: 'translateX(-50%) scale(0.6)', zIndex: 1, opacity: 0, visibility: 'hidden' }
}

const Chevron = ({ left }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points={left ? '15 18 9 12 15 6' : '9 18 15 12 9 6'} />
  </svg>
)

export default function LatestWork() {
  const { t } = useLang()
  const [active, setActive] = useState(0)
  const [muted, setMuted] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [inView, setInView] = useState(false)
  const [seen, setSeen] = useState(false) // no video is downloaded until the section is reached
  const trackRef = useRef(null)
  const videoRef = useRef(null)
  const barRef = useRef(null)
  const userPaused = useRef(false)
  const drag = useRef(null)
  const dragged = useRef(false)

  const goTo = useCallback(i => { userPaused.current = false; setActive((i + N) % N) }, [])
  const step = useCallback(dir => { userPaused.current = false; setActive(a => (a + dir + N) % N) }, [])

  // Visitors who prefer reduced motion start each video themselves
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) userPaused.current = true
  }, [])

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      setInView(e.isIntersecting)
      if (e.isIntersecting) setSeen(true)
    }, { threshold: 0.35 })
    io.observe(trackRef.current)
    return () => io.disconnect()
  }, [])

  // Play the centre video while the section is on screen, pause it otherwise
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    if (!inView) { v.pause(); return }
    if (userPaused.current) return
    v.play().catch(err => {
      // The browser refused to start with sound: carry on muted
      if (err.name === 'NotAllowedError' && !v.muted) { v.muted = true; setMuted(true); v.play().catch(() => {}) }
    })
  }, [active, inView, seen])

  // Sideways trackpad / wheel scrolling. One gesture moves one video; vertical
  // scrolling is left alone so the page still scrolls normally.
  useEffect(() => {
    const el = trackRef.current
    let locked = false
    let timer
    const onWheel = e => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      clearTimeout(timer)
      timer = setTimeout(() => { locked = false }, 160)
      if (locked || Math.abs(e.deltaX) < 8) return
      locked = true
      step(e.deltaX > 0 ? 1 : -1)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => { el.removeEventListener('wheel', onWheel); clearTimeout(timer) }
  }, [step])

  const onPointerDown = e => {
    dragged.current = false
    if (e.button === 0) drag.current = { x: e.clientX, id: e.pointerId }
  }
  const onPointerMove = e => {
    if (!drag.current || dragged.current || Math.abs(e.clientX - drag.current.x) < 10) return
    dragged.current = true
    trackRef.current.setPointerCapture(drag.current.id)
  }
  const onPointerUp = e => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    drag.current = null
    // Forget the drag once its own click has passed, so keyboard clicks still work
    setTimeout(() => { dragged.current = false }, 50)
    if (Math.abs(dx) >= SWIPE) step(dx < 0 ? 1 : -1)
  }
  // A drag must not also count as a click on the video underneath
  const onClickCapture = e => {
    if (!dragged.current) return
    dragged.current = false
    e.preventDefault()
    e.stopPropagation()
  }

  const togglePlay = () => {
    const v = videoRef.current
    if (!v) return
    userPaused.current = !v.paused
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }
  const toggleSound = () => {
    const v = videoRef.current
    const next = !muted
    if (v) v.muted = next
    if (!next) document.querySelectorAll('video').forEach(o => { if (o !== v && !o.muted && !o.paused) o.pause() })
    setMuted(next)
  }

  const roundBtn = 'w-11 h-11 rounded-full flex items-center justify-center transition-colors duration-200'

  return (
    <section
      aria-label={t('Our Latest Work', 'أحدث أعمالنا')}
      aria-roledescription="carousel"
      className="relative overflow-hidden py-14 sm:py-20"
    >
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 text-center mb-8 sm:mb-10">
        <Orn name="reindeer" motion="bob" className="hidden sm:block left-[16%] -top-4 w-14" />
        <Orn name="candy-cane-stripe" motion="sway" delay={0.2} className="hidden sm:block right-[17%] -top-3 w-9" />
        <h2 className="font-bebas text-4xl sm:text-5xl text-white">
          {t(<>OUR LATEST <span className="text-brand-red">WORK</span></>, <>أحدث <span className="text-brand-red">أعمالنا</span></>)}
        </h2>
      </div>

      {/* dir=ltr keeps left and right literal in Arabic too */}
      <div
        ref={trackRef}
        dir="ltr"
        tabIndex={0}
        aria-label={t('Videos, use the left and right arrow keys', 'الفيديوهات، استخدم السهمين الأيمن والأيسر')}
        role="group"
        onKeyDown={e => {
          if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
          if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { drag.current = null }}
        onClickCapture={onClickCapture}
        onContextMenu={e => e.preventDefault()}
        className="relative w-full h-[40vw] sm:h-[26vw] lg:h-[min(22vw,44vh,350px)] select-none cursor-grab active:cursor-grabbing focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-red"
        style={{ touchAction: 'pan-y' }}
      >
        {latestWork.map((w, i) => {
          const d = offsetOf(i, active)
          const center = d === 0
          return (
            <div
              key={w.id}
              className="absolute top-0 left-1/2 h-full aspect-video rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 bg-black shadow-2xl transition-all duration-500 ease-out motion-reduce:transition-none"
              style={slideStyle(d)}
            >
              <img src={w.poster} alt="" draggable="false" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
              {center && seen && (
                <video
                  ref={videoRef}
                  src={w.src}
                  poster={w.poster}
                  muted={muted}
                  playsInline
                  preload="metadata"
                  controlsList="nodownload noremoteplayback"
                  disablePictureInPicture
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onEnded={() => step(1)}
                  onTimeUpdate={e => {
                    const v = e.currentTarget
                    if (barRef.current && v.duration) barRef.current.style.transform = `scaleX(${v.currentTime / v.duration})`
                  }}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
              {center ? (
                <>
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={`${playing ? t('Pause', 'إيقاف') : t('Play', 'تشغيل')} ${w.title}`}
                    className="absolute inset-0 w-full h-full flex items-center justify-center cursor-[inherit]"
                  >
                    {!playing && (
                      <span className="w-16 h-16 rounded-full bg-[rgba(0,0,0,0.55)] border-2 border-[#fff] text-[#fff] flex items-center justify-center">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" className="ml-1" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3" /></svg>
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={toggleSound}
                    aria-label={muted ? t('Turn sound on', 'تشغيل الصوت') : t('Turn sound off', 'كتم الصوت')}
                    className={`${roundBtn} absolute bottom-3 right-3 sm:bottom-4 sm:right-4 bg-[rgba(0,0,0,0.6)] text-[#fff] hover:bg-brand-red`}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
                      {muted
                        ? <><line x1="22" y1="9" x2="16" y2="15" /><line x1="16" y1="9" x2="22" y2="15" /></>
                        : <><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></>}
                    </svg>
                  </button>
                  <span ref={barRef} aria-hidden="true" className="absolute bottom-0 left-0 w-full h-1 bg-brand-red origin-left pointer-events-none" style={{ transform: 'scaleX(0)' }} />
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`${t('Show', 'عرض')} ${w.title}`}
                  className="absolute inset-0 w-full h-full cursor-pointer"
                />
              )}
            </div>
          )
        })}
      </div>

      <div dir="ltr" className="mt-6 flex items-center justify-center gap-5">
        <button type="button" onClick={() => step(-1)} aria-label={t('Previous video', 'الفيديو السابق')} className={`${roundBtn} border border-white/20 text-white hover:border-brand-red hover:text-brand-red`}>
          <Chevron left />
        </button>
        <div className="min-w-[9rem] text-center">
          <p aria-live="polite" dir="auto" className="text-sm font-semibold text-white">{latestWork[active].title}</p>
          <div className="flex justify-center mt-1">
            {latestWork.map((w, i) => (
              <button key={w.id} type="button" onClick={() => goTo(i)} aria-label={`${t('Show', 'عرض')} ${w.title}`} aria-current={i === active} className="h-6 px-1 flex items-center">
                <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === active ? 'w-6 bg-brand-red' : 'w-1.5 bg-white/30'}`} />
              </button>
            ))}
          </div>
        </div>
        <button type="button" onClick={() => step(1)} aria-label={t('Next video', 'الفيديو التالي')} className={`${roundBtn} border border-white/20 text-white hover:border-brand-red hover:text-brand-red`}>
          <Chevron />
        </button>
      </div>
    </section>
  )
}
