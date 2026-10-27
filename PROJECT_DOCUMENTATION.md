# OctoGear Admin project documentation

## Automatic session refresh — 2026-10-23

Implementing the owner's 10-minute access / fixed 14-day login policy across API,
web and Flutter. Read docs/AUTH_SESSIONS_STEP.md for cookie security, retry limits,
stable chat sessions and deployment prerequisites. This supersedes the older tab
bearer storage contract. Final verification results follow after implementation.

## Latest slice — Admin accounts, permissions and settings (2026-10-22)

The owner postponed email invitations and requested manually shared temporary
passwords, mandatory first-login replacement, role-based pages/API access, personal
settings and the sidebar order Chats → Sub-admins → Car companies → Car models.
Implemented in both projects using the existing stack, branding and typed en/ar.
Read `docs/ADMIN_ACCOUNTS_STEP.md` for the complete contracts, role matrix and ordered
Laravel/Angular review. This current section supersedes older deferred-role/staff
notes below without rewriting historical verification records.

Sub-admins has 25-row filtering/pagination, role previews, row-data reuse for details
and edits, on-demand security history, current-password confirmation, temporary
reset and archival. Generated passwords contain exactly 16 cryptographically random
characters. Copy/share guidance appears after creation/reset; credentials remain in
memory and Laravel stores hashes only. Temporary credentials expire after 24 hours.
Login returns a single-use, ten-minute hashed challenge before password replacement;
no normal bearer token is issued until setup completes. Access edits/password changes
revoke existing sessions. Self-access changes and removal of the last usable
Administrator are guarded. Settings provides password changes and saved language.

Laravel centralizes permissions in AdminPermissions/AdminPolicy. Every business
admin route has permission middleware; media, support delivery and nested payment
data enforce the same rules. The frontend consumes effective server permissions and
fails closed against an older profile response without permissions. Existing role
assignments/passwords are preserved; inactive accounts now correctly lose access.
Administrator: all; Manager: operations without staff/cancel/refund; Employee: support
and limited reads; HR: staff reads; Developer: catalog CRUD. See the exact matrix.

Verification completed:

- Angular typecheck and production build passed. Full browser suite: **108/108**
  passed with tracing disabled. After a local pagination-width correction, the final
  build and all **9/9** admin browser scenarios passed again. Desktop, Arabic mobile,
  password setup and personal settings screenshots were visually inspected. A final
  three-scenario visual run passed with animations disabled for stable captures.
- Final focused Laravel run: **63 tests, 808 assertions passed**. Changed PHP syntax
  checks and Pint passed, as did tracked diff whitespace checks. A numeric-zero
  account search edge case was corrected and added to the directory regression.
- Full Laravel suite at the earlier checkpoint: **644 tests, 17,350 assertions;
  637 passed, 7 failed**. All seven failures were reproduced using the original
  committed AuthService in a separate bootstrap, without replacing working files:
  AuthRateLimitTest (two OTP throttling cases), GeneralOrderDetailsTest (quantity
  exposure), SellerApplicationTest (OTP response exposure), and TestingOtpTest
  (production exposure and local/staging opt-out cases).
- The unchanged OtpService currently returns OTP codes unconditionally. This is an
  existing production security issue, not fixed or hidden by this admin slice.
  Resolve OTP exposure and the outstanding regressions before production sign-off.

The additive migration `2026_10_22_180000_add_admin_account_security.php` was applied
only to the verified local MySQL database (APP_ENV=local, host 127.0.0.1), then
confirmed present with the existing active Administrator still available. No reset,
blanket migration, seed execution or real account/password changes were performed
by this slice. Browser tests explicitly mock app-config.json/API/socket responses;
Laravel automated tests use isolated SQLite. Live hosted end-to-end and MySQL
concurrency/load checks remain unperformed.

The owner's hosted runtime API URL, unrelated seeder work and unrelated files were
preserved. No remote deployment, email or support message was sent. Deploy the
updated backend and migration to Bluehost before deploying this web build, review
existing role assignments, and restart realtime workers. The hosted API cannot serve
the new frontend contract until updated. Email invitations/recovery, MFA, a custom
role designer and archived-account restoration are deferred. See the guide for sole
Administrator recovery limits. README/architecture/project guidance were updated;
the README's existing encoded tail was preserved byte for byte.

## Decision record — 2026-10-19

The owner approved the first navy-and-white split login concept and requested a complete web admin panel developed incrementally, using the existing Laravel API. The web project location is `C:/Tamkkun/OctoGearProject/OctoGear-admin`.

The owner selected Angular as the frontend framework, PrimeNG as the component library, and Sakai (Angular version) as the dashboard layout. Angular 21 / PrimeNG 21 follows the official Sakai baseline. Exact installed versions are in package-lock.json. The owner also authorizes useful additions beyond wireframes when their purpose is explained and documented.

Required outcomes:

- OctoGear identity throughout the web application.
- Consistent, polished pages, forms, tables, detail views, and feedback states.
- Existing Laravel API integration, initially on localhost.
- One documented frontend API base URL setting for development and future production.
- Small implementation steps with explanations and reviewable Laravel changes.
- Project-local documentation and instructions read on every project request.

## Sources and precedence

Current owner decisions take precedence. Confirm behavior against current OctoGear API contracts and code. Use the approved visual direction and existing brand guidance for styling. Legacy wireframes define reference content and broad flow; they do not override current business rules, permissions, or API behavior.

| Source | Location |
| --- | --- |
| Legacy admin wireframes, 25 PNGs | `C:/Tamkkun/yardy/Admin panal` |
| Current Laravel API | `C:/Tamkkun/OctoGearProject/OctoGear-api` |
| Existing OctoGear mobile brand guidance | `C:/Tamkkun/OctoGearProject/octogear/PROJECT_DOCUMENTATION.md`, Brand and design system / Visual design contract |
| Brand guide | `C:/Tamkkun/OctoGearProject/wireframe and loging example/Octogear_Brand_Guidelines_260923_131018.pdf` |
| Approved original logo asset | `C:/Tamkkun/OctoGearProject/octogear/assets/icons/app_icon.png` |
| Existing brand fonts | `C:/Tamkkun/OctoGearProject/octogear/assets/fonts/` |
| Approved login concept | `docs/design/login-approved-concept.png` |

