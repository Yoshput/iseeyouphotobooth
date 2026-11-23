# PRODUCT REQUIREMENTS DOCUMENT (PRD)

# I SEE YOU MARKETPLACE

## E-Commerce, Responsive Experience, Admin CMS, and Security Architecture

**Project:** Optik I See You Marketplace\
**Public website:** https://optikiseeyou.com\
**Repository:** https://github.com/Yoshput/iseeyouphotobooth\
**Admin target hostname:** https://admin.optikiseeyou.com\
**Document status:** Baseline product specification for implementation\
**Version:** 1.0\
**Date:** 23 November 2026

------------------------------------------------------------------------

## 0. Executive Summary

I See You Marketplace is an e-commerce module integrated into the
existing Optik I See You website. It enables customers to browse
eyeglasses frames, select frame-only or frame-plus-prescription-lens
purchases, submit prescription details, check out without creating an
account, pay through the store's static QRIS, and contact Marketplace CS
through WhatsApp for payment confirmation.

The Marketplace CS team manages products, stock, orders, manual payment
verification, shipping, tracking information, and frame requests through
the existing CMS foundation. The marketplace must not replace or damage
the existing website, frame catalog, softlens catalog, AR Try-On,
Photobooth, blog, promotions, or other CMS functions.

The public shopping experience is **mobile-first**. The admin experience
must be fully usable on phones, tablets, laptops, and desktop computers.
Responsive behavior is a product requirement, not a visual enhancement
to be added at the end.

The initial commercial decisions are fixed:

  -----------------------------------------------------------------------
  Decision                            Final specification
  ----------------------------------- -----------------------------------
  Payment                             Static QRIS, manually verified by
                                      CS

  Shipping                            Hybrid: manual first, API-ready

  Customer account                    Guest checkout; no mandatory
                                      registration

  Product scope                       Eyeglasses frames and frames with
                                      prescription lenses

  Softlens                            Existing softlens website/catalog
                                      remains intact but is outside
                                      Marketplace checkout scope for the
                                      first release

  Marketplace CS WhatsApp             +62 821-4601-328

  Admin hostname                      Proposed `admin.optikiseeyou.com`,
                                      subject to hosting/DNS verification

  Database foundation                 Existing Supabase project, subject
                                      to repository and production schema
                                      audit
  -----------------------------------------------------------------------

## 1. Product Context and Existing System

### 1.1 Existing public website

The current public website presents Optik I See You as an optical
retailer and service provider. Publicly visible sections include: -
Frame catalog and selected frame collections. - Softlens and accessories
catalog. - AR Try-On and Photobooth experiences. - Promotions and
campaigns. - Blog and eye-care education. - Branch information and
eye-check consultation. - Existing WhatsApp contact flows.

The Marketplace must integrate into this experience. It must not create
a disconnected visual identity or replace existing customer journeys.

### 1.2 Existing CMS admin screenshot

The supplied screenshot shows an existing admin dashboard at
`optikiseeyou.com/admin`.

Visible modules and interface elements: - Brand/logo area and CMS
label. - Dashboard. - Katalog Frame. - Katalog Softlens. - Blog &
Artikel. - Promo & Campaign. - Media Library. - Konten Website. -
Pengaturan Global. - Proposal Sponsor. - Pengguna & Audit. - Top
navigation with guide/help, current admin identity, owner badge, and
logout. - Summary cards for catalog, articles, sponsor proposals, media
library, and promotions. - Recently updated content and latest admin
activity.

Product implication: 1. Retain the current CMS as the operational
foundation. 2. Add Marketplace as a clearly grouped module in the
existing admin navigation. 3. Reuse existing product, media, promotion,
user, and audit capabilities only after confirming their schemas and
permission rules. 4. Do not duplicate existing frame records if a safe
shared catalog model can support both public catalog display and
Marketplace purchasing. 5. Keep the existing softlens CMS module. Do not
expose softlens as a Marketplace checkout product in the first release.
6. Preserve existing dashboard information. Add Marketplace metrics as a
separate section or dashboard area rather than replacing current CMS
cards.

### 1.3 Repository baseline

The public repository currently identifies the project as an I See You
AR Photobooth project. Public repository files show: - Next.js 15 App
Router. - React 18. - TypeScript. - Tailwind CSS. - Supabase JavaScript
client. - Existing middleware. - Existing `AGENT.md` and `design.md`. -
Existing `app`, `components`, `data`, `docs`, `hooks`, `lib`, `public`,
`supabase/migrations`, `tests`, and `types` directories. - Existing
`promo.optikiseeyou.com` hostname handling in middleware. - Existing
AR/Photobooth behavior and responsive rules.

The repository package file currently declares Next.js `^15.1.7`, React
`^18.3.1`, Supabase JS `^2.118.0`, Tailwind CSS `^3.4.1`, and TypeScript
`^5`. These values are a public-repository snapshot and must be
rechecked against the actual working branch before implementation.

**Important:** Public repository inspection is not equivalent to
production deployment inspection. The implementer must inspect the
current branch, environment variables, Supabase production schema,
deployment provider, DNS, Cloudflare configuration (if any), and actual
server-side authentication before changing infrastructure.

## 2. Goals and Non-Goals

### 2.1 Goals

