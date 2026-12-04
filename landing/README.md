# Clarivo — single-page website

React 19 · TypeScript · Vite · Tailwind CSS v4 · shadcn-style `@/components/ui` · Lucide icons.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
```

## Where things live

| Path | What |
| --- | --- |
| `src/index.css` | Clarivo colour tokens (exact values), Tailwind theme mapping, global styles |
| `src/config/site.ts` | **All real-world details**: login/signup URLs, contact email, form endpoints, social links |
| `src/components/clarivo/clarivo-logo.tsx` + `src/styles/voice-mark.css` | Original animated VoiceMark, ported from the logo project |
| `src/components/ui/kinetic-grid.tsx` | Interactive canvas grid behind the hero |
| `src/components/ui/animated-wave-footer.tsx` | Footer with wave animation |
| `src/components/clarivo/*` | Navbar, hero, floating cards, About, Features, How It Works, Pricing, Contact |

## Things intentionally left unconnected

Nothing on the page pretends to work. Fill these in `src/config/site.ts`:

- **`auth.loginUrl`**: empty → "Log in" is shown as *coming soon* (disabled).
- **`auth.signupUrl`**: empty → "Sign up / Get Started" become *Request access* and scroll to the contact form.
- **`contact.formEndpoint`**: empty → the form validates, then says clearly that the message was **not** sent. When set, it POSTs `{ name, email, phone, company, message }` as JSON and shows real success/failure.
- **`contact.newsletterEndpoint`**: empty → footer subscribe is disabled with a note. When set, it POSTs `{ email }`.
- **`contact.email`, `social`**: empty → not shown anywhere.
- **Pricing**: `price: null` in `pricing-section.tsx` shows "Pricing coming soon". Set a string like `"$99"` and `period: "/ month"` when real prices exist.

## Accessibility notes

- The primary CTA uses dark `#070B14` text on `#2F7BFF` (5.06:1). White would be 3.89:1 and fail WCAG AA.
- `--text-muted` (`#4B5563`) is 2.6:1 on the page background, so it is used only for decorative lines, never text.
- `--status-error` (`#F87171`) was added for form errors. It isn't in the brand palette; errors also show an icon and text.
- `prefers-reduced-motion`: the grid renders one static frame, the logo tilt and light sweep are off, the cards stay still, and smooth scrolling is disabled.