The `yardy` directory is a legacy repository containing the reference images. It is not the current OctoGear API or the new web project. Preserve its files unchanged.

## Approved login direction

- Desktop: navy branding panel on the left, white login form on the right, pale neutral outer canvas, restrained rounded corners and subtle borders.
- Branding: original OctoGear octopus, gear and spark-plug logo, OCTOGEAR wordmark, and Administration label.
- Form: welcome heading, supporting line, email address, password with visibility toggle, forgot-password link, one navy Sign in button, and an administrator-access note.
- Clear Arabic/English language control. Arabic uses RTL layout, with email values remaining readable in LTR.
- Compact screens: small brand header above a single-column form; remove the large decorative side panel.
- Implement readable validation, focus, loading, disabled, and authentication-error states.
- Password recovery is intended UI scope; its route and delivery behavior must be checked against the API before implementation. Do not leave a falsely functional link.
- The generated reference is illustrative. Use the original logo file and actual typography directly when implementing; do not extract branding from the generated image.

## Shared visual system

| Element | Direction |
| --- | --- |
| Primary navy | `#242C41`: hierarchy, navigation, main actions |
| Brand yellow | `#F7C83C`: small emphasis, focus/active accents |
| Structural gray | `#878380`: supporting decoration; verify contrast before text use |
| Working surfaces | White on a pale neutral canvas; proposed canvas `#F5F6F8` |
| Type | Noto Sans for English; Noto Sans Arabic for Arabic; retain font licenses |
| Borders and corners | Subtle neutral borders, restrained rounding, minimal shadows |
| Spacing | Consistent spacing scale; roomy forms and readable, efficient data views |
| Semantics | Reserved success, warning, error and information colors with explicit text labels |

Use navy primary buttons with readable white labels, and yellow sparingly. Avoid yellow body text on white, decorative gradients, heavy shadows, oversized headings, and excessive badge colors. Colors, spacing, typography, and controls must become shared design tokens/components after stack selection.

Keyboard operation, visible focus, meaningful labels, sufficient contrast, usable zoom, and roughly 48px interactive targets are design requirements. Arabic and English must both work across navigation, forms, dialogs, and data tables.

## Tables and admin shell

These are implementation requirements for extending the approved identity; detailed page layouts remain to be reviewed as each feature is built.

- Shared sidebar and header with clear active navigation, concise page titles, breadcrumbs where helpful, language control, and account actions.
- White table surfaces, subtle separators, consistent header treatment, aligned columns, readable row spacing, and restrained hover/focus states.
- Search and relevant filters grouped above the table; visible active filters and a clear reset action.
- Explicit status labels, consistent dates, documented money units, clear row actions, and pagination with result counts where the API supports them.
- Sorting/filtering/pagination must reflect the full dataset and actual API capabilities. Do not imply a page-only filter searched all records.
- Stable loading layouts, informative empty states, no-results states, error feedback with retry, and overflow handling for narrow screens.
- Detail pages use consistent grouped sections; important review actions are easy to locate and respect the current permission/state rules.
- Confirm consequential actions with clear effects and require reasons where the API requires them. Avoid decorative or nonfunctional controls.
- Browser visibility of an action never replaces backend authorization.

## Wireframe inventory

All 25 image files were enumerated and a thumbnail overview inspected. Individual screens must be read at full size before their implementation; fields and behavior are not considered validated from thumbnails alone.

| Area | Exact reference files |
| --- | --- |
| Login and shell | `Login-2.png`, `Login.png` |
| Dashboard | `Dash board.png` |
| Customers | `Customers.png`, `Customer details.png` |
| Providers | `Service providers.png`, `Service provider details.png` |
| Provider applications | `Service provider requests.png`, `Service provider reqeust details.png` |
| Stores | `Stores.png`, `Stores-2.png`, `Store details.png` |
| Store review | `Stores requests.png`, `Store reqeust details.png` |
| Orders | `Orders.png`, `Order details.png` |
| Payments | `Payment.png` |
| Sub-admins | `Sub admin.png`, `Sub admin details.png`, `Add sub admin.png`, `Add sub admin-2.png`, `Add sub admin-3.png`, `Edit Sub admin.png` |
| Vehicle catalogs | `Cars companies.png`, `Cars moduls.png` |

Correct legacy wording and spelling in product UI. Do not copy sample records, embedded instructions, credentials-delivery promises, or role assumptions into the application without confirming current contracts.

## API configuration and integration

Use the current OctoGear Laravel API. Start with its verified local address; proposed local value is `http://127.0.0.1:8000/api`, subject to confirming the running server. Browser localhost refers to the browser's machine.

The public runtime entry is `apiBaseUrl` in `public/app-config.json`. In a deployed build edit `dist/octogear-admin/browser/app-config.json`. AppSettings loads it before bootstrap without caching; reload open tabs after changing it. No application rebuild is required when editing the deployed JSON. ApiClient constructs URLs; the interceptor attaches locale/auth headers only under the configured API boundary. See `docs/ARCHITECTURE.md` for validation and deployment details.

Changing the frontend target should require changing this one documented setting, with a rebuild/restart if the selected stack requires it. Deployment may also require Laravel CORS, trusted origins, session/cookie, HTTPS, and hosting configuration; do not promise that changing a URL alone deploys production.

Use the API's verified admin authentication mechanism, authorization, locale headers, response envelopes, error format, media URL conventions, and pagination. Browser-visible configuration must contain no backend secrets. Determine session storage and CSRF handling from the verified auth contract, rather than assuming a storage strategy now.

## Laravel changes and learning workflow

The owner authorizes adding necessary routes and related API behavior for this panel. First inspect existing routes, policies, requests, services, resources, and tests. Reuse established functionality and follow the backend's required instructions/documents. The first implementation slice includes the minimal session correction and profile endpoint described in `docs/LARAVEL_SESSION_STEP.md`. Preserve the established API contracts when adding later features.

For each slice:

