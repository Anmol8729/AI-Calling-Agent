import { useEffect, useRef, type ReactNode } from "react"
import { cn } from "@/lib/utils"

interface Point { x: number; y: number }
interface Ripple { x: number; y: number; radius: number; opacity: number; born: number }
type RGBA = { r: number; g: number; b: number; a: number }

const CELL_SIZE = 55
const INFLUENCE_RADIUS = 260
const MAX_WARP = 24
const DOT_SPACING = 28
const LERP_SPEED = 0.08
const NODE_BASE_RADIUS = 1.4
const NODE_ACTIVE_RADIUS = 3
const LINE_BASE: RGBA = { r: 163, g: 174, b: 194, a: 0.09 } // --text-body, very faint
const NODE_BASE: RGBA = { r: 163, g: 174, b: 194, a: 0.16 }
const RIPPLE_STRENGTH = 9 // supplied value was 18 — ripples are a subtle extra, not the main effect

const themes = {
  // --bg-page / --brand-primary (#4C8DFF) / --accent-highlight (#22B8F0)
  default: {
    bg: "#070B14",
    lineActive: { r: 76, g: 141, b: 255, a: 0.85 },
    nodeActive: { r: 34, g: 184, b: 240, a: 1 },
    glow: "34,184,240",
    ripple: "76,141,255",
  },
  monochrome: {
    bg: "#000000",
    lineActive: { r: 255, g: 255, b: 255, a: 0.9 },
    nodeActive: { r: 255, g: 255, b: 255, a: 1 },
    glow: "255,255,255",
    ripple: "255,255,255",
  },
} as const

const lerpN = (a: number, b: number, t: number) => a + (b - a) * t
const lerpColor = (base: RGBA, active: RGBA, t: number) =>
  `rgba(${Math.round(lerpN(base.r, active.r, t))},${Math.round(lerpN(base.g, active.g, t))},${Math.round(lerpN(base.b, active.b, t))},${lerpN(base.a, active.a, t).toFixed(3)})`

export interface KineticGridProps {
  children?: ReactNode
  className?: string
  globalColor?: keyof typeof themes
  clickRipples?: boolean
}

/**
 * Canvas grid that bends around the pointer and lights up nearby lines/nodes.
 * Pointer events are read from the wrapper (bubbling up from the content), so the
 * canvas itself never intercepts clicks. The loop sleeps when nothing is moving and
 * stops while the grid is offscreen. Reduced motion → one static frame.
 */
