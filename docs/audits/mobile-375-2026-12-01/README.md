# PhotoView public-site mobile and trust-link audit — 2026-12-01

## Scope

- Local PhotoView build at an exact 375 × 812 CSS-pixel viewport.
- Homepage hero and primary trial action.
- Pricing hero, trial action, and vertical plan flow.
- About-page founder signature and shared site footer.

## Findings and accepted evidence

1. **Homepage first screen — healthy after correction**
   - The serious-photographer audience remains above the fold.
   - The headline wraps without clipping or horizontal overflow.
   - The primary `Build your portfolio` action is fully visible in the first 812px screen.
   - The mobile header actions are 44px tall.
   - Evidence: `01-homepage-375x812.png`.

2. **Pricing first screen — healthy after correction**
   - The hero headline and plan summary wrap cleanly.
   - A dedicated `Start your free trial` action is fully visible in the first 812px screen.
   - The mobile header actions are 44px tall.
   - Evidence: `02-pricing-hero-375x812.png`.

3. **Pricing tiers — healthy**
   - The plans render as one vertical column at 375px.
   - The captured transition from Starter to Growth confirms that adjacent cards do not overlap or form a compressed horizontal grid.
   - The source and accessibility tree confirmed all five tiers in order: Starter, Growth, Studio, Premier, and Custom.
   - Evidence: `03-pricing-plans-stacked-375x812.png`.

4. **About-page founder verification — healthy**
   - A 44px LinkedIn icon link sits beside the founder signature.
   - Its accessible label is `Mitch Russo on LinkedIn`.
   - Evidence: `04-about-founder-link-375x812.png`.

5. **Footer founder verification — healthy**
   - The same 44px LinkedIn link is visible beside `Founded by Mitch Russo`.
   - Evidence: `05-footer-founder-link-375x812.png`.

## Cookie-dialog check

The mobile dialog was reduced to a compact two-button layout with 44px controls. The audit browser advertised Global Privacy Control, so PhotoView correctly treated optional tracking as denied and did not show the consent dialog in the captured state. The dialog's visible open state therefore could not be captured in this run. Its responsive classes and control sizes are covered by the source regression test.

## Evidence limits

- The screenshots confirm visible reflow, target sizing, hierarchy, and lack of horizontal overflow in the captured states. They do not establish full WCAG conformance, screen-reader behavior, or every keyboard interaction.
- Development-only console output visible beside the emulated viewport includes Chrome-extension CSP errors, a blocked local development font request on `127.0.0.1`, and local hot-reload WebSocket messages. These were not visible inside the tested page viewport and are not production-page findings.
- No active official X profile was established from the project sources, so only the verified LinkedIn profile was added.
