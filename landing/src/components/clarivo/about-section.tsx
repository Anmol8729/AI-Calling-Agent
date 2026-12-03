import { BellRing, Clock3, Repeat2, ShieldCheck } from "lucide-react"
import { reveal } from "@/lib/reveal"
import { Section, SectionHeading } from "./section-heading"

const points = [
  { icon: BellRing, title: "Never miss what matters", text: "Calls are answered and handled instead of ringing out or landing in a voicemail queue." },
  { icon: Repeat2, title: "Automate the routine", text: "Repetitive questions and requests are handled by the agent, so people can focus on the rest." },
  { icon: ShieldCheck, title: "Consistent every time", text: "Every caller gets the same clear, on-brand answers, defined by your business." },
  { icon: Clock3, title: "Respond more efficiently", text: "Requests are captured and passed on in a usable form, cutting back-and-forth." },
]

/** Illustrative call flow — clearly labelled as an example, not a real transcript. */
const exchange = [
  { who: "Caller", text: "Hi, I'd like to move my appointment to later this week." },
  { who: "Clarivo", text: "Of course. I can see openings on Thursday at 10:00 or Friday at 2:30. Which works better?" },
  { who: "Caller", text: "Friday, please." },
  { who: "Clarivo", text: "Done — you're booked for Friday at 2:30. I'll send a confirmation now." },
]

export function AboutSection() {
  return (
    <Section id="about" labelledBy="about-title">
      <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
        <div>
          <SectionHeading
            id="about-title"
            eyebrow="About Clarivo"
            title={
              <>
                A voice agent built for the <span className="text-highlight">front line</span> of your business.
              </>
            }
            description="Clarivo is an AI-powered voice and customer-support solution. It helps businesses handle incoming calls, respond to customers and streamline the repetitive conversations that fill up every working day."
          />
          <ul className="mt-12 grid gap-x-8 gap-y-8 sm:grid-cols-2">
            {points.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="flex gap-4" {...reveal("left", 350 + i * 120)}>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-line bg-card text-highlight">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-semibold">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <figure className="relative rounded-3xl border border-line bg-card p-6 sm:p-8" {...reveal("tilt", 150)}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-px rounded-3xl bg-[radial-gradient(circle_at_80%_0%,rgba(76,141,255,0.16),transparent_50%)]"
          />
          <div className="relative flex items-center justify-between border-b border-line pb-4">
            <div className="flex items-center gap-2.5">
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2.5 rounded-full bg-success" />
              </span>
              <span className="text-sm font-semibold text-heading">Call in progress</span>
            </div>
            <span className="rounded-full border border-line px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-body">
              Example
            </span>
          </div>
          <ol className="relative mt-6 space-y-4">
            {exchange.map((line, i) => {
              const isAgent = line.who === "Clarivo"
              return (
                // bubbles pop in one by one, like the call happening live
                <li
                  key={i}
                  className={isAgent ? "flex justify-end" : "flex"}
                  {...reveal(isAgent ? "chat-right" : "chat-left", 700 + i * 600)}
                >
                  <div
                    className={
                      isAgent
                        ? "max-w-[85%] rounded-2xl rounded-br-md border border-brand/30 bg-brand/10 px-4 py-3"
                        : "max-w-[85%] rounded-2xl rounded-bl-md border border-line bg-page px-4 py-3"
                    }
                  >
                    <p className={isAgent ? "text-[11px] font-semibold uppercase tracking-wider text-highlight" : "text-[11px] font-semibold uppercase tracking-wider text-body"}>
                      {line.who}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-heading">{line.text}</p>
                  </div>
                </li>
              )
            })}
          </ol>
          <figcaption
            className="relative mt-6 flex items-center gap-2 rounded-xl border border-success/30 bg-success-bg px-4 py-3 text-sm text-success"
            {...reveal("pop", 700 + exchange.length * 600)}
          >
            <span aria-hidden="true">✓</span> Resolved: appointment rescheduled
          </figcaption>
        </figure>
      </div>
    </Section>
  )
}
