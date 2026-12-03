import * as React from "react"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-11 w-full min-w-0 rounded-xl border border-line bg-page/70 px-4 text-sm text-heading transition-colors placeholder:text-body/60 focus-visible:border-highlight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-highlight/30 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-error",
        className,
      )}
      {...props}
    />
  )
}

export { Input }
