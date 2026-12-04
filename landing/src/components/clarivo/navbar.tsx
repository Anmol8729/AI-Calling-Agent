import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"
import { navLinks } from "@/config/site"
import { cn } from "@/lib/utils"
import { ClarivoLogo } from "./clarivo-logo"
import { LoginButton, SignupButton } from "./auth-actions"

/** Tracks which section is under the navbar (IntersectionObserver, no scroll handlers). */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id)
      },
      // A thin band just below the navbar decides the active section
      { rootMargin: "-80px 0px -70% 0px" },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [ids])
  return active
}

const sectionIds = navLinks.map((l) => l.href.slice(1))

export function Navbar() {
  const active = useActiveSection(sectionIds)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 h-(--nav-height) border-b transition-colors duration-300",
        scrolled || open ? "border-line bg-page/80 backdrop-blur-xl" : "border-transparent bg-transparent",
      )}
    >
      <nav aria-label="Primary" className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-4 md:px-6">
        <a href="#home" className="rounded-lg" aria-label="Clarivo — back to top" onClick={() => setOpen(false)}>
          <ClarivoLogo markSrc="/assets/clarivo-mark.png" />
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => {
            const isActive = active === link.href.slice(1)
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors hover:text-heading",
                    isActive ? "text-heading" : "text-body",
                  )}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-x-3.5 -bottom-0.5 h-px bg-highlight transition-opacity",
                      isActive ? "opacity-100" : "opacity-0",
                    )}
                  />
                </a>
              </li>
            )
          })}
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          <LoginButton />
          <SignupButton />
        </div>

        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-full border border-line text-heading lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
        </button>
      </nav>

      <div
        id="mobile-menu"
        hidden={!open}
        className="border-b border-line bg-page/95 px-4 pb-6 pt-2 backdrop-blur-xl lg:hidden"
      >
        <ul className="flex flex-col">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={active === link.href.slice(1) ? "location" : undefined}
                className={cn(
                  "flex h-12 items-center border-b border-line/60 text-base font-medium",
                  active === link.href.slice(1) ? "text-heading" : "text-body",
                )}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <SignupButton size="default" className="flex-1" />
          <LoginButton size="default" />
        </div>
      </div>
    </header>
  )
}
