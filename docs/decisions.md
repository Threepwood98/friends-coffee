# Architectural Decisions

## 2026-09-29 - Application Baseline

Status: accepted

- Use Next.js 16.3.7 with the App Router and React Server Components by default.
- Use the Next.js 16 `proxy.ts` convention instead of the deprecated `middleware.ts` convention when route protection is implemented in phase 3.
- Keep React Compiler disabled until the project has a measured need for it.
- Use the strict TypeScript configuration generated and supported by Next.js.

## 2026-09-29 - UI Foundation

Status: accepted

- Use Tailwind CSS 4 with its CSS-first configuration.
- Use the current shadcn/ui default, `base-nova`, backed by Base UI and CSS variables.
- Keep the neutral shadcn/ui tokens during setup. The project palette and typography belong to the dedicated design phase.

## 2026-09-29 - Dependency Timing

Status: accepted

- Add required packages in the phase where they are first used instead of installing the entire final stack as inactive dependencies.
- Defer Prisma, authentication, form, Cloudinary, animation, and test packages to their owning phases.

## 2026-09-29 - SQLite and Seed Baseline

Status: accepted

- Pin Prisma ORM and Prisma Client to 6.19.3. This preserves the required `prisma-client-js` generator, schema-based `DATABASE_URL`, and built-in SQLite connector without introducing the Prisma 7 driver-adapter stack.
- Keep the Prisma CLI, `tsx`, and `dotenv` as production dependencies because Railway runs migrations and the TypeScript seed at application startup.
- Use ESM throughout the project so the TypeScript seed can await the shared SQLite client directly.
- Configure SQLite lazily once per application process with WAL mode and a 5000 ms busy timeout. Application modules can be evaluated during `next build` without opening the runtime-only Railway volume, while every database consumer awaits `getPrisma()` before querying.
- Seed the sample catalog atomically only when there are no users, categories, or products. Any existing application data preserves catalog edits and deletions; a completely empty database is treated as uninitialized.
- Create the configured admin only when its email does not exist. Never promote an existing user or replace an existing password during startup.
- Require valid admin credentials for the production seed command. Password hashing now follows Better Auth's default scrypt provider; this supersedes the original bcrypt cost-12 seed implementation.

## 2026-09-29 - Authentication and Authorization

Status: superseded by "2026-10-03 - Migration from Auth.js to Better Auth"

- Pin Auth.js to `5.0.0-beta.32`, the current v5 release with explicit Next.js 16 support, because the project requires the v5 universal `auth()` API and `proxy.ts` integration.
- Use encrypted JWT sessions because the Credentials provider requires the JWT strategy. Continue using the Prisma adapter to persist users and Google accounts.
- Keep Proxy database-free by initializing it from a shared Auth.js config without the Prisma adapter. Proxy performs only an optimistic session check; the admin layout, pages, and every protected action use `requireUser()` or `requireAdmin()` to re-read the user and role from SQLite.
- Keep Auth.js secure cookies enabled in production and do not automatically link Google and password accounts that happen to share an email address.
- Rate-limit credential login to 5 attempts per IP/email and 20 per IP in 15 minutes. Rate-limit registration to 3 attempts per IP/email and 5 per IP per hour.
- Store at most 10,000 rate-limit counters in application memory, prune expired entries periodically, and evict the oldest entry when full. Stop evaluating narrower rules once the IP rule blocks a request. A successful login clears its IP/email counter and refunds only that successful attempt from the IP-wide counter, preserving previous failures.
- This in-memory limiter is intentionally limited to the required single Railway instance. Counters reset on restart, forwarded client-IP headers depend on the trusted Cloudflare and Railway proxy chain, and both assumptions must be revisited before horizontal scaling or direct-origin exposure.
- Treat password-account email addresses as unverified login identifiers in this phase. Email verification, password recovery, and explicit account linking require a later product decision and must not be inferred from Google ownership.
- Fail configuration when only one Google OAuth credential is present. Without both credentials, Google login remains disabled.

## 2026-09-29 - Public Menu Pages

Status: accepted