export default function KineticGrid({ children, className, globalColor = "default", clickRipples = true }: KineticGridProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const wrapper = wrapperRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!wrapper || !canvas || !ctx) return

    const theme = themes[globalColor]
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const size = { w: 0, h: 0 }
    const mouse: Point = { x: 0, y: 0 }
    const target: Point = { x: 0, y: 0 }
    let intensity = 0 // 0..1, how strongly the pointer currently warps the grid
    let targetIntensity = 0
    const ripples: Ripple[] = []
    let raf = 0
    let running = false
    let visible = true

    const warp = (gx: number, gy: number, col: number, row: number, cols: number, rows: number) => {
      // Pin edges so the mesh never tears away from the frame
      const colPin = Math.min(col / 1.5, (cols - 1 - col) / 1.5, 1)
      const rowPin = Math.min(row / 1.5, (rows - 1 - row) / 1.5, 1)
      const pin = colPin * colPin * rowPin * rowPin
      const dx = gx - mouse.x
      const dy = gy - mouse.y
      const dist = Math.hypot(dx, dy)
      const proximity = Math.max(0, 1 - dist / INFLUENCE_RADIUS) * pin * intensity
      let x = gx
      let y = gy

      for (const r of ripples) {
        const rdx = gx - r.x
        const rdy = gy - r.y
        const rdist = Math.hypot(rdx, rdy)
        const diff = rdist - r.radius
        if (Math.abs(diff) < 55 && rdist > 0) {
          const strength = (1 - Math.abs(diff) / 55) * r.opacity * RIPPLE_STRENGTH * pin
          const sign = diff < 0 ? 1 : -1
          x += (rdx / rdist) * strength * sign
          y += (rdy / rdist) * strength * sign
        }
      }

      if (intensity > 0 && dist < INFLUENCE_RADIUS && dist > 0 && pin > 0) {
        const t = dist / INFLUENCE_RADIUS
        const eased = (1 - t) * (1 - t) * Math.min(1, dist / 60)
        const amt = eased * MAX_WARP * pin * intensity
        x -= (dx / dist) * amt
        y -= (dy / dist) * amt
      }
      return { x, y, proximity }
    }

    const draw = (now: number) => {
      const { w: W, h: H } = size
      ctx.fillStyle = theme.bg
      ctx.fillRect(0, 0, W, H)

      // Static dot texture
      ctx.fillStyle = "rgba(163,174,194,0.05)"
      ctx.beginPath()
      for (let x = DOT_SPACING / 2; x < W; x += DOT_SPACING)
        for (let y = DOT_SPACING / 2; y < H; y += DOT_SPACING) {
          ctx.moveTo(x + 0.7, y)
          ctx.arc(x, y, 0.7, 0, Math.PI * 2)
        }
      ctx.fill()

      for (let i = ripples.length - 1; i >= 0; i--) {
        // a frame's timestamp can be slightly older than the click that created the ripple,
        // so clamp: a negative age would give arc() a negative radius and throw
        const age = Math.max(0, (now - ripples[i].born) / 1000)
        ripples[i].radius = age * 380
        ripples[i].opacity = Math.max(0, 1 - age * 1.3)
        if (ripples[i].opacity <= 0) ripples.splice(i, 1)
      }

      const cols = Math.max(2, Math.ceil(W / CELL_SIZE)) + 1
      const rows = Math.max(2, Math.ceil(H / CELL_SIZE)) + 1
      const cellW = W / (cols - 1)
      const cellH = H / (rows - 1)
      const pts: { x: number; y: number; proximity: number }[][] = []
      for (let row = 0; row < rows; row++) {
        pts[row] = []
        for (let col = 0; col < cols; col++) pts[row][col] = warp(col * cellW, row * cellH, col, row, cols, rows)
      }

      // Resting segments are batched into one path; only lit segments are stroked individually
      const lit: [Point, Point, number][] = []
      ctx.beginPath()
      const seg = (a: (typeof pts)[0][0], b: (typeof pts)[0][0]) => {
        const avg = (a.proximity + b.proximity) / 2
        const t = avg * avg * (3 - 2 * avg)
        if (t < 0.01) {
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
        } else lit.push([a, b, t])
      }
      for (let row = 0; row < rows; row++) for (let col = 0; col < cols - 1; col++) seg(pts[row][col], pts[row][col + 1])
      for (let col = 0; col < cols; col++) for (let row = 0; row < rows - 1; row++) seg(pts[row][col], pts[row + 1][col])
      ctx.strokeStyle = lerpColor(LINE_BASE, theme.lineActive, 0)
      ctx.lineWidth = 0.8
      ctx.stroke()
      for (const [a, b, t] of lit) {
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.strokeStyle = lerpColor(LINE_BASE, theme.lineActive, t)
        ctx.lineWidth = lerpN(0.8, 1.5, t)
        ctx.stroke()
      }

      for (let row = 0; row < rows; row++)
        for (let col = 0; col < cols; col++) {
          const p = pts[row][col]
          const t = p.proximity * p.proximity * (3 - 2 * p.proximity)
          const radius = lerpN(NODE_BASE_RADIUS, NODE_ACTIVE_RADIUS, t)
          if (t > 0.3) {
            const glowR = radius + lerpN(0, 6, (t - 0.3) / 0.7)
            const g = ctx.createRadialGradient(p.x, p.y, radius * 0.5, p.x, p.y, glowR)
            g.addColorStop(0, `rgba(${theme.glow},${(t * 0.3).toFixed(3)})`)
            g.addColorStop(1, `rgba(${theme.glow},0)`)
            ctx.beginPath()
            ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2)
            ctx.fillStyle = g
            ctx.fill()
          }
          ctx.beginPath()
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2)
          ctx.fillStyle = lerpColor(NODE_BASE, theme.nodeActive, t)
          ctx.fill()
        }

      for (const r of ripples) {
        ctx.beginPath()
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(${theme.ripple},${(r.opacity * 0.14).toFixed(3)})`
        ctx.lineWidth = 1
        ctx.stroke()
      }
    }

    const tick = (now: number) => {
      mouse.x = lerpN(mouse.x, target.x, LERP_SPEED)
      mouse.y = lerpN(mouse.y, target.y, LERP_SPEED)
      intensity = lerpN(intensity, targetIntensity, 0.06)
      if (targetIntensity === 0 && intensity < 0.002) intensity = 0
      ensureSize()
      try {
        draw(now)
      } catch (error) {
        // never leave the loop marked as running with no frame queued — that freezes the grid
        running = false
        throw error
      }

      const settled =
        ripples.length === 0 &&
        Math.abs(intensity - targetIntensity) < 0.002 &&
        (intensity === 0 || (Math.abs(mouse.x - target.x) < 0.3 && Math.abs(mouse.y - target.y) < 0.3))
      if (settled || !visible) {
        running = false
        return
      }
      raf = requestAnimationFrame(tick)
    }

    const wake = () => {
      ensureSize()
      if (reducedMotion) return
      if (!running && visible) {
        running = true
        raf = requestAnimationFrame(tick)
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(rect.width * dpr))
      canvas.height = Math.max(1, Math.round(rect.height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      size.w = rect.width
      size.h = rect.height
      draw(performance.now())
    }

    // The ResizeObserver alone can miss changes (background tab, minimised or snapped window,
    // zoom), leaving the bitmap at an old size so the grid covers only part of the hero.
    // Compare the real on-screen size whenever we're about to draw and fix it on the spot.
    const ensureSize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (
        Math.max(1, Math.round(rect.width * dpr)) !== canvas.width ||
        Math.max(1, Math.round(rect.height * dpr)) !== canvas.height
      )
        resize()
    }
    const onVisibility = () => {
      if (document.visibilityState === "visible") ensureSize()
    }

    const local = (e: PointerEvent): Point => {
      const rect = canvas.getBoundingClientRect()
      return { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }
    const onMove = (e: PointerEvent) => {
      const p = local(e)
      // Entering fresh: start the warp where the pointer is instead of sweeping in from elsewhere
      if (intensity < 0.02) {
        mouse.x = p.x
        mouse.y = p.y
      }
      target.x = p.x
      target.y = p.y
      targetIntensity = 1
      wake()
    }
    const onLeave = () => {
      targetIntensity = 0
      wake()
    }
    // Touch has no hover: release the warp when the finger lifts
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") onLeave()
    }
    const onDown = (e: PointerEvent) => {
      if (!clickRipples || reducedMotion) return
      const p = local(e)
      ripples.push({ ...p, radius: 0, opacity: 1, born: performance.now() })
      if (ripples.length > 4) ripples.shift()
      wake()
    }

    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
    })
    visibilityObserver.observe(wrapper)
    window.addEventListener("resize", ensureSize)
    document.addEventListener("visibilitychange", onVisibility)
    // web fonts can change the hero's height after first paint
    document.fonts?.ready.then(ensureSize)

    if (!reducedMotion) {
      wrapper.addEventListener("pointermove", onMove)
      wrapper.addEventListener("pointerleave", onLeave)
      wrapper.addEventListener("pointercancel", onLeave)
      wrapper.addEventListener("pointerup", onUp)
      wrapper.addEventListener("pointerdown", onDown)
    }

    return () => {
      cancelAnimationFrame(raf)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      window.removeEventListener("resize", ensureSize)
      document.removeEventListener("visibilitychange", onVisibility)
      wrapper.removeEventListener("pointermove", onMove)
      wrapper.removeEventListener("pointerleave", onLeave)
      wrapper.removeEventListener("pointercancel", onLeave)
      wrapper.removeEventListener("pointerup", onUp)
      wrapper.removeEventListener("pointerdown", onDown)
    }
  }, [clickRipples, globalColor])

  return (
    <div
      ref={wrapperRef}
      className={cn(
        "relative isolate w-full overflow-hidden",
        globalColor === "monochrome" ? "bg-black" : "bg-page",
        className,
      )}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 w-full">{children}</div>
    </div>
  )
}
