// ─── Christmas decoration layer ───────────────────────────────────────────
// Every ornament is one of the supplied icons, cut out to transparent WebP in
// /public/christmas. They are shown in their original colours: no recolouring
// or colour filters are applied anywhere (only a soft drop shadow for depth).
// All pieces are aria-hidden and pointer-events:none so they never block
// clicks, focus, or screen readers.
import { useEffect, useRef, useState } from 'react'

const src = name => `/christmas/${name}.webp`

// One IntersectionObserver shared by every ornament. When an ornament scrolls
// into view it flips to "in" (entrance animation) and is no longer watched.
// Kept in React state, not classList, so a re-render can't drop the class.
let io = null
const callbacks = new WeakMap()
function useInView() {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') { setInView(true); return }
    if (!io) {
      io = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) { callbacks.get(e.target)?.(); io.unobserve(e.target); callbacks.delete(e.target) }
        })
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 })
    }
    callbacks.set(el, () => setInView(true))
    io.observe(el)
    // Fallback for ornaments already on screen at load, in case the observer's
    // first report is delayed (e.g. a background tab).
    const t = setTimeout(() => {
      const r = el.getBoundingClientRect()
      if (r.width && r.bottom > 0 && r.top < window.innerHeight) setInView(true)
    }, 150)
    return () => { clearTimeout(t); io.unobserve(el); callbacks.delete(el) }
  }, [])
  return [ref, inView]
}

/**
 * A single ornament.
 * motion: 'float' | 'sway' | 'bob' | 'twinkle' | 'none'
 * className positions it (absolute utilities) and sets its size (w-*).
 */
export function Orn({ name, className = '', motion = 'float', delay = 0, style }) {
  const [ref, inView] = useInView()
  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={`xmas-orn ${inView ? 'xmas-in ' : ''}${className}`}
      style={{ '--xd': `${delay}s`, ...style }}
    >
      <img
        src={src(name)}
        alt=""
        draggable="false"
        loading="lazy"
        decoding="async"
        className={`xmas-img xmas-${motion}`}
        style={{ animationDelay: `${delay * -1.7}s` }}
      />
    </span>
  )
}

/**
 * An ornament hanging on a ribbon from the top of its container, swinging
 * gently from the top. `len` is the ribbon length in px.
 */
export function Hang({ name, className = '', len = 120, delay = 0, bow = false }) {
  const [ref, inView] = useInView()
  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={`xmas-orn xmas-hang ${inView ? 'xmas-in ' : ''}${className}`}
      style={{ '--len': `${len}px`, '--xd': `${delay}s` }}
    >
      <span className="xmas-swing" style={{ animationDelay: `${delay * -2.3}s` }}>
        <span className="xmas-ribbon" />
        {bow && <img src={src('bow')} alt="" draggable="false" loading="lazy" decoding="async" className="xmas-ribbon-bow" />}
        <img src={src(name)} alt="" draggable="false" loading="lazy" decoding="async" className="xmas-img" />
      </span>
    </span>
  )
}

/** Warm string of fairy lights (red / green / gold / cream bulbs). */
export function Lights({ className = '' }) {
  return (
    <span aria-hidden="true" className={`xmas-lights ${className}`}>
      <span className="xmas-wire" />
      <span className="xmas-bulbs b1" />
      <span className="xmas-bulbs b2" />
      <span className="xmas-bulbs b3" />
      <span className="xmas-bulbs b4" />
    </span>
  )
}

/** Soft warm glow + a few drifting light particles, for section backgrounds. */
export function Glow({ className = '', particles = 8 }) {
  return (
    <span aria-hidden="true" className={`xmas-glow ${className}`}>
      {Array.from({ length: particles }, (_, i) => (
        <i key={i} className="xmas-bokeh" style={{
          left: `${(i * 37 + 11) % 100}%`,
          top: `${(i * 53 + 17) % 90}%`,
          '--s': `${6 + (i * 7) % 12}px`,
          '--c': ['#f6d27a', '#e8473f', '#7fb36a', '#fff1d6'][i % 4],
          animationDelay: `${-(i * 1.9)}s`,
          animationDuration: `${9 + (i % 5) * 2}s`,
        }} />
      ))}
    </span>
  )
}

// Deterministic pseudo-random so the snow layout is stable between renders.
const rand = seed => { const x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x) }
const FLAKES = Array.from({ length: 34 }, (_, i) => ({
  left: rand(i + 1) * 100,
  size: 3 + rand(i + 50) * 5,
  dur: 14 + rand(i + 100) * 16,
  delay: -rand(i + 150) * 30,
  drift: (rand(i + 200) - 0.5) * 120,
  op: 0.35 + rand(i + 250) * 0.5,
  icon: i % 6 === 0, // every 6th flake is the supplied snowflake ornament
}))

/** Site-wide slow snowfall. Pure CSS animation; hidden for reduced motion. */
export function Snowfall() {
  return (
    <div aria-hidden="true" className="xmas-snow">
      {FLAKES.map((f, i) => f.icon ? (
        <img key={i} src={src('snowflake')} alt="" draggable="false" decoding="async" className="xmas-flake xmas-flake-icon" style={{
          left: `${f.left}%`, '--sz': `${12 + f.size * 2}px`, '--dx': `${f.drift}px`, '--op': Math.min(f.op + 0.2, 0.9),
          animationDuration: `${f.dur * 1.25}s`, animationDelay: `${f.delay}s`,
        }} />
      ) : (
        <i key={i} className="xmas-flake" style={{
          left: `${f.left}%`, '--sz': `${f.size}px`, '--dx': `${f.drift}px`, '--op': f.op,
          animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`,
        }} />
      ))}
    </div>
  )
}
