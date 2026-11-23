# IMPORTANT: MERGE WITH THE EXISTING REPOSITORY AGENT FILE

This document contains the Marketplace-specific operating rules. The
repository already has an `AGENT.md` with Photobooth/AR-specific
architecture and device constraints. **Do not blindly overwrite that
existing file.** Merge these Marketplace rules into the existing root
`AGENT.md`, preserving all existing Photobooth, AR, MediaPipe,
`videoCover.ts`, and kiosk-specific instructions. Keep `PRD.md` as the
Marketplace product source of truth.

------------------------------------------------------------------------

# AGENT.md

# I SEE YOU MARKETPLACE --- IMPLEMENTATION RULES FOR CODING AGENTS

This file is the operational instruction set for Antigravity and other
coding agents working in this repository.

**Source of truth:** Read `PRD.md` before implementing Marketplace work.
The PRD defines approved business scope and acceptance criteria. This
file defines how the coding agent must work.

## 1. Project Context

Repository: https://github.com/Yoshput/iseeyouphotobooth

Public website: https://optikiseeyou.com

Preferred admin hostname: https://admin.optikiseeyou.com

The existing project contains an Optik I See You website with CMS, frame
catalog, softlens catalog, AR Try-On, Photobooth, blog/content,
promotions, media, and related modules.

Marketplace is an additive feature. Do not rebuild the website from
scratch.

## 2. Fixed Business Decisions

These decisions are final unless the owner explicitly changes them:

-   Payment: static QRIS.
-   Payment verification: manual by authorized CS.
-   Shipping: hybrid, manual first and API-ready.
-   Customer account: guest checkout, no mandatory customer
    registration.
-   Product scope: eyeglasses frames and frames with prescription
    lenses.
-   Softlens: preserve existing website and CMS functionality; exclude
    from Marketplace checkout in release 1.
-   Marketplace CS WhatsApp initial value: `+62 821-4601-328`.
-   Admin hostname target: `admin.optikiseeyou.com`, subject to
    DNS/hosting audit.

Do not implement dynamic QRIS, payment gateway, mandatory customer
login, or softlens checkout unless the owner explicitly approves a scope
change.

## 3. Mandatory Pre-Work

Before changing files: 1. Read this `AGENT.md`. 2. Read `PRD.md`. 3.
Read existing `design.md`. 4. Read README and package scripts. 5.
Inspect current branch and working tree. 6. Inspect relevant app routes
and components. 7. Inspect Supabase migrations and live schema only
through authorized access. 8. Inspect existing CMS authentication and
role model. 9. Inspect existing frame catalog and media library. 10.
Inspect `middleware.ts`, every admin Server Action, Route Handler, API
endpoint, and storage policy. 11. Identify dependencies and regression
risks. 12. Write a short implementation plan.

Do not overwrite user changes or discard uncommitted work.

Do not make production database or DNS changes without explicit
approval.

## 4. Existing Design Rules

Follow the current brand design source: - White: `#FFFFFF` - Mist:
`#F3F8F4` - Deep green: `#1B4332` - Bright green: `#2FA84F` - Ink:
`#16241C` - Line: `#E3ECE6`

Use official logo assets from the repository. Do not generate a
replacement logo.

Keep the light, clean, premium optical identity. Do not introduce
dark/neon UI or excessive gradients.

Use existing Tailwind design tokens. Do not add random hardcoded colors
to components.

Read `design.md` before UI changes.

## 5. Preserve Existing Modules

Never break or remove: - Main public website. - Existing frame
catalog. - Existing softlens catalog. - AR Try-On. - Photobooth. - Blog
and articles. - Promotions/campaigns. - Media Library. - Global content
settings. - Sponsor proposal workflow. - Existing user/audit
functionality.

Prefer additive changes.

The existing AR/Photobooth architecture has device-specific behavior. Do
not alter FaceTracker, GlassesRenderer, `lib/videoCover.ts`, MediaPipe
processing, or camera viewport behavior as part of Marketplace work
unless a separate approved task requires it.

Do not apply Photobooth's kiosk viewport zoom lock globally. Normal
website and Marketplace pages must retain browser zoom and accessibility
behavior.

## 6. Responsive Quality Is Mandatory

Marketplace customer experience is mobile-first. Admin must also be
fully usable on mobile, tablet, laptop, and desktop.

Required: - No horizontal overflow at supported widths. - No clipped
buttons, fields, tables, or dialogs. - Touch targets should be
comfortable, preferably at least 44×44 CSS px. - Do not rely on
hover-only controls. - Forms must work with mobile keyboards. - Sticky
controls must respect iOS safe areas. - Use `dvh`/`svh` appropriately
with fallbacks. - File upload and preview must work on iOS Safari and
Android. - Tables should transform into cards or a deliberate responsive
layout on narrow screens. - Admin sidebar should become a drawer/compact
navigation on phones. - Tablet layout should use adaptive navigation and
columns. - Desktop should retain a professional sidebar/topbar and
readable content width. - Preserve browser zoom on ordinary pages.

Test at representative widths: 320--360, 375--390, 414--430, 600--768,
820--1024, 1280, 1440+.

