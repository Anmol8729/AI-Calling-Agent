import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { reveal } from "@/lib/reveal"

interface SectionHeadingProps {
  id: string
  eyebrow: string
  title: ReactNode
  description?: ReactNode
  align?: "left" | "center"
  className?: string
}

export function SectionHeading({ id, eyebrow, title, description, align = "left", className }: SectionHeadingProps) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <p className={cn("eyebrow", align === "center" && "justify-center")} {...reveal(align === "center" ? "up" : "left")}>
        {eyebrow}
      </p>
      <h2 id={id} className="mt-4 text-3xl font-medium leading-tight sm:text-4xl lg:text-[2.75rem]" {...reveal("mask", 120)}>
        {title}
      </h2>
      {description && (
        <p className="mt-5 text-base leading-relaxed sm:text-lg" {...reveal("up", 280)}>
          {description}
        </p>
      )}
    </div>
  )
}

/** Shared section shell: consistent spacing, max width and scroll offset under the sticky nav. */
export function Section({
  id,
  labelledBy,
  className,
  children,
}: {
  id: string
  labelledBy: string
  className?: string
  children: ReactNode
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("relative py-24 sm:py-28 lg:py-32", className)}>
      <div className="mx-auto max-w-7xl px-4 md:px-6">{children}</div>
    </section>
  )
}
