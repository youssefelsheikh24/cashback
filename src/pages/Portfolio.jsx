import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { videos, categories, categoriesAr, thumbUrl } from '../data/projects'
import VideoCard from '../components/VideoCard'
import { useLang } from '../i18n/LanguageContext'
import { Orn, Hang, Glow } from '../christmas/Xmas'

export default function Portfolio() {
  const { t } = useLang()
  const [active, setActive] = useState('All')
  const [filtered, setFiltered] = useState(videos)
  const [visible, setVisible] = useState(false)
  const headerRef = useRef(null)

  const filterRef = useRef(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)
  const isDragging = useRef(false)
  const startX = useRef(0)
  const scrollLeftStart = useRef(0)

  const checkScroll = () => {
    if (!filterRef.current) return
    const { scrollLeft, scrollWidth, clientWidth } = filterRef.current
    const maxScroll = scrollWidth - clientWidth
    setCanScrollLeft(Math.abs(scrollLeft) > 5)
    setCanScrollRight(Math.abs(scrollLeft) < maxScroll - 5)
  }

  useEffect(() => {
    const container = filterRef.current
    if (!container) return

    const handleWheel = (e) => {
      if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault()
        container.scrollLeft += (e.deltaX || e.deltaY) * 1.5
      }
    }

    container.addEventListener('wheel', handleWheel, { passive: false })
    container.addEventListener('scroll', checkScroll)
    window.addEventListener('resize', checkScroll)
    checkScroll()

    return () => {
      container.removeEventListener('wheel', handleWheel)
      container.removeEventListener('scroll', checkScroll)
      window.removeEventListener('resize', checkScroll)
    }
  }, [])

  const scroll = (direction) => {
    if (!filterRef.current) return
    const distance = 320
    const isRtl = document.documentElement.dir === 'rtl'
    const sign = isRtl ? -1 : 1
    const amount = direction === 'left' ? -distance * sign : distance * sign
    filterRef.current.scrollBy({ left: amount, behavior: 'smooth' })
  }

  const handleMouseDown = (e) => {
    isDragging.current = true
    startX.current = e.pageX - filterRef.current.offsetLeft
    scrollLeftStart.current = filterRef.current.scrollLeft
  }
  const handleMouseLeave = () => { isDragging.current = false }
  const handleMouseUp = () => { isDragging.current = false }
  const handleMouseMove = (e) => {
    if (!isDragging.current) return
    e.preventDefault()
    const x = e.pageX - filterRef.current.offsetLeft
    const walk = (x - startX.current) * 1.5
    filterRef.current.scrollLeft = scrollLeftStart.current - walk
  }

  const featuredAllCategories = [
    'Main Ads',
    'Commercial',
    'Automotive',
    'Real Estate',
    'Medical Content',
    'Furniture',
    'Events',
    'Restaurants',
    'Jewelry',
    'Fashion',
    'Cafés',
    'Fitness & Gyms'
  ]

  const handleSelectCategory = (cat) => {
    setActive(cat)
    setTimeout(() => {
      if (filterRef.current) {
        const activeBtn = filterRef.current.querySelector(`[data-cat="${cat}"]`)
        if (activeBtn) {
          activeBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
        }
      }
      const filterSection = document.getElementById('portfolio-filters')
      if (filterSection) {
        filterSection.scrollIntoView({ behavior: 'smooth' })
      }
    }, 50)
  }

  useEffect(() => {
    setVisible(false)
    const timer = setTimeout(() => {
      setFiltered(active === 'All' ? videos : videos.filter(v => v.category === active))
      setVisible(true)
    }, 150)
    return () => clearTimeout(timer)
  }, [active])

  return (
    <div>
      {/* Header */}
      <section className="relative overflow-hidden pt-28 pb-14 sm:pt-36 sm:pb-20 px-4 sm:px-6 text-center" style={{ background: 'linear-gradient(180deg, rgb(var(--surface-rgb)) 0%, rgb(var(--bg-rgb)) 100%)' }}>
        {/* Christmas: gingerbread man and tree flanking the title */}
        <Glow className="xmas-soft-glow" particles={6} />
        <Orn name="gingerbread-santa" motion="float" className="left-3 bottom-4 w-10 sm:left-[7%] sm:bottom-auto sm:top-[42%] sm:w-16 lg:w-20" />
        <Orn name="christmas-tree" motion="none" delay={0.2} className="right-3 bottom-4 w-8 sm:right-[7%] sm:bottom-auto sm:top-[40%] sm:w-14 lg:w-16" />
        <Hang name="snowflake" len={110} delay={0.8} className="hidden md:block left-[20%] w-10" />
        <Orn name="baubles" motion="sway" delay={0.4} className="hidden lg:block right-[22%] top-[84px] w-16" />
        <p className="relative z-10 text-brand-red text-[10px] tracking-[0.5em] uppercase mb-4">{t('Our Work', 'أعمالنا')}</p>
        <h1 className="font-bebas text-6xl sm:text-8xl text-white mb-4">
          {t(<>SELECTED <span className="text-brand-red">WORKS</span></>, <>أعمال <span className="text-brand-red">مختارة</span></>)}
        </h1>
        <p className="text-brand-gray max-w-lg mx-auto text-sm leading-relaxed">
          {t('Explore our portfolio of high-impact storytelling, blending cinematic artistry with cutting-edge visual techniques for global brands.', 'استكشف معرض أعمالنا في السرد عالي التأثير، الذي يمزج الفن السينمائي بأحدث التقنيات البصرية لعلامات عالمية.')}
        </p>
      </section>

      {/* Filters */}
      <section id="portfolio-filters" className="px-4 sm:px-6 py-5 relative z-10" style={{ background: 'rgb(var(--bg-rgb))', borderBottom: '1px solid rgb(var(--fg-rgb) / 0.06)' }}>
        <div className="max-w-7xl mx-auto relative flex items-center group">
          {/* Left Scroll Button */}
          <button
            onClick={() => scroll('left')}
            className={`hidden sm:flex absolute left-0 z-10 w-9 h-9 rounded-full items-center justify-center bg-black/80 border border-white/20 text-white shadow-xl hover:bg-brand-red hover:border-brand-red transition-all duration-200 ${
              canScrollLeft ? 'opacity-100 cursor-pointer' : 'opacity-0 pointer-events-none'
            }`}
            aria-label="Scroll left"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          {/* Categories Container */}
          <div
            ref={filterRef}
            onMouseDown={handleMouseDown}
            onMouseLeave={handleMouseLeave}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
            className="flex gap-2 sm:gap-3 overflow-x-auto py-2 px-1 sm:px-10 scrollbar-hide items-center cursor-grab active:cursor-grabbing select-none"
            style={{ scrollBehavior: 'smooth' }}
          >
            {categories.map(cat => (
              <button
                key={cat}
                data-cat={cat}
                onClick={() => handleSelectCategory(cat)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 border ${
                  active === cat
                    ? 'bg-brand-red text-white border-brand-red shadow-lg shadow-brand-red/20 scale-105'
                    : 'bg-white/5 text-brand-gray border-white/10 hover:border-white/30 hover:text-white'
                }`}
              >
                {t(cat, categoriesAr[cat] || cat)}
              </button>
            ))}
          </div>

          {/* Right Scroll Button */}
          <button
            onClick={() => scroll('right')}
            className={`hidden sm:flex absolute right-0 z-10 w-9 h-9 rounded-full items-center justify-center bg-black/80 border border-white/20 text-white shadow-xl hover:bg-brand-red hover:border-brand-red transition-all duration-200 ${
              canScrollRight ? 'opacity-100 cursor-pointer' : 'opacity-0 pointer-events-none'
            }`}
            aria-label="Scroll right"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </section>

      {/* Video Grid */}
      <section className="px-4 sm:px-6 py-12 max-w-7xl mx-auto">
        {/* Stats bar */}
        <div className="flex items-center justify-between mb-8">
          <p className="text-xs text-brand-gray">
            {active === 'All' ? (
              t(
                <>Showing <span className="text-white font-medium">Featured Categories</span> (up to 3 projects each)</>,
                <>عرض <span className="text-white font-medium">فئات مختارة</span> (حتى ٣ مشاريع لكل فئة)</>
              )
            ) : (
              t(
                <>Showing <span className="text-white font-medium">{filtered.length}</span> projects in {t(active, categoriesAr[active] || active)}</>,
                <>عرض <span className="text-white font-medium">{filtered.length}</span> مشروع في {t(active, categoriesAr[active] || active)}</>
              )
            )}
          </p>
          <div className="flex items-center gap-1 text-brand-gray text-xs">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            {t('Grid View', 'عرض شبكي')}
          </div>
        </div>

        <div className="transition-opacity duration-300" style={{ opacity: visible ? 1 : 0 }}>
          {active === 'All' ? (
            <div className="space-y-16">
              {featuredAllCategories.map((cat, ci) => {
                const catVids = videos.filter(v => v.category === cat).slice(0, 3)
                if (catVids.length === 0) return null
                return (
                  <div key={cat} className="border-b border-white/6 pb-12 last:border-b-0 last:pb-0">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-6 bg-brand-red rounded-full" />
                        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-wide">
                          {t(cat, categoriesAr[cat] || cat)}
                        </h2>
                      </div>
                      <button
                        onClick={() => handleSelectCategory(cat)}
                        className="flex items-center gap-2 text-xs font-semibold text-brand-red hover:text-white px-4 py-2 rounded-full border border-brand-red/30 hover:border-brand-red hover:bg-brand-red transition-all duration-300 group cursor-pointer"
                      >
                        <span>{t('See More', 'عرض المزيد')}</span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform">
                          <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {catVids.map((video, vi) => (
                        <div key={video.id} className="relative">
                          <VideoCard video={video} />
                          {/* Christmas: one ornament peeking over a corner of the first card per category */}
                          {vi === 0 && <CardOrn i={ci} />}
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((video, i) => (
                  <div
                    key={video.id}
                    className="relative"
                    style={{ transitionDelay: `${i * 60}ms`, transform: visible ? 'translateY(0)' : 'translateY(20px)', opacity: visible ? 1 : 0, transition: 'all 0.4s ease' }}
                  >
                    <VideoCard video={video} />
                    {i % 4 === 0 && <CardOrn i={i / 4} />}
                  </div>
                ))}
              </div>

              {filtered.length === 0 && (
                <div className="text-center py-24 text-brand-gray">
                  <p className="text-4xl mb-3">📽</p>
                  <p>{t('No projects in this category yet.', 'لا توجد مشاريع في هذه الفئة بعد.')}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>



      {/* CTA */}
      <section className="relative overflow-hidden py-14 sm:py-20 px-4 text-center">
        <Hang name="golden-bells" len={36} className="left-[8%] sm:left-[18%] w-12 sm:w-16" />
        <Hang name="candy-cane" len={24} delay={1} className="right-[9%] sm:right-[19%] w-7 sm:w-9" />
        <Orn name="reindeer" motion="bob" delay={0.3} className="hidden lg:block right-[5%] bottom-0 w-20" />
        <Orn name="candy-cane-stripe" motion="float" delay={0.5} className="hidden lg:block left-[6%] bottom-8 w-10" style={{ rotate: '-12deg' }} />
        <h2 className="font-bebas text-5xl text-white mb-4">
          {t(<>READY TO <span className="text-brand-red">COLLABORATE?</span></>, <>جاهز <span className="text-brand-red">للتعاون؟</span></>)}
        </h2>
        <p className="text-brand-gray mb-8 max-w-md mx-auto text-sm">{t("Let's build something that demands attention.", 'لنصنع شيئًا يفرض الانتباه.')}</p>
        <Link to="/contact" className="btn-primary inline-block px-10">{t('Book a Call', 'احجز مكالمة')}</Link>
      </section>
    </div>
  )
}

// Christmas: gingerbread / tree ornaments that sit on the card's outer top
// corner (towards the gap between cards), mostly outside it, so the
// thumbnail and the category heading stay clear.
const CARD_ORNS = [
  { name: 'gingerbread-santa', motion: 'float', cls: '-top-5 sm:-top-7 -right-4 rtl:right-auto rtl:-left-4 w-11 sm:w-12', rot: '12deg' },
  { name: 'christmas-tree', motion: 'bob', cls: '-top-5 sm:-top-9 -right-3 rtl:right-auto rtl:-left-3 w-9 sm:w-10', rot: '6deg' },
]
function CardOrn({ i }) {
  const o = CARD_ORNS[i % CARD_ORNS.length]
  return <Orn name={o.name} motion={o.motion} className={o.cls} style={{ zIndex: 31, rotate: o.rot }} />
}
