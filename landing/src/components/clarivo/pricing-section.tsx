import { ArrowRight, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { reveal } from "@/lib/reveal"
import { Section, SectionHeading } from "./section-heading"

interface Plan {
  name: string
  description: string
  /** Set to a real price string (e.g. "$99") once pricing is published. null → "Pricing coming soon". */
  price: string | null
  /** e.g. "/ month". Shown only when price is set. */
  period?: string
  /** Small line under the price, e.g. extra charges. */
  extra?: string
  /** title is the point; detail (optional) explains it in plain words underneath. */
  features: { title: string; detail?: string }[]
  /** Buy buttons point at the contact form until a real checkout link exists. */
  cta: { label: string; href: string }
  custom?: boolean
}

const plans: Plan[] = [
  {
    name: "Starter",
    description: "For small teams getting started with an AI receptionist.",
    price: "₹7,499",
    period: "/ month",
    extra: "+ additional number",
    features: [
      { title: "500 calls per month" },
      { title: "Basic WhatsApp confirmation" },
      { title: "Speaks multiple languages", detail: "available in 8 Indian languages" },
      { title: "Humanized voice", detail: "natural, human-like voice" },
      { title: "Answers 24/7" },
      { title: "1 business phone number" },
      { title: "Admin + 2 team logins", detail: "two staff members can use the dashboard" },
      { title: "Call recordings and written transcripts", detail: "kept for 30 days" },
    ],
    cta: { label: "Buy", href: "#contact" },
  },
  {
    name: "Growth",
    description: "For growing businesses handling more conversations every day.",
    price: "₹15,499",
    period: "/ month",
    extra: "+ additional number",
    features: [
      { title: "1,200 calls per month" },
      { title: "Full WhatsApp automation", detail: "instant confirmation + automated 2-hour pre-visit reminders + own WhatsApp API" },
      { title: "Speaks multiple languages", detail: "available in 8 Indian languages" },
      { title: "Humanized voice", detail: "natural, human-like voice" },
      { title: "Answers 24/7" },
      { title: "2 business phone numbers" },
      { title: "Admin + 5 team logins", detail: "five staff members can use the dashboard" },
      { title: "Call recordings and written transcripts", detail: "kept for 60 days" },
    ],
    cta: { label: "Buy", href: "#contact" },
  },
  {
    name: "Custom",
    description: "For organisations with specific workflows, volumes or integration needs.",
    price: null,
    features: [
      { title: "Tailored conversation workflows" },
      { title: "Scoping for your channels and integrations" },
      { title: "Configuration support from our team" },
    ],
    cta: { label: "Talk to us", href: "#contact" },
    custom: true,
  },
]

export function PricingSection() {
  return (
    <Section id="pricing" labelledBy="pricing-title" className="border-y border-line bg-card/30">
      <SectionHeading
        id="pricing-title"
        eyebrow="Pricing"
        align="center"
        title="Plans that grow with your conversations."
        description="Pick the plan that fits your call volume. Need more? Talk to us about a custom setup."
      />

      <ul className="mx-auto mt-16 grid max-w-6xl gap-5 lg:grid-cols-3">
        {plans.map((plan, i) => (
          <li
            key={plan.name}
            {...reveal("flip", i * 160)}
            // no card is highlighted by default — the one under the cursor (or holding keyboard focus) lights up
            className={cn(
              "group relative flex flex-col rounded-3xl border border-line bg-card p-7 transition-[border-color,box-shadow] duration-300 sm:p-8",
              "hover:border-brand/60 hover:shadow-[0_30px_80px_-40px_rgba(76,141,255,0.6)]",
              "focus-within:border-brand/60 focus-within:shadow-[0_30px_80px_-40px_rgba(76,141,255,0.6)]",
              plan.custom && "border-dashed bg-page",
            )}
          >
            <h3 className="text-xl font-semibold">{plan.name}</h3>
            <p className="mt-2 text-sm leading-relaxed">{plan.description}</p>

            <div className="mt-7 border-y border-line py-6">
              {plan.price ? (
                <>
                  <p className="font-display text-4xl font-medium text-heading">
                    {plan.price}
                    {plan.period && <span className="ml-1 text-base text-body">{plan.period}</span>}
                  </p>
                  {plan.extra && <p className="mt-1.5 text-sm text-body">{plan.extra}</p>}
                </>
              ) : (
                <p className="font-display text-2xl font-medium text-heading">
                  {plan.custom ? "Custom quote" : "Pricing coming soon"}
                </p>
              )}
            </div>

            <ul className="mt-7 flex-1 space-y-3.5">
              {plan.features.map((f) => (
                <li key={f.title} className="flex gap-3 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-highlight" aria-hidden="true" />
                  <span>
                    <span className="text-heading">{f.title}</span>
                    {f.detail && <span className="mt-0.5 block text-xs leading-relaxed text-body">{f.detail}</span>}
                  </span>
                </li>
              ))}
            </ul>

            <Button
              asChild
              variant="outline"
              // card hovered → solid blue; the button itself hovered → white with blue text (wins via !)
              className="mt-9 w-full group-hover:border-cta group-hover:bg-cta group-hover:text-page group-focus-within:border-cta group-focus-within:bg-cta group-focus-within:text-page hover:border-white! hover:bg-white! hover:text-cta! focus-visible:border-white! focus-visible:bg-white! focus-visible:text-cta!"
            >
              <a href={plan.cta.href}>
                {plan.cta.label}
                <ArrowRight aria-hidden="true" />
                <span className="sr-only"> for the {plan.name} plan</span>
              </a>
            </Button>
          </li>
        ))}
      </ul>
    </Section>
  )
}