-   Add a working Marketplace to `optikiseeyou.com`.
-   Make shopping simple for first-time customers.
-   Support frame-only and frame-plus-prescription-lens orders.
-   Allow manual prescription entry and secure prescription upload.
-   Avoid mandatory customer registration.
-   Use static QRIS with manual verification.
-   Support manual shipping initially and prepare an adapter for
    shipping APIs.
-   Give Marketplace CS a practical admin workspace.
-   Protect admin routes, APIs, data, and files with layered
    authorization.
-   Make public and admin interfaces responsive across mobile, tablet,
    laptop, and desktop.
-   Preserve all existing website features and visual identity.

### 2.2 Non-goals for release 1

-   Dynamic QRIS.
-   Payment gateway integration.
-   Automatic payment confirmation from screenshots.
-   Mandatory customer account registration.
-   Softlens checkout.
-   Automatic prescription interpretation or medical recommendation.
-   Automatic shipping API operation before a provider is selected and
    credentials are configured.
-   Rebuilding the entire CMS.
-   Replacing AR Try-On or Photobooth architecture.

## 3. Users, Roles, and Permissions

### 3.1 Customer

Customers can: - Browse public Marketplace products. - Search and
filter. - View product details. - Add products to a guest cart. - Select
frame-only or frame-plus-lens. - Enter prescription values or upload a
prescription document. - Submit shipping details. - Create an order
without registration. - View the QRIS payment instruction. - Open
WhatsApp to confirm payment. - Access order tracking through a secure
tokenized link or equivalent verification. - Submit a frame request.

Customers cannot: - Access admin pages. - Change payment status. -
Change shipment status. - Access another customer's order, prescription,
or payment evidence. - Access private files through public storage URLs.

### 3.2 Super Admin / Owner

Super Admin can: - Access all CMS and Marketplace modules. - Manage
admin users and roles. - Configure Marketplace settings. - Upload or
replace the official QRIS image. - Configure Marketplace CS WhatsApp. -
Manage products, variants, stock, categories, and lens options. - Manage
promotions. - Review and update orders. - Verify or reject payment. -
Manage shipping. - Configure shipping providers and credentials through
secure server-side configuration. - Review audit logs. - Manage access
recovery and security settings.

### 3.3 Marketplace CS

Marketplace CS can: - View Marketplace dashboard. - Create and edit
Marketplace products if permission is granted. - Update stock. - View
customer orders. - Review prescription information for fulfillment
purposes. - Review payment evidence. - Verify or reject payment. -
Process and pack orders. - Enter courier, service, shipping cost,
tracking number, and shipment status. - Handle frame requests. - Contact
customers through WhatsApp. - View only customer information required
for their assigned operational tasks.

Marketplace CS cannot: - Manage Super Admin accounts. - Change global
security settings. - View or export unrelated CMS data without
permission. - Change QRIS merchant configuration unless explicitly
granted. - Change shipping API secrets. - Grant roles to themselves. -
Delete audit records.

### 3.4 Existing CMS roles

Audit the existing `Pengguna & Audit` module and role model. Do not
introduce conflicting role tables or duplicate identity systems without
a documented migration plan.

A suggested permission model is: - `super_admin` - `marketplace_cs` -
Existing content/CMS roles, retained as currently implemented.

Use explicit permissions rather than checking only UI visibility.

## 4. Information Architecture and Routes

### 4.1 Public routes

Suggested routes: - `/marketplace` - `/marketplace/collections` -
`/marketplace/product/[slug]` - `/marketplace/cart` -
`/marketplace/checkout` - `/marketplace/payment/[orderCode]` -
`/marketplace/order/[orderCode]` - `/marketplace/track` -
`/marketplace/request-frame`

Route conventions must be reconciled with the existing App Router
structure before files are created.

### 4.2 Admin hostname and routes

Preferred admin hostname: - `admin.optikiseeyou.com`

Suggested admin routes: - `/login` - `/dashboard` - `/marketplace` -
`/marketplace/products` - `/marketplace/categories` -
`/marketplace/inventory` - `/marketplace/lens-options` -
`/marketplace/orders` - `/marketplace/payments` -
`/marketplace/shipments` - `/marketplace/frame-requests` -
`/marketplace/customers` - `/marketplace/promotions` -
`/marketplace/settings` - `/users` - `/audit`

The exact route structure can be adapted to the existing `/admin`
implementation.

### 4.3 Legacy `/admin` handling

After the dedicated hostname is configured: - Redirect legacy
`optikiseeyou.com/admin` routes to `admin.optikiseeyou.com`. - Preserve
intended path only where safe. - Do not leave a second unprotected admin
entry point on the public hostname. - Protect all admin API and mutation
endpoints independently. - Keep a documented rollback route and
deployment plan. - Verify redirects, cookies, OAuth/OTP callbacks (if
used), and session behavior across hostnames.

## 5. Customer Experience Requirements

### 5.1 Marketplace landing page

Sections: 1. Marketplace header and navigation. 2. Hero/banner. 3.
Search. 4. Product categories. 5. New arrivals. 6. Featured collections.
7. Best sellers or popular products, based on actual data. 8.
Promotions. 9. Request Frame call-to-action. 10. Trust/service
information. 11. Footer.

Header actions: - Logo. - Marketplace navigation. - Search. - Cart with
item count. - Order tracking/help entry.

