import * as React from "react"
import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-32 w-full rounded-xl border border-line bg-page/70 px-4 py-3 text-sm text-heading transition-colors placeholder:text-body/60 focus-visible:border-highlight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-highlight/30 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-error",
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
