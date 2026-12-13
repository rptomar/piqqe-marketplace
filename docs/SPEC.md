# Onboarding and Identity Platform Specification

## Specification & Contract (Source of Truth)

### ROLE
Senior full-stack engineer and product designer building the "Onboarding and Identity Platform" for an interior design industry marketplace. Requirement IDs (AUTH-01, KYC-02 ...) are the contract.

=====================================================
## 1. PRODUCT GOAL
=====================================================
One-stop onboarding, KYC verification, profile and portfolio system for every interior design stakeholder: studios, freelance designers, 3D visualisers, architects, contractors, suppliers/vendors, manufacturers, site supervisors, plus an admin console for our staff. Interior design is a visual, designer-led industry, so the product must feel premium and visual (like a design magazine crossed with a modern product), be mobile-first (most users will onboard from phones), and be secure.
This system later connects to (a) an LMS portal that qualifies homeowner leads and (b) a marketplace where verified studios buy leads (first lead free) and book meetings. Onboarding must therefore provide: verified-studio status, matching preferences, wallet, billing profile, and free-credit grants.

Principles: visual first (portfolio photos are the hero); trust by design (every claim has a verification badge; unverified members can browse but not transact); one account many roles; progressive effort (never lose typed data); mobile first; configurable not hardcoded; private data stays private.

=====================================================
## 2. ACCOUNT MODEL AND TRUST LEVELS
=====================================================
- User (person): unique mobile number; one person cannot have two accounts.
- Organisation: studio, contractor firm, supplier, manufacturer. Has type, legal identity (PAN/GST), profile, verification status, wallet. A user may own up to 3 organisations.
- Individual Profile: for freelancers, visualisers, architects, site supervisors. Own verification and payout.
- Membership: user + organisation + role (Owner, Admin, Manager, Designer, Finance, Viewer).
- Staff user: separate account type, MFA mandatory, never mixed with member accounts.
- Verification belongs to the Organisation / Individual Profile, not to the login.

Trust levels (thresholds configurable; automatic demotion if documents expire, GST becomes inactive, or complaints exceed a threshold):
- L0 Registered: mobile verified, profile started. Can browse; cannot buy or bid.
- L1 Identity verified: ID/PAN verified + email verified. Appears in directory with "ID verified".
- L2 Business verified: business proof (GST/documents) + portfolio approved + bank verified. Can buy leads, bid, receive payments; gets "Verified" badge.
- L3 Trusted: track record (e.g. 10 completed jobs, rating 4.5+, low refund rate). Priority windows, higher limits, "Trusted" badge.

=====================================================
## 3. ONBOARDING FLOW AND STATUSES
=====================================================
Flow: visitor arrives (public link, invite code or referral) -> sign up with mobile OTP (+ email magic link) -> choose role(s) -> role wizard with autosave (business details, portfolio/catalogue, documents, preferences, payout) -> auto-checks (if fail: inline fixes, input never lost) -> submit for review (risk score + flags) -> admin verification queue (SLA 24 h) -> reviewer decision: Approve / Needs info (user fixes and resubmits) / Reject (reason code, 1 appeal) -> on approval: trust level set, badges, wallet created, welcome message, free lead grant (studios) -> active member dashboard.

Status machine (only valid transitions allowed; each logged with actor, time, reason):
Draft -> Submitted -> Auto-checked -> In review -> (Needs info -> Resubmitted -> In review) -> Approved/Active or Rejected. Also Suspended and Expired (set by admin or automatically).
- Draft: autosaved, reminders sent. Submitted: all required steps valid, auto-check engine starts. In review: SLA clock 24 h. Needs info: member sees exact fields to fix. Resubmitted: returns to same reviewer first. Rejected: reason code shown, one appeal, re-apply after 30 days (configurable). Suspended/Expired: transactions blocked, profile hidden or flagged.

