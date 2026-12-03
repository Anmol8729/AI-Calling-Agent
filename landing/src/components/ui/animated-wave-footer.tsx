import * as React from "react"
import { AlertCircle, ArrowUp, ArrowUpRight, CheckCircle2, Info, Mail, MessageCircle, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ClarivoLogo } from "@/components/clarivo/clarivo-logo"
import { reveal } from "@/lib/reveal"

export interface AnimatedWaveFooterProps {
  /** Real contact email only. Empty → links to the contact section instead. */
  email?: string
  websiteName?: string
  tagline?: string
  links: readonly { label: string; href: string }[]
  social?: readonly { label: string; href: string }[]
  /** Real phone numbers only, shown with tap-to-call links. */
  phones?: readonly string[]
  /** Real subscription handler. Undefined → the form says plainly that it isn't connected. */
  onSubscribe?: (email: string) => void | Promise<void>
  /** "A Product By" credit in the bottom row. Empty url → plain text, no link. */
  developer?: { name: string; markSrc?: string; url?: string }
}

function DeveloperCredit({ name, markSrc, url }: { name: string; markSrc?: string; url?: string }) {
  const body = (
    <>
      {markSrc && (
        <img
          src={markSrc}
          alt=""
          width={37}
          height={24}
          className="h-6 w-auto"
        />
      )}
      {/* same white → cyan treatment as the Clarivo wordmark */}
      <span className="wordmark font-display font-semibold tracking-tight">{name}</span>
    </>
  )
  return (
    <p className="inline-flex items-center gap-2">
      <span>A Product By</span>
      {url ? (
        <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded transition-colors hover:text-highlight">
          {body}
        </a>
      ) : (
        <span className="inline-flex items-center gap-1.5">{body}</span>
      )}
    </p>
  )
}

export default function AnimatedWaveFooter({
  email = "",
  websiteName = "Clarivo",
  tagline = "From Hello to Resolution",
  links,
  social = [],
  phones = [],
  onSubscribe,
  developer,
}: AnimatedWaveFooterProps) {
  const [subscriberEmail, setSubscriberEmail] = React.useState("")
  const [status, setStatus] = React.useState<"idle" | "success" | "error">("idle")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const connected = Boolean(onSubscribe)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!onSubscribe) return
    setIsSubmitting(true)
    setStatus("idle")
    try {
      await onSubscribe(subscriberEmail)
      setStatus("success")
      setSubscriberEmail("")
    } catch {
      setStatus("error")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <footer className="relative isolate overflow-hidden border-t border-line bg-gradient-to-b from-page to-brand/[0.07] pt-16 md:pt-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-footer-wave absolute bottom-0 left-0 h-[300px] w-[200%] text-brand/[0.09] motion-reduce:animate-none md:h-[420px]">
          <svg className="h-full w-full" viewBox="0 0 1800 500" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
            <path d="M0 250C200 150 400 50 600 100C800 150 1000 350 1200 300C1400 250 1600 150 1800 250V500H0V250Z" className="opacity-50" />
            <path d="M0 250C200 200 400 100 600 150C800 200 1000 350 1200 300C1400 250 1600 200 1800 250V500H0V250Z" className="opacity-70" />
          </svg>
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-6">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr_1.2fr]">
          <div className="space-y-4" {...reveal("up", 0)}>
            <a href="#home" className="inline-flex rounded-lg" aria-label={`${websiteName} — back to top`}>
              <ClarivoLogo markSrc="/assets/clarivo-mark.png" />
            </a>
            <p className="max-w-xs text-sm leading-6">
              {tagline}. An AI receptionist and customer-support agent for modern businesses.
            </p>
            {social.length > 0 && (
              <ul className="flex flex-wrap gap-4 pt-2 text-sm">
                {social.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} target="_blank" rel="noreferrer" className="text-body transition-colors hover:text-highlight">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <nav aria-label="Footer" {...reveal("up", 120)}>
            <h2 className="mb-4 text-sm font-semibold">Explore</h2>
            <ul className="space-y-3 text-sm">
              {links.map(({ label, href }) => (
                <li key={href}>
                  <a className="rounded transition-colors hover:text-highlight" href={href}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div {...reveal("up", 240)}>
            <h2 className="mb-4 text-sm font-semibold">Get in touch</h2>
            <p className="mb-4 text-sm leading-6">Have questions about bringing AI voice support to your business?</p>
            <ul className="space-y-3 text-sm">
              {/* a highlighted label, not a link — the details below are what people act on */}
              <li className="inline-flex items-center gap-2 font-medium text-heading">
                <MessageCircle className="size-4" aria-hidden="true" />
                Contact
              </li>
              {phones.map((phone) => (
                <li key={phone}>
                  <a
                    href={`tel:${phone.replace(/\s/g, "")}`}
                    className="inline-flex items-center gap-2 text-body transition-colors hover:text-heading"
                  >
                    <Phone className="size-4" aria-hidden="true" />
                    {phone}
                  </a>
                </li>
              ))}
              {email && (
                <li>
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center gap-2 break-all text-body transition-colors hover:text-heading"
                  >
                    <Mail className="size-4 shrink-0" aria-hidden="true" />
                    {email}
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div {...reveal("up", 360)}>
            <h2 className="mb-4 text-sm font-semibold">Stay connected</h2>
            <p className="mb-4 text-sm leading-6">Product updates and announcements from the Clarivo team.</p>
            <form className="space-y-3" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="clarivo-footer-email">Email address</Label>
                <Input
                  id="clarivo-footer-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={subscriberEmail}
                  onChange={(event) => {
                    setSubscriberEmail(event.target.value)
                    setStatus("idle")
                  }}
                  disabled={!connected || isSubmitting}
                  aria-describedby={!connected ? "footer-subscribe-note" : undefined}
                  required
                />
              </div>
              <Button type="submit" variant="outline" className="w-full" disabled={!connected || isSubmitting}>
                {isSubmitting ? "Subscribing…" : "Subscribe"}
                {!isSubmitting && <ArrowUpRight aria-hidden="true" />}
              </Button>
              {!connected && (
                <p id="footer-subscribe-note" className="flex items-start gap-2 text-xs leading-5">
                  <Info className="mt-0.5 size-3.5 shrink-0 text-highlight" aria-hidden="true" />
                  Newsletter sign-up opens soon. Until then, reach us through the contact section.
                </p>
              )}
              <div aria-live="polite">
                {status === "success" && (
                  <p role="status" className="flex items-center gap-2 text-sm text-success">
                    <CheckCircle2 className="size-4" aria-hidden="true" /> Thanks for subscribing.
                  </p>
                )}
                {status === "error" && (
                  <p role="alert" className="flex items-center gap-2 text-sm text-error">
                    <AlertCircle className="size-4" aria-hidden="true" /> Subscription failed. Please try again.
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>

        <div
          className="mt-14 flex flex-col gap-3 border-t border-line py-6 text-sm md:grid md:grid-cols-[1fr_auto_1fr] md:items-center"
          {...reveal("up", 200)}
        >
          <p>
            © {new Date().getFullYear()} {websiteName}. All rights reserved.
          </p>
          {developer && <DeveloperCredit {...developer} />}
          <a href="#home" className="inline-flex items-center gap-1.5 justify-self-end rounded transition-colors hover:text-highlight">
            Back to top <ArrowUp className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  )
}