Do not add a mandatory customer account icon if no customer account
system exists.

### 5.2 Product catalog

Required functions: - Search by product name, SKU, or supported
keyword. - Filter by category. - Filter by price range. - Filter by
frame shape. - Filter by material. - Filter by color. - Filter by
gender/target segment if the data is maintained. - Filter by stock
availability. - Sort by latest, price ascending, price descending, and
popularity only if popularity is measured from real order data. -
Pagination or accessible load-more behavior. - Clear all filters. -
Loading, empty, and error states.

Product card: - Main image. - Product name. - SKU where appropriate. -
Current price. - Original price and discount badge when valid. - Stock
status. - Detail action. - Add-to-cart action only if the required
variant is selected or the product has no required variant.

Never show fabricated ratings, review counts, sales counts, or stock
values.

### 5.3 Product detail

Show: - Product image gallery. - Product name and SKU. - Current price
and promotional price. - Product description. - Frame material. - Frame
shape. - Frame dimensions, if supplied. - Color/variant selection. -
Stock availability. - Lens purchase options. - Related products from
real catalog data.

Actions: - Add to Cart. - Buy Now. - Ask CS via WhatsApp.

WhatsApp message must include product name, SKU, selected variant if
any, and canonical product URL.

Marketplace CS number is configurable. Initial value supplied by the
owner: `+62 821-4601-328`. Store it in a controlled Marketplace setting
or server-side configuration, not repeated as a hardcoded number across
components.

### 5.4 Frame request

Fields: - Customer name. - WhatsApp number. - Brand (optional). - Model
or description. - Frame shape (optional). - Color (optional). - Budget
range (optional). - Reference image (optional). - Notes.

Statuses: - `NEW` - `SEARCHING` - `AVAILABLE` - `UNAVAILABLE` -
`COMPLETED`

Admin can assign a CS owner, add internal notes, update status, and open
WhatsApp.

Validate and privately store customer reference images if they contain
personal information.

## 6. Product and Lens Model

### 6.1 Product scope

Release 1 supports: - Eyeglasses frames. - Frames purchased without
lenses. - Frames purchased with configurable prescription lenses.

Softlens is excluded from Marketplace checkout in release 1. Existing
softlens catalog and admin management must remain functional.

### 6.2 Catalog source of truth

Before creating new product tables, inspect the existing frame catalog
schema and admin CRUD.

Decision order: 1. Reuse the existing frame catalog if its schema
supports product status, price, variants, stock, and Marketplace
eligibility safely. 2. If not, design a migration or a linked
Marketplace product model. 3. Avoid duplicate frame records. 4. Preserve
existing catalog pages and IDs where practical. 5. Document
synchronization rules if public catalog and Marketplace catalog are
separate.

Do not assume the existing frame catalog is directly purchasable until
verified.

### 6.3 Product fields

Minimum logical fields: - Product ID. - Name. - Slug. - SKU. -
Category. - Description. - Base price. - Promotional price (nullable). -
Main image. - Gallery images. - Material. - Shape. - Dimensions. -
Active/published status. - Marketplace eligibility. - Created/updated
timestamps. - Created/updated by.

Variant fields: - Variant ID. - Product ID. - Color. - Variant SKU if
applicable. - Stock quantity. - Active status. - Optional image.

Inventory: - Track stock at the correct SKU/variant grain. - Validate
stock on the server at order creation. - Prevent overselling using
atomic database operations or transactions. - Define stock reservation
and release rules before production. - Record inventory adjustments with
actor, timestamp, and reason.

### 6.4 Lens options

Lens options must be managed by Super Admin.

Fields: - Lens option ID. - Name. - Description. - Additional price. -
Active status. - Applicable product/category constraints if needed. -
Display order.

Do not hardcode unverified lens types, medical claims, or prices. Use
actual business-approved options.

## 7. Prescription Requirements

### 7.1 Purchase choices

-   Frame only.
-   Frame + prescription lens.

Frame-only checkout must not require prescription data.

Frame-plus-prescription-lens checkout must require either a valid manual
prescription entry or an uploaded prescription document, subject to CS
review.

### 7.2 Manual prescription form

Right eye (OD): - SPH. - CYL. - AXIS. - ADD (optional).

Left eye (OS): - SPH. - CYL. - AXIS. - ADD (optional).

Pupillary distance (PD): - Single PD or right/left PD if the business
workflow supports it.

Allow blank values for parameters that are not present on the source
prescription. Do not invent default values.

Do not automatically reinterpret, normalize, diagnose, or recommend
medical values. Preserve entered values and show a clear review summary.

### 7.3 Prescription upload

Supported formats: - JPG. - JPEG. - PNG. - PDF.

Requirements: - Configurable file-size limit. - MIME and extension
validation. - Server-side file validation. - Safe file naming. - Private
storage bucket. - Short-lived signed access URLs. - Access restricted to
authorized CS/Super Admin. - Preview before checkout. - Replace/remove
before order submission. - No public permanent URL. - No storage in
localStorage. - No prescription content in analytics events or
application logs.

Prescription data is sensitive personal data. Minimize collection,
restrict access, define retention and deletion procedures, and update
the privacy policy before production launch.

## 8. Guest Cart and Checkout

### 8.1 Guest cart

