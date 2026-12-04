import { useEffect, useId, useRef, type CSSProperties } from "react"
import { cn } from "@/lib/utils"

/* Geometry copied verbatim from the original Clarivo VoiceMark (logo project src/App.tsx). */
const bars = [
  { x: 170, y: 258, height: 44, delay: "0s" },
  { x: 198, y: 238, height: 84, delay: "-0.28s" },
  { x: 226, y: 208, height: 144, delay: "-0.52s" },
  { x: 254, y: 176, height: 208, delay: "-0.16s" },
  { x: 282, y: 226, height: 108, delay: "-0.4s" },
  { x: 310, y: 250, height: 60, delay: "-0.66s" },
]

const RING_PATH = "M385 422c-45 45-108 70-177 62l-45 37 10-57C82 424 31 327 60 230 94 114 218 45 334 78"
const HANDSET_PATH =
  "M323 402c28 26 59 37 91 36 15 0 27-10 36-24l23-36c8-13 5-29-8-37l-27-17c-12-7-27-4-35 7l-17 24c-16-3-32-11-46-23"

interface VoiceMarkSvgProps {
  /** Full treatment: data pulses, light sweep, glow filter. */
  detailed?: boolean
  animated?: boolean
  className?: string
}

/** The Clarivo voice + telephone mark as an SVG. Safe to render many times (ids are unique). */
export function VoiceMarkSvg({ detailed = false, animated = true, className }: VoiceMarkSvgProps) {
  const uid = useId().replace(/:/g, "")
  const id = (name: string) => `${uid}-${name}`
  const ref = (name: string) => `url(#${id(name)})`

  return (
    <svg
      className={cn("vm-svg", animated && "vm-animated", className)}
      viewBox="0 0 560 560"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={id("blueFace")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1774ff" />
          <stop offset=".46" stopColor="#04dcff" />
          <stop offset="1" stopColor="#0870ff" />
        </linearGradient>
        <linearGradient id={id("deepBlue")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#153fff" />
          <stop offset="1" stopColor="#061b7b" />
        </linearGradient>
        <linearGradient id={id("phoneBlue")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1559f4" />
          <stop offset=".55" stopColor="#063dd4" />
          <stop offset="1" stopColor="#071c75" />
        </linearGradient>
        {detailed && (
          <>
            <linearGradient id={id("lightSweep")} x1="0" y1="0" x2="1" y2="0">
              <stop offset=".1" stopColor="rgba(255,255,255,0)" />
              <stop offset=".5" stopColor="rgba(255,255,255,.9)" />
              <stop offset=".9" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
            <filter id={id("outerGlow")} x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="10" result="blur" />
              <feColorMatrix in="blur" values="0 0 0 0 0.02  0 0 0 0 0.65  0 0 0 0 1  0 0 0 .85 0" />
              <feMerge>
                <feMergeNode />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <clipPath id={id("sweepClip")}>
              <rect x="30" y="30" width="500" height="500" rx="80" />
            </clipPath>
            <filter id={id("softGlow")} x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </>
        )}
      </defs>

      {detailed && (
        <g className="vm-shadow" transform="translate(5 13)">
          <path d={RING_PATH} />
          <path d="M328 411c22 21 45 27 73 26" />
        </g>
      )}

      <g className="vm-ring" stroke={ref("deepBlue")} filter={detailed ? ref("outerGlow") : undefined}>
        <path d={RING_PATH} />
        <path className="vm-ring-highlight" stroke={ref("blueFace")} d="M84 205c42-97 148-145 247-116" />
      </g>

      <g className="vm-circuits" stroke={ref("blueFace")}>
        <path d="M306 159c45 0 67-14 91-42l21-25" />
        <path d="M313 173h151" />
        <path d="M310 186c60 0 73 20 94 62l14 28h55" />
        <circle cx="437" cy="71" r="28" />
        <circle cx="486" cy="173" r="29" />
        <circle cx="499" cy="276" r="29" />
        <circle className="vm-node-core" cx="437" cy="71" r="7" />
        <circle className="vm-node-core" cx="486" cy="173" r="7" />
        <circle className="vm-node-core" cx="499" cy="276" r="7" />
        {detailed && animated && (
          <>
            <circle className="vm-data-pulse" r="5" filter={ref("softGlow")}>
              <animateMotion dur="2.8s" repeatCount="indefinite" path="M306 159 C351 159 373 145 397 117 L418 92" />
            </circle>
            <circle className="vm-data-pulse" r="5" filter={ref("softGlow")}>
              <animateMotion dur="2.2s" begin="-.8s" repeatCount="indefinite" path="M313 173 L464 173" />
            </circle>
            <circle className="vm-data-pulse" r="5" filter={ref("softGlow")}>
              <animateMotion
                dur="3.2s"
                begin="-1.7s"
                repeatCount="indefinite"
                path="M310 186 C370 186 383 206 404 248 L418 276 L473 276"
              />
            </circle>
          </>
        )}
      </g>

      <g className="vm-waveform" fill={ref("blueFace")}>
        <circle cx="138" cy="280" r="11" />
        {bars.map((bar) => (
          <rect
            key={bar.x}
            className="vm-wave-bar"
            x={bar.x}
            y={bar.y}
            width="20"
            height={bar.height}
            rx="10"
            style={{ "--bar-delay": bar.delay, transformOrigin: `${bar.x + 10}px 280px` } as CSSProperties}
          />
        ))}
        <circle cx="342" cy="280" r="11" />
        <path className="vm-wave-thread" d="M138 280h204" />
      </g>

      <g className="vm-handset" stroke={ref("phoneBlue")}>
        <path d={HANDSET_PATH} />
        <path className="vm-handset-shine" d="M411 355c10 8 20 12 31 14" />
      </g>

      {detailed && animated && (
        <g clipPath={ref("sweepClip")}>
          <g className="vm-scanner">
            <rect x="76" y="54" width="360" height="420" fill={ref("lightSweep")} />
          </g>
        </g>
      )}
    </svg>
  )
}

/**
 * The full animated VoiceMark: ambient glow, layered depth, light sweep and
 * pointer-responsive tilt. Tilt writes straight to the DOM (no React re-renders).
 */
export function VoiceMark({ className }: { className?: string }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const tiltRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stage = stageRef.current
    const tilt = tiltRef.current
    if (!stage || !tilt) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let frame = 0
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return
      const bounds = stage.getBoundingClientRect()
      const x = (event.clientX - bounds.left) / bounds.width - 0.5
      const y = (event.clientY - bounds.top) / bounds.height - 0.5
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        tilt.style.transform = `rotateX(${y * -9}deg) rotateY(${x * 11}deg)`
      })
    }
    const onLeave = () => {
      cancelAnimationFrame(frame)
      tilt.style.transform = ""
    }

    stage.addEventListener("pointermove", onMove)
    stage.addEventListener("pointerleave", onLeave)
    return () => {
      cancelAnimationFrame(frame)
      stage.removeEventListener("pointermove", onMove)
      stage.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  return (
    <div ref={stageRef} className={cn("vm-stage", className)} role="img" aria-label="Clarivo logo">
      <div className="vm-backplate" />
      <div className="vm-ambient-glow" />
      <div ref={tiltRef} className="vm-tilt">
        <div className="vm-depth vm-depth-back" />
        <div className="vm-depth vm-depth-mid" />
        <VoiceMarkSvg detailed />
        <div className="vm-glass-glint" />
      </div>
    </div>
  )
}

/** Compact brand lockup: mark + gradient wordmark. Used in the navbar and footer. */
export function ClarivoLogo({
  className,
  markClassName,
  markSrc,
}: {
  className?: string
  markClassName?: string
  /** Use a static image for the mark (e.g. the official PNG) instead of the animated SVG. */
  markSrc?: string
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      {markSrc ? (
        <img src={markSrc} alt="" width={36} height={36} className={cn("size-9 object-contain", markClassName)} />
      ) : (
        <VoiceMarkSvg className={cn("size-9", markClassName)} />
      )}
      <span className="wordmark font-display text-xl font-semibold tracking-tight">Clarivo</span>
    </span>
  )
}