- Serve home, `/carta`, and `/carta/[slug]` as Server Components with `revalidate = 300`. Product slugs are collected at build time through `generateStaticParams`, so all available catalog pages are prerendered as static HTML and revalidated incrementally, keeping initial HTML free of client-side data fetching.
- Keep the public chrome static. The site header never calls `auth()`, because doing so would turn every public page dynamic and defeat ISR. It renders a neutral "Iniciar sesión" link; session-aware chrome is introduced in the interaction phase.
- Route public pages under a `(public)` route group so `/login`, `/registro`, and `/admin` keep their own layouts and the root layout stays generic.
- Read the catalog exclusively through `src/lib/catalog.ts` (Prisma only). Categories are ordered by `position`, products by `name` within each category; nothing is filtered at the query level so unavailable products remain visible with an "Agotado" badge and a muted price (content stays indexed for search engines).
- Placeholder images live in `public/images/placeholders/`, one SVG per seeded category plus a generic fallback. Placeholders render through `next/image` with `unoptimized` and fixed aspect ratio, so `dangerouslyAllowSVG` stays disabled; real photos from Cloudinary are then served through the optimizer once uploaded.
- Store business contact details in `src/lib/site.ts` under a single `exampleBusinessDetails` constant. Content is deliberately fictional (address, phone, hours) until the real business data is provided; the footer marks it as provisional and the JSON-LD phase must consume the same constant so data stays consistent.
- `next.config.ts` allows remote images only from `res.cloudinary.com`. No other origin is trusted for `next/image`.

## 2026-09-29 - Product Interactions

Status: accepted

- Keep product pages statically prerendered during the interaction phase: rating summary and comments are read by Server Components at render time, while per-user state (own rating, liked comments, user id, admin flag) is fetched after mount by a single `getMyInteractionState` server action in the client `ProductInteractions` orchestrator.
- Session-sensitive UI never relies on hidden buttons alone. Every mutation runs through a server action that calls `requireUser()` and validates input with Zod server-side; the comment deletion path also re-checks ownership or the `ADMIN` role in the database layer (`deleteProductComment` throwing `ProductCommentForbiddenError`).
- Server Core keeps the business logic bankable: `src/lib/ratings.ts`, `src/lib/comments.ts`, and `src/lib/likes.ts` accept either a `PrismaClient` or a `Prisma.TransactionClient`, so callers can replay the exact flows without HTTP.
- Likes live in a `prisma.$transaction`: the `CommentLike` row and the increment/decrement of `Comment.likeCount` change together. A like can never drive the counter below zero (`Math.max(0, likeCount - 1)`); `CommentLike` rows cascade when their comment is deleted, so no explicit cleanup is needed.
- Comments are flattened into a serializable `ProductCommentDto` (server-formatted `createdAtLabel`, resolved author name) so the client can reuse it for both SSR rendering and optimistic insertions.
- Client state is derived at render time from the hydrated server snapshot instead of being copied into effects: rating selection, the "Inicia sesión" prompts, the comment form, and like toggles read `state` once `isHydrated` flips. Likes use per-comment local overrides (liked/count) computed against the hydrated baseline, giving instant optimistic feedback without `useOptimistic`.
- Logged-out users clicking a cup or a like are redirected to `/login?callbackUrl=/carta/<slug>`. `requireUser` gained an optional `returnTo` argument for this purpose.
- Rate-limit comments to 20 per IP and 10 per IP/email in 10 minutes, and likes to 40 per IP and 20 per IP/email in 15 minutes, reusing the in-memory store from the auth phase (single Railway instance only).
- Successful interactions call `revalidatePath("/carta/<slug>")` so the next visit recomputes aggregate rating, ordering by `likeCount`/`createdAt`, and the comment list through ISR.
- Tests build an empty throwaway SQLite database per run by executing the initial migration against a PrismaClient pointed at a temporary `file:` URL (no `node:sqlite` dependency), exercising validators, rating upserts, like toggles, comment ordering, ownership enforcement, and both rate-limit rules. Vitest gained a `vitest.config.ts` resolving the `@/*` path alias.
- Ratings intentionally have no rate limit: each user can vote once (composite primary key), so the risk per account is minimal compared to comments and likes.

## 2026-09-29 - Admin Management

Status: accepted