1. Explain the user-visible outcome and the relevant existing API flow.
2. Identify any missing endpoint or contract and describe the smallest required change.
3. Implement a bounded, coherent change. Explain route -> middleware/policy -> validation -> controller/service -> resource/response using the actual changed code.
4. Run appropriate isolated checks, review the diff, and report failures honestly.
5. Update this document with files, endpoints, behavior, verification, and remaining work. Present the completed slice for review before beginning another substantial feature area.

Do not repeatedly request permission for already authorized routine changes. Keep explanations focused enough for the owner to follow and review. Do not make broad backend changes merely to simplify the frontend.

## Proposed implementation sequence

1. Receive the frontend technology; document architecture, dependencies, setup and commands.
2. Establish shared tokens, original assets, bilingual layout, and central API configuration.
3. Implement the approved login and verified admin session flow, including failure states and logout.
4. Build the admin shell and one real table feature to validate reusable table/form/detail components.
5. Add dashboard and remaining feature areas in bounded slices: customers, providers/reviews, stores/reviews, orders, payments, catalogs, sub-admins. The owner moved catalogs before sub-admins on 2026-10-21; sub-admin access-rule changes remain last.
6. Verify responsive layouts, RTL, permissions, real data behavior, and production configuration; document deployment without deploying unless requested.

## Progress

### 2026-10-19: preparation

Owner approved the login design, project location, Angular/PrimeNG/Sakai stack, and useful documented additions. Original documentation and reference assets preserved.

### 2026-10-19: slice 1 — foundation and administrator session

Read `docs/ARCHITECTURE.md` and `docs/LARAVEL_SESSION_STEP.md` with this document on future tasks.

Implemented:

- Angular standalone lazy routes; PrimeNG theme and controls; official Sakai shell source/styles, with attribution retained.
- Original OctoGear logo, Noto Sans/Arabic with licenses, responsive login, visible language action and RTL.
- Runtime `app-config.json` setting, shared HTTP boundary, error mapping, in-memory admin identity/token and guarded shell.
- Existing login/logout integration and new minimal protected admin profile. Shared/admin routes try the existing `admin` guard after `sanctum`, preserving mobile guard isolation.
- Existing dashboard summary API displayed as count cards, review-request count, and a PrimeNG status table. This is an order-status summary, not a full orders-management table.
- Missing-wireframe additions: connection/configuration feedback, session expiry, local validation, password visibility, loading/empty/error states, keyboard focus and skip link, responsive navigation, not-found/access-denied screens.
- Password recovery is an explanation dialog because no reset/delivery contract exists. Do not show fictitious sent-email success.

Preserved limits:

- No signup/default admin, retained-account edits, database reset, migrations, live external messaging, or production deployment.
- Memory-only sign-in: browser refresh requires login. Existing backend token-expiry and inactive-admin rules are unchanged.
- Full customers/providers/stores/requests/orders/payments/sub-admin/catalog management remains subsequent slices.
- Never label browser mock tests as live authentication with a retained admin account.

Verification: production build and TypeScript check passed; 11 Playwright browser tests passed against the production build with intercepted API responses. Desktop English, desktop Arabic, mobile Arabic login, desktop overview and mobile Arabic overview screenshots were visually inspected. No horizontal overflow was found in the tested 390px view. Installed Angular 21.2.25, Angular CLI 21.2.27, PrimeNG 21.1.10 and the pinned Sakai baseline. The local API health check and bearer CORS preflight passed; live browser sign-in with a retained admin account was not attempted. The in-app preview-opening tool did not return, so screenshots provide the verified visual review. Temporary test servers were stopped by Playwright. Laravel session regression: 5 tests, 21 assertions pass. Full Laravel suite: 551 tests, 4679 assertions, 3 failures (548 pass). All three failures reproduced on unchanged HEAD `dc378658e22b7a8eaea8967232a9603cd95221a2` in an isolated exported copy: two AuthRateLimitTest OTP expectations (429 vs 200) and GeneralOrderDetailsTest general-order quantity field presence. These failures were not changed in this slice.

Next review: approve the first implemented slice visually and review the small documented Laravel change, then build the first full management table against its verified API contract.


### Installation verification and concurrent work

The verified source, exact dependencies and production build are installed in the approved web project directory. A final local production-preview smoke check returned HTTP 200 for /login and the original logo; app-config.json returned http://127.0.0.1:8000/api. The temporary preview process was stopped.

Unrelated provider/chat edits appeared in the API repository after the full regression run (provider order controller, conversation policy, provider-offer repository and provider-chat tests). They were preserved. The 551-test full-suite result is evidence from the auth-slice run, not a claim that the latest concurrently edited API tree has been fully retested. Admin session tests were checked separately again afterward.

### 2026-10-20: slice 2 — customer directory and details

Read `docs/CUSTOMERS_STEP.md` with this document when reviewing/extending the customer feature. The scope is one complete management area, not the remaining admin modules.

Implemented:

- Customers navigation and guarded lazy list/detail routes.
- PrimeNG directory table with actual server total, fixed 15-row pages, name/mobile AND filtering, account-status filter, explicit Apply/Clear actions, and retained URL filters/page on detail/back navigation.
- Customer identity, mobile, localized city, joined date, status, and detail links. Dates explicitly use UTC. No page-only fake search or unsupported sorting/page-size controls.
- Customer details with contact/account sections and the API order count, plus confirmed block/unblock and a fresh read after a successful write.
- Uncertain status responses require refresh before another write; writes are never automatically repeated. Missing/promoted customers expose no customer status action.
- English/Arabic, responsive layouts, in-surface horizontal table scrolling with a visible mobile hint, enlarged pagination targets, skeletons, distinct empty/no-match/error/denied/session-expiry states.
- Existing sidebar inline menu host corrected to block layout after browser tests showed it intercepting navigation clicks. Status selector has an explicit accessible name.
- Central ApiClient extended with query parameters, PATCH, and pagination typing; the one-place API URL configuration and in-memory session rules remain unchanged.
- New `docs/CUSTOMERS_STEP.md` explains the screen, contract, Laravel flow, review order, test commands, design decisions, and remaining gaps. README and architecture guide updated.

Existing API used: GET `admin/users/customers`, GET `admin/users/{id}`, PATCH `admin/users/{id}/status`. **No Laravel files, endpoints, migrations, or retained records changed.** The API repository's pre-existing README edit was preserved. Existing admin middleware/role behavior remains authoritative.

