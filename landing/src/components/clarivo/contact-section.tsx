import { useState, type FormEvent } from "react"
import { AlertCircle, CheckCircle2, Info, Loader2, Mail, Send } from "lucide-react"
import { postJson, siteConfig } from "@/config/site"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { reveal } from "@/lib/reveal"
import { Section, SectionHeading } from "./section-heading"

type Fields = { name: string; email: string; phone: string; company: string; message: string }
type Errors = Partial<Record<keyof Fields, string>>
type Status = "idle" | "submitting" | "sent" | "error" | "not-connected"

const empty: Fields = { name: "", email: "", phone: "", company: "", message: "" }

function validate(f: Fields): Errors {
  const e: Errors = {}
  if (!f.name.trim()) e.name = "Please enter your name."
  if (!f.email.trim()) e.email = "Please enter your email address."
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Please enter a valid email address."
  // spaces, dashes and brackets are fine; what's left must be an optional + and 10–15 digits
  const phone = f.phone.replace(/[\s\-()]/g, "")
  if (!phone) e.phone = "Please enter your phone number."
  else if (!/^\+?\d{10,15}$/.test(phone)) e.phone = "Please enter a valid phone number (10–15 digits)."
  return e
}

const steps = [
  "Tell us about your business and the calls you want help with.",
  "We'll follow up to understand your workflow and requirements.",
  "Together we'll configure Clarivo for your conversations.",
]

export function ContactSection() {
  const [fields, setFields] = useState<Fields>(empty)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>("idle")
  const { email: contactEmail, formEndpoint } = siteConfig.contact

  const update = (key: keyof Fields) => (value: string) => {
    setFields((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
    if (status !== "submitting") setStatus("idle")
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validate(fields)
    setErrors(found)
    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      document.getElementById(`contact-${firstInvalid}`)?.focus()
      return
    }
    // No backend configured: say so plainly — nothing was sent.
    if (!formEndpoint) {
      setStatus("not-connected")
      return
    }
    setStatus("submitting")
    try {
      const note = [fields.company.trim(), fields.message.trim()].filter(Boolean).join(" — ")
      await postJson(formEndpoint, {
        name: fields.name.trim(),
        email: fields.email.trim(),
        phone: fields.phone.trim(),
        note: note || undefined,
      })
      setStatus("sent")
      setFields(empty)
    } catch {
      setStatus("error")
    }
  }

  const fieldProps = (key: keyof Fields) => ({
    id: `contact-${key}`,
    name: key,
    value: fields[key],
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `contact-${key}-error` : undefined,
    disabled: status === "submitting",
  })

  const fieldError = (key: keyof Fields) =>
    errors[key] && (
      <p id={`contact-${key}-error`} className="flex items-center gap-1.5 text-sm text-error">
        <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
        {errors[key]}
      </p>
    )

  return (
    <Section id="contact" labelledBy="contact-title">
      <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <SectionHeading
            id="contact-title"
            eyebrow="Get started"
            title={
              <>
                Ready to answer every call <span className="text-highlight">with Clarivo</span>?
              </>
            }
            description="Tell us about your business and the conversations you want to automate. We'll help you plan the right setup."
          />
          <ol className="mt-10 space-y-5">
            {steps.map((step, i) => (
              <li key={step} className="flex gap-4" {...reveal("left", 400 + i * 140)}>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-line bg-card font-display text-sm text-highlight">
                  {i + 1}
                </span>
                <p className="pt-1 text-sm leading-relaxed">{step}</p>
              </li>
            ))}
          </ol>
          {contactEmail && (
            <a
              href={`mailto:${contactEmail}`}
              className="mt-10 inline-flex items-center gap-2 text-sm font-medium text-highlight hover:underline"
            >
              <Mail className="size-4" aria-hidden="true" />
              {contactEmail}
            </a>
          )}
        </div>

        <form
          noValidate
          onSubmit={onSubmit}
          aria-labelledby="contact-title"
          className="relative rounded-3xl border border-line bg-card p-6 sm:p-8"
          {...reveal("right", 200)}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contact-name">
                Name <span className="text-highlight" aria-hidden="true">*</span>
              </Label>
              <Input {...fieldProps("name")} autoComplete="name" required onChange={(e) => update("name")(e.target.value)} />
              {fieldError("name")}
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-email">
                Work email <span className="text-highlight" aria-hidden="true">*</span>
              </Label>
              <Input
                {...fieldProps("email")}
                type="email"
                autoComplete="email"
                required
                onChange={(e) => update("email")(e.target.value)}
              />
              {fieldError("email")}
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-phone">
                Phone number <span className="text-highlight" aria-hidden="true">*</span>
              </Label>
              <Input
                {...fieldProps("phone")}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                onChange={(e) => update("phone")(e.target.value)}
              />
              {fieldError("phone")}
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-company">
                Company
              </Label>
              <Input {...fieldProps("company")} autoComplete="organization" onChange={(e) => update("company")(e.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="contact-message">
                How can Clarivo help?
              </Label>
              <Textarea {...fieldProps("message")} onChange={(e) => update("message")(e.target.value)} />
            </div>
          </div>

          <p className="mt-4 text-xs text-body">
            Fields marked <span className="text-highlight">*</span> are required.
          </p>

          <Button type="submit" size="lg" className="mt-6 w-full sm:w-auto" disabled={status === "submitting"}>
            {status === "submitting" ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Sending…
              </>
            ) : (
              <>
                Send message
                <Send aria-hidden="true" />
              </>
            )}
          </Button>

          <div aria-live="polite" className="mt-5 empty:hidden">
            {status === "sent" && (
              <p role="status" className="flex items-start gap-2.5 rounded-xl border border-success/30 bg-success-bg px-4 py-3 text-sm text-success">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Thanks — your message was sent. We'll be in touch soon.
              </p>
            )}
            {status === "error" && (
              <p role="alert" className="flex items-start gap-2.5 rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm text-error">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Something went wrong and your message was not sent. Please try again.
              </p>
            )}
            {status === "not-connected" && (
              <p role="status" className="flex items-start gap-2.5 rounded-xl border border-line bg-page px-4 py-3 text-sm text-heading">
                <Info className="mt-0.5 size-4 shrink-0 text-highlight" aria-hidden="true" />
                <span>
                  Your details look good, but this form isn't connected to a server yet, so{" "}
                  <strong>your message was not sent</strong>.
                  {contactEmail && (
                    <>
                      {" "}Please email us at{" "}
                      <a className="text-highlight underline" href={`mailto:${contactEmail}`}>
                        {contactEmail}
                      </a>
                      .
                    </>
                  )}
                </span>
              </p>
            )}
          </div>
        </form>
      </div>
    </Section>
  )
}