- Protect every `/admin/**` route through the proxy and the admin layout (`await requireAdmin()`); each admin server action calls `requireAdmin()` again and validates input with Zod server-side. Admin forms render as plain server-action forms using `useActionState` and the existing Base UI primitives instead of react-hook-form, keeping the Admin phase dependency-free.
- Add a new `ProductSlugRedirect` model (`slug` unique id pointing at a product). When the slug of a product changes, the previous slug is upserted in the same `$transaction` as the update, and `/carta/[slug]` issues a permanent 301 (`redirect(..., RedirectType.permanent)`) whenever the looked-up slug resolves through this table.
- Upload product images directly from the browser to Cloudinary using an unsigned-style upload whose `timestamp`/`folder`/`allowed_formats`/`max_bytes` parameters are signed server-side (`createProductImageUploadSignature`) and validated with `validateImageUploadFile` (JPG/PNG/WebP, ≤ 3 MB) on both client and Zod-checked on the upload path. Images live in folder `friends-coffee/products`; `next/image` keeps trusting only `res.cloudinary.com`.
- Deleting a Cloudinary asset is best-effort and never blocks an admin operation. `destroyCloudinaryImage` swallows errors and the product delete/update actions derive the public id from the stored URL (`getCloudinaryPublicId`).
- Admin categorías allow editing name, slug, and position; products carry `available`, price in cents (entered in euros and transformed by Zod), category, optional image, and an auto-generated slug when left blank (`slugify` normalizes accents).
- Deleting a category that still owns products fails with a friendly P2003-based message instead of cascading; users must move or delete its products first.
- Admin lists render as responsive cards (mobile-first) with two-step delete confirmation (a `ConfirmDeleteButton` that expands into "Sí, borrar / Cancelar" and calls `router.refresh()` after success); destructive actions are never single-tap.
- Every product or category mutation revalidates home and the whole `/carta` segment (`revalidatePath("/")` + `revalidatePath("/carta", "layout")`). The `createProductAction` redirects to the products list outside the try/catch so `NEXT_REDIRECT` is never swallowed.
- Cloudinary server actions degrade gracefully when the `CLOUDINARY_*` env vars are absent: the upload signature action returns an error message and the products CRUD still works without images.

## 2026-09-29 - FRIENDS Visual Theme

Status: accepted

- The visual theme was initially inspired only abstractly by the series' apartment set (purple door, yellow peephole frame, orange couch, cream walls, coffee-brown text), without using any logo, screenshots, official typography, imagery, or verbatim quotes. The copy stays original. That "no official material" constraint was later relaxed: see `2026-09-30 – Friends lettering`.
- Typography (initial): Google `Caveat Brush` (via `next/font/google`, `display: swap`) was the `--font-heading` token for titles and product names; the existing Geist Sans stays as the readable body font. Replaced later by the Friends lettering (see below).
- The palette lives as CSS custom properties in `:root` (`--door`, `--peephole`, `--sofa`, `--cream`, `--coffee`, `--caramel`) and is mapped through `@theme inline` to Tailwind color utilities (`text-coffee`, `border-peephole`, `via-peephole`, etc.). Semantic tokens were re-derived from that palette (background = cream, foreground = coffee, primary = door purple, accent = sofa orange, secondary = caramel) so every existing component re-themes consistently; dark-mode tokens keep the same hue story.
- Decorative frames, rounded surfaces and responsive containers use colocated Tailwind classes instead of custom global component utilities, keeping `globals.css` aligned with the shadcn structure.
- The menu hero retains the FRIENDS frame and couch artwork, while the footer uses the logo's red→blue→yellow accent strip as its recurring identity detail.
- Entrance animation is intentional and SEO-safe: `tw-animate-css` supplies `animate-in`, `fade-in` and `slide-in-from-bottom-4`, gated by `motion-safe`, so reduced-motion users receive immediately visible static content without custom keyframes.
- Rating cups, category pills, and "Disponible" callouts use the sofa/accent and peephole tokens instead of hardcoded amber shortcuts, keeping palette edits centralized in CSS variables.

## 2026-09-29 - Complete SEO (Phase 8)

Status: accepted