Wireframe gaps deliberately deferred: city/date filtering needs API support; email/profile photos and split first/last names are absent from the current contract. Initials are generated for presentation. Suggested later addition: an audited status-change history with administrator, timestamp, and reason; this is not implemented or implied by the current action.

Verification:

- `npm run typecheck`: passed.
- `npm run build` with two build workers: passed.
- Final `npm test`: **20 passed** (11 login/config/session/overview regressions + 9 customer integration/visual tests), using production build and intercepted synthetic HTTP responses.
- Laravel existing `AdminUserManagementTest|AdminSessionTest`: **18 tests / 64 assertions passed**, isolated SQLite `:memory:`, array cache/session. Full backend suite was not rerun because this slice makes no backend changes; the older full-suite record above remains historical.
- Desktop English/Arabic directory, desktop details/confirmation, mobile Arabic directory/details visually inspected. No page-level horizontal overflow at 390px. Screenshot records are synthetic test fixtures, not live accounts.
- Existing local development server on 4200 returned HTTP 200 for `/login`; a preview-opening request was queued by the app. Browser tests use a separate 4201 server. A stalled test-owned Chrome shutdown required terminating that identified test browser after assertions completed; the test run then exited successfully. The user's development server was preserved.
- `git diff --check`: passed. No dependency/lockfile changes, production deployment, live account login, or retained customer mutation.

Review this slice before starting a separate management area. Providers/store-request review is a logical next feature; missing customer city/date filters can instead be a small separately reviewed Laravel extension.


### 2026-10-20: admin user page size

Owner requested only 25 users per request. Changed the existing shared
AdminUserService paginator from 15 to 25 for admin users/customers/providers.
Angular already reads meta.per_page; no application UI code changed. Filters,
detail/status requests, ordering, authorization and routes are unchanged. City
filtering, browser caching, page-size selection and infinite scrolling remain
deferred. Updated the customer guide and existing API/browser test fixtures to
cover 25 rows on page one and the remainder on page two. No migration needed.

Verification: affected Laravel tests passed (18 tests / 70 assertions); PHP syntax
and targeted Pint passed. Full backend suite: 556 tests / 4,726 assertions,
553 passed and three failures matching the previously documented two OTP
rate-limit expectations and general-order quantity-field expectation. Those
areas were not changed. Customer browser test assertions passed in all nine
cases against the existing unchanged production build and intercepted fixtures,
including 25-row pagination, second-page remainder, filters, detail/back behavior,
last-page reconciliation and Arabic/mobile layouts. No frontend application source
changed, so no rebuild was needed. Retained accounts/data were not modified.

### 2026-10-20: customer city filtering

Added a searchable City filter to Customers using the existing PrimeNG/OctoGear
styles. Read docs/CITY_FILTER.md for the request flow, cache policy and review order.
City options load on interaction, search Arabic/English with a 300 ms debounce,
page in batches of 50, and reuse recent results in a bounded five-minute memory
cache. No eager catalog fetch, persistent customer cache or polling. Customer
results remain 25 per page, and city_id persists through details/back/pagination.
The existing admin UserIndexRequest validates city_id; AdminUserService applies
it before pagination for users/customers/providers. Existing reference routes are
reused. No migration, retained-data edits or production deployment.

Verification: Angular typecheck and production build passed. All 23 Playwright
authentication/customer tests passed against intercepted synthetic API fixtures,
including lazy city loading, cache reuse, bilingual search, pagination, retry,
combined filters, stale-request cancellation and detail/back retention. Desktop
and Arabic mobile screenshots were visually reviewed. Focused Laravel checks
passed (32 tests / 155 assertions), as did targeted Pint and PHP syntax checks.
Full Laravel suite: 564 tests / 4,814 assertions; 561 passed and the same three
previously documented failures remained: two AuthRateLimitTest OTP limits and
the GeneralOrderDetailsTest quantity-field expectation. Those areas were not
changed. Both project diffs passed whitespace checks.

### 2026-10-20: refresh recovery and local city search

Owner reported refresh returning to login, duplicate loading text, and unwanted
city search requests. The original session was memory-only; the city picker
rendered loading text in both its empty-message area and footer and used remote
paginated search. This slice supersedes those earlier behaviors.

- After successful profile verification, SessionService saves only the token and
  API base in tab-scoped sessionStorage. Startup loads settings and verifies that
  token once through the existing admin/profile before routing. Refresh retains
  the current URL and filters. Logout/revoked/blocked sessions clear saved access.
- Changed API bases and malformed saved records cannot forward a saved token.
  Temporary verification failures preserve the record and show a retry view,
  withholding protected content. Storage-disabled browsers keep memory-only login.
  Laravel token expiry/auth behavior is unchanged. See LARAVEL_SESSION_STEP.md for
  the storage scope and JavaScript-accessible bearer tradeoff.
- Added GET admin/cities/options under the existing administrator middleware.
  CityController reuses its catalog query and returns only id/name_en/name_ar for
  all non-deleted cities. Public reference pagination remains unchanged.
- CityCatalog shares one in-flight GET and caches the complete bilingual list in
  application memory. The picker searches locally, including while downloading;
  reopening and locale changes do not fetch cities. Reload clears the catalog;
  the next picker interaction fetches it again. One loading/error message and an
  explicit retry replace duplicate feedback and load-more controls.
- Customer filtering remains server-side, 25 per page. No migration, account/data
  mutation, dependency change, deployment or live retained-account login.

Verification: Angular typecheck and production build passed. All 29 Playwright
browser tests passed (synthetic intercepted API data), including saved-session
restore/rejection/retry/API-boundary/storage-failure checks, filtered-page refresh,
one delayed city GET/one loading message, local bilingual search across 53 cities,
retry, details/back and Arabic/mobile layouts. Loading and Arabic mobile images
were visually inspected. Focused Laravel checks passed: 22 tests / 238 assertions.
Changed PHP syntax, targeted Pint and both diff whitespace checks passed.

