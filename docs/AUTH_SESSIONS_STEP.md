# Automatic access renewal — 2026-10-23

Owner policy: 10-minute access, a fixed 14-day login and no short idle logout.
The API contract and additive migration are in ../OctoGear-api/AUTH_SESSIONS.md.
This supersedes historical persisted-bearer/no-refresh guidance.

SessionCredentialsService owns in-memory access, expiry, stable session identity,
single-flight rotation and bounded retry request IDs. ApiClient remains the one
HTTP boundary. The interceptor sends X-Auth-Client:web and credentials only to
configured auth/admin endpoints. Other API requests use a current bearer; private
media and socket authorization automatically share this path. A rejected GET/HEAD
may refresh and retry once. Writes preflight expiry but keep explicit retry after
an actual rejection/uncertain result; no automatic repeated business mutation.

The HttpOnly refresh cookie never appears in JavaScript or web storage. The only
persistent marker contains API base and session ID; it is never authentication
proof. Startup refreshes the cookie and verifies profile/permissions before routing.
Legacy sessionStorage bearers are discarded. Network/5xx/429 failures retain the
cookie and recovery request ID; definitive invalid credentials return to sign-in.
Web Locks serialize cookie mutations across tabs on supported browsers; same-page
requests also share one promise. Other tabs clear protected state when the shared
login marker changes. Session generation guards reject stale responses.

Support drafts, cached connection settings and sockets follow the stable login ID,
so access rotation does not erase drafts or repeatedly fetch realtime settings.
Logout and password/access revocation still invalidate the whole login.

Configure exact AUTH_BROWSER_ORIGINS on the API, HTTPS, credential CORS and cookie
settings before deploying. Firebase/Bluehost are cross-site: SameSite=None;Secure
is necessary but browser third-party-cookie blocking still applies. Same-site
admin/API domains or a same-origin proxy are required for reliable privacy-mode
support; use SameSite=Lax there. No fallback stores the refresh secret in JS.
Local HTTP requires AUTH_COOKIE_SECURE=false;AUTH_COOKIE_SAME_SITE=lax on the API.
The owner runtime URL in public/app-config.json is preserved.

Verification/rollout results will be recorded after the browser checks.