- Structured data: `src/lib/seo.ts` exports typed builders for `CafeOrCoffeeShop` (home, with NAP, `openingHoursSpecification`, `hasMenu`), `BreadcrumbList` (carta and product pages) and `Product` (offers with price in EUR decimal notation, `InStock`/`OutOfStock`). `aggregateRating` is emitted only when there is at least one real rating (`count > 0`); no rating or review is ever invented. Builders are covered by Vitest (`src/lib/seo.test.ts`).
- JSON-LD is rendered by `src/components/seo/json-ld.tsx`. It uses `dangerouslySetInnerHTML`(the only place in the codebase) because there is no other way to emit a raw `application/ld+json` node; the content is always our own `JSON.stringify` output with `<` escaped (`\u003c`), never user-controlled text, so the security rule for untrusted content keeps applying everywhere else.
- Open Graph images use `next/og` (bundled, no new dependency) with an explicit Node.js runtime - no edge runtime anywhere. Fonts in the images fall back to system stacks to avoid build-time network fetches. Both `opengraph-image.tsx` (default, brand panel) and `carta/[slug]/opengraph-image.tsx` (dynamic, with product image/name/price/rating summary) follow the file convention, so Next auto-wires og:image, twitter:image and `summary_large_image`.
- Favicon is an inline SVG (`src/app/icon.svg`) built from the same palette; `manifest.ts` and the `viewport` export set `theme-color` for light/dark (Meta theme-color + Web App Manifest).
- `sitemap.ts` lists `/`, `/carta` and available products with `lastModified`; `robots.ts` blocks `/admin`, `/api`, `/login` and `/registro` and references the sitemap. Login/registro and admin already carried `noindex, nofollow` in their layouts.
- NAP in the footer and in JSON-LD come from the same `site.ts` source of truth; footer displays address, telephone and opening hours consistently.

## 2026-09-30 - Quality and Deploy (Phase 9)

Status: accepted

- Backups: `pnpm db:backup` (`scripts/backup.ts`) runs `VACUUM INTO` through the existing Prisma client to produce a consistent snapshot under `backups/` even while the app writes, then optionally uploads it as a Cloudinary **raw** resource (`friends-coffee/backups`) when `CLOUDINARY_*` are set. No sqlite3/CLI dependency is added; the script resolves `DATABASE_URL` relative paths the same way Prisma does (against the schema directory) so `file:./dev.db` maps to `prisma/dev.db`.
- Restore: `pnpm db:restore <snapshot>` (`scripts/restore.ts`) validates the SQLite file magic header before copying, keeps a `.pre-restore-<timestamp>` safety copy of the current database, and requires the app to be stopped (SQLite single instance). It does not run migrations implicitly.
- Scripts run via `tsx` and load `.env` with `dotenv` (both already in the dependency set); `tsx` does not resolve the `@/` alias, so scripts import `../src/lib/prisma` relatively.
- E2E with Playwright is intentionally **not** added: optional per AGENTS, the interaction logic (likes/ratings) is already covered by isolated Vitest tests, and a full browser suite would add significant toolchain weight. Documented as a future option in README.
- Documentation: `README.md` (quickstart, scripts, environment, SEO, quality) plus `docs/deploy.md` (Railway volume in `/data`, migrations in the start command, one replica), `docs/cloudflare.md` (DNS proxy, SSL Full strict, no-cache exclusions, no horizontal scaling) and `docs/backup.md` (VACUUM INTO rationale, scheduling options, restore procedure). All user-facing docs are in Spanish.

## 2026-11-15 - Automated Railway deployment

Status: accepted

- Build and run the application from a checked-in, multi-stage
  `node:24-bookworm-slim` Dockerfile. Debian/glibc avoids unnecessary Prisma and
  Sharp compatibility risk, while the final process remains the required
  `next start` Node server.
- Load Geist Sans and Mono from the official self-hosted `geist@1.9.2` package
  instead of `next/font/google`. This preserves the same CSS variables and
  typography while removing an external Google Fonts request that could make
  Docker builds fail nondeterministically.
- Railway does not mount `/data` while building. The builder therefore creates
  a disposable `prisma/build.db`, applies the committed migrations, seeds only
  the default catalog, and uses it for Next.js prerendering. It receives a
  deliberately fake Better Auth build secret and only public URL build
  arguments. The database is removed before the runtime image is assembled;
  the persistent `/data/app.db` is still migrated and seeded only by the
  container start command.
