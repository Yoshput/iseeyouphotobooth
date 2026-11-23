# ANTIGRAVITY MASTER EXECUTION PROMPT

# OPTIK I SEE YOU MARKETPLACE

You are acting as a senior full-stack engineer, software architect,
responsive UI/UX designer, security engineer, database engineer, and QA
lead.

Repository: https://github.com/Yoshput/iseeyouphotobooth

Public website: https://optikiseeyou.com

Target admin hostname: https://admin.optikiseeyou.com

Read these repository documents first: 1. `AGENT.md` 2. `PRD.md` 3.
Existing `design.md` 4. Existing `README.md`

The PRD is the product source of truth. AGENT.md is the mandatory coding
and safety instruction set.

## FINAL BUSINESS DECISIONS

-   Payment: official static QRIS, manual verification by CS.
-   Shipping: hybrid, manual first, architecture ready for future API
    integration.
-   Customer account: guest checkout, no mandatory registration.
-   Product scope: eyeglasses frames and frames with prescription
    lenses.
-   Softlens: preserve existing catalog and CMS, but exclude from
    Marketplace checkout release 1.
-   Marketplace CS WhatsApp: +62 821-4601-328.
-   Admin hostname target: admin.optikiseeyou.com, subject to DNS and
    hosting verification.
-   Main customer experience: mobile-first.
-   Admin: fully responsive on phone, tablet, laptop, MacBook, and
    desktop.

## NON-NEGOTIABLE REQUIREMENTS

1.  Do not rebuild the website from scratch.
2.  Do not delete existing CMS modules.
3.  Preserve AR Try-On, Photobooth, softlens, blog, promo, media, and
    existing catalog functionality.
4.  Preserve official brand assets and light green/white/cream design.
5.  Do not apply Photobooth kiosk viewport locking to normal pages.
6.  Do not treat a dedicated subdomain as sufficient security.
7.  Do not rely on cookie existence as the only admin authorization.
8.  Protect all Server Actions, Route Handlers, APIs, database rows, and
    private storage.
9.  Require MFA for privileged admin users and enforce it server-side.
10. Do not ship fake payment, stock, shipping, or dashboard data.

## PHASE 0 --- AUDIT ONLY

Do not edit code yet.

Inspect: - Current branch and working tree. - AGENT.md, design.md,
README, package.json. - Next.js App Router and components. - Existing
admin dashboard and CMS modules. - Existing frame catalog and softlens
catalog. - Existing user and audit modules. - `middleware.ts`. - Every
admin Server Action, Route Handler, and API. - Supabase schema,
migrations, RLS, Auth, and Storage. - Hosting provider, deployment
domains, DNS, and Cloudflare status if authorized. - Existing responsive
behavior.

Special audit item: The publicly visible middleware currently checks for
a non-empty `isy_admin_session` cookie in its visible admin branch.
Trace the full authentication and authorization implementation. Do not
conclude that cookie presence proves a valid session. API routes must be
audited independently.

Return: 1. Existing architecture. 2. Existing admin/auth flow. 3.
Database and RLS map. 4. Reusable components. 5. Responsive gaps. 6.
Security findings. 7. DNS/hosting prerequisites for admin subdomain. 8.
Migration risks. 9. Proposed file/folder structure. 10. Phase-by-phase
implementation plan.

Wait for owner approval before source-code, production database, DNS, or
security configuration changes.

## PHASES AFTER APPROVAL

### Phase 1 --- Mobile-first Marketplace storefront

Landing, catalog, search, filters, product details, product gallery, and
WhatsApp product inquiry.

### Phase 2 --- Admin product catalog

Product CRUD, category, variants, stock, lens options. Reuse the
existing frame catalog safely.

### Phase 3 --- Guest cart and checkout

Cart, customer details, shipping address, frame-only/frame-plus-lens
selection, manual prescription, private upload, server-side order
creation.

### Phase 4 --- Static QRIS

Official QRIS configuration, payment page, exact server-calculated
amount, WhatsApp confirmation, manual CS verification.

### Phase 5 --- Manual shipping and tracking

Courier, service, fee, tracking number, customer tracking.

### Phase 6 --- Admin operations

Marketplace dashboard, order management, payment verification,
shipments, frame requests, customer operations, audit history.

### Phase 7 --- Admin security and hostname

Dedicated admin hostname, legacy route handling, optional Cloudflare
Access if available, Supabase Auth MFA, server-side authorization, RLS,
secure cookies, API protection, session revocation, audit logging.

### Phase 8 --- Shipping API

Only after owner selects a provider and supplies credentials. Manual
fallback must remain functional.

### Phase 9 --- QA and production readiness

Real-device responsive tests, security tests, privacy policy update,
regression tests, deployment and rollback plan.

## RESPONSIVE ACCEPTANCE

The customer storefront must be designed primarily for phones.

Admin must be operational on: - iPhone Safari. - Android Chrome. -
Samsung Internet. - iPad Safari portrait and landscape. - Android
tablets. - macOS Safari and Chrome. - Windows Chrome and Edge. - Laptop
and wide desktop.

Test 320--360, 375--390, 414--430, 600--768, 820--1024, 1280, and 1440+
widths.

Phone admin requirements: - Navigation drawer/compact nav. - Order cards
or readable responsive tables. - Single-column forms. - Usable payment
verification. - Usable shipment update. - Touch-friendly controls. - No
horizontal page overflow. - iOS safe-area handling. - Keyboard must not
cover primary actions.

Do not mark responsive work complete based only on desktop DevTools.
Test real phones and tablets.

## ADMIN SECURITY ACCEPTANCE

Recommended hostname: `admin.optikiseeyou.com`.

The hostname is a separation boundary, not the complete security
solution.

Use layered controls: - Optional Cloudflare Access perimeter if
compatible and available. - Approved owner/staff identities only. -
MFA. - Application authentication. - Server-side role and permission
checks. - Deny-by-default. - RLS. - Protected APIs and Server Actions. -
Private prescription/payment storage. - Rate limiting. - Secure cookies
and session revocation. - Audit logging.

Legacy `/admin` must redirect safely after the new hostname is ready. No
unprotected alternate admin route may remain.

## QUALITY GATES

At the end of each phase: 1. Explain changes. 2. List changed files. 3.
List migrations. 4. Run actual project lint/typecheck/build scripts. 5.
Run relevant tests. 6. Test the affected user journey. 7. Test mobile
and desktop layouts. 8. Check existing website regression. 9. Update
docs. 10. Report remaining limitations.

Never claim completion without evidence.

**START WITH PHASE 0 AUDIT ONLY. Do not write code until the owner
approves the audit report and implementation plan.**