Full Laravel suite: 567 tests / 4,573 assertions, 562 passing, three failures and
two errors. Failures are the previously documented two AuthRateLimitTest OTP
expectations and GeneralOrderDetailsTest quantity-field expectation. The errors
are demo image write/copy failures in GeneralOrderDetailsTest and
ProviderDemoSeederTest, also reported in earlier API verification records.
Those auth/order/image/seed implementations were not modified. The full suite is
not green. PHP checks and browser tests ran outside the sandbox after its file
access checks/preview startup prevented normal execution; tests used SQLite memory
databases and intercepted browser APIs. The initial stalled test processes were
stopped without touching the user's development server.

### 2026-10-20: slice 3 — service providers

Read `docs/PROVIDERS_STEP.md` for the screen review and Laravel walkthrough.
Reviewed both provider wireframes at full size and reused the approved OctoGear
design. Added the Service providers sidebar route, a 25-row paginated directory
with name/phone/status/city filters, store counts, provider details, and confirmed
block/unblock. City search reuses the complete local catalog across both account
directories; it does not call the API while typing. Filters/page survive detail,
Back and refresh. Existing customer and authentication behavior is preserved.

Moved customer directory/detail/status/API/styling into `features/users`, selected
by explicit typed customer/provider route configuration. This shares existing
filtering, request cancellation, type checks, uncertainty handling and confirmed
account actions instead of maintaining two implementations. The provider detail
adds `features/providers/provider-stores.component`: Show stores loads only that
owner's active/inactive stores, with explicit refresh/retry and the existing
15-store server pagination. Account blocking does not change store activation.

Laravel changes are limited to optional owner_id validation in StoreIndexRequest,
the owner condition before pagination in AdminStoreService, bilingual validation
messages and AdminProviderStoresTest. Existing admin routes/controllers/resources,
authorization, 25-user pages, and 15-store pages remain intact. No migration,
dependency change, retained-account mutation or production deployment.

Provider email/avatar and provider-level commercial documents are not invented;
registration belongs to stores. Joining-date filters remain deferred without an
API contract. Provider/store requests and full store details are later slices.

Verification: Angular typecheck and production build passed. All 37 Playwright
tests passed (17 auth, 12 customer, 8 provider), using intercepted synthetic data.
The provider visual test passed again after adjusting screenshot scroll position;
desktop and Arabic mobile images were inspected. The focused Laravel admin set
passed 35 tests / 213 assertions. Changed PHP syntax and targeted Pint passed.
Both project diffs were reviewed and passed whitespace checks.

Full Laravel suite: 573 tests / 5,002 assertions, 569 passing, three failures and
one error. Failures remain the two documented AuthRateLimitTest OTP-limit
expectations and GeneralOrderDetailsTest quantity-field expectation. The error is
the documented demo image-write issue in GeneralOrderDetailsTest. Those areas
were not changed; the full suite is not green. API tests used SQLite memory
databases, and browser checks used a dedicated preview on 4202. No live retained
admin/provider account was used for verification.

### 2026-10-21: slice 4 — store request review

Read `docs/STORE_REQUESTS_STEP.md` for the screen decisions and incremental Laravel
and Angular walkthrough. Reviewed the store/provider request list/detail wireframes.
Added a unified Store requests queue and request details, using the existing
OctoGear identity, PrimeNG controls, Arabic/English RTL, and responsive tables.
The sidebar and overview pending-request card both link to the queue.

The queue defaults to pending with server search, status, request-type and city
filters. It retains the existing API's 15-request pagination; customer/provider
pages remain 25. Search covers store/applicant names and phone numbers. City options
reuse the shared lazy catalog and local search. URL state survives detail/Back and
refresh. Details show applicant/store information, protected images on demand,
brand names, review metadata, and a before/proposed comparison for store changes.
Approve/reject require confirmation; rejection requires a reason. Single-flight
decisions reconcile via a fresh GET, and uncertainty blocks another write until
refresh. Historical photos, applicant email and date-range filters are not invented.

Laravel adds optional validated list filters, stable timestamp/ID ordering and
detail label preparation. Resources perform no label queries during serialization.
Existing accept/reject rules, authorization, transaction locks, stale-version
checks and review notifications are preserved. No new route, migration, dependency,
worker configuration, retained-record mutation, or production deployment.

Private images use the existing protected media routes with bearer headers through
the central API client. They are loaded only on interaction and held as object URLs
until the component is destroyed; tokens never appear in URLs. API host changes
still require editing only `public/app-config.json`.

Verification: Angular typecheck and production build passed. All 45 Playwright
tests passed (17 authentication, 12 customer, 8 provider, 8 store-request tests)
against intercepted synthetic APIs. Desktop and Arabic mobile layouts were
inspected; an English queue-copy correction was then rebuilt and visually checked.
Focused Laravel checks passed 50 tests / 389 assertions, including numeric `0`
search, combined filters, stable pagination, historical labels and existing review
and media behavior. Changed PHP syntax and targeted Pint passed. Both project
diffs passed whitespace checks; the existing README encoding tail was preserved.

Full Laravel suite: 579 tests / 5,059 assertions, 576 passing and three previously
documented failures: two AuthRateLimitTest OTP-limit expectations and the
GeneralOrderDetailsTest quantity-field expectation. There were no errors on this
run; the earlier demo-image error did not recur. The full suite is not green.
Tests used SQLite memory databases and a browser preview on port 4202. No live
authenticated review against a retained account was performed.

### 2026-10-21: slice 5 — stores directory and details

Read `docs/STORES_STEP.md` for the screen review and incremental Laravel/Angular
walkthrough. Reviewed `Stores.png`, `Stores-2.png`, and `Store details.png` from
the read-only legacy wireframes. Added Stores to the sidebar, with a searchable
directory and approved store details using the existing OctoGear design.

Name, phone, status, city, and optional owner filters combine on the server.
Stores retain 15-row pages; users retain 25. URL filters/page survive details,
Back, and refresh. City search reuses the lazy bilingual in-memory catalog.
Provider store panels share the store adapter and status component, and link to
store details and an owner-scoped directory. Details include contact/location,
registration, supported brands, inventory count, rating, private gallery/document
viewing on demand, and a link to any pending change request.

