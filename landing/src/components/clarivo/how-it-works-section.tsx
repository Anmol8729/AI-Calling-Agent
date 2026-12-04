import { Cable, Settings2, Sparkles, TrendingUp } from "lucide-react"
import { reveal } from "@/lib/reveal"
import { Section, SectionHeading } from "./section-heading"

const steps = [
  { icon: Settings2, title: "Configure", text: "Define your business requirements, the information Clarivo should use and how conversations should flow." },
  { icon: Cable, title: "Connect", text: "Set up the calling or customer-support channels the agent will answer." },
  { icon: Sparkles, title: "Assist", text: "Let the configured agent handle supported conversations, from the first hello onward." },
  { icon: TrendingUp, title: "Improve", text: "Review conversation outcomes and refine the workflow as your needs evolve." },
]

export function HowItWorksSection() {
  return (
    <Section id="how-it-works" labelledBy="how-title">
      <SectionHeading
        id="how-title"
        eyebrow="How it works"
        title="From setup to resolution in four steps."
        description="A straightforward path from defining what you need to an agent that handles the conversations for you."
      />

      <ol className="relative mt-16 grid gap-10 lg:grid-cols-4 lg:gap-6">
        {/* connector: vertical on mobile, horizontal on desktop (decorative, uses --text-muted) */}
        {/* the line draws itself while the steps arrive along it */}
        <div
          aria-hidden="true"
          className="absolute bottom-6 left-[1.375rem] top-6 w-px bg-gradient-to-b from-brand/60 via-muted to-transparent lg:hidden"
          {...reveal("line-y", 100)}
        />
        <div
          aria-hidden="true"
          className="absolute left-6 right-6 top-[1.375rem] hidden h-px bg-gradient-to-r from-brand/70 via-muted to-muted/0 lg:block"
          {...reveal("line-x", 100)}
        />

        {steps.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="relative flex gap-5 lg:flex-col lg:gap-6" {...reveal("up", 300 + i * 380)}>
            <span
              className="relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full border border-brand/50 bg-page text-highlight shadow-[0_0_0_6px_var(--bg-page)]"
              {...reveal("pop", 380 + i * 380)}
            >
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <div className="lg:pr-4">
              <p className="font-display text-sm font-medium text-highlight">Step {String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-1.5 text-xl font-semibold">{title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}
