# CLARIVO — EXECUTIVE ONE-PAGER

**Autonomous Multi-Tenant AI Voice Receptionist & Clinical Practice Management SaaS**  
**Live App:** [https://app.clarivo.net.in/](https://app.clarivo.net.in/) | **Stack:** FastAPI • LiveKit • Deepgram • Groq/Gemini/MiniMax • React 19 • PostgreSQL

---

## The Problem
Clinics and appointment-led SMBs miss **25%–40% of inbound patient calls** during peak OPD hours, lunch breaks, and after-hours—losing direct revenue and forcing staff into repetitive scheduling phone calls.

## The Solution
**Clarivo** answers every incoming PSTN telephone call 24/7 in **natural Hindi and English**, verifies returning patients, checks live doctor schedules or daily queue tokens, books appointments with zero double-booking, and sends automated **WhatsApp confirmations & reminders**—all managed from a multi-tenant dark-mode SaaS dashboard.

---

## How It Works
1. **Clinic Connects Existing Number (BYON):** Clinic forwards calls from its own telecom number (Airtel/Jio/Tata/Vobiz) into an isolated **LiveKit SIP Inbound Trunk**—zero telecom licensing risk or carrier cost to Clarivo.
2. **Ultra-Low-Latency Voice AI Answers:** Silero VAD + Deepgram Nova-2 STT + **Groq (`qwen/qwen3.8-27b`, ~121ms TTFT)** with automatic fallback to Gemini Flash Lite & MiniMax + MiniMax `speech-2.8-turbo` TTS (with RAM/disk PCM caching and a 4-minute hard call duration cap).
3. **Real-Time CRM Sync & WhatsApp:** PostgreSQL advisory locks (`pg_advisory_xact_lock`) guarantee conflict-free time-slot or queue-token bookings, streaming live transcripts to the dashboard and triggering Meta Cloud API WhatsApp reminders.

---

## Key Differentiators & Enterprise Security
- **Zero Carrier Liability (Option A BYON):** Clarivo pays **₹0.00** for telecom numbers or minutes; clinics own their numbers directly.
- **Resilient Multi-LLM Failover:** Sub-second Groq primary inference with chunk-level retry fallback to Gemini and MiniMax.
- **Hardened Multi-Tenancy & Single-Admin Security (`8.6 / 10` Maturity):**
  - Argon2id password hashing, strict `clinic_id` isolation, and per-call scoped agent JWTs.
  - Single designated admin with RFC 6238 TOTP MFA, atomic single-active-session rotation, `HttpOnly` + `CSRF` cookies (zero `localStorage` admin tokens), and Redis-backed idle timeout.
  - **166 automated tests passing** (`pytest`), `MaxBodySizeMiddleware` (2 MiB), HSTS, and CI secret/SCA scanning.

---

## Unit Economics Snapshot (Verified Option A)

| Metric | Value |
|---|---|
| **Fixed Monthly Baseline (Zero Calls)** | **₹1,066.67 / mo** (~$12.85) — VPS + Domain |
| **Direct Variable Cost (2.5-Min Call)** | **₹4.12 / call** (₹1.65 / min) |
| **Direct Variable Cost (3.5-Min Call)** | **₹5.86 / call** (₹1.67 / min) |
| **Max Capped Call Cost (4.0-Min Hard Cap)** | **₹6.96 / call** (strictly bounded) |
| **Recommended Selling Price** | **₹15.00 / call** (Starter ₹2,499 / Growth ₹5,999 / Scale ₹11,999) |
| **Gross Margin @ ₹15/call (3.5-Min Avg)** | **60.9%** (Break-even at just **117 calls/month**) |
| **100-Clinic Scale Projection (30k calls/mo)** | **₹500,000 Revenue** vs **₹187,867 Cost** = **₹312,133 Profit (62.4% Margin)** |