- The production start command invokes the checked-in image's local Prisma and
  Next binaries directly instead of running through pnpm. Runtime startup must
  never resolve or install dependencies. The same command is declared in the
  Dockerfile and Railway IaC so a stale dashboard override cannot reintroduce
  package installation.
- Manage the Railway project through the GA TypeScript IaC DSL in
  `.railway/railway.ts`, pinned to `railway@3.17.0`. It adopts the existing
  `friends-coffee` service by name, owns one 512 MB volume mounted at `/data`,
  and keeps exactly one replica colocated in US East. Matching the existing
  resource name prevents a destructive service replacement. Generated Railway
  domains stay platform-managed.
- Keep Railway-held credentials as `preserve()` values. IaC manages
  `DATABASE_URL` and derives Better Auth/SEO public URLs from
  `RAILWAY_PUBLIC_DOMAIN`; no secret or generated domain is committed.
- GitHub Actions runs formatting, lint, type-checking, Vitest, a real Docker
  build, and a container smoke test that migrates an ephemeral SQLite database
  and verifies `/api/health`. The GitHub source has `checkSuites` enabled, so
  autodeploy waits for CI. A separate official
  `railwayapp/config` workflow pins an IaC plan to each pull request and
  applies that reviewed plan only after merge. The action revision is pinned
  to the official commit that supports pnpm lockfiles, and both jobs pin
  Railway CLI `5.74.0` so plan and apply cannot drift between CLI releases.
- `/api/health` is an uncached Node.js Route Handler that runs `SELECT 1`
  through the initialized Prisma singleton. It returns only a sanitized
  `200`/`503` response; Railway uses it as deployment readiness, not continuous
  monitoring.
- A volume prevents overlapping deployments, so a short redeploy downtime is
  an accepted SQLite tradeoff even with the healthcheck. Horizontal scaling
  remains prohibited.

## 2026-09-30 - Friends lettering

Status: accepted

- With the AGENTS "no official material" rule removed, the project adopts `GABRWFFR.TTF`, the free fan reproduction of the FRIENDS lettering ("Gabriel Weiss' FRIENDS"), as its display typeface. It is not the original logo font file — a deliberate product decision by the owner who confirmed there is no copyright concern.
- The font is self-hosted with `next/font/local` from `src/app/fonts/GABRWFFR.TTF` (`--font-friends` → `--font-heading` via the `@theme inline` token), replacing Caveat Brush; Geist Sans/Mono keep body and code, and `display: swap` preserves the CLS budget.
- Glyph remap: the original file had no Unicode cmap entry for `í ì î ï Í Ì Î Ï ñ Ñ` (present in Spanish headings like "Categorías" / "Para empezar el día"). Those glyphs do not exist in the face, so a one-off `fonteditor-core` build (installed outside the repo, not a dependency) aliases those codepoints to the nearest base letters (`i`/`n`/`I`/`N`), losing the diacritic but avoiding mixed-font fallback. Coverage re-verified against the written cmap tables.
- A `FriendsWordmark` component renders the brand name with per-letter colors cycling the palette (door purple, sofa orange, coffee, caramel). Letters are real text spans (accessible, no `aria-hidden`), it is fully static so `prefers-reduced-motion` is respected, and it has no client dependency so it also renders inside `next/og`.
- Open Graph images (default and per product) embed the remapped TTF with `readFileSync` (`src/lib/friends-font.ts`, Node runtime) and render brand/product names in the lettering; the rest of the OG copy stays on the system stack.

## 2026-09-30 - Public mobile-first redesign

Status: accepted

