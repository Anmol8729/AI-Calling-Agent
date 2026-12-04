import { ArrowRight, LogIn } from "lucide-react"
import { siteConfig } from "@/config/site"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const { loginUrl, signupUrl } = siteConfig.auth

/** Where "Sign up" / "Get Started" lead: the real signup route if configured, otherwise the contact section. */
export const signupHref = signupUrl || "#contact"
export const signupLabel = signupUrl ? "Sign up" : "Request access"

/** Log in link — rendered as a clearly-disabled "coming soon" control until a real login URL exists. */
export function LoginButton({ className, size = "sm" }: { className?: string; size?: "sm" | "default" }) {
  if (!loginUrl) {
    return (
      <Button
        variant="ghost"
        size={size}
        className={cn("gap-1.5", className)}
        aria-disabled="true"
        title="Customer login is coming soon"
        tabIndex={-1}
      >
        <LogIn aria-hidden="true" />
        Log in
        <span className="rounded-full border border-line px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-body">
          Soon
        </span>
      </Button>
    )
  }
  return (
    <Button asChild variant="ghost" size={size} className={className}>
      <a href={loginUrl}>
        <LogIn aria-hidden="true" />
        Log in
      </a>
    </Button>
  )
}

export function SignupButton({ className, size = "sm" }: { className?: string; size?: "sm" | "default" }) {
  return (
    <Button asChild variant="outline" size={size} className={className}>
      <a href={signupHref}>
        {signupLabel}
        <ArrowRight aria-hidden="true" />
      </a>
    </Button>
  )
}
