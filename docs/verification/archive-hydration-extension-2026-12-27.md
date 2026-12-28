# Archive hydration extension verification — 2026-12-27

## Reported failure

- Route: `http://localhost:3012/archive-preview`
- Browser: Chrome with the installed security extension that injects `data-mbtss-nonce` on the document root
- Symptom: React/Next.js reported a server/client hydration attribute mismatch at `src/app/layout.tsx`.
- Protected state: no subscriber, Archive, billing, storage, authentication, or production data may change.

## Root cause and correction

The browser extension adds a private nonce attribute to `<html>` before React hydrates. The server cannot know that random extension value. `suppressHydrationWarning` was already scoped to `<body>` and therefore did not cover the direct `<html>` attribute mismatch. The correction adds the same root-only safeguard to `<html>`; it does not suppress mismatches in descendant PhotoView components.

## Evidence

- Pre-change fresh Chrome load: Next dev server captured the hydration mismatch containing `data-mbtss-nonce`.
- TypeScript: passed.
- Changed-file ESLint: passed.
- Production build: passed with Next.js 16.5.2 using webpack. The initial Turbopack attempt was blocked by the sandbox from binding its internal port and was not counted as a product failure.
- Post-change fresh Chrome reload: `data-mbtss-nonce` remained present on `document.documentElement`, proving the extension still injected it.
- Post-change browser console: zero warning/error entries and zero hydration messages.
- Page remained usable and the Archive preview content rendered.

## Publication status

The correction is committed to the private Archive preview branch. Production publication and authenticated production verification were not requested and remain pending.