- Use `docs/references/example_app.png` as structural inspiration only: compact mobile hierarchy, large rounded surfaces, prominent imagery and a persistent bottom navigation. The screenshot is not rendered, cropped or shipped as page content, and the implementation keeps the existing FRIENDS palette, lettering and original copy.
- Apply the new shell only to public and authentication routes. Route and component-level Tailwind utilities keep those styles local without changing the global Base UI cards, forms or admin screens.
- Keep public catalog pages as Server Components and preserve their ISR, metadata and structured data. Only route-aware navigation and product interactions cross a client boundary; no public shell component reads the session.
- Replace the mobile drawer with a three-destination bottom navigation (`Inicio`, `Carta`, `Cuenta`) that respects the device safe area. Desktop keeps a compact sticky header. Both expose real destinations only; no search, cart, quantity or ordering controls are invented from the visual reference.
- Add `/cuenta` as a protected, dynamic page using `requireUser("/cuenta")`. It is excluded from robots and offers profile context, logout and an admin shortcut only when the persisted role is `ADMIN`.
- Authentication and 404 pages use standalone split layouts with the existing `CouchScene`, so their visual context does not require the public header or footer. Form behavior, validation, callback URLs and server actions remain unchanged.
- Keep touch targets at least 44 pixels, visible keyboard focus, semantic headings and text-based comments. Product and category placeholders are local SVGs recolored with the same centralized palette; unavailable products remain visible and indexable.

## 2026-09-30 - Menu as canonical entry point

Status: accepted

- Remove the standalone home page and make `/menu` the canonical public entry point. `/` permanently redirects to `/menu`; the former `/carta/:path*` URLs permanently redirect to `/menu/:path*` so bookmarks and indexed product links remain valid.
- Move the catalog and product route tree to `app/(public)/menu`. Canonicals, Open Graph product URLs, schema.org offers, interaction callbacks, admin links and cache revalidation all use `/menu` directly instead of relying on redirects.
- The menu page now owns the `CafeOrCoffeeShop` JSON-LD previously rendered by home. The sitemap lists only canonical `/menu` URLs and omits redirecting `/` and `/carta` entries.
- Remove the mobile bottom navigation and its safe-area padding. On mobile, the compact header exposes `Cuenta` where the location label previously appeared; the brand link opens `/menu`. Desktop navigation contains only `Menú` and `Cuenta`.
- Authentication, logout, unauthorized-admin fallback and the web app manifest use `/menu` as their safe default destination. The home-only featured-products query is removed rather than retained as dead code.

## 2026-10-01 - Cuban peso pricing

Status: accepted

- The menu reflects real prices in Cuban pesos (CUP). Prices are stored as the integer amount in pesos, exactly as they appear on the menu (`170` pesos = `price 170`, rendered `$ 170`); no cents multiplier or conversion is applied.
- `formatPrice` renders the stored integer as `$ ` followed by the number without thousands separators. Pricing is open-ended (no upper limit) and must be a whole non-negative number.
- Admin forms label the price as "CUP" (`priceCup`), schemas validate it as a non-negative integer, and JSON-LD offers use `priceCurrency: "CUP"` with the `CafeOrCoffeeShop` `priceRange` in pesos.

## 2026-10-02 - Product detail interactions and desktop width

Status: accepted

- Ratings use five stars rather than coffee-cup icons. The controls remain keyboard accessible and expose the selected value with `aria-pressed`.
- The compact product-detail composition remains the visual source of truth: image, name, price and engagement metrics, stars, description and comments. Rating and comment functionality is integrated into that flow instead of introducing separate raised panels.
- On desktop, product image and information render in two columns inside a centered `max-w-5xl` container. The menu remains centered at `max-w-6xl`; neither public view spans the full viewport width.

## 2026-10-03 - Migration from Auth.js to Better Auth

Status: accepted (supersedes "2026-09-29 - Authentication and Authorization" where they conflict)