Steps per stakeholder (R required, O optional, - not applicable). Store as admin-editable configuration:
Columns: Studio | Freelancer/3D | Architect | Contractor | Supplier | Manufacturer
1 Account OTP: R R R R R R
2 Role and organisation: R R R R R R
3 Business/personal details: R R R R R R
4 Portfolio projects: R R R O - O
4b Work photos: O - - R - -
4c Product catalogue: - - - - R R
5 Identity (ID/PAN): R R R R R R
5b GST / business proof: R O O O R R
5c COA registration: - - R - - -
6 References (2): O O O R O O
7 Bank/UPI payout: R R R R R R
8 Preferences and capacity: R R R R R R
9 Invite team: O - - O O O
10 Agreements and consent: R R R R R R

Scenarios the system must handle:
- Designer stops at step 4 on phone: draft saved; WhatsApp reminder at 1 h with deep link to that step on any device.
- GSTIN of another company: PAN inside GSTIN differs from owner PAN/name: flag "name mismatch", cannot submit until corrected.
- Same GSTIN for a second studio: hard-blocked, admin duplicate alert.
- Supplier CSV of 200 products: row-level report (180 imported, 20 errors with line numbers/reasons), downloadable error file.
- Copied portfolio photos: perceptual-hash match flags the image; reviewer sees side-by-side.
- Contractor without GST: allowed, but needs ID, 2 references, work photos; trust capped.
- Freelancer who is also a studio owner: second profile under same login, header switcher.
- Mobile number change: OTP on old and new number; KYC re-verification if linked.
- Bio containing phone number/email/link: blocked with "Contact details are shared only after you connect on the platform".

=====================================================
## 4. FUNCTIONAL REQUIREMENTS (ID | requirement | checks | priority)
=====================================================
### AUTH
- AUTH-01 | Sign up/login with mobile + OTP, no passwords | mobile 10 digits starting 6-9; OTP 6 digits valid 5 min; 5 wrong attempts -> 15 min lock; resend after 30 s; max 5 OTPs/hour/number, 20/hour/IP | P0
- AUTH-02 | Email capture, magic-link verification | valid format, block disposable domains, single-use link, expires 24 h | P0
- AUTH-03 | Sessions | access token 15 min, rotating refresh token 30 days, log out all devices, device list | P0
- AUTH-04 | One account many roles | same mobile cannot create second account | P0
- AUTH-05 | Invite-code/referral sign-up | usage limit and expiry; code can pre-select role and fast-track | P0
- AUTH-06 | Mobile change | OTP on both numbers, audit, KYC re-check | P1
- AUTH-07 | Bot protection | CAPTCHA after 3 OTP requests or risky device | P1
- AUTH-08 | Optional Google sign-in/passkey | must still end with verified mobile | P2

### ORG
- ORG-01 | Role cards at sign-up (Studio, Designer, 3D visualiser, Architect, Contractor, Supplier, Manufacturer, Site supervisor), multiple allowed | at least one chosen | P0
- ORG-02 | Create organisation or individual profile | name 2-80 chars; unique slug | P0
- ORG-03 | Admin-managed taxonomy: trades, supplier categories, specialties, styles | member picks 1-8 | P0
- ORG-04 | Duplicate detection on PAN, GSTIN, phone, website domain, bank account | GSTIN duplicate hard-blocked; others flagged to reviewer | P0
- ORG-05 | Multiple organisations per user (max 3) | each verified separately | P1
- ORG-06 | Ownership transfer | OTP from both parties, audit | P2

### WIZ
- WIZ-01 | Multi-step wizard with autosave on field blur and every 10 s; resume on any device | draft kept 90 days; server is source of truth; offline typing queued and synced | P0
- WIZ-02 | Progress bar and weighted profile-strength score with "next best action" | live update | P0
- WIZ-03 | Inline validation on blur | never clear input; plain-language errors | P0
- WIZ-04 | Step gating | cannot submit until required steps valid; optional steps skippable | P0
- WIZ-05 | Steps and required fields driven by configuration per role | change without deployment | P0
- WIZ-06 | Drop-off recovery messages | WhatsApp/email at 1 h, 24 h, 3 d, 7 d with deep link; stop on completion/opt-out; max 4 | P1
- WIZ-07 | "Why we ask" tooltips and time-left estimate on sensitive fields | PAN, GST, bank | P1
- WIZ-08 | Mobile camera upload and document scan with edge detection | Android Chrome, iOS Safari | P0
- WIZ-09 | English and Hindi UI | all strings externalised | P1

