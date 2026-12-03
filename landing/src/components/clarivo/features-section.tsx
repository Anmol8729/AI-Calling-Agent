import type { LucideIcon } from "lucide-react"
import { Headset, PhoneIncoming, MessagesSquare, Split, SlidersHorizontal, Layers } from "lucide-react"
import { reveal } from "@/lib/reveal"
import { Section, SectionHeading } from "./section-heading"

interface Feature {
  icon: LucideIcon
  title: string
  text: string
}

const features: Feature[] = [
  { icon: Headset, title: "AI Receptionist", text: "Answers incoming calls with a natural, conversational voice and helps callers with what they need." },
  { icon: PhoneIncoming, title: "Intelligent Call Handling", text: "Understands what a caller is asking for and guides them through the right workflow for that request." },
  { icon: MessagesSquare, title: "Automated Customer Support", text: "Handles common customer questions with consistent answers drawn from the information you provide." },
  { icon: Split, title: "Conversation Routing", text: "Directs callers to the appropriate destination when your workflow is set up to support it." },
  { icon: SlidersHorizontal, title: "Business-Specific Configuration", text: "Adapts the agent's knowledge, tone and flows to your business and how you want calls handled." },
  { icon: Layers, title: "Scalable Call Assistance", text: "Takes on repetitive calling tasks so your team can manage more conversations with less manual effort." },
]

export function FeaturesSection() {
  return (
    <Section id="features" labelledBy="features-title" className="border-y border-line bg-card/30">
      <SectionHeading
        id="features-title"
        eyebrow="Features"
        align="center"
        title="Everything a great front desk does — on every call."
        description="Clarivo combines voice, understanding and workflow so each conversation moves toward a resolution."
      />
      <ul className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ icon: Icon, title, text }, i) => (
          <li
            key={title}
            // ripple across each row, then down to the next
            {...reveal("zoom", (i % 3) * 140 + Math.floor(i / 3) * 180)}
            className="group relative overflow-hidden rounded-2xl border border-line bg-card p-7 transition-all duration-300 hover:-translate-y-1 hover:border-brand/50 hover:shadow-[0_24px_60px_-30px_rgba(76,141,255,0.45)]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-highlight/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
            <span className="flex size-11 items-center justify-center rounded-xl border border-line bg-page text-highlight transition-colors group-hover:border-highlight/40">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <h3 className="mt-6 text-lg font-semibold">{title}</h3>
            <p className="mt-2.5 text-sm leading-relaxed">{text}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