- Replace Auth.js 5.0.0-beta.32 with Better Auth. The project rule is now to use **Better Auth's documented defaults**; any deviation must be justified here. Auth.js, `@auth/prisma-adapter` and `bcrypt` are removed.
- **Password hashing and password length rules follow Better Auth's defaults.** Better Auth stores credentials in `Account` with `providerId: "credential"`, not in a column on `User`. No custom `emailAndPassword.password`, `minPasswordLength` or `maxPasswordLength` option is configured. The migration deliberately resets existing Auth.js users and interactions, so the previous bcrypt hashes are not migrated and the obsolete 72-byte bcrypt restriction is removed from the application validator. A consistent backup is mandatory before production deploy; catalog data is preserved.
- **The `admin` plugin is not used.** The admin area manages the catalog and comments, not users. That plugin would force lowercase `admin`/`user` role values and add `banned`, `banReason` and `banExpires` columns. `role` stays an `additionalFields` entry of type string with `defaultValue: "USER"` and `input: false`, validated authoritatively by `userRoleSchema` because SQLite cannot constrain the value. No client can ever write it.
- **Sessions use Better Auth's database-backed defaults**, including the default seven-day expiration and disabled cookie cache. No JWT-session compatibility layer or custom session duration is retained.
- **Account linking uses Better Auth's default policy.** The migration intentionally removes Auth.js-specific `OAuthAccountNotLinked` behaviour instead of carrying a compatibility override into the new authentication system.
- **Email verification and password recovery stay off.** There is no SMTP provider in the stack, so `requireEmailVerification` and `sendResetPassword` are not configured. The `Verification` table is nevertheless required because Better Auth stores the OAuth `state` there.
- **Rate limiting uses Better Auth's built-in limiter for login and registration.** Documented limitation: `/docs/concepts/rate-limit` states that `auth.api.*` calls made from the server bypass rate limiting, so the rate limits only protect the HTTP route `/api/auth/*` and not our own login and registration Server Actions. Accepted because the project targets a single Railway instance and the alternative is duplicating the library's limiter. `src/lib/rate-limit.ts` is kept only for comments and likes, which have no library equivalent. `advanced.ipAddress.ipAddressHeaders` points at `cf-connecting-ip` so the limiter sees the real client IP behind Cloudflare.
- **`nextCookies()` is the last plugin** in the configuration, as the Next.js integration requires, so Server Actions that call `auth.api.signInEmail`, `auth.api.signUpEmail` or `auth.api.signOut` can persist the session cookie.
- **`proxy.ts` uses `getSessionCookie`** from `better-auth/cookies`. This is a cookie-presence check only and is explicitly documented as insecure; every admin layout, page and action re-checks the persisted role. No database call is made from the proxy.
- **The Google button and its separator stay visible but disabled when credentials are missing.** This preserves the existing interface. A single credential without the other still fails fast at startup.
- **Environment variables follow Better Auth's contract:** `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. This renames `AUTH_SECRET`, `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`, so the Railway variables must be updated in the same deployment. `NEXT_PUBLIC_SITE_URL` is unrelated to auth and stays, it feeds `metadataBase`.
- **No `authClient` instance is created.** Every auth mutation is a Server Action, and an unused client bundle would be dead code. The OAuth redirect URI is unchanged at `/api/auth/callback/google`, so the Google Cloud credentials need no change.
- **All existing sessions are invalidated** by the migration because the cookie name and format change. This is documented in `README.md`.
- Contradictions found against the official documentation while planning: the Prisma adapter requires `@better-auth/prisma-adapter` in addition to `better-auth`, and the CLI is documented as `pnpm dlx auth@latest generate`, not `npx @better-auth/cli@latest generate`. The Prisma adapter is available from `better-auth/adapters/prisma`. Because the project is on Prisma 6.19.3, no driver adapter is required.

## 2026-10-03 - Mobile-first responsive UI

Status: accepted

- Evolve the existing FRIENDS design in focused phases instead of replacing it. The acceptance widths are 360, 768, 1024 and 1440 pixels, with 320 pixels and mobile landscape used as stress cases. Existing colors, fonts and Server Component boundaries stay unchanged.
- Shared page gutters start at 16 pixels, grow to 24 and 32 pixels, and respect each page's existing maximum width. Interactive controls target at least 44 pixels; form inputs target 48 pixels and retain a 16-pixel mobile font size to prevent iOS zoom.
- Keep the complete yellow frame visible around authentication at every viewport, as explicitly chosen by the owner. The frame is content-driven rather than locked to an aspect ratio or viewport height, so validation errors, registration fields and the software keyboard extend the document and use normal page scrolling instead of clipping content.
- The future mobile admin navigation uses one horizontally scrollable row of tabs rather than a disclosure menu. This keeps all four destinations visible with no additional client state.
- Do not add a responsive UI dependency. Tailwind CSS, shared CSS variables and the existing component primitives are sufficient.

## 2026-10-05 - FRIENDS logo accent colors

Status: accepted

