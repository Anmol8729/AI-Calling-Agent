/**
 * Clarivo site configuration — the one place for real-world details.
 *
 * Anything left empty is treated as "not connected yet" and the UI says so
 * honestly instead of pretending. Fill these in when the real values exist.
 */
interface SiteConfig {
  name: string
  tagline: string
  auth: { loginUrl: string; signupUrl: string }
  contact: { email: string; phones: string[]; formEndpoint: string; newsletterEndpoint: string }
  social: { label: string; href: string }[]
  developer: { name: string; markSrc: string; url: string }
}

export const siteConfig: SiteConfig = {
  name: "Clarivo",
  tagline: "From Hello to Resolution",

  auth: {
    /** e.g. "https://app.clarivo.ai/login". Empty → Log in shows as "coming soon". */
    loginUrl: "",
    /** e.g. "https://app.clarivo.ai/signup". Empty → Sign up falls back to the contact section. */
    signupUrl: "",
  },

  contact: {
    /** Public contact email. Empty → not shown anywhere. */
    email: "clariftdev06@gmail.com",
    /** Public phone numbers, shown in the footer with tap-to-call links. */
    phones: ["+91 80813 53242", "+91 79871 01876"],
    /**
     * POST endpoint for the contact form. Receives JSON:
     * { name, email, phone, company, message }. Must respond 2xx on success.
     * Empty → the form validates but clearly states it was not sent.
     */
    formEndpoint: "",
    /** POST endpoint for newsletter sign-ups ({ email }). Empty → footer form explains it isn't connected. */
    newsletterEndpoint: "",
  },

  /** Only add profiles that actually exist. */
  social: [],

  /** "A Product By" credit in the footer. Clarivo is a ClariftDev product. */
  developer: {
    name: "ClariftDev",
    /** Optional ClariftDev icon shown before the name, e.g. "/assets/clariftdev-mark.png". Empty → name only. */
    markSrc: "",
    /** ClariftDev website. Empty → the name shows as plain text; set it to make it a link. */
    url: "",
  },
}

export const navLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "Contact", href: "#contact" },
] as const

/** POST JSON to a configured endpoint; throws on non-2xx so callers can show a real error. */
export async function postJson(url: string, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`Request failed with status ${res.status}`)
}