-   No customer registration.
-   No customer login.
-   Cart may persist in browser local storage.
-   Store only cart identifiers, variant choices, and quantity in local
    storage.
-   Do not store prescription files, prescription values, payment proof,
    address, or sensitive customer data in local storage.
-   Revalidate all product, variant, price, promotion, and stock
    information on the server.
-   Provide clear empty-cart and unavailable-product states.

### 8.2 Checkout steps

Step 1: Customer information - Full name. - WhatsApp number. - Email
optional.

Step 2: Shipping address - Province. - City/regency. - District. -
Postal code. - Full address. - Delivery notes.

Step 3: Shipping - Manual or API mode depending on active
configuration. - Courier. - Service. - Shipping fee. - Estimated
delivery where available.

Step 4: Product/lens and prescription - Frame-only or frame + lens. -
Lens option. - Manual prescription or upload.

Step 5: Review - Products and variants. - Quantity. - Lens option and
price. - Prescription completion status. - Address. - Courier/service. -
Shipping fee. - Discount. - Final total. - Terms and privacy
acknowledgement.

### 8.3 Order creation

Server must: 1. Validate request schema. 2. Validate products and
variants. 3. Retrieve current authoritative prices from the database. 4.
Validate promotions and eligibility. 5. Validate stock. 6. Validate lens
options and prices. 7. Validate prescription requirement. 8. Validate
shipping mode and fee. 9. Recalculate subtotal, discount, shipping, and
total. 10. Create immutable product/lens/address snapshots. 11. Create
order code. 12. Create secure random tracking token. 13. Store only a
hash of the tracking token where practical. 14. Create payment record.
15. Create initial shipment record or pending shipping record. 16.
Record audit/status event. 17. Return safe customer-facing order
information.

Prevent duplicate orders from double-clicks, retries, and network
timeouts through idempotency or an equivalent server-side mechanism.

Order code must not be the sole authorization mechanism for private
order lookup.

### 8.4 Order statuses

Suggested order statuses: - `WAITING_PAYMENT` - `PAID` - `PROCESSING` -
`PACKED` - `SHIPPED` - `COMPLETED` - `CANCELLED` - `REFUNDED` where
supported.

Define allowed transitions. Do not allow arbitrary status changes from
the browser.

## 9. Payment: Static QRIS

### 9.1 Fixed decision

Use one official static QRIS image belonging to Optik I See You.

Do not implement dynamic QRIS or a payment gateway in release 1.

### 9.2 Customer payment page

Show: - Order code. - QRIS image. - Merchant identity. - Exact amount
due. - Instructions to enter the amount manually in the bank/e-wallet
application. - Payment status. - WhatsApp confirmation button. - Payment
deadline if configured.

Static QRIS does not encode the dynamic total from the order. The
customer must enter the exact amount displayed by the website.

### 9.3 WhatsApp confirmation

Initial Marketplace CS WhatsApp: `628214601328`

Message template:

Halo CS Optik I See You.

Saya ingin mengonfirmasi pembayaran pesanan.

Kode Pesanan: \[ORDER_CODE\]\
Nama: \[CUSTOMER_NAME\]\
Total: \[TOTAL_AMOUNT\]

Saya sudah melakukan pembayaran menggunakan QRIS.

Berikut bukti pembayaran saya.

Terima kasih.

Use proper URL encoding. Opening WhatsApp does not mean the message was
sent. The customer must press Send.

### 9.4 Manual payment verification

Payment statuses: - `PENDING` - `PAID` - `REJECTED` - `EXPIRED` -
`REFUNDED`

CS must compare the actual merchant/bank transaction record with the
order amount and reference details.

A screenshot alone is not authoritative proof of settlement.

Only authorized CS/Super Admin may approve or reject a payment. Store: -
Verifier ID. - Verification timestamp. - Result. - Internal
note/reason. - Relevant transaction reference if the business has one.

Changing payment status must create an immutable audit event.

## 10. Hybrid Shipping

### 10.1 Initial manual mode

Manual mode is the first production mode.

CS can: - Select courier. - Select service. - Enter shipping cost. -
Enter tracking number. - Enter tracking URL if available. - Enter
estimated delivery if known. - Update shipment status. - Add internal
notes.

Customer tracking page displays: - Order code. - Courier and service. -
Tracking number. - Shipment status. - Last update. - Tracking URL if
available.

### 10.2 Future API mode

Create a provider abstraction, for example: - `ShippingProvider`
interface. - `ManualShippingProvider`. - Provider adapter(s) added only
after business selects the provider.

Future capabilities: - Shipping quotation. - Service availability. -
Shipment creation where supported. - Tracking synchronization. - Webhook
or scheduled status refresh where supported.

Requirements: - Keep manual mode functional as fallback. - Store API
credentials only server-side. - Do not hardcode secrets. - Verify
webhook signatures where the provider supports them. - Make webhook
processing idempotent. - Log provider errors without leaking secrets or
customer prescription data. - Do not claim API integration is active
before real credentials and end-to-end tests exist.

## 11. Admin CMS and Marketplace Operations

### 11.1 Admin visual integration

Retain the current admin shell: - Left navigation/sidebar. - Top
header. - Current admin identity. - Dashboard cards. - Recent
content/activity. - Existing CMS modules.