Activate/Deactivate uses confirmation, one PATCH, and a fresh detail GET.
Uncertain writes require refresh before another attempt. The existing Laravel
operation changes only store status; owner access, orders, and pending proposals
remain unchanged. Shared media helpers reject unrelated or external image URLs.
The only API base remains `public/app-config.json`.

Laravel validates city/page filters, stabilizes equal-timestamp pagination, and
prepares detail relations and rating averages before serialization. The resource
no longer performs a rating query per table row. Existing endpoints, middleware,
approval rules, and activation operation are reused. No migrations or dependencies
were added. Date ranges, inventory editing, bulk operations, exports, deletion,
and a full audit timeline remain separate work; the page has no placeholder actions.

Verification: Angular typecheck and production build passed. The full browser run
passed all 45 existing checks and six of eight new Stores checks. Two test-only
issues were corrected (dialog-close timing and an assertion that matched an owner
name); the complete eight-test Stores suite then passed. No application change was
needed for those corrections. Desktop directory/details/confirmation and Arabic
mobile directory/details screenshots were visually inspected; overflow checks pass.
Browser tests intercept APIs and use a separate preview on port 4202.

Focused Laravel checks passed 46 tests / 439 assertions. Changed PHP syntax,
Pint, and both project diff whitespace checks passed. The README's pre-existing
encoding tail was preserved. Full Laravel suite: 587 tests / 5,185 assertions,
584 passing and the same three documented failures: two AuthRateLimitTest OTP
limit expectations and the GeneralOrderDetailsTest quantity-field expectation.
No errors occurred; the full suite remains non-green. Unrelated concurrent car
seeder changes were left untouched. Tests used isolated SQLite memory databases.
No live retained-account mutation or production deployment was performed.

### 2026-10-21: slice 6 — Orders and saved administrator language

Read `docs/ORDERS_STEP.md` and `docs/LANGUAGE_PREFERENCE_STEP.md` for separate,
incremental Laravel/Angular review guides. Orders now has a read-only directory
and details page using the OctoGear layout, Arabic/English text and responsive
PrimeNG components. Combined ID/customer/phone/city/type/status/UTC-date filters
retain their URL state. Orders keep the existing 15-row API pagination; user
directories remain at 25. City options still load lazily and search locally.
Details show request/vehicle/customer/store information, offers, authenticated
photos on demand and the existing payment record, with correct SAR unit prices
versus whole-request totals. No cancellation/refund UI or payment mutation.

All UI dictionaries now live in typed `src/app/core/i18n/en.ts` and `ar.ts`.
An admin's first successful login initializes a missing `preferred_language`;
existing choices are restored before protected page requests. The signed-in
language button saves one self-scoped PATCH and applies the confirmed choice.
Failures support explicit retry; refresh does not write. The shared enum/request/
preference service from concurrent mobile work is reused, preserving that work.

Applied only the additive admin-language migration to verified local MySQL.
No resets, seeders, unrelated migrations, retained-account sign-in or production
deployment. API base configuration remains solely `public/app-config.json`.

Verification: Angular typecheck and production build passed. The 63-test browser
run passed all 53 existing checks and eight new checks. Corrected a redundant
language-error alert role and a test that refreshed before navigation completed;
rebuilt and reran all ten new checks successfully. Desktop and Arabic mobile
Orders directory/detail screenshots were visually inspected; overflow checks pass.
Browser tests use synthetic intercepted APIs and a preview on port 4202.

Focused Laravel tests passed 36 tests / 241 assertions. Full isolated SQLite
suite: 602 tests / 16,722 assertions, 599 passing and the same three baseline
failures: two AuthRateLimitTest OTP-limit expectations and the
GeneralOrderDetailsTest quantity-field expectation. No errors occurred; the full
suite remains non-green. Counts include concurrent mobile-language tests.
Changed PHP syntax, targeted Pint, and both tracked diff whitespace checks passed.

### 2026-10-21: slice 7 — Payments directory

Read `docs/PAYMENTS_STEP.md` for the bounded screen/API walkthrough. Reviewed the
full-size `Payment.png` wireframe and current payment models, policy, pricing and
integration contracts. Added the OctoGear Payments sidebar page with 25-row
pagination, customer/store search, order ID, city, payment status/method, order
type and inclusive UTC creation-date filters. Cities remain lazy and search
locally. Typed Arabic/English copy, RTL, skeletons, retry/denied/empty/session
states and cancellable reads follow the existing web architecture.

Each row shows its recorded amount/status, not an offer-derived estimate or
collected-revenue total. Retained archived attempts and historical order/store/
inventory context are visible; archived rows are labeled. Order links preserve
directory filters/page through refresh and Back. Existing Orders details link to
all payment records for the order. Shared SAR formatting preserves Orders money
semantics. Missing/soft-deleted order details have no broken table link.

Laravel adds GET `admin/payments`, PaymentIndexRequest, AdminPaymentQueryService,
AdminPaymentResource and a separate PaymentPolicy read ability. Existing admin
middleware and customer policy methods are preserved. Combined filters run before
stable timestamp/ID pagination; resources perform no queries. The new query
alone includes retained soft-deleted history. No model-wide visibility changes,
migration, database mutation, payment/refund action, gateway activation, worker
configuration, dependency change or production deployment was performed.

Verification: Angular typecheck and production build passed. The full browser
suite passed all 69 tests using synthetic intercepted APIs. English desktop and
Arabic desktop/mobile screenshots were inspected; the Payments table was then
refined for desktop width and keyboard-controlled horizontal scrolling and rebuilt.
The five functional Payments checks passed again on that final build. Its visual/
keyboard check also passed after scoping the test locator to the table's region;
PrimeNG pass-through attributes focus the actual scrolling container. Final
desktop and Arabic mobile screenshots were reviewed. No page-level overflow.
The user's development server on 4200 was preserved; tests use port 4202.

Focused Laravel checks passed 37 tests / 240 assertions. The full SQLite memory
suite ran 608 tests / 16,856 assertions: 604 passed and four failed. One new
test-only snapshot comparison used an unrefreshed factory model; it was corrected
to compare database snapshots and passed in the focused rerun. The other three
are the existing two AuthRateLimitTest OTP-limit expectations and the
GeneralOrderDetailsTest quantity-field expectation. The full suite is not green;
no product behavior was changed to hide these baseline failures. No errors occurred.
Changed PHP syntax, targeted Pint and tracked diff whitespace checks passed.

