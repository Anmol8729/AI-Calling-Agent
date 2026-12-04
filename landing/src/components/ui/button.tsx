import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-highlight disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-60 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // Dark label on #2F7BFF: 5.06:1 (white would be 3.89:1 and fail AA).
        default:
          "bg-cta text-page shadow-[0_10px_30px_-10px_rgba(47,123,255,0.7)] hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_16px_40px_-12px_rgba(47,123,255,0.8)] active:translate-y-0 active:brightness-95",
        outline:
          "border border-line bg-card/40 text-heading backdrop-blur hover:-translate-y-0.5 hover:border-highlight/60 hover:bg-card active:translate-y-0",
        ghost: "text-body hover:bg-card hover:text-heading",
        link: "rounded-none px-0 text-highlight underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-9 px-4 text-[13px]",
        lg: "h-12 px-7 text-[15px]",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button"
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />
}

export { Button, buttonVariants }
