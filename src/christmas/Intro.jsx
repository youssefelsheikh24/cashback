import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLang } from '../i18n/LanguageContext'

/* Christmas opening: Santa's sleigh crosses a red paper card and drops glitter, the
   paper splits open into a tree with the greeting inside, then the tree keeps opening
   until the site shows through. Plays each time the site is opened or refreshed on the
   home page, but not when a visitor comes back to it from another page. */

const OPEN_AT = 5.6 // seconds: the tree starts opening onto the site
const END = 6.9

const shouldPlay = () => window.location.pathname === '/'
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const span = (t, a, b) => clamp((t - a) / (b - a))
const lerp = (a, b, k) => a + (b - a) * k
const easeOut = k => 1 - (1 - k) ** 3
const easeIn = k => k * k * k
const easeBack = k => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2
const rand = (a, b) => a + Math.random() * (b - a)

/* ── Silhouettes, drawn facing right around (0,0) ─────────── */
const P = d => new Path2D(d)
const makeShapes = () => ({
  deer: P('M-25 -4C-16 -13 4 -11 17 -11C24 -16 27 -24 31 -31C34 -36 40 -34 47 -28C49 -25 47 -22 43 -22C39 -22 37 -19 35 -14C32 -3 27 6 17 7C6 8 -4 4 -14 8C-23 10 -29 4 -25 -4ZM-25 -4L-33 -10L-28 2ZM33 -30L25 -34L31 -26Z'),
  legs: P('M19 3L31 9L41 3M15 5L25 16L36 15M-20 4L-30 13L-42 15M-16 5L-21 18L-33 24'),
  antlers: P('M34 -32C29 -39 25 -44 23 -53M29 -40L33 -49M26 -45L17 -48M36 -33C36 -42 40 -46 39 -55M37 -43L45 -49'),
  sleigh: P('M-42 -20C-46 -4 -40 12 -24 13L18 13C33 13 39 0 42 -18C35 -11 28 -6 18 -6L-6 -6C-16 -6 -20 -14 -24 -24C-30 -32 -41 -30 -42 -20Z'),
  runner: P('M-36 23L28 23C43 23 49 13 44 4M-20 12L-23 23M16 12L19 23'),
  santa: P('M-11 -6C-13 -20 -6 -30 3 -30C13 -30 17 -20 16 -6ZM8 -44A8 8 0 1 1 7.9 -44ZM0 -39C1 -50 -5 -54 -15 -50C-10 -50 -7 -46 -6 -40ZM-15 -53A3.4 3.4 0 1 1 -15.1 -53ZM-38 -22C-40 -38 -26 -46 -17 -38C-9 -32 -10 -18 -14 -10L-32 -10Z'),
  arm: P('M6 -22L26 -17'),
})