Windows sandbox readability checks prevented PHPUnit bootstrap, and the sandboxed
browser preview stalled. Verification completed outside that sandbox with the same
isolated test configuration; task-owned stalled processes were stopped. No retained
admin account or real payment was used for testing. README's existing encoding
tail was preserved.

### 2026-10-21: slice 8 — Car companies, then car models

The owner chose vehicle catalogs before sub-admin management. Sub-admins and
changes to their role/access rules remain last. Read docs/VEHICLE_CATALOG_STEP.md
for the incremental API and web review order. Both full-size wireframes were
inspected: they specify searchable directories, with no write flows. Car models
maps to CarName (Camry, Sunny), not the separate model-year/variant entity.

Added `/car-companies` and `/car-models` with OctoGear sidebar entries, 25-row
pagination, bilingual name search, manufacturer country of origin, model counts,
and View models / Back navigation retaining filters/page across refresh. The
Models page adds a company filter with one lazy full option download and local
Arabic/English search. The small option-cache logic was extracted from CityCatalog
into ReferenceOptions and reused; existing CityCatalog/CitySelect contracts remain.
Large model lists stay server-paginated. No automatic option load on page entry.

Laravel adds three admin-protected read endpoints, a shared catalog policy,
validated requests, an injected query service and resources reusing ReferenceResource.
Counts/relationships are prepared before serialization. Removed references are
excluded consistently, filters combine before stable name_en/id ordering, and
private/no-store responses retain the existing envelopes. The public reference
APIs, roles, seeds, catalog records and historical order snapshots are unchanged.
No migrations, seeding, catalog writes, retained-account login or deployment.

Typed en/ar copy, RTL, focusable table scrolling, cancelled stale reads, pagination
recovery, empty/error/denied/session states and responsive layouts follow the
existing web conventions. Country is explicitly manufacturer origin, not assembly
location. New catalog tests use synthetic browser APIs and isolated SQLite data.

Verification: Angular typecheck and final production build passed. The full
75-test browser run passed all 69 pre-existing checks plus four catalog checks;
two new checks used the wrong expected button label (Retry instead of the shared
Try again). Corrected those test locators and reran all six new catalog checks
successfully on the final build. Desktop/Arabic/mobile screenshots were inspected;
company links use the brand navy and tables support keyboard horizontal scrolling.
No page-level horizontal overflow was detected. Browser tests use intercepted
synthetic APIs on preview port 4202, leaving the development server on 4200 intact.