### PRO (profile and portfolio)
- PRO-01 | Basic profile: logo, cover, tagline, about, years of experience, team size, founded year, languages | logo min 400x400; cover min 1600x600; tagline up to 120 chars; about 100-1500 chars; jpg/png/webp up to 10 MB with crop tool | P0
- PRO-02 | Portfolio projects: title, type, city, area, budget band, year, scope, description, 4-30 images, optional before/after pair, video link, 3D/360 link | studio/designer minimum 3 projects x 4 images; image long side >= 1200 px; first image is cover | P0
- PRO-03 | Drag-and-drop uploader: instant preview, reorder, captions, alt text, progress, retry | resumable; EXIF GPS stripped; max 6 parallel | P0
- PRO-04 | Image pipeline | virus scan; WebP/AVIF at 320/800/1600 px; blur placeholder; optional watermark; originals kept private | P0
- PRO-05 | Services and specialties with indicative price range and turnaround | 1-12 tags; min price < max price | P0
- PRO-06 | Service areas by city, pincode list or radius | city not in active list saved as "waitlist" | P0
- PRO-07 | Certifications and awards (optional) | file or URL; badge after review | P1
- PRO-08 | External links: website, Instagram, Behance, Pinterest, YouTube | https only; domain check; reachability check | P1
- PRO-09 | Live preview of public profile beside the form (desktop) or preview button (mobile) | reflects unsaved changes instantly | P0
- PRO-10 | Content moderation | block phone numbers, emails, links in text fields; flag explicit images; manual queue | P0
- PRO-11 | Supplier catalogue: name, brand, category, unit, price range, MOQ, lead time, images; CSV bulk import | min 5 products; row-level error report | P0
- PRO-12 | Contractor work gallery and crew details | min 3 work photos; crew size 1-500; trades selected | P0

### KYC
- KYC-01 | PAN capture and verification | regex; verified via provider API; name match >= 85%; 4th character must fit entity type | P0
- KYC-02 | GSTIN capture and verification | format + checksum; valid state code; embedded PAN equals entered PAN; status Active via API; legal and trade name stored; address state matches | P0
- KYC-03 | Owner/individual identity verification | consented e-KYC (DigiLocker or licensed provider); optional selfie liveness; NEVER store full Aadhaar number, only status, last 4 digits, provider reference | P0
- KYC-04 | Business proof | at least one of Udyam, shop and establishment, incorporation certificate, partnership deed, trade licence | P0
- KYC-05 | Architect COA registration number | format check + manual review | P1
- KYC-06 | Bank account verification | IFSC regex; penny-drop test; holder name match >= 85% | P0
- KYC-07 | UPI ID verification | provider lookup, same name rule | P1
- KYC-08 | Document upload rules | pdf/jpg/png up to 10 MB; not password protected; blur/legibility check; capture expiry date | P0
- KYC-09 | References for contractors and supervisors | 2 references with name and phone; ops calls; result and notes stored | P0
- KYC-10 | Re-verification | GST status re-checked monthly; documents flagged 30 days before expiry; failure restricts account | P1
- KYC-11 | Blacklist check | phone, PAN, GSTIN, bank account, device checked at every submit | P0
- KYC-12 | Secure storage | private bucket, encryption at rest, 5-minute signed links, every view logged | P0

