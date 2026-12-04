import type { CSSProperties } from "react"
import { ArrowRight, LogIn, UserPlus } from "lucide-react"
import { siteConfig } from "@/config/site"
import KineticGrid from "@/components/ui/kinetic-grid"
import { Button } from "@/components/ui/button"
import { VoiceMark } from "./clarivo-logo"
import { signupHref, signupLabel } from "./auth-actions"

const delay = (s: number) => ({ animationDelay: `${s}s` }) as CSSProperties

function AccountPanel() {
  const { loginUrl } = siteConfig.auth
  return (
    <div
      className="glass animate-fade-up mt-10 grid gap-px overflow-hidden rounded-2xl sm:grid-cols-2"
      style={delay(0.55)}
    >
      <a
        href={signupHref}
        className="group flex items-center gap-3 bg-card/40 px-5 py-4 transition-colors hover:bg-card focus-visible:outline-offset-[-2px]"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-line text-highlight">
          <UserPlus className="size-4" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-heading">{signupLabel}</span>
          <span className="block text-xs text-body">New to Clarivo</span>
        </span>
        <ArrowRight className="ml-auto size-4 text-body transition-transform group-hover:translate-x-0.5 group-hover:text-highlight" aria-hidden="true" />
      </a>

      {loginUrl ? (
        <a
          href={loginUrl}
          className="group flex items-center gap-3 bg-card/40 px-5 py-4 transition-colors hover:bg-card focus-visible:outline-offset-[-2px]"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-line text-highlight">
            <LogIn className="size-4" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-heading">Log in</span>
            <span className="block text-xs text-body">Existing workspace</span>
          </span>
          <ArrowRight className="ml-auto size-4 text-body transition-transform group-hover:translate-x-0.5 group-hover:text-highlight" aria-hidden="true" />
        </a>
      ) : (
        <div className="flex items-center gap-3 bg-card/40 px-5 py-4" aria-disabled="true">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-line text-body">
            <LogIn className="size-4" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-heading">Log in</span>
            <span className="block text-xs text-body">Customer login coming soon</span>
          </span>
        </div>
      )}
    </div>
  )
}

export function HeroSection() {
  return (
    <KineticGrid className="min-h-[100svh]">
      <section id="home" aria-labelledby="hero-title" className="relative">
        {/* soft vignette keeps edges calm and the copy readable over the grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(76,141,255,0.10),transparent_55%),linear-gradient(to_bottom,transparent_70%,var(--bg-page))]"
        />

        <div className="relative mx-auto grid min-h-[100svh] max-w-7xl items-center gap-6 px-4 pb-16 pt-[calc(var(--nav-height)+2rem)] md:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10 lg:pb-12">

          {/* Left — the Clarivo mark as the centrepiece */}
          <div className="animate-fade-up relative flex flex-col items-center" style={delay(0.05)}>
            <VoiceMark className="w-[min(72vw,340px)] sm:w-[min(60vw,420px)] lg:w-[min(40vw,520px)]" />
            <div className="-mt-4 text-center sm:-mt-6">
              <p className="wordmark font-display text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                Clarivo
              </p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.28em] text-body sm:text-sm">
                {siteConfig.tagline}
              </p>
            </div>
          </div>

          {/* Right — message, CTAs and account access */}
          <div className="relative mx-auto w-full max-w-xl lg:mx-0 lg:max-w-[40rem]">
            <p className="eyebrow animate-fade-up" style={delay(0.15)}>
              AI receptionist &amp; customer support
            </p>
            <h1
              id="hero-title"
              className="animate-fade-up mt-5 text-[2.6rem] font-medium leading-[1.02] sm:text-6xl lg:text-[3.6rem]"
              style={delay(0.25)}
            >
              Every conversation.{" "}
              <span className="text-highlight">Intelligently</span> resolved.
            </h1>
            <p className="animate-fade-up mt-6 max-w-lg text-base leading-relaxed sm:text-lg" style={delay(0.35)}>
              Meet Clarivo, your AI-powered receptionist and customer-support agent. Answer calls, assist customers and
              automate routine conversations — naturally, from the first hello to the final resolution.
            </p>
            <div className="animate-fade-up mt-8 flex flex-col gap-3 sm:flex-row" style={delay(0.45)}>
              <Button asChild size="lg">
                <a href={signupHref}>
                  Get Started
                  <ArrowRight aria-hidden="true" />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href="#features">Explore Features</a>
              </Button>
            </div>

            <AccountPanel />
          </div>
        </div>
      </section>
    </KineticGrid>
  )
}