Add a grouped Marketplace navigation section: - Marketplace Overview. -
Products. - Categories. - Lens Options. - Inventory. - Orders. -
Payments. - Shipments. - Frame Requests. - Customers. - Promotions. -
Settings.

Do not remove or rename existing CMS navigation without explicit
approval.

### 11.2 Dashboard

Marketplace dashboard metrics: - Orders today. - Orders awaiting
payment. - Payments awaiting verification. - Paid orders awaiting
processing. - Orders being packed. - Orders shipped. - Completed
orders. - Low-stock items. - Active Marketplace products. - New frame
requests.

All metrics must come from real database queries. Label the date range
and timezone. Do not use hardcoded example numbers in production.

### 11.3 Product management

Authorized staff can: - Create/edit/archive products. - Manage product
images. - Manage variants. - Manage SKU. - Manage price and promotional
price. - Manage stock. - Publish/unpublish. - Configure Marketplace
eligibility.

Use server validation and audit stock/price changes.

### 11.4 Orders

Order detail must show: - Order code. - Customer name and contact. -
Order items and price snapshots. - Selected variants. - Lens
configuration. - Prescription data/file access according to role. -
Shipping address. - Shipping method. - Payment status. - Shipment
status. - Internal notes. - Status history. - WhatsApp action. -
Print/download invoice where approved.

### 11.5 Settings

Super Admin settings: - Official QRIS image. - Marketplace WhatsApp
number. - Store payment instructions. - Payment deadline
configuration. - Shipping mode. - Manual courier/service list. -
Shipping API provider configuration status. - Order status configuration
where safe. - Marketplace availability/maintenance toggle.

Sensitive secrets must not be stored as plaintext in client-accessible
settings tables.

## 12. Admin Domain and Security Architecture

### 12.1 Recommended hostname

Preferred: `admin.optikiseeyou.com`

Reasons: - Separates the administrative entry point from public shopping
routes. - Creates a clear hostname boundary for access policies and
deployment configuration. - Supports a dedicated security gateway such
as Cloudflare Access if the domain is proxied and the account supports
the required features. - Makes admin navigation and operational
documentation clearer.

A subdomain is not a security control by itself. The admin application
must still enforce authentication, authorization, MFA, session security,
API protection, and database policies.

### 12.2 Recommended layered access

Layer 1: Admin hostname - Serve admin UI from
`admin.optikiseeyou.com`. - Configure DNS and hosting correctly. - Use
HTTPS. - Avoid exposing a second unprotected admin route on the public
hostname. - Redirect legacy `/admin` routes to the dedicated hostname
after testing.

Layer 2: Optional Cloudflare Access perimeter - Use only if the domain
is managed/proxied through Cloudflare and the hosting configuration
supports it. - Create a self-hosted application for the admin
hostname. - Allow only approved owner/staff identities or approved
identity-provider groups. - Require MFA according to available Access
policy capabilities. - Set an appropriate session duration and
reauthentication policy. - Do not rely on a secret URL or IP-only
restriction as the primary control. - Keep application-level
authentication even when Access is enabled.

If Cloudflare Access is unavailable, use the application-level controls
below. Do not block deployment by assuming Cloudflare is already
configured.

Layer 3: Application authentication - Use the existing trusted
authentication provider after audit; Supabase Auth is the expected
candidate if compatible with the current CMS. - No public admin
registration. - Admin users must be provisioned/invited by Super
Admin. - Enforce strong credentials and MFA. - Use TOTP authenticator
MFA for all privileged accounts where supported. - Enforce the required
MFA assurance level on the server and database, not only in UI. -
Provide secure account recovery and lost-device process. - Use generic
login errors that do not reveal whether an email exists.

Layer 4: Authorization - Deny by default. - Use least privilege. - Check
role and permission for every protected operation. - Protect page
rendering, Server Actions, Route Handlers, API endpoints, file
downloads, and database access. - Hiding a menu item is not
authorization. - Do not trust role values supplied by the browser. - Use
a central Data Access Layer (DAL) or equivalent server-only
authorization module.

Layer 5: Session and browser security - Secure, HttpOnly cookies. -
Appropriate SameSite policy. - Secure flag in production. - Host-only
cookie for admin subdomain where appropriate. - Rotate sessions after
authentication and privilege changes. - Revoke sessions on logout and
account deactivation. - Configurable idle and absolute session
lifetime. - Reauthentication/MFA for sensitive actions. - CSRF
protection for state-changing requests where applicable. - Content
Security Policy and other security headers after compatibility
testing. - Do not store admin tokens in localStorage.

Layer 6: API and database - Server-side validation for every mutation. -
RLS on all relevant Supabase tables. - Service role key server-only. -
Restrict storage buckets and signed URLs. - Rate-limit login, password
recovery, order lookup, and sensitive endpoints. - Validate request
origin/CSRF where applicable. - Audit privileged changes. - Never expose
private prescription or payment evidence through public storage URLs.

### 12.3 Important existing middleware audit item

The publicly visible `middleware.ts` currently reads the
`isy_admin_session` cookie and checks whether it exists and is non-empty
before allowing the admin route to continue. The visible middleware
section does not itself demonstrate token signature/session validation
or role validation.

This does not prove that the complete application lacks further checks.
Server actions, route handlers, and other server modules may perform
additional validation. The implementer must inspect those paths.

