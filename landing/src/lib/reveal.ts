import { useLayoutEffect, type CSSProperties } from "react"

export type RevealKind =
  | "up"
  | "left"
  | "right"
  | "zoom"
  | "flip"
  | "tilt"
  | "mask"
  | "pop"
  | "chat-left"
  | "chat-right"
  | "line-x"
  | "line-y"

/**
 * Props that make an element animate in the first time it scrolls into view.
 * Usage: <div {...reveal("up", 120)} />  — kinds are styled in index.css.
 */
export function reveal(kind: RevealKind, delay = 0, style?: CSSProperties) {
  return {
    "data-reveal": kind,
    style: { ...style, "--reveal-delay": `${delay}ms` } as CSSProperties,
  }
}

/**
 * Drives every [data-reveal] element on the page. Animations replay on every pass:
 * an element resets once it has scrolled fully back below the screen, so the next
 * scroll down animates it again (scrolling up never hides anything in view).
 * Content stays fully visible if JS is off, IntersectionObserver is missing,
 * or the user prefers reduced motion.
 */
export function useScrollReveal() {
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return

    const root = document.documentElement
    const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"))
    const timers = new Map<HTMLElement, number>()
    root.classList.add("reveal-ready")

    const show = (el: HTMLElement) => {
      if (el.hasAttribute("data-shown")) return
      el.setAttribute("data-shown", "")
      // once finished, mark done so the element's own hover transitions take over again
      const delay = parseFloat(el.style.getPropertyValue("--reveal-delay")) || 0
      timers.set(el, window.setTimeout(() => el.setAttribute("data-done", ""), delay + 1900))
    }

    const reset = (el: HTMLElement) => {
      if (!el.hasAttribute("data-shown")) return
      window.clearTimeout(timers.get(el))
      el.removeAttribute("data-done")
      el.removeAttribute("data-shown")
    }

    // Trigger slightly before the bottom edge so the motion is seen, not missed
    const showObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) show(entry.target as HTMLElement)
      },
      { threshold: 0.12, rootMargin: "0px 0px -10% 0px" },
    )
    elements.forEach((el) => showObserver.observe(el))

    // Checked once per frame while scrolling. Done here rather than with an observer because a
    // jump (Home key, "Back to top", dragging the scrollbar) can move an element from above the
    // screen to below it without it ever "leaving" in observer terms.
    let frame = 0
    const check = () => {
      frame = 0
      const atBottom = window.innerHeight + window.scrollY >= root.scrollHeight - 4
      for (const el of elements) {
        if (!el.isConnected) continue
        const { top, bottom, width, height } = el.getBoundingClientRect()
        // hidden at this screen size (e.g. the desktop-only timeline line) → keep it ready for later
        if (width === 0 && height === 0) {
          reset(el)
          continue
        }
        // completely below the screen again → reset so the next scroll down replays it
        if (top >= window.innerHeight) reset(el)
        // In the trigger zone by position. Needed because the observer measures the *clipped*
        // area, so "mask" headings (clip-path fully closed) would never count as visible.
        // At the very bottom nothing can scroll further, so show whatever is on screen.
        else if ((top < window.innerHeight * 0.9 && bottom > 0) || atBottom) show(el)
      }
    }
    check()
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }
    window.addEventListener("scroll", onScroll, { passive: true })

    return () => {
      showObserver.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      timers.forEach((t) => window.clearTimeout(t))
      root.classList.remove("reveal-ready")
    }
  }, [])
}
