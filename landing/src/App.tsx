import { navLinks, postJson, siteConfig } from "@/config/site"
import { useScrollReveal } from "@/lib/reveal"
import AnimatedWaveFooter from "@/components/ui/animated-wave-footer"
import { Navbar } from "@/components/clarivo/navbar"
import { HeroSection } from "@/components/clarivo/hero-section"
import { AboutSection } from "@/components/clarivo/about-section"
import { FeaturesSection } from "@/components/clarivo/features-section"
import { HowItWorksSection } from "@/components/clarivo/how-it-works-section"
import { PricingSection } from "@/components/clarivo/pricing-section"
import { ContactSection } from "@/components/clarivo/contact-section"

const { email, newsletterEndpoint } = siteConfig.contact

export default function App() {
  useScrollReveal()
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-cta px-4 py-2 text-sm font-semibold text-page focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <HeroSection />
        <AboutSection />
        <FeaturesSection />
        <HowItWorksSection />
        <PricingSection />
        <ContactSection />
      </main>
      <AnimatedWaveFooter
        websiteName={siteConfig.name}
        tagline={siteConfig.tagline}
        email={email}
        links={navLinks}
        social={siteConfig.social}
        phones={siteConfig.contact.phones}
        developer={siteConfig.developer}
        onSubscribe={newsletterEndpoint ? (value) => postJson(newsletterEndpoint, { email: value }) : undefined}
      />
    </>
  )
}