Required remediation: - Verify the session cryptographically or through
the trusted auth provider. - Retrieve the current user from a trusted
server-side source. - Verify active admin status. - Verify
role/permission. - Enforce MFA assurance for privileged access. - Repeat
authorization in every Server Action and Route Handler. - Enforce
database RLS. - Audit the `/api` routes because the current middleware
matcher excludes API routes from its general matcher. - Do not treat
middleware cookie presence as the sole security barrier.

### 12.4 Admin security events

Record at minimum: - Successful login. - Failed login. - MFA challenge
success/failure. - Logout. - Session revocation. - Role/permission
changes. - Product price changes. - Stock adjustments. - Payment
verification/rejection. - Order status changes. - QRIS configuration
changes. - Shipping provider configuration changes. - Sensitive
prescription access where feasible.

Audit records should be append-only for normal admins. Do not allow
Marketplace CS to edit or delete audit history.

## 13. Responsive Design and Device Requirements

Responsive quality is a launch requirement. The target is not simply a
desktop page that shrinks on mobile.

### 13.1 Priority

1.  Mobile phones: primary customer shopping target.
2.  Tablets: customer browsing and CS operational use.
3.  Laptops: admin and customer use.
4.  Desktop/wide displays: admin and customer use.
5.  macOS and iOS Safari: explicitly supported.
6.  Android Chrome and Samsung Internet: explicitly tested.

### 13.2 Device/browser test matrix

Minimum test coverage: - iPhone Safari, current supported iOS
versions. - Android Chrome. - Samsung Internet. - iPad Safari, portrait
and landscape. - Android tablet Chrome, portrait and landscape. - macOS
Safari. - macOS Chrome. - Windows Chrome and Edge. - Desktop widths
around 1280, 1440, and wider.

Test representative viewport widths: - 320--360 px. - 375--390 px. -
414--430 px. - 600--768 px. - 820--1024 px. - 1280 px. - 1440 px and
above.

These are test targets, not hard-coded layout boundaries. Use
content-driven breakpoints.

### 13.3 Public storefront mobile behavior

At phone widths: - Single-column page flow where appropriate. - Product
grid generally 2 columns if images and text remain readable. - Product
detail gallery supports swipe and accessible controls. - Product title
and price remain visible without clipping. - Primary CTA is reachable,
with optional sticky bottom action that respects safe areas. - Cart
drawer/page fits viewport and does not cause horizontal overflow. -
Checkout form uses one column. - Keyboard does not hide the active input
or submit controls. - Address fields use suitable mobile input types and
autocomplete. - Prescription upload works with Files/Photos and camera
capture where supported. - Image preview can be zoomed or opened without
losing form state. - WhatsApp action opens the correct app/browser
destination. - Tracking details remain readable on narrow screens.

### 13.4 Admin mobile behavior

At phone widths: - Replace persistent desktop sidebar with an accessible
navigation drawer or compact mobile navigation. - Keep current page
title and critical actions visible. - Convert wide data tables to
stacked cards or a deliberate responsive table with horizontal scrolling
only when necessary. - Use a filter drawer/sheet. - Keep status badges
and order codes readable. - Make order actions reachable with one hand
where practical. - Use single-column forms. - Ensure payment
verification and shipment updates can be completed on a phone. - Avoid
tiny icon-only actions without accessible labels. - Keep destructive
actions behind confirmation. - Do not hide important information merely
to fit a desktop table into a phone.

At tablet widths: - Use collapsible sidebar or navigation drawer. - Use
two-column forms where space allows. - Use adaptive card/table
layouts. - Maintain usable touch targets.

At laptop/desktop widths: - Retain the current persistent sidebar and
topbar pattern where appropriate. - Use multi-column dashboard cards. -
Use readable maximum content widths. - Keep long data tables efficient
and scannable. - Avoid excessive empty horizontal space.

### 13.5 iOS and browser compatibility

-   Respect `env(safe-area-inset-*)` for sticky controls and fixed
    navigation.
-   Use viewport units that account for mobile browser chrome where
    appropriate (`dvh`/`svh` with fallbacks).
-   Avoid relying on hover-only interactions.
-   Test native date, file, and select controls in Safari.
-   Avoid global zoom locking for normal website and Marketplace pages.
-   Preserve any intentionally kiosk-specific viewport behavior only
    within the existing Photobooth/AR route.
-   Do not apply the Photobooth's viewport lock globally.
-   Ensure focus, keyboard navigation, and visible focus states.
-   Test browser back/forward navigation and refresh persistence.

### 13.6 Responsive quality gates

A phase is not complete if: - Horizontal page overflow exists at
supported widths. - Buttons or form fields are clipped. - Sticky
controls cover content. - The iOS keyboard blocks the active field or
primary action. - Navigation cannot be operated by touch or keyboard. -
Tables become unreadable on phones. - Upload/preview fails on iOS Safari
or Android. - Layout is tested only in desktop DevTools and not on at
least one real phone and tablet.

## 14. Visual Design System

Use the existing brand tokens from `design.md` and `tailwind.config.ts`
after confirming the actual working branch.

Baseline colors: - White: `#FFFFFF` - Mist: `#F3F8F4` - Deep Green:
`#1B4332` - Bright Green: `#2FA84F` - Ink: `#16241C` - Line: `#E3ECE6`