The focused Laravel catalog/reference/city set passed 21 tests / 337 assertions.
The full isolated SQLite suite ran 615 tests / 17,024 assertions: 612 passed and
three previously documented failures remain (two AuthRateLimitTest OTP-limit
expectations and GeneralOrderDetailsTest's quantity-field expectation). No errors.
Strengthened nested-resource serialization coverage and reran all seven catalog
tests: 166 assertions passed. Changed PHP syntax, targeted Pint and tracked diff
whitespace checks passed. The full backend suite remains non-green.

Windows sandbox PHP readability/writability checks prevented PHPUnit/Pint startup;
those checks completed outside the sandbox with the same isolated configuration.
No retained database, catalog data, account, seeder, migration or production host
was changed. Live authenticated browser-to-Laravel verification remains outstanding.
The README's pre-existing encoding tail was preserved.

### 2026-10-21: slice 8 follow-up — Company and model-name CRUD

The owner explicitly requested add, edit and delete after the read-only catalog
slice. Both pages now have Add and row-level Edit/Delete controls, shared bilingual
PrimeNG forms, named delete confirmations, and translated English/Arabic/RTL
feedback. Existing model company assignments stay fixed; editing changes the names.
Company origin is optional. Form data comes from directory rows without another
GET. Successful writes refresh the current filtered page and recover a removed
last page. 422 errors stay editable; uncertain writes and conflicts require a
fresh list before resubmission. Writes are single-flight and never auto-retried.

Laravel adds POST/PATCH/DELETE routes with the existing allowed-admin policy,
localized Form Requests, transactional AdminVehicleCatalogService, prepared
resources and version hashes of editable fields. Duplicate names are rejected
within the appropriate company/model scope. The singleton vehicle_catalog_locks
row serializes admin catalog writes and prevents competing admin creates from
passing duplicate checks together. The migration is additive and leaves catalog
rows intact. Future writers must reuse the service/lock; seeds/imports should not
run alongside live catalog writes. Production MySQL load testing is not claimed.

Deletion uses Eloquent soft deletes and rejects records referenced by current
models, vehicles, stock, store associations/requests or orders, including retained
archived usage. Model-year variants, private media and historical order snapshots
are preserved. Sub-admin access changes and variant management remain deferred.

Country choices reuse the company selector and small shared reference cache.
Options load on first interaction, with local bilingual search. Company writes
invalidate options, including uncertain writes; stale requests cannot repopulate
that cache. API base configuration remains in public/app-config.json.

Read docs/VEHICLE_CATALOG_STEP.md review steps 5–6 for the route → policy → request
→ controller → service/query → resource walkthrough, payloads, lock order,
migration command and web recovery behavior. README and architecture are updated.

Local setup: verified API environment local, MySQL host 127.0.0.1, then applied
only 2026_10_21_190000_create_vehicle_catalog_locks_table successfully. No seed,
reset, business-record mutation, account login or production deployment. Unrelated
support-chat files and pending migration were preserved.

Verification: final Angular typecheck and production build passed. The catalog,
reference and city API set passed 27 tests / 426 assertions on isolated SQLite.
Changed PHP syntax, targeted Pint and API diff whitespace checks passed. The full
backend run completed 631 tests / 17,198 assertions: 627 passed, four failed.
Three are the previously documented two AuthRateLimitTest expectations and
GeneralOrderDetailsTest quantity expectation. The fourth was SupportChatTest's
admin socket setup: ChatRealtimeService::configuration expected User but received
Admin. Support chat was being changed concurrently outside this catalog task;
that failure was not changed or hidden here. The full run was not green.

Windows sandbox filesystem access stalled the first Angular build; only that
task-owned build was stopped and rerun outside the sandbox. The user's development
server stayed running. Browser verification uses intercepted synthetic APIs on
preview port 4202; live retained-account browser/API verification is not claimed.

Final browser verification: all 79 tests passed on the final production build,
including the 10 catalog checks and the unchanged session/city/language/customer/
provider/store/order/payment flows. English desktop and Arabic mobile dialog
screenshots were inspected after animations completed; forms fit the viewport.
Web diff whitespace checks passed. Laravel route listing confirmed all six CRUD
routes and the new country-options route are registered locally.


### 2026-10-22: Support chat dashboard

The owner requested the web phase of the previously implemented API/Flutter support
feature. The dashboard now has a guarded, lazy Chats workspace for the existing
single conversation per account. The queue defaults to open and provides combined
search (conversation ID/name/mobile), account role, status and unread filters,
20-row pagination, URL retention and recoverable empty/error states. Both customer
and provider accounts use the same support flow.

Details show cursor-paginated text history, account links and activity, support-team
unread counts, replies and an on-demand paginated status audit. Explicit confirmed
close/reopen actions reuse the server's expected version. Closing preserves history
and removes the row from the open queue; account reopening returns it. Replies do
not automatically close issues. Text is escaped, limited to 2,000 Unicode code
points, and transmitted through the existing authenticated HTTP client.

One route-scoped native Reverb WebSocket connection serves queue and details.
Private authorization uses the current admin token. Versioned snapshots and message
ID merging handle stale/duplicate events. HTTP-only forward cursors recover every
missed page after reconnect; live event IDs never skip unknown history. Background
queue updates preserve filter edits and allow slow requests to complete under
continuous traffic. Hidden/offline pages suspend the socket; manual refresh remains
available without realtime. No interval polling or added npm dependency.

Uncertain reply delivery preserves the exact text/UUID in memory across navigation,
including receipt replay after closure. Definite rejection keeps drafts editable.
Logout/account changes clear drafts; full reloads discard them. Status writes never
auto-retry. Read receipts require foreground focus, the loaded latest boundary and
actual viewport visibility, after a short dwell. Failed acknowledgements retain the
server unread count and offer retry. The team's read position remains shared.

The UI follows the existing navy/yellow theme, typed English/Arabic dictionaries,
RTL and keyboard conventions. Mobile names/actions stack clearly; tables scroll
locally and account-name links make conversations reachable without scrolling to
the final column. Desktop/Arabic/mobile screenshots were inspected. Initial browser
checks identified missing accessible names and transition-sensitive test locators;
both were corrected. Viewport-aware read behavior received a regression test.

Read docs/SUPPORT_CHAT_STEP.md for the Angular boundaries, existing Laravel
route → middleware/policy → Form Request → controller → service/repository → resource
flow, payloads, retries and operational requirements. README and architecture are
updated. The README's pre-existing encoded byte tail was preserved and checked.

Verification: final Angular typecheck and the two-worker production build passed.
The complete browser suite ran 95 tests: 93 passed; two failed during browser-context
cleanup with ENOSPC while recording traces (Payments error recovery and Support live
filter retention). Their application assertions did not fail. Both affected tests
passed on a targeted rerun of the same build with tracing disabled (2/2). All 16 new
support scenarios therefore passed across the full run and targeted rerun; the full
trace-enabled run itself was not green. C: had about 48 MB free at diagnosis, then
about 98 MB after test cleanup. No unrelated cache/profile/user files were deleted.
Tracked diff checks and explicit new-file whitespace checks passed.

No Laravel, Flutter, database, dependency lockfile, retained account, real support
message or deployment was changed. Existing API/migration/Reverb/queue workers are
prerequisites. Browser tests use synthetic HTTP/WebSocket traffic on preview port
4202 and leave the user's development server on 4200 intact. A live authenticated
admin-to-device delivery test remains unperformed; backend tests were not rerun
because this slice changes only the dashboard and its documentation/tests.

### 2026-10-22: Realtime configuration request reuse

The owner reported repeated GET admin/support/realtime requests and requested
refresh-driven configuration loading. The socket's retry loop previously fetched
configuration on every attempt, and visibility events could overlap the initial
request. SupportRealtimeConfig now shares one in-memory attempt per current admin
token/API base across Chats navigation. Success, disabled and failure results are
retained. Page reload/session changes start a fresh attempt; explicit Reconnect
clears it. Configuration errors wait for manual recovery. Socket reconnects still
use exponential backoff, cached settings, private authorization and HTTP gap recovery.
A connecting-state guard prevents overlapping connection attempts. No backend change.

Validation: Angular typecheck and production build passed; all 20 support browser
tests passed with tracing disabled due to the host's previously observed low disk
space. Four new tests cover navigation, disabled settings/manual refresh, failed
configuration recovery and overlapping visibility events; the existing reconnect
test now asserts one configuration GET. The first test attempt was stopped after
the owner's concurrent hosted API configuration change invalidated the old local
fixture assumption. Tests now explicitly intercept app-config.json as well as API
and socket traffic. The owner's public/app-config.json was preserved. No real server
login or support messages were used. Feature/architecture docs and diff checks updated.

### 2026-10-22: Firebase Hosting GitHub deployment setup

Configured Firebase project octogear-1d72b for the Angular output at
dist/octogear-admin/browser, with index.html fallback for frontend routes.
GitHub Actions deploys main to the live channel and same-repository pull requests
to previews. Both workflows select Node 22, install from the lockfile using npm 11,
run typechecking, and build with two workers before deployment. Credentials remain
in the GitHub Actions secret created by the Firebase CLI; no key is committed.
The existing public API configuration is preserved.

Rollout prerequisite: deploy the admin-security backend/migration and restart
realtime workers as described in docs/ADMIN_ACCOUNTS_STEP.md before publishing
the frontend. The owner explicitly chose to publish the frontend first and update Laravel later;
protected dashboard access may remain blocked until the backend supplies permissions.

Validation: npm run typecheck and the two-worker production build passed.
Staged diff whitespace check passed. Live authenticated API flows are unverified.