- The exact red (`#E91E23`), blue (`#02B2E7`) and yellow (`#FABC16`) from `public/images/friends_logo.svg` are exposed as stable CSS and Tailwind tokens: `friends-red`, `friends-blue` and `friends-yellow`.
- These colors are brand accents rather than semantic text colors because blue and yellow do not provide sufficient body-text contrast on the cream background. The footer strip uses all three decoratively; the existing light and dark semantic palettes remain unchanged.

## 2026-12-08 - Admin management from the public menu

Status: superseded by "2026-12-24 - Dedicated administration panel"

- Admins land on `/menu` after login and registration. The special-case redirect
  to `/admin` is removed; `getSafeCallbackUrl` still validates the destination
  and defaults to `/menu`. `/admin` remains available from `/cuenta` and by URL.
- The menu exposes admin-only actions without making the public page dynamic.
  `/menu` keeps its ISR boundary (`revalidate = 300`); reading the session with
  `getCurrentUser()`/cookies would opt the whole route out of static rendering.
  Instead, `src/lib/auth-client.ts` creates a Better Auth React client and the
  admin controls render only when `useSession()` resolves `role === "ADMIN"`.
  Visitors and crawlers receive the same static HTML; the admin toolbar appears
  after hydration.
- Create and edit forms stay in `/admin`; the menu only links to them. Product
  and category mutations now redirect back to `/menu` so the menu remains the
  management hub.
- Single and bulk deletions share one confirmation surface fixed at the bottom
  of the menu (`AdminSelectionBar`). Selection mode is opt-in, so the default
  menu stays clean. Bulk product deletion removes Cloudinary images best-effort;
  bulk category deletion skips categories that still own products and reports
  them by name instead of failing the whole operation.
- Every mutation still calls `requireAdmin()` and validates input with Zod on
  the server. Hiding or showing controls is not treated as authorization.

## 2026-12-24 - Login Card

- Keep the purple login card with cream text and fields. Use a yellow primary action and a cream outline for the Google alternative. Keep the Friends lettering for the logo and heading and use Geist for the form controls. On desktop, center the logo in the frame opening; on mobile, place it above the form.
- Keep email/password and Google in separate forms so OAuth can start without credential-field validation.

## 2026-12-24 - Shared Visual Hierarchy

- Share the cream field styles, outlined Google action, and visible keyboard focus between login and registration.
- Use purple for brand surfaces, neutral backgrounds for content and general form fields, and yellow for the main action within a section. Keep secondary actions outlined and destructive actions red. Keep Friends lettering for branding and headings and Geist for controls.
- Keep the menu's category navigation as fragment links. Mark the selected fragment with `aria-current="location"` and an underline so the active state does not rely on color.

## 2026-12-24 - Dedicated administration panel

- Keep `/menu` static with its five-minute revalidation interval. The public header fetches the current role from a separate private, uncached endpoint and shows a link to `/admin` only to administrators. Email and Google sign-in always land on `/menu`; email registration still supports a validated return URL.
- Reuse the public header in the admin layout, with the role already verified on the server. Signed-in users open a logout-only account popover; the legacy `/cuenta` URL temporarily redirects to `/menu`.
- Unauthenticated admin requests go to `/login` without a return URL. Product links may still carry a return URL for the email registration flow. The shared header owns the dashboard's return-to-menu and sign-out controls.
- Keep product and category creation, editing, and single and bulk deletion in `/admin`. Return to the relevant list after saving, show confirmation there, and invalidate the public menu, product pages, and sitemap.
- Use a separate server-authorized moderation action in `/admin/comentarios`. The public removal action only lets users delete their own comments, including when the author is an admin.

## 2026-12-24 - Catalog management tables

- Use shadcn's Base UI table primitives with TanStack Table for the admin catalog. Pagination, filtering, and sorting run on the client over the lightweight lists loaded by the protected pages; mutations continue to use the existing Server Actions.
- The header checkbox selects the current page. Preserve selection by item ID across pages and filters, and explicitly show how many selections fall outside the active filter before a bulk deletion.
- Product and category editing use the dedicated full forms. The catalog tables expose three visible row actions: edit, view on the public menu, and delete with confirmation.
- Use shadcn Base UI toasts for sign-out and for successful admin saves and deletions, with a progress toast for bulk deletion. Keep actionable errors and partial deletion details in context. Consume save and sign-out notices once from the destination URL so reloading does not replay them.