Principles: - Premium, clean, light, optical retail identity. - Use
official brand logo from repository. - Product photography is the main
visual focus. - Consistent spacing and typography. - Subtle shadows and
borders. - Clear focus and hover states. - Avoid dark/neon styling. -
Avoid excessive gradients. - Avoid excessive animation. - Reuse existing
UI components and design tokens. - Do not hardcode alternate brand
colors without design approval.

Suggested typography: existing brand font or Plus Jakarta Sans/Inter,
subject to current design tokens.

## 15. Database and Storage Requirements

The following are logical entities. They are not confirmation that these
tables already exist. Audit current Supabase schema and migrations
before creating or changing tables.

Potential entities: - Marketplace product/catalog entity or extension of
existing frame catalog. - Marketplace categories. - Product variants. -
Inventory/stock ledger. - Lens options. - Orders. - Order items. -
Customer/address snapshots. - Prescriptions. - Payments. - Shipments. -
Frame requests. - Promotions. - Order status logs. - Admin
role/permission mapping, if not already available. - Marketplace
settings.

Requirements: - Foreign keys. - Indexes on lookup/filter columns. -
Constraints for quantities, prices, and valid statuses. - Immutable
order item price snapshots. - Inventory audit trail. - Atomic stock
validation/reservation. - Explicit status transition rules. - RLS
policies. - Secure storage policies. - Migration rollback plan. - No
duplicate tables or parallel identity systems without justification.

### 15.1 Suggested storage separation

-   Public product image storage: public read if approved.
-   QRIS image: public read may be acceptable because it is merchant
    payment information, but upload/replace must be admin-only.
-   Prescription files: private.
-   Payment proof: private.
-   Customer reference images: private if they contain personal
    information.

Use short-lived signed URLs for private files. Never expose service
credentials.

## 16. Privacy and Personal Data

Marketplace may collect: - Name. - WhatsApp number. - Email
(optional). - Shipping address. - Order history. - Prescription values
and prescription documents. - Payment evidence. - Shipping/tracking
information. - Frame request information and reference images.

Before launch: - Update the existing privacy policy to cover Marketplace
processing. - Explain purpose, access, storage, retention, sharing with
couriers, and customer rights. - Collect only information required to
fulfill the order. - Restrict prescription access to staff who need
it. - Define retention and deletion periods with the business owner. -
Do not use prescription data for marketing. - Do not send prescription
contents to analytics tools. - Define incident response and data access
procedures. - Obtain legal review for final Indonesian personal data
protection compliance.

## 17. Non-Functional Requirements

### Performance

-   Optimize product images and use responsive image sizes.
-   Avoid loading all catalog images at once.
-   Use pagination or incremental loading.
-   Keep client-side JavaScript proportionate.
-   Avoid unnecessary re-renders.
-   Use loading/skeleton states.
-   Cache only non-sensitive public data safely.
-   Do not cache private order or prescription responses publicly.

### Accessibility

-   Semantic headings and form labels.
-   Keyboard navigation.
-   Visible focus.
-   Sufficient contrast.
-   Accessible dialogs and drawers.
-   Touch targets sized for mobile use.
-   Error messages associated with their fields.
-   Do not rely only on color to communicate status.

### Reliability

-   Handle network failures.
-   Prevent duplicate orders.
-   Preserve form state where safe.
-   Provide retry paths.
-   Record operational errors without leaking sensitive data.
-   Keep manual shipping functional when API providers are unavailable.

### Maintainability

-   TypeScript types for core domain entities.
-   Shared validation schemas.
-   Centralized server-side authorization.
-   Reusable UI components.
-   Documented migrations.
-   Clear environment variable documentation.
-   Automated tests for critical business logic.

## 18. Implementation Phases

### Phase 0: Audit and technical plan

-   Inspect repository and current branch.
-   Read `AGENT.md`, `design.md`, README, package, middleware, existing
    CMS, migrations, and tests.
-   Inspect production deployment and DNS configuration with authorized
    access.
-   Inspect current Supabase schema and RLS.
-   Map existing frame catalog and admin user/audit modules.
-   Report risks and migration plan.
-   Do not modify code before approval.

### Phase 1: Responsive foundation and storefront

-   Add Marketplace navigation.
-   Build Marketplace landing.
-   Build catalog, search, filters, product detail.
-   Implement responsive behavior and design tokens.
-   Preserve existing website.

### Phase 2: Admin catalog

-   Integrate existing frame records safely.
-   Build Marketplace eligibility/publishing.
-   Manage categories, variants, stock, and lens options.
-   Add audit trail for product/stock changes.

### Phase 3: Cart and guest checkout

-   Guest cart.
-   Customer details.
-   Address.
-   Manual shipping option.
-   Lens selection.
-   Prescription form/upload.
-   Server-side order creation.

### Phase 4: Static QRIS and payment verification

-   QRIS settings.
-   Payment page.
-   WhatsApp confirmation.
-   Manual verification queue.
-   Payment audit.

### Phase 5: Shipping manual and tracking

-   Courier/service configuration.
-   Manual shipping fee.
-   Tracking number and URL.
-   Secure customer tracking.

### Phase 6: Admin operations and request frame