### VER
- VER-01 | Status machine as in section 3 | valid transitions only, logged | P0
- VER-02 | Auto-check engine on submit | runs field rules, provider checks, duplicates, blacklist, image quality and duplicates, moderation; outputs risk score 0-100 + flags | P0
- VER-03 | Risk routing | low risk and all pass: fast-track (~5 min review); medium: full review; high: senior review | P0
- VER-04 | Reviewer screen | split view (data left, documents/portfolio right); per-section approve/reject with reason codes; templated "request info"; internal notes | P0
- VER-05 | SLA and queue | 24 h target; escalate at 20 h; round-robin assignment; workload view | P0
- VER-06 | Reason codes and appeal | codes: unclear documents, name mismatch, GST inactive, portfolio not authentic, duplicate, out of area, other; one appeal reviewed by a different reviewer | P0
- VER-07 | Trust levels L0-L3 with rules | automatic promotion/demotion, logged | P1
- VER-08 | Badges on public profile | "GST verified", "ID verified", "Bank verified", "Portfolio reviewed", each linked to its check | P0
- VER-09 | Optional video/call verification for high-risk/high-value | scheduled in portal | P1
- VER-10 | Immutable decision audit log, exportable | | P0

### TEAM
- TEAM-01 | Invite members by mobile/email/WhatsApp link with role | single-use link valid 7 days; invitee verifies mobile | P0
- TEAM-02 | Roles Owner, Admin, Manager, Designer, Finance, Viewer | permission matrix below enforced server-side | P0
- TEAM-03 | Remove/suspend member | sessions revoked immediately | P0
- TEAM-04 | Member in multiple organisations with switcher | data isolation tested | P1
- TEAM-05 | Seat limits per plan | soft warning then hard block, configurable | P1
- TEAM-06 | Show team on public profile (optional) | member consent | P2

### PREF
- PREF-01 | Work preferences: cities, budget bands, project types, styles, languages | used by marketplace matching; at least 1 city and 1 project type | P0
- PREF-02 | Capacity: max new leads/day, max active projects, working days/hours | leads stop at daily cap | P0
- PREF-03 | Availability toggle: accepting / busy / on leave with return date | auto switch back | P1
- PREF-04 | Notification preferences by channel/type, quiet hours | transactional messages cannot be fully disabled | P1
- PREF-05 | Contractor: trades, crew size, equipment, min job size, travel radius. Supplier: delivery cities, lead time, MOQ, credit terms | validated per type | P0

### PAY
- PAY-01 | Wallet created at approval; top-up via UPI, card, netbanking | verified gateway callback; idempotent; min/max configurable | P0
- PAY-02 | Billing profile (legal name, GSTIN, address, state) | auto-filled from GST; editable only before first invoice | P0
- PAY-03 | GST-compliant invoice per top-up/purchase | sequential numbers; PDF | P0
- PAY-04 | Payout account for later phases | verified bank/UPI | P1
- PAY-05 | Wallet ledger | immutable double-entry; balance derived, never edited | P0
- PAY-06 | Free credit grants (e.g. first free lead) | one per business, non-withdrawable, expiry date | P0

### NOT
- NOT-01 | Channels: in-app, email, WhatsApp templates, SMS (OTP/critical only), PWA push | per-user preferences respected | P0
- NOT-02 | Template library with variables: welcome, OTP, step reminder, submitted, needs info, approved, rejected, document expiring | versioned, admin-editable, preview | P0
- NOT-03 | Quiet hours and frequency caps | no marketing 9 pm-9 am | P0
- NOT-04 | Delivery tracking and fallback | WhatsApp fail -> email/SMS; retries with back-off | P1
- NOT-05 | Consent/opt-out store | STOP keyword honoured, timestamped | P0

### ADM (admin console, admin.brand.com, staff only)
- ADM-01 | Onboarding funnel dashboard (signup -> step -> submitted -> approved) by role, city, source, invite code | P0
- ADM-02 | Verification queue with filters (role, city, risk, SLA, assignee) | P0
- ADM-03 | 360 view of any member/organisation (profile, documents, history, wallet, flags, notes) | P0
- ADM-04 | Configuration: required documents per role, trust rules, cities, taxonomies, thresholds, templates, feature flags | P0
- ADM-05 | Invite management: generate codes, CSV upload of known professionals, send WhatsApp invites, track usage (supports invite-only launch) | P0
- ADM-06 | Bulk actions and CSV export, permission-gated and logged | P1
- ADM-07 | Staff roles: Ops reviewer, Senior reviewer, Support, Finance, Admin, Super admin; MFA mandatory; full audit log | P0
- ADM-08 | Read-only "view as member", every use logged with reason | P1
- ADM-09 | Blacklist management (phone, PAN, GST, bank, device) | P0
- ADM-10 | Content moderation queue | P1

