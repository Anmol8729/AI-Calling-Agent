# CLARIVO — PRODUCT REQUIREMENTS DOCUMENT (PRD)

**Product Name:** Clarivo  
**Version:** 1.0 (Production-Ready Release)  
**Target URL:** [https://app.clarivo.net.in/](https://app.clarivo.net.in/)  
**Document Owner:** Clarivo Product & Engineering  
**Last Updated:** November 2026

---

## 1. Executive Summary & Problem Statement

### 1.1 The Problem
Small and mid-sized medical clinics, dental practices, diagnostic labs, and appointment-driven businesses in India lose **25%–40% of inbound patient calls** due to:
- Busy front-desk staff during peak OPD hours.
- Unanswered calls after clinic hours, on Sundays, and during lunch breaks.
- High attrition and training costs for bilingual (Hindi + English) receptionists.
- Double-bookings and manual queue mismanagement in walk-in/token-based clinics.

### 1.2 The Solution
**Clarivo** is an autonomous, multi-tenant **AI Voice Receptionist & Clinical Practice Management SaaS**. It answers live PSTN phone calls 24/7 over low-latency SIP trunking, converses naturally in Hindi and English, recognizes returning patients, books fixed time-slots or daily queue tokens without double-booking, logs full transcripts to a live dashboard, and dispatches automated WhatsApp confirmations and reminders.

---

## 2. Target User Personas

| Persona | Role | Primary Goals & Pain Points |
|---|---|---|
| **Clinic Owner / Doctor** | `doctor` | Zero missed patient calls, accurate slot/token booking, control over clinic hours/AI persona, clear ROI visibility. |
| **Front-Desk Staff** | `staff` | View incoming calls, advance daily OPD queue/tokens, create walk-in bookings without altering clinic settings or billing. |
| **Patient Caller** | End-User (PSTN) | Immediate answer (no hold music), natural Hindi/English speech, quick appointment confirmation via WhatsApp. |
| **Platform Superadmin** | Single Designated Admin | Approve/suspend clinics, assign plans/allowances, inspect diagnostics and append-only audit logs securely. |

---

## 3. Functional Requirements

### FR-1: Real-Time Bilingual AI Voice Receptionist (`agent/main.py`)
- **FR-1.1 Audio Pipeline:** Silero VAD + `BVCTelephony` noise/echo cancellation + Deepgram `nova-2` streaming STT (Hindi & multilingual).
- **FR-1.2 Resilient LLM Routing:** `FallbackAdapter` routing **Groq (`qwen/qwen3.8-27b`)** ➔ **Google Gemini (`gemini-flash-lite-latest`)** ➔ **MiniMax (`MiniMax-M3.1-Flash`)** with chunk-level retry (`retry_on_chunk_sent=True`) and schema sanitization.
- **FR-1.3 Streaming TTS & Caching:** MiniMax `speech-2.8-turbo` streaming synthesis with two-tier RAM/disk PCM caching (`AGENT_TTS_CACHE=1`) and soft-knee audio limiting.
- **FR-1.4 Cost & Silence Guardrails:**
  - Hard call duration cap: **4.0 minutes (`AGENT_MAX_CALL_DURATION_SEC=240`)** with polite Hindi wrap-up and automatic room teardown.
  - Caller-silence hangup: **10 seconds (`AGENT_SILENCE_HANGUP_SEC=10`)** on `away` state.
- **FR-1.5 Live Transcript & Call Lifecycle:** Every spoken turn mirrors to `/api/calls/agent-call-transcript` and closes idempotently via `/api/calls/agent-call-end` (backed by `call_sweeper.py` for crashed calls).

### FR-2: Bring-Your-Own-Number (BYON) SIP Trunking (`routes/phone_numbers.py`, `services/livekit_sip.py`)
- **FR-2.1 Customer-Owned Numbers (Option A):** Clinics keep their existing phone numbers with their telecom operator (Airtel, Jio, Tata, Vobiz) and sign their own CAF/KYC.
- **FR-2.2 Per-Tenant LiveKit SIP Trunks:** Clarivo provisions isolated LiveKit SIP inbound trunks and digest credentials per clinic; the clinic's first authenticated test call verifies number ownership automatically.
- **FR-2.3 Zero Carrier Liability:** `ALLOW_PLATFORM_NUMBERS=false` by default; Clarivo incurs ₹0.00 in carrier DID rentals or minute charges.

### FR-3: Concurrency-Safe Appointment & Queue Scheduling (`routes/appointments.py`)
- **FR-3.1 Dual Booking Modes:** Supports fixed **Time-Slot** booking and **Daily Queue / Token** mode (`queue_current_number` / `queue_current_date`).
- **FR-3.2 Double-Booking Prevention:** Uses PostgreSQL advisory transaction locks (`pg_advisory_xact_lock`) and partial unique database constraints.
- **FR-3.3 Returning Patient Recognition:** Matches caller phone number to existing `patients` records and injects context into the AI prompt.

### FR-4: Automated WhatsApp Notifications (`services/whatsapp.py`, `jobs/reminder_worker.py`)
- **FR-4.1** Sends instant booking confirmation and pre-appointment reminders (`WHATSAPP_REMINDER_LEAD_MIN=120`) via Meta Cloud API.
- **FR-4.2** Distributed leader election via `job_leases` guarantees zero duplicate reminder sends across worker processes.

### FR-5: Multi-Tenant Dashboard & Billing (`frontend/`, `routes/billing.py`)
- **FR-5.1 Clinic Workspace:** Real-time overview metrics, call logs & transcripts, patient CRM, appointment calendar/queue controls, staff management, and setup wizard.
- **FR-5.2 Subscription Plans:** `free` (50 calls/mo), `starter` (1,000 calls/mo), `growth` (3,000 calls/mo), `scale` (5,000 calls/mo) with Razorpay checkout + HMAC-verified webhooks.

### FR-6: Single-Admin Platform Console (`routes/admin.py`, `routes/auth.py`)
- **FR-6.1** Single designated administrator (`ADMIN_EMAIL`) provisioned via CLI (`scripts/tools/provision_admin.py`); public registration and Google auto-creation for admin are blocked (`403`).
- **FR-6.2** Tenant lifecycle approval gate (`pending` ➔ `active` ➔ `suspended`), custom call/number overrides, system diagnostics, and append-only `audit_logs`.

---

## 4. Non-Functional Requirements

### 4.1 Performance & Latency
- **LLM Time-To-First-Token (TTFT):** ~121ms on primary Groq (`qwen/qwen3.8-27b`).
- **Database Queries:** <20ms on local PostgreSQL 16.
- **Media Gateway:** LiveKit Cloud `India South` (Mumbai, ~69ms RTT).

### 4.2 Security & Compliance
- **Password Hashing:** Argon2id (`Type.ID`, 64 MiB) with transparent legacy `bcrypt` migration.
- **Admin Session Hardening:** Single-active-session (`token_version` + `jti` rotation on login), RFC 6238 TOTP MFA (`ADMIN_TOTP_SECRET`), `HttpOnly` + `SameSite=Lax` + `Secure` cookies (`clarivo_admin_session`) with `X-CSRF-Token` validation, and Redis-backed idle timeout (`ADMIN_SESSION_IDLE_MINUTES=30`). Zero admin tokens stored in `localStorage`.
- **Tenant Isolation & RBAC:** Strict `clinic_id` scoping on every query, per-call scoped agent JWTs (`_CALL_TOKEN`), `require_non_staff` write protection.
- **API Edge Protection:** SlowAPI rate limiting, `MaxBodySizeMiddleware` (2 MiB cap ➔ `413`), `SecurityHeadersMiddleware` (HSTS, CSP, `X-Frame-Options: DENY`, `nosniff`), strict `CORS_ORIGINS` allowlist.

---

## 5. Unit Economics & Commercial Pricing

- **Fixed Monthly Baseline (Zero Calls):** **₹1,066.67 / month** (VPS ₹1,000 + domain ₹66.67; PostgreSQL, Redis, SSL = ₹0).
- **Direct Variable Cost to Clarivo (Option A BYON):**
  - **2.5-Minute Call:** **₹4.12** (₹1.65 / min)
  - **3.5-Minute Call:** **₹5.86** (₹1.67 / min)
  - **4.0-Minute Hard-Capped Max Call:** **₹6.96**
- **Recommended Commercial Pricing:** **₹15.00 / call** (or bundled tiers: Starter ₹2,499/200 calls, Growth ₹5,999/600 calls, Scale ₹11,999/1,500 calls) delivering **60.9% gross margin** on 3.5-minute calls and **≥44.3% minimum margin** even on max-capped 4-minute calls.

---
  
## 6. Release Readiness & Verification Status

- **Backend Security & Regression Suite:** **166 passed, 0 failed** (13 live-HTTP DB tests skipped in offline env).
- **Frontend Production Build:** **Passed** (`vite build`, 2,472 modules).
- **Overall Product Score:** **8.1 / 10** | **Security Maturity Score:** **8.6 / 10**.