-   Dashboard metrics.
-   Order processing.
-   Frame requests.
-   Customer operations.
-   Admin role matrix.
-   Audit history.

### Phase 7: Dedicated admin hostname and security hardening

-   Configure `admin.optikiseeyou.com`.
-   Configure DNS/hosting.
-   Redirect legacy admin routes.
-   Add optional Cloudflare Access if supported.
-   Enforce application MFA.
-   Enforce server-side authorization.
-   Enforce RLS.
-   Test all admin/API entry points.
-   Test account recovery and session revocation.

### Phase 8: Shipping API integration

-   Confirm provider and account.
-   Configure secrets.
-   Implement provider adapter.
-   Test quotation, booking, and tracking.
-   Retain manual fallback.

### Phase 9: QA, privacy, and launch

-   Full regression.
-   Real-device responsive tests.
-   Security review.
-   Privacy policy update.
-   Operational training.
-   Production deployment and rollback plan.

## 19. Testing and Acceptance Criteria

### Customer tests

-   Browse Marketplace.
-   Search/filter products.
-   Open product detail.
-   Select frame-only.
-   Select frame + lens.
-   Add/update/remove cart.
-   Checkout without account.
-   Enter manual prescription.
-   Upload prescription on Android and iOS.
-   Select manual shipping.
-   Review total.
-   Create order.
-   View static QRIS.
-   Open WhatsApp confirmation.
-   Access tracking through secure link/token.
-   Submit frame request.

### CS tests

-   Sign in with MFA.
-   Open Marketplace dashboard.
-   Create/edit product if authorized.
-   Update stock.
-   View order.
-   Access prescription only with proper permission.
-   Verify/reject payment.
-   Process and pack order.
-   Enter courier, service, fee, and resi.
-   Update tracking status.
-   Manage frame request.
-   Contact customer.

### Security tests

-   Unauthenticated user cannot open admin pages.
-   Authenticated non-admin cannot open admin pages.
-   Marketplace CS cannot access Super Admin settings.
-   Every Server Action checks authorization.
-   Every Route Handler/API checks authorization.
-   Direct database access is constrained by RLS.
-   Private files cannot be accessed publicly.
-   Expired/revoked sessions are rejected.
-   MFA is required for privileged users.
-   Rate limits work.
-   Legacy `/admin` cannot bypass the dedicated admin hostname/security
    layer.
-   Admin API routes are independently protected.
-   Payment status cannot be changed by customer requests.
-   Order tracking cannot reveal another customer's data.

### Responsive tests

-   iPhone Safari.
-   Android Chrome.
-   Samsung Internet.
-   iPad Safari portrait/landscape.
-   Android tablet portrait/landscape.
-   macOS Safari and Chrome.
-   Windows Chrome and Edge.
-   320 px to wide desktop.
-   Keyboard and touch interaction.
-   Real devices, not only emulators.

### Definition of Done

The Marketplace is ready only when: 1. Public Marketplace is integrated
into the main website. 2. Frame and lens product flow works. 3. Guest
checkout works without registration. 4. Prescription upload is private
and permission-controlled. 5. Static QRIS displays the server-calculated
total. 6. Payment remains pending until CS verification. 7. WhatsApp
confirmation opens the correct conversation. 8. Manual shipping and
tracking work. 9. Shipping provider adapter is documented and manual
fallback remains. 10. Admin operations work on mobile, tablet, and
desktop. 11. Admin access uses MFA and server-side authorization. 12.
API routes and Server Actions are protected independently. 13. RLS and
storage policies are tested. 14. Existing website features pass
regression tests. 15. Privacy policy and operational documentation are
updated. 16. No unresolved critical build/test/security errors remain.

## 20. Open Business Inputs Required Before Production

The implementer must not invent these values. Record them as pending
decisions and request confirmation: - Official QRIS image and merchant
name. - Final Marketplace WhatsApp confirmation number. - Approved
product list, SKU, prices, variants, and stock. - Approved lens catalog
and additional prices. - Courier list and manual service/fee rules. -
Shipping API provider and credentials, when selected. - Payment deadline
and stock reservation period. - Cancellation/refund rules. -
Prescription retention period. - Payment proof retention period. - Admin
owner and CS email identities. - Hosting provider, DNS provider, and
Cloudflare status. - Production Supabase project and RLS state.

------------------------------------------------------------------------

## 21. Reference Sources

These sources inform implementation practices. They do not replace
repository or production-environment audits.

-   Next.js Authentication Guide:
    https://nextjs.org/docs/app/guides/authentication
-   Supabase Auth MFA: https://supabase.com/docs/guides/auth/auth-mfa
-   Supabase TOTP MFA:
    https://supabase.com/docs/guides/auth/auth-mfa/totp
-   Cloudflare Access application types:
    https://developers.cloudflare.com/cloudflare-one/access-controls/applications/choose-application-type/
-   Cloudflare Access MFA:
    https://developers.cloudflare.com/cloudflare-one/access-controls/policies/mfa-requirements/
-   OWASP Authorization Cheat Sheet:
    https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
-   Optik I See You public website: https://optikiseeyou.com/
-   Optik I See You privacy policy:
    https://optikiseeyou.com/kebijakan-privasi
-   Repository: https://github.com/Yoshput/iseeyouphotobooth