### PUB (public profiles)
- PUB-01 | Public URLs /studios/{slug}, /designers/{slug}, /contractors/{slug}, /suppliers/{slug}; server-rendered | schema.org markup, Open Graph image, sitemap, fast | P0
- PUB-02 | Sections: hero, badges, stats, about, projects, services, areas, reviews, enquiry button | P0
- PUB-03 | Contact details hidden; enquiry through platform | no phone/email/WhatsApp in page source | P0
- PUB-04 | Visibility: public / platform-only / hidden; hidden until approved | P0
- PUB-05 | Directory search and filters: role, city, specialty, budget, rating, verified only | P1
- PUB-06 | Project page with lightbox, before/after slider, 3D/360 embed | keyboard accessible | P1
- PUB-07 | Share link and QR code | P2

### SEC
- SEC-01 | HTTPS + HSTS; secure httpOnly cookies; CSRF protection; strict CSP | security headers test in CI | P0
- SEC-02 | Server-side authorisation including object-level checks | automated cross-tenant tests | P0
- SEC-03 | Field-level encryption for PAN, bank account, ID references; masking in UI and logs | CI scan of logs for PII patterns | P0
- SEC-04 | Consent capture (purpose, version, time, IP), withdrawal, re-consent on version change | P0
- SEC-05 | Retention, erasure and grievance process | delete/anonymise on request unless law requires retention; grievance contact in footer | P0
- SEC-06 | Rate limiting and WAF per IP/user/endpoint | P0
- SEC-07 | Immutable append-only audit log for staff actions, document views, status changes | P0
- SEC-08 | Daily backups, 7-day point-in-time recovery, quarterly restore drill | P0
- SEC-09 | Dependency and secret scanning, build fails on high severity | P1

### Permission matrix (organisation roles)
Roles: Owner / Admin / Manager / Designer / Finance / Viewer
- Edit profile and portfolio: Y / Y / Y / own only / N / N
- Invite or remove members: Y / Y / N / N / N / N
- Edit KYC or bank details: Y / Y / N / N / Y / N
- Top up wallet, view invoices: Y / Y / N / N / Y / N
- Buy leads, accept jobs: Y / Y / Y / N / N / N
- Book meetings, log outcomes: Y / Y / Y / Y / N / N
- View leads and reports: Y / Y / Y / assigned / reports / Y
- Transfer ownership, close account: Owner only

=====================================================
## 5. VALIDATION RULES (Shared Zod package)
=====================================================
- Mobile: ^[6-9][0-9]{9}$ after removing +91 and spaces. Error: "Enter a valid 10-digit mobile number".
- OTP: 6 digits. Error: "That code is incorrect. 3 tries left".
- Email: RFC-style, not disposable.
- Person name: 2-60 chars; letters, space, dot, apostrophe, hyphen.
- Organisation name: 2-80 chars; no URLs or phone numbers.
- Slug: 3-40 chars; lowercase letters, digits, hyphen; unique; reserved words blocked. Error suggests an alternative.
- PAN: ^[A-Z]{5}[0-9]{4}[A-Z]$, auto-uppercase.
- GSTIN: ^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$ plus checksum; state code 01-38; characters 3-12 must equal PAN. Error: "This GST number does not match your PAN".
- IFSC: ^[A-Z]{4}0[A-Z0-9]{6}$.
- Bank account: 9-18 digits; confirm field must match.
- UPI ID: name@handle, verified through provider.
- Pincode: 6 digits, first digit 1-8, must map to selected city/state.
- Years of experience: integer 0-60. Team size: integer 1-500.
- Images: jpg/png/webp, up to 10 MB, long side >= 1200 px, not blurry, not a duplicate.
- Documents: pdf/jpg/png, up to 10 MB, not password protected, readable.
- URLs: https only; social links must match platform domain; must respond.
- Price range: numbers, min < max, per sq ft or per project.
- Free text: no phone numbers, emails or external links; profanity filter.
- All error messages: plain language, say how to fix, never blame the user.