Test real devices, not only DevTools: - iPhone Safari. - Android
Chrome. - Samsung Internet. - iPad Safari. - Android tablet. - macOS
Safari/Chrome. - Windows Chrome/Edge.

A feature is not complete if it only works at desktop width.

## 7. Admin Hostname and Security

Target hostname: `admin.optikiseeyou.com`

A subdomain is not sufficient security by itself.

Before implementing hostname migration: - Confirm hosting provider. -
Confirm DNS provider. - Confirm whether Cloudflare proxy/Access is
available. - Confirm current deployment domains and environment
variables. - Confirm Supabase auth redirect URLs and cookie behavior. -
Document rollback.

If Cloudflare Access is available and compatible: - Configure the admin
hostname as a protected self-hosted application. - Allow only approved
owner/staff identities or approved IdP groups. - Require MFA where
supported. - Set appropriate session duration. - Keep app-level
authentication and authorization.

If Cloudflare Access is not available: - Implement equivalent
application-level controls. - Do not assume Cloudflare is configured.

### 7.1 Existing middleware finding to audit

The public repository's current `middleware.ts` visibly checks whether
`isy_admin_session` exists and is non-empty for `/admin` access. The
visible middleware code does not itself prove token validity or role
authorization. API routes are excluded from the general middleware
matcher and must be protected inside their own handlers.

This is an audit finding, not a conclusion that no other server-side
validation exists.

Mandatory: - Trace the complete login/session implementation. - Verify
cookie/session cryptographically or through the trusted auth provider. -
Validate user status and admin role server-side. - Enforce MFA assurance
for privileged users. - Protect every Server Action and Route Handler
independently. - Protect every API route independently. - Enforce
Supabase RLS. - Protect private storage. - Do not rely on cookie
presence, hidden UI, obscure URLs, or `robots.txt`.

### 7.2 Authentication requirements

-   No public admin registration.
-   Admin accounts are provisioned by Super Admin.
-   Unique account per staff member. No shared admin credentials.
-   MFA required for Super Admin and Marketplace CS.
-   Prefer TOTP authenticator MFA where supported.
-   Enforce MFA on server/API/database, not only on login UI.
-   Secure account recovery.
-   Generic login errors.
-   Rate limit login and recovery.
-   Revoke sessions after account deactivation or role change.
-   Reauthenticate for sensitive actions.
-   Use secure, HttpOnly, appropriately SameSite cookies.
-   Never store privileged tokens in localStorage.

### 7.3 Authorization requirements

Use deny-by-default and least privilege.

Centralize checks in a server-only Data Access Layer or equivalent.

Every sensitive operation must verify: - Valid session. - Active user. -
Required role/permission. - Required MFA assurance. - Resource
ownership/scope where relevant.

UI visibility is not authorization.

Marketplace CS must not manage Super Admin accounts, global security,
QRIS configuration, or shipping secrets unless explicitly authorized.

### 7.4 Data and API protection

-   RLS on all relevant Supabase tables.
-   Service role key server-only.
-   Server-side price, stock, discount, and shipping validation.
-   Private prescription/payment-proof buckets.
-   Short-lived signed URLs.
-   Rate limits for login, order tracking, and sensitive operations.
-   Idempotent order creation and shipping webhooks.
-   Audit log for privileged actions.
-   No sensitive information in client logs or analytics.

## 8. Marketplace Architecture Rules

### 8.1 Product catalog

Audit the existing frame catalog first.

Reuse the existing source of truth if safe. Do not create duplicate
frame records or IDs unnecessarily.

Marketplace release 1: - Frames. - Frame-only. - Frame + prescription
lens.

Softlens remains outside Marketplace checkout but its existing module
must continue working.

### 8.2 Guest cart and checkout

-   No customer registration/login.
-   Cart can use localStorage for non-sensitive cart state only.
-   Do not store prescriptions, addresses, payment evidence, or
    sensitive data in localStorage.
-   Server recalculates all prices and totals.
-   Server validates stock and variants.
-   Prevent duplicate order creation.
-   Use a secure tracking token. Order code alone must not expose
    private order data.

### 8.3 Prescription

-   Manual OD/OS fields: SPH, CYL, AXIS, optional ADD.
-   PD supported according to business workflow.
-   Upload JPG/JPEG/PNG/PDF.
-   Private storage.
-   Strict access control.
-   No automatic medical interpretation.
-   Do not log prescription values.
-   Frame-only orders do not require prescription.
-   Frame + lens orders require manual entry or uploaded prescription
    before submission.

### 8.4 Static QRIS

-   Use the official store QRIS image.
-   Do not create fake QRIS.
-   Static QRIS requires customer to enter the displayed amount
    manually.
-   CS verifies the actual merchant/bank transaction.
-   Screenshot alone does not prove settlement.
-   Customer cannot mark payment as paid.
-   Only authorized CS/Super Admin can change payment status.

### 8.5 Shipping hybrid

Manual shipping is the initial production mode.

Create a provider abstraction so API integration can be added without
rewriting checkout.

Manual mode must work when API mode is disabled or unavailable.

Do not hardcode a shipping provider or credentials.

