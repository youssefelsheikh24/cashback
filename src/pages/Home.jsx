import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { videos, stats, categoriesAr } from '../data/projects'
import { useLang } from '../i18n/LanguageContext'
import VideoCard from '../components/VideoCard'
import VideoPlayer from '../components/VideoPlayer'
import Counter from '../components/Counter'
import ClientMarquee from '../components/ClientMarquee'
import LatestWork from '../components/LatestWork'
import useReveal from '../hooks/useReveal'
import { Orn, Hang, Glow } from '../christmas/Xmas'

// Distinct categories that have at least one video (used for the featured tabs)
// Main Ads is left out: those videos already play in the Latest Work carousel above
const tabCats = [...new Set(videos.map(v => v.category))].filter(c => c !== 'Main Ads')

export default function Home() {
  const { t } = useLang()
  const heroRef = useRef(null)
  const revealRef = useReveal()
  const desktopVideoRef = useRef(null)
  const mobileVideoRef = useRef(null)

  // Featured-videos category navigation
  const [activeCat, setActiveCat] = useState(tabCats[0])
  const catVideos = videos.filter(v => v.category === activeCat)
  const mainVideo = catVideos[0]

  // Only the hero video this screen shows is downloaded (640px = Tailwind sm)
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 640px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)')
    const onChange = () => setWide(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Play the visible hero video, and pause it once scrolled past so the videos
  // further down get the whole connection
  useEffect(() => {
    const shown = wide ? desktopVideoRef.current : mobileVideoRef.current
    const hidden = wide ? mobileVideoRef.current : desktopVideoRef.current
    hidden?.pause()
    if (!shown) return
    shown.muted = true
    shown.defaultMuted = true
    let on = null
    const update = () => {
      const next = shown.getBoundingClientRect().bottom > 0
      if (next === on) return
      on = next
      if (on) shown.play().catch(() => {})
      else shown.pause()
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [wide])

  // Parallax on hero text
  useEffect(() => {
    let ticking = false
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (heroRef.current) {
            heroRef.current.style.transform = `translateY(${window.scrollY * 0.3}px)`
          }
          ticking = false
        })
        ticking = true
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div>
      {/* ─── HERO ─────────────────────────────────────────────── */}
      {/* Hero stays cinematic (dark overlay + white text) in both themes */}
      <section className="relative min-h-screen supports-[height:100svh]:min-h-[100svh] flex flex-col justify-between overflow-hidden pt-36 sm:pt-[168px] pb-10 sm:pb-16" style={{ ['--bg-rgb']: '13 13 13', ['--fg-rgb']: '255 255 255' }}>
        {/* Background video */}
        <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
          {/* Desktop / Landscape video */}
          <video
            ref={desktopVideoRef}
            src={wide ? 'https://media.cashback.marketing/videos/hero-section/hero-cashback.mp4' : undefined}
            autoPlay
            muted
            loop
            playsInline
            controlsList="nodownload"
            onContextMenu={(e) => e.preventDefault()}
            preload="auto"
            className="hidden sm:block absolute inset-0 w-full h-full object-cover scale-[1.02]"
          />
          {/* Mobile video */}
          <video
            ref={mobileVideoRef}
            src={wide ? undefined : 'https://media.cashback.marketing/videos/hero-section/logomotion_16x9_nocrop.mp4'}
            autoPlay
            muted
            loop
            playsInline
            controlsList="nodownload"
            onContextMenu={(e) => e.preventDefault()}
            preload="auto"
            className="block sm:hidden absolute inset-0 w-full h-full object-cover scale-[1.02]"
          />
          {/* Dark gradient overlay — heavier on the left side to boost contrast for left-aligned text */}
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgb(var(--bg-rgb) /0.85) 0%, rgb(var(--bg-rgb) /0.5) 60%, rgb(var(--bg-rgb) /0.3) 100%)' }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgb(var(--bg-rgb) /0.35) 0%, transparent 60%, rgb(var(--bg-rgb) /1) 100%)' }} />
          {/* Red vignette */}
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 40%, rgb(var(--bg-rgb) /0.7) 100%)' }} />
        </div>

        {/* ─── Christmas decorations: above the video overlays, below the text (z-10) ─── */}
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ zIndex: 5 }}>
          <Glow className="xmas-hero-glow" particles={10} />
          {/* Bells hanging from the top edge (below the fixed navbar) */}
          <Hang name="golden-bells" len={235} className="hidden md:block right-[31%] lg:right-[30%] rtl:right-auto rtl:left-[4%] w-[84px] lg:w-[104px]" />
          {/* Red & green baubles hanging from the navbar edge */}
          <Orn name="baubles" motion="sway" delay={0.6} className="hidden xl:block right-[16%] top-[70px] w-[104px]" />
          <Hang name="golden-bells" len={175} delay={1.3} className="hidden sm:block right-[6%] w-[70px] lg:w-[86px]" />
          {/* Floating candy cane */}
          <Orn name="candy-cane" motion="float" delay={0.4} className="right-[27%] top-[max(50%,304px)] sm:right-[26%] sm:top-[52%] lg:top-[56%] w-[34px] sm:w-[48px] lg:w-[58px]" style={{ rotate: '-14deg' }} />
          {/* Nutcracker standing guard on the right. From lg up its width is capped at 16vh so on
              short laptop screens it stays below the hanging baubles and navbar lights. */}
          <Orn name="nutcracker-soldier" motion="none" delay={0.2} className="right-4 top-[max(44%,304px)] w-[clamp(40px,calc(26vh-114px),72px)] sm:right-[5%] sm:top-auto sm:bottom-[26%] sm:w-[104px] md:bottom-auto md:top-[40%] md:w-[118px] lg:top-auto lg:bottom-[9%] lg:right-[4%] lg:w-[min(150px,16vh)] xl:right-[11%] xl:w-[min(168px,16vh)]" />
          {/* Christmas tree in the bottom-right corner */}
          <Orn name="christmas-tree" motion="none" delay={0.5} className="right-[104px] top-[56%] w-[50px] sm:hidden xl:block xl:right-[3%] xl:top-auto xl:bottom-[6%] xl:w-[112px]" />
          {/* Gift bow tucked by the tree */}
          <Orn name="bow" motion="bob" delay={0.8} className="hidden xl:block right-[8.6%] bottom-[4%] w-[54px]" style={{ rotate: '-8deg' }} />
        </div>

        {/* Hero Top Content (Headline) — Positioned at Top */}
        <div ref={heroRef} className="relative z-10 text-left rtl:text-right px-6 sm:px-10 lg:px-16 max-w-4xl w-full mr-auto ml-0">
          <h1 className="font-bebas text-[clamp(2.5rem,7vw,5.8rem)] leading-[0.95] text-white text-shadow">
            {t(<>WE DON'T CREATE<br />CONTENT.<br /><span className="text-brand-red">WE CREATE BRANDS</span><br />PEOPLE REMEMBER.</>,
               <>نحن لا نصنع<br />محتوى.<br /><span className="text-brand-red">نحن نصنع علامات</span><br />يتذكرها الناس.</>)}
          </h1>
        </div>

        {/* Hero Bottom Content (Action Buttons) — Positioned at Bottom */}
        <div className="relative z-10 text-left rtl:text-right px-6 sm:px-10 lg:px-16 max-w-4xl w-full mr-auto ml-0 mt-8">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-start gap-3 sm:gap-4">
            <Link to="/portfolio" className="btn-primary text-center">
              {t('View Our Work', 'شاهد أعمالنا')}
            </Link>
            <Link to="/contact" className="btn-ghost text-center">
              {t('Contact Us', 'تواصل معنا')}
            </Link>
          </div>
        </div>
      </section>

      {/* ─── LATEST WORK ───────────────────────────────────────── */}
      <LatestWork />

      {/* ─── CLIENT MARQUEE ─────────────────────────────────────── */}
      <ClientMarquee />

      {/* ─── MISSION ──────────────────────────────────────────────── */}
      <section ref={revealRef} className="relative py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="relative">
            {/* Christmas: bells beside the section label */}
            <Orn name="golden-bells" motion="sway" className="-top-10 right-0 rtl:right-auto rtl:left-0 w-16 sm:w-20" />
            <p className="text-brand-red text-[10px] tracking-[0.4em] uppercase mb-4">{t('Our Mission', 'مهمتنا')}</p>
            <h2 className="reveal font-bebas text-5xl sm:text-6xl leading-tight text-white mb-6">
              {t(<>CINEMATIC PRECISION.<br /><span className="text-brand-red">REAL RESULTS.</span></>,
                 <>دقّة سينمائية.<br /><span className="text-brand-red">نتائج حقيقية.</span></>)}
            </h2>
            <p className="reveal text-brand-gray text-base leading-relaxed mb-6" style={{ transitionDelay: '0.1s' }}>
              {t('We engineer high-impact narratives across digital and physical mediums. Every frame, every cut, every pixel is crafted with the obsessive precision of a modern darkroom.', 'نصمّم حكايات عالية التأثير عبر الوسائط الرقمية والمادية. كل لقطة وكل قطع وكل بكسل يُصاغ بدقّة هوسية كغرفة تحميض حديثة.')}
            </p>
            <p className="reveal text-brand-gray text-base leading-relaxed mb-8" style={{ transitionDelay: '0.2s' }}>
              {t("We don't just capture footage — we engineer reality. Our methodology strips away the superfluous, leaving only high-impact, uncompromising visual truth.", 'نحن لا نلتقط لقطات فحسب — بل نهندس الواقع. منهجنا يزيل الزائد، ولا يترك سوى حقيقة بصرية عالية التأثير لا تقبل المساومة.')}
            </p>
            <Link to="/services" className="reveal btn-primary inline-block" style={{ transitionDelay: '0.3s' }}>
              {t('Explore Services', 'استكشف الخدمات')}
            </Link>
          </div>
          <div className="reveal relative grid grid-cols-2 gap-4" style={{ transitionDelay: '0.1s' }}>
            {/* Christmas: bow on the stats block, snowflake drifting in the empty space */}
            <Orn name="bow" motion="bob" delay={0.2} className="-top-6 -left-4 rtl:left-auto rtl:-right-4 w-14 sm:w-16" style={{ rotate: '-14deg' }} />
            <Orn name="snowflake" motion="spin" delay={0.4} className="hidden md:block -bottom-10 -right-6 w-12" />
            {/* Christmas: nutcracker peeking out from behind the stats (wide screens, where there is margin) */}
            <Orn name="nutcracker-peek" motion="peek" delay={0.3} className="hidden min-[1400px]:block left-full top-[10%] -ml-4 w-[60px]" style={{ zIndex: -1 }} />
            {stats.map(s => (
              <div key={s.label} className="p-6 border border-white/8 text-center rounded-2xl" style={{ background: 'rgb(var(--surface-rgb))' }}>
                <Counter target={s.value} suffix={s.suffix} />
                <p className="text-[10px] tracking-[0.2em] uppercase text-brand-gray mt-2">{t(s.label, s.labelAr)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURED VIDEOS ─────────────────────────────────────── */}
      <section className="relative py-14 sm:py-20 px-4 sm:px-6" style={{ background: 'rgb(var(--bg2-rgb))' }}>
        <Orn name="baubles" motion="sway" className="hidden xl:block top-0 right-[3%] w-16" />
        <div className="max-w-6xl mx-auto">
          <div className="relative text-center mb-8">
            {/* Christmas: tree and gingerbread man flanking the heading */}
            <Orn name="christmas-tree" motion="bob" className="left-[4%] sm:left-[20%] top-0 w-9 sm:w-12" />
            <Orn name="gingerbread-santa" motion="float" delay={0.3} className="right-[4%] sm:right-[20%] top-1 w-10 sm:w-14" />
            <p className="text-brand-red text-[10px] tracking-[0.4em] uppercase mb-3">{t('Selected Works', 'أعمال مختارة')}</p>
            <h2 className="font-bebas text-4xl sm:text-5xl text-white">{t('FEATURED REELS', 'أبرز الأعمال')}</h2>
          </div>

          {/* Category navbar */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-10">
            {tabCats.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCat(cat)}
                className={`px-5 py-2 rounded-full text-[11px] font-semibold tracking-widest uppercase transition-all duration-300 border ${
                  activeCat === cat
                    ? 'bg-brand-red border-brand-red text-white'
                    : 'bg-transparent border-white/15 text-brand-gray hover:text-white hover:border-white/40'
                }`}
              >
                {t(cat, categoriesAr[cat] || cat)}
              </button>
            ))}
          </div>

          {/* Main autoplay video of the active category */}
          {mainVideo && (
            <div className="relative">
            {/* Christmas: candy cane hanging off the player's corner */}
            <Orn name="plaid-bow" motion="bob" delay={0.1} className="hidden sm:block -top-8 -left-7 rtl:left-auto rtl:-right-7 w-16 lg:w-[72px]" style={{ zIndex: 6, rotate: '-14deg' }} />
            <Orn name="candy-cane" motion="sway" delay={0.2} className="hidden sm:block -top-10 -right-4 rtl:right-auto rtl:-left-4 w-10 lg:w-12" style={{ zIndex: 6, rotate: '10deg' }} />
            <div className="rounded-3xl overflow-hidden border border-white/8 bg-black shadow-2xl">
              <VideoPlayer key={mainVideo.id} video={mainVideo} rounded={false} />
              <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  {mainVideo.description && <p className="text-xs text-brand-gray mt-1 max-w-xl">{mainVideo.description}</p>}
                </div>
                {(mainVideo.views || mainVideo.duration || mainVideo.year) && (
                  <div className="flex gap-6 text-center flex-shrink-0">
                    {mainVideo.views && (
                      <div>
                        <p className="font-bebas text-2xl text-brand-red">{mainVideo.views}</p>
                        <p className="text-[10px] text-brand-gray uppercase tracking-wider">{t('Views', 'مشاهدة')}</p>
                      </div>
                    )}
                    {mainVideo.duration && (
                      <div>
                        <p className="font-bebas text-2xl text-white">{mainVideo.duration}</p>
                        <p className="text-[10px] text-brand-gray uppercase tracking-wider">{t('Duration', 'المدة')}</p>
                      </div>
                    )}
                    {mainVideo.year && (
                      <div>
                        <p className="font-bebas text-2xl text-white">{mainVideo.year}</p>
                        <p className="text-[10px] text-brand-gray uppercase tracking-wider">{t('Year', 'السنة')}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            </div>
          )}

          {/* Other videos in this category — 3 below the main (4 total), then "View More" */}
          {catVideos.length > 1 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
              {catVideos.slice(1, 4).map(v => (
                <VideoCard key={v.id} video={v} />
              ))}
            </div>
          )}

          {/* View More button */}
          <div className="mt-12 text-center">
            <Link to="/portfolio" className="btn-primary inline-block text-sm px-10 py-4">
              {t('View More', 'عرض المزيد')}
            </Link>
          </div>
        </div>
      </section>

      {/* ─── PROCESS CTA ─────────────────────────────────────────── */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 relative overflow-hidden">
        {/* Christmas: hanging bells + candy cane, tree and reindeer at the base */}
        <Glow className="xmas-soft-glow" particles={6} />
        <Hang name="golden-bells" len={40} className="left-[6%] sm:left-[12%] w-12 sm:w-20" />
        <Hang name="candy-cane" len={30} delay={1.1} className="right-[7%] sm:right-[13%] w-7 sm:w-11" />
        <Orn name="christmas-tree" motion="none" className="hidden lg:block left-[7%] bottom-10 w-20" />
        <Orn name="reindeer" motion="bob" delay={0.3} className="hidden lg:block right-[7%] bottom-8 w-24 xl:w-28" />
        <div className="absolute inset-0 pointer-events-none">
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(212,175,55,0.08) 0%, transparent 70%)' }} />
        </div>
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <p className="text-brand-red text-[10px] tracking-[0.4em] uppercase mb-4">{t('Ready?', 'جاهز؟')}</p>
          <h2 className="font-bebas text-5xl sm:text-7xl text-white mb-6">
            {t(<>LET'S CREATE SOMETHING <span className="text-brand-red">ICONIC.</span></>,
               <>لنصنع شيئًا <span className="text-brand-red">استثنائيًا.</span></>)}
          </h2>
          <p className="text-brand-gray mb-10 max-w-xl mx-auto">
            {t('Whether you need a comprehensive digital overhaul or a focused cinematic campaign, our studio is ready to bring your vision to life.', 'سواء كنت تحتاج إلى تحول رقمي شامل أو حملة سينمائية مركّزة، استوديونا جاهز لتحويل رؤيتك إلى واقع.')}
          </p>
          <Link to="/contact" className="btn-primary inline-block text-sm px-10 py-4">
            {t('Contact Us', 'تواصل معنا')}
          </Link>
        </div>
      </section>
    </div>
  )
}