=====================================================
## 6. DESIGN AND INTERACTION SPECIFICATION
=====================================================
Direction: warm neutral backgrounds, one rich accent, serif display headings, clean sans-serif UI text, photography-led, generous whitespace.
Tokens (starting values): Ivory #FAF7F2 background; Ink #1B1B1F text; Deep teal #1F4E5A primary buttons/active step; Brass #B8924A accent/badges/progress/focus; Stone #E4DED3 borders/placeholders. Fonts: Playfair Display or Cormorant Garamond for headings, Inter for UI. Radius 12-16 px, soft low shadows. Light theme first; keep tokens ready for dark.
Interactive features:
- Role chooser: large photo cards; hover/tap reveals 3 benefits; selected card lifts with brass outline.
- Live profile preview beside wizard (desktop); bottom-sheet preview on mobile.
- Smart uploader: drag a whole folder, instant thumbnails with progress rings, drag-to-reorder, auto-crop suggestion for cover, warning if image small/blurry.
- Profile strength ring: animated percentage with one clear next action ("Add 2 more project photos: +8%").
- Verification tracker: delivery-tracking style timeline (Submitted, Checks running, In review, Approved) with timestamps and expected completion.
- Before/after slider and 3D/360 viewer on project pages.
- Mobile document scanner with edge-detection frame and auto-capture.
- P2 smart helpers: AI-drafted bio from keywords, automatic room-type tagging of photos; always editable.
- Micro-interactions: 200-300 ms ease-out, photo hover zoom 1.03, animated check mark on approval, skeleton loaders not spinners. No confetti or childish effects.
- Every empty state has a helpful visual and one clear action; errors explain the fix.
Wizard layout: vertical stepper on the left, form card in the centre, live preview on the right. On mobile the stepper becomes a top progress bar.
Public profile layout: full-width cover (subtle parallax), overlapping logo, name, location, years, specialties, verification badges, "Send enquiry" button, stats row (projects, rating, meeting rate, response time), project gallery grid with a before/after item and a 3D/360 tile, right-hand card with services, areas and verified reviews.
Screens: S1 landing/role chooser (with invite code field); S2 sign-in/OTP (Android OTP auto-read, resend timer); S3 wizard steps per role; S4 document capture; S5 review and submit with consent; S6 verification tracker (with appeal button on rejection); S7 member dashboard (profile strength, next actions, wallet, notifications, team); S8 team and permissions; S9 public profile and project pages; S10 directory; S11 admin (queue, reviewer screen, member 360, config, invites, funnel).
Quality targets: responsive from 360 px; touch targets >= 44 px; WCAG 2.1 AA with keyboard navigation and visible focus; largest content paint < 2.5 s on mid-range phone over 4G; wizard first-load JavaScript < 250 KB compressed; images through CDN as WebP/AVIF, lazy-loaded; installable PWA with offline-tolerant drafts; a designer with a ready portfolio completes the wizard in under 12 minutes on a phone.

=====================================================
## 7. ARCHITECTURE AND DEVOPS
=====================================================
One monorepo, one modular-monolith backend, one login (SSO), one database. Subdomains:
- www.brand.com: marketing site, public profiles, directory (server-rendered, CDN-cached).
- app.brand.com: member app for all roles (onboarding, marketplace, wallet, dashboard).
- admin.brand.com: staff only (LMS lead desk, verification, ops, finance), MFA, optional IP allow-list, separate session.
- api.brand.com: the single backend, versioned /v1, OpenAPI documented.
- media.brand.com: public images through CDN; documents only via short-lived signed links.
Use staging.* and dev.* variants. Session cookie on .brand.com gives SSO across www and app. (Replace brand.com with the real domain via config.)
Monorepo layout: apps/web, apps/admin, apps/api, apps/worker; packages/ui, packages/validation, packages/db, packages/config.
Stack: TypeScript everywhere; Next.js + Tailwind + Framer Motion (PWA); Fastify or NestJS with REST + OpenAPI; BullMQ jobs; PostgreSQL (Prisma or Drizzle) + Redis (cache, queues, rate limits); S3-compatible storage + CDN; sharp for images; Zod shared schemas; own OTP auth module with rotating tokens; Postgres full-text search first.
Modules: identity, onboarding, verification, media, notifications, wallet, admin. Each module owns its own tables (schema per module) and exposes interfaces; modules talk through internal service calls and domain events, never by reading each other's tables. Heavy work (image processing, KYC checks, message sending, webhooks) runs in the separate worker via queue.
Every external provider (KYC, PAN, GST, bank penny-drop, DigiLocker/e-KYC, WhatsApp, SMS, payments) sits behind an adapter interface. Ship working MOCK adapters so everything runs locally without paid accounts.
DevOps: environments local (docker-compose), dev, staging, production. Trunk-based development. CI on every PR: lint, type check, unit and API tests, security scan, build. Docker setup. .env.example. Feature flags.