Do not claim API tracking is live before end-to-end tests.

## 9. Admin UI Integration

Preserve the current CMS shell and modules.

Add a Marketplace navigation group: - Overview. - Products. -
Categories. - Lens Options. - Inventory. - Orders. - Payments. -
Shipments. - Frame Requests. - Customers. - Promotions. - Settings.

Use existing product/media/user/audit systems where possible after
audit.

Admin dashboard numbers must use real database queries. Never ship
hardcoded demo values as production metrics.

On phones, use a drawer/compact navigation and card-based order lists.
On desktop, retain the sidebar/topbar pattern.

## 10. Database and Migration Rules

Logical entities may include: - Products or existing frame catalog
extension. - Categories. - Variants. - Inventory. - Lens options. -
Orders. - Order items. - Customer/address snapshots. - Prescriptions. -
Payments. - Shipments. - Frame requests. - Promotions. - Status logs. -
Admin permissions if not already present. - Marketplace settings.

These are logical requirements, not an instruction to blindly create
every table.

Before migration: - Inspect existing schema. - Check naming
conventions. - Check duplicate entities. - Define foreign keys and
constraints. - Define RLS. - Define indexes. - Define rollback. - Test
on non-production environment first.

Never run destructive production migrations without explicit approval
and backup verification.

## 11. Code Quality and Project Conventions

-   Keep TypeScript types explicit.
-   Use shared validation schemas.
-   Separate server and client responsibilities.
-   Keep secrets server-only.
-   Avoid unnecessary dependencies.
-   Reuse existing components.
-   Follow current folder and naming conventions.
-   Keep business logic out of presentational components.
-   Use accessible semantic HTML.
-   Avoid excessive client-side state.
-   Do not put React state updates in high-frequency AR frame loops.
-   Do not change unrelated modules.

## 12. Required Implementation Workflow

Work in phases.

### Phase 0 --- Audit only

-   Inspect repository, design, CMS, auth, middleware, API, Supabase,
    DNS, hosting, and current responsive behavior.
-   Produce findings and implementation plan.
-   Do not change source code before approval.

### Phase 1 --- Responsive storefront

-   Marketplace navigation, homepage, catalog, filters, detail pages.
-   Test mobile and desktop.

### Phase 2 --- Admin catalog

-   Product CRUD, variants, stock, lens options.
-   Integrate existing frame source safely.

### Phase 3 --- Cart and guest checkout

-   Guest cart, address, shipping, lens choice, prescription.
-   Server-side order creation.

### Phase 4 --- Static QRIS

-   QRIS settings, payment page, WhatsApp confirmation, manual
    verification.

### Phase 5 --- Shipping manual

-   Courier, fee, service, tracking number, tracking page.

### Phase 6 --- Admin operations

-   Dashboard, orders, customers, frame requests, status history.

### Phase 7 --- Admin security and hostname

-   Dedicated hostname.
-   Optional Cloudflare Access.
-   MFA.
-   Server-side auth/authorization.
-   RLS and storage policies.
-   API protection.
-   Audit and session revocation.

### Phase 8 --- Shipping API

-   Only after provider selection and credentials.
-   Manual fallback remains.

### Phase 9 --- QA and launch

-   Responsive real-device tests.
-   Security tests.
-   Regression tests.
-   Privacy policy.
-   Documentation.
-   Rollback plan.

## 13. Required Tests for Every Phase

Run the repository's actual scripts after inspecting `package.json`. Do
not assume a lint command exists or works.

At minimum: - TypeScript check. - Lint if configured. - Production
build. - Relevant unit/integration tests. - Manual browser tests. -
Mobile/tablet tests. - Regression tests for affected existing modules.

Report: - Files changed. - Database migrations. - Tests executed. - Test
results. - Known limitations. - Remaining business inputs.

Never claim a test passed if it was not run.

## 14. Required Documentation

Maintain: - `PRD.md` - `AGENT.md` - `docs/MARKETPLACE-ARCHITECTURE.md` -
`docs/MARKETPLACE-DATABASE.md` - `docs/MARKETPLACE-SECURITY.md` -
`docs/MARKETPLACE-RESPONSIVE-QA.md` -
`docs/MARKETPLACE-ADMIN-GUIDE.md` - `docs/MARKETPLACE-SHIPPING.md` -
`docs/MARKETPLACE-TESTING.md` - `docs/MARKETPLACE-DEPLOYMENT.md`

Update this `AGENT.md` when the owner approves a permanent architecture
or workflow change.

## 15. Stop Conditions

Stop and ask for owner approval before: - Replacing the existing CMS
authentication system. - Changing production DNS. - Enabling Cloudflare
Access in production. - Changing production Supabase policies. - Running
destructive migrations. - Changing QRIS merchant data. - Activating a
shipping provider. - Changing official product prices or stock. -
Deleting or restructuring existing catalog records. - Removing existing
website functionality.

## 16. First Instruction

Start with Phase 0 only.

Audit the repository and production architecture as far as authorized
access permits. Return a clear report and implementation plan. Do not
edit code, database, DNS, or production configuration until the owner
approves the audit and plan.