export default function Intro() {
  const { t } = useLang()
  const [on, setOn] = useState(shouldPlay)
  const canvasRef = useRef(null)
  const skipRef = useRef(() => {})

  // The page behind must not scroll while the card covers it
  useEffect(() => {
    if (!on) return
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    return () => { root.style.overflow = before }
  }, [on])

  useLayoutEffect(() => {
    if (!on) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const S = makeShapes()
    const logo = new Image()
    logo.src = '/logo-white.png'
    document.fonts?.load('80px "Great Vibes"', 'Merry Christmas').catch(() => {})

    let dpr, W, H, sc, base0, openH0, half0, red, green
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      W = window.innerWidth; H = window.innerHeight
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      sc = clamp(W / 1250, 0.5, 1.15)
      base0 = H * 0.81
      openH0 = Math.min(H * 0.76, W * 1.3)
      half0 = Math.min(openH0 * 0.44, W * 0.35)
      red = ctx.createRadialGradient(W * 0.35, H * 0.4, 0, W * 0.45, H * 0.45, Math.hypot(W, H) * 0.62)
      red.addColorStop(0, '#b3262b'); red.addColorStop(0.55, '#971217'); red.addColorStop(1, '#5e0508')
      green = ctx.createLinearGradient(0, 0, W, 0)
      green.addColorStop(0, '#0d4a1b'); green.addColorStop(0.5, '#1c7a2d'); green.addColorStop(1, '#0d4a1b')
    }
    resize()

    const specks = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: rand(0.5, 1.5), v: rand(0.01, 0.03), a: rand(0.15, 0.5) }))
    let glitter = []
    const spray = (n, x, y, o) => {
      for (let i = 0; i < n; i++) {
        glitter.push({ x: x + rand(-o.sx, o.sx), y: y + rand(-o.sy, o.sy), vx: rand(-o.vx, o.vx), vy: rand(o.vy0, o.vy1), g: o.g, r: rand(0.6, o.r), life: 0, max: rand(0.5, 1) * o.max, gold: Math.random() < 0.35 })
      }
    }

    // One sleigh train. dir: 1 flies right, -1 flies left. x is the sleigh's position.
    const train = (x, yAt, dir, time) => {
      const gap = 88 * sc
      const at = px => {
        const y = yAt(px)
        return [y, Math.atan2(yAt(px + dir * 8) - y, 8)]
      }
      ctx.fillStyle = ctx.strokeStyle = '#fff'
      ctx.lineCap = ctx.lineJoin = 'round'
      ctx.lineWidth = 1.1 * sc
      ctx.beginPath()
      ctx.moveTo(x + dir * 26 * sc, at(x)[0] - 17 * sc)
      for (let i = 1; i <= 3; i++) { const px = x + dir * (gap * i + 14 * sc); ctx.lineTo(px, at(px)[0] - 5 * sc) }
      ctx.stroke()
      for (let i = 0; i <= 3; i++) {
        const px = x + dir * (i ? gap * i + 14 * sc : 0)
        const [y, slope] = at(px)
        ctx.save()
        ctx.translate(px, y)
        ctx.scale(dir * sc, sc)
        if (i) {
          ctx.rotate(slope + Math.sin(time * 11 + i * 1.3) * 0.09)
          ctx.scale(0.78, 0.78)
          ctx.fill(S.deer)
          ctx.lineWidth = 4; ctx.stroke(S.legs)
          ctx.lineWidth = 2.4; ctx.stroke(S.antlers)
        } else {
          ctx.rotate(slope)
          ctx.fill(S.sleigh); ctx.fill(S.santa)
          ctx.lineWidth = 3.2; ctx.stroke(S.runner)
          ctx.lineWidth = 6; ctx.stroke(S.arm)
        }
        ctx.restore()
      }
    }

    const skyY = px => H * (0.19 - 0.07 * Math.sin((px / W) * Math.PI * 1.5 + 0.5))
    const trainLen = () => 3 * 88 * sc + 60 * sc

    // side: -1 left, 1 right. The edge runs from the top of the slit to the foot.
    const innerEdge = (side, g) => [g.cx + side * g.half * 0.36, lerp(g.top, g.base, 0.56), g.cx + side * g.half, g.base]

    const draw = (time, dt) => {
      ctx.clearRect(0, 0, W, H)
      const p = easeBack(span(time, 2.35, 3.35)) * (time > 2.35 ? 1 : 0)
      const e = easeIn(span(time, OPEN_AT, END))
      const g = { cx: W / 2 }
      g.base = base0 + e * H * 0.7
      g.top = base0 - openH0 * clamp(span(time, 2.3, 2.75) * 1.02) - e * H * 2.6
      g.half = half0 * Math.max(p, 0) + e * W * 2.2
      const h = g.base - g.top
      const open = time > 2.3

      // Red card, with the tree cut out of it
      ctx.fillStyle = red
      ctx.fillRect(0, 0, W, g.base)
      for (const s of specks) {
        s.y = (s.y + s.v * dt) % 1
        ctx.globalAlpha = s.a
        ctx.fillStyle = '#fff'
        ctx.beginPath(); ctx.arc(s.x * W, s.y * g.base, s.r, 0, 7); ctx.fill()
      }
      ctx.globalAlpha = 1

      const tip = side => [g.cx + side * g.half * 1.36, g.base - h * 0.4 * clamp(p * 1.05)]
      const flap = side => {
        const [qx, qy, fx, fy] = innerEdge(side, g)
        const [tx, ty] = tip(side)
        ctx.beginPath()
        ctx.moveTo(g.cx, g.top)
        ctx.quadraticCurveTo(g.cx + side * g.half * 0.3, lerp(g.top, g.base, 0.4), tx, ty)
        ctx.quadraticCurveTo(g.cx + side * g.half * 0.98, lerp(ty, fy, 0.45), fx, fy)
        ctx.quadraticCurveTo(qx, qy, g.cx, g.top)
        ctx.closePath()
      }

      if (open) {
        // Soft shadow the lifted paper throws on the card
        const sh = clamp(p) * (1 - e)
        if (sh > 0.01) {
          for (const side of [-1, 1]) {
            ctx.save()
            ctx.globalAlpha = sh
            ctx.shadowColor = side < 0 ? 'rgba(25,0,2,0.75)' : 'rgba(25,0,2,0.5)'
            ctx.shadowBlur = g.half * 0.16 * dpr // shadows ignore the canvas scale
            ctx.shadowOffsetX = g.half * (side < 0 ? -0.24 : 0.04) * dpr
            ctx.shadowOffsetY = h * 0.03 * dpr
            ctx.fillStyle = '#3a0507'
            flap(side); ctx.fill()
            ctx.restore()
          }
        }
        // Cut the tree out: whatever is painted next is the inside of the card
        const tree = () => {
          const [lx, ly, fx, fy] = innerEdge(-1, g); const [rx, ry, gx, gy] = innerEdge(1, g)
          ctx.beginPath()
          ctx.moveTo(g.cx, g.top)
          ctx.quadraticCurveTo(lx, ly, fx, fy)
          ctx.lineTo(gx, gy)
          ctx.quadraticCurveTo(rx, ry, g.cx, g.top)
          ctx.closePath()
        }
        ctx.save()
        ctx.globalCompositeOperation = 'destination-out'
        ctx.fillStyle = '#000'; tree(); ctx.fill()
        ctx.restore()
        const inside = 1 - span(time, OPEN_AT, OPEN_AT + 0.55)
        if (inside > 0) {
          ctx.save()
          ctx.globalAlpha = inside
          const ig = ctx.createLinearGradient(0, g.top, 0, g.base)
          ig.addColorStop(0, '#03140a'); ig.addColorStop(0.6, '#0b3a1a'); ig.addColorStop(1, '#16602a')
          ctx.fillStyle = ig; tree(); ctx.fill()
          // Greeting, written from left to right
          const w = half0 * 1.5
          const k = span(time, 2.95, 4.05)
          if (k > 0) {
            ctx.beginPath(); ctx.rect(g.cx - w, 0, w * 2 * k, H); ctx.clip()
            ctx.fillStyle = '#fff'
            ctx.shadowColor = 'rgba(255,225,150,0.55)'; ctx.shadowBlur = 14
            ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'
            const size = half0 * 0.44
            ctx.font = `${size}px "Great Vibes", "Segoe Script", cursive`
            const fit = Math.min(1, (half0 * 1.3) / ctx.measureText('Christmas').width)
            ctx.font = `${size * fit}px "Great Vibes", "Segoe Script", cursive`
            ctx.fillText('Merry', g.cx - half0 * 0.04, base0 - openH0 * 0.235)
            ctx.fillText('Christmas', g.cx, base0 - openH0 * 0.085)
          }
          ctx.restore()
        }
        // Green backs of the folded paper
        if (p > 0.01) {
          for (const side of [-1, 1]) {
            const [tx, ty] = tip(side)
            const fg = ctx.createLinearGradient(g.cx + side * g.half * 0.35, ty, tx, ty)
            fg.addColorStop(0, '#0e5a1c'); fg.addColorStop(0.55, '#27b53a'); fg.addColorStop(1, '#17902a')
            ctx.fillStyle = fg; flap(side); ctx.fill()
            ctx.strokeStyle = 'rgba(214,178,74,0.85)'; ctx.lineWidth = 1.4; ctx.stroke()
          }
        }
      }

      // Green band along the bottom
      if (g.base < H) {
        ctx.fillStyle = green
        ctx.fillRect(0, g.base, W, H - g.base)
        const sg = ctx.createLinearGradient(0, g.base, 0, g.base + 16)
        sg.addColorStop(0, 'rgba(0,0,0,0.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = sg; ctx.fillRect(0, g.base, W, 16)
      }

      // First pass: across the sky, right to left
      const a = span(time, 0.05, 2.5)
      if (a < 1) {
        const x = lerp(W + trainLen(), -80 * sc, a)
        train(x, skyY, -1, time)
        if (dt) spray(3, x + 34 * sc, skyY(x) + 6 * sc, { sx: 16 * sc, sy: 9 * sc, vx: 18, vy0: -6, vy1: 20, g: 14, r: 2, max: 1 })
      }
      // The glitter it drops in the middle, then spreading along the fold
      if (dt && time > 1.35 && time < 2.3) {
        const k = easeIn(span(time, 1.35, 2.2))
        spray(5, W / 2, lerp(skyY(W / 2) + 20, base0, k), { sx: 3, sy: 14, vx: 9, vy0: 0, vy1: 40, g: 40, r: 2.1, max: 0.8 })
      }
      if (dt && time > 2.15 && time < 2.7) {
        const r = easeOut(span(time, 2.15, 2.7)) * W * 0.5
        spray(8, W / 2 - r, base0, { sx: 26, sy: 3, vx: 10, vy0: -26, vy1: 4, g: 30, r: 1.9, max: 1 })
        spray(8, W / 2 + r, base0, { sx: 26, sy: 3, vx: 10, vy0: -26, vy1: 4, g: 30, r: 1.9, max: 1 })
      }

      // Second pass: along the green band, uncovering the logo
      const bandH = H - base0
      const bandY = () => base0 + bandH * 0.56
      const b = span(time, 3.3, 5.3)
      const x2 = lerp(-trainLen(), W + 80 * sc, b)
      if (b > 0 && logo.complete && logo.naturalWidth && e < 1) {
        const lh = Math.min(bandH * 0.62, 84); const lw = lh * logo.naturalWidth / logo.naturalHeight
        const lx = W / 2 - lw / 2
        ctx.save()
        ctx.globalAlpha = 1 - span(time, OPEN_AT, OPEN_AT + 0.4)
        ctx.beginPath(); ctx.rect(0, base0, x2 - 20 * sc, bandH); ctx.clip()
        ctx.drawImage(logo, lx, g.base + (bandH - lh) / 2, lw, lh)
        ctx.restore()
      }
      if (b > 0 && b < 1) {
        train(x2, bandY, 1, time)
        if (dt) spray(5, x2 - 40 * sc, bandY() + 8 * sc, { sx: 22 * sc, sy: 16 * sc, vx: 16, vy0: -14, vy1: 10, g: 6, r: 2.4, max: 1 })
      }

      // Glitter
      glitter = glitter.filter(q => (q.life += dt) < q.max)
      for (const q of glitter) {
        q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt
        ctx.globalAlpha = (1 - q.life / q.max) * (1 - e)
        ctx.fillStyle = q.gold ? '#ffe08a' : '#fff'
        ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 7); ctx.fill()
      }
      ctx.globalAlpha = 1
      canvas.style.opacity = 1 - span(time, END - 0.25, END)
    }

    let raf; let last; let time = 0
    const finish = () => setOn(false)
    const loop = now => {
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0
      last = now
      time += dt
      if (time >= END) return finish()
      draw(time, dt)
      raf = requestAnimationFrame(loop)
    }
    draw(0, 0)
    raf = requestAnimationFrame(loop)

    skipRef.current = () => { if (time < OPEN_AT) { time = OPEN_AT; glitter = [] } }
    const onKey = ev => { if (ev.key === 'Escape') skipRef.current() }
    // Never leave a visitor stuck behind the card if the browser stops drawing
    // (a tab opened in the background waits, and plays once it is looked at)
    let guard
    const arm = () => {
      clearTimeout(guard)
      if (!document.hidden) guard = setTimeout(finish, 15000)
    }
    arm()
    document.addEventListener('visibilitychange', arm)
    window.addEventListener('resize', resize)
    window.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(guard)
      document.removeEventListener('visibilitychange', arm)
      window.removeEventListener('resize', resize)
      window.removeEventListener('keydown', onKey)
    }
  }, [on])

  if (!on) return null
  return (
    <div className="fixed inset-0 z-[500]" onClick={() => skipRef.current()}>
      <canvas ref={canvasRef} role="img" aria-label="Merry Christmas, CashBack" className="block w-full h-full" />
      <button
        type="button"
        className="absolute top-4 right-4 rtl:right-auto rtl:left-4 px-5 h-11 rounded-full border border-[rgba(255,255,255,0.45)] bg-[rgba(0,0,0,0.35)] text-[#fff] text-sm font-semibold hover:bg-[rgba(0,0,0,0.6)] transition-colors"
      >
        {t('Skip', 'تخطي')}
      </button>
    </div>
  )
}