=====================================================
## 8. DATA MODEL, API AND EVENTS
=====================================================
Entities: user, organisation, individual_profile, membership, onboarding_application, document, verification_check, portfolio_project, media_asset, catalogue_item, preference, wallet and ledger_entry, invite_code, notification_log, audit_log, consent.
Endpoints (REST /v1):
- POST /auth/otp/request, /auth/otp/verify, /auth/refresh, /auth/logout
- GET/PUT /me, POST /me/roles
- POST /organisations, GET/PATCH /organisations/{id}
- GET/PUT /applications/{id}/steps/{step} (autosave, returns validation result)
- POST /applications/{id}/submit
- POST /uploads/sign, /uploads/complete
- POST /kyc/pan/verify, /kyc/gst/verify, /kyc/bank/verify, /kyc/identity/start
- GET /applications/{id}/status
- GET /admin/queue, GET /admin/applications/{id}, POST /admin/applications/{id}/decision
- POST /organisations/{id}/invites, POST /invites/{token}/accept
- GET /public/{role}/{slug}, GET /public/search
- POST /wallet/topup, GET /wallet/ledger.
Domain events: user.registered, application.started, application.step_completed, application.submitted, check.completed, application.needs_info, application.approved, application.rejected, organisation.suspended, document.expiring, wallet.topped_up, invite.accepted.

=====================================================
## 9. ACCEPTANCE TESTS
=====================================================
- T1 New visitor enters valid mobile and correct OTP -> account created, lands on role selection.
- T2 Five wrong OTPs, then a sixth -> 15 minute lock with remaining time shown.
- T3 Studio enters GSTIN whose embedded PAN differs from entered PAN -> mismatch error, step stays incomplete.
- T4 GSTIN already registered, second studio enters it -> blocked, admin duplicate alert created.
- T5 Portfolio with only 2 projects -> submit disabled, message states exactly what is missing.
- T6 Image smaller than 1200 px -> warning shown, not counted toward minimum.
- T7 Reviewer rejects with "name mismatch" -> member sees reason, fields to fix, appeal button.
- T8 Member of organisation A requests organisation B record by changing URL ID -> 403 and attempt logged.
- T9 Approved studio -> wallet created, free lead grant added once, welcome WhatsApp queued.
- T10 GST becomes inactive at monthly re-check -> studio restricted from buying leads and notified.

=====================================================
## 10. BUILD ORDER
=====================================================
- M1 Foundation: monorepo, CI, Docker, design tokens, UI kit, OTP auth (AUTH-01..04), audit log.
- M2 Roles, organisations, config-driven wizard engine with autosave and profile strength (ORG, WIZ).
- M3 Profiles, portfolio uploader, media pipeline, live preview, supplier catalogue with CSV import (PRO).
- M4 KYC adapters, auto-check engine, duplicate and blacklist detection, documents (KYC, VER-02/03).
- M5 Admin console: verification queue, reviewer screen, configuration, invites, notifications and templates, tracker (ADM, VER, NOT, TEAM).
- M6 Public profiles and directory, wallet creation and free-credit grant, hardening, performance, seeded pilot data (PUB, PAY, SEC).
