# Catherine dashboard shortcut obstruction verification

- Request: `cmxy88y5n000008l43ttwhggy`
- Approved: 2026-12-22
- Account/workspace: Catherine Spangler / `catherine-spangler-photography`
- Reported route: `https://photoview.io/dashboard`, Portfolio settings
- Reported outcome: the two fixed subscriber shortcuts must stop covering the lower dashboard and making the final controls difficult to reach.
- Attachment evidence: `photoview-screenshot.jpg`, SHA-256 `98d6e19f0489d3f2fd9908f1957c9e36b0734ed32673e971db6c641e63eec989`.
- Baseline: `2cb4743faea03cf4d88eba0982ce7255107f5904` (`origin/main`).

## Verification contract

The fixed shortcuts are mounted globally by `SubscriberFeedback`. Earlier protection only moved or hid them for the Website panel and an expanded portfolio menu. Catherine reproduced the same obstruction on the Portfolio settings panel, disproving that panel-specific verification boundary.

The complete correction will replace the two always-expanded fixed controls with one compact shortcut launcher. The launcher opens both existing actions on demand and the tray can be minimized explicitly or by moving the pointer away. Each dashboard load starts safely collapsed so a stale preference cannot recreate the obstruction. Feedback capture will continue to omit the shortcuts from screenshots.

Protected state: Catherine's workspace, website, two galleries, 75 photos, subscription, original report, approval, attachment, acknowledgment receipt, and all unrelated support records. No customer content, billing, publishing, or configuration state may change during implementation or production verification.

Pre-change protected hashes:

- Workspace: `0ff0d18a07b0f3d4d1c4fa91a6339f8bc63f7c2ad4da613889a866603467ea1e`
- Website: `560aeaeca90aeab53333c2f8f7e134a5471fbf1484a48bfc01fa9d70d76a8802`
- Galleries: `b66ca104b65630c07f5aaf8fd5eaa47d0d93e3e805b9b90c967b799850859d08`
- Photos: `becb5f875c1f12382a0248ebd1dfcf7398404dcb49ce44c507d0eb952c09ca6e`
- Subscription: `3f413e0df07466e31133dab00132ac9e55d929c5a6d7cba23b269fe0cb1b3c22`
- Support acknowledgment: `235112f4c597c5de6a72d74e91e003170a202ce4392c6ca97c2d6a7044a7391f`

## Scenario matrix

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported path | Catherine's desktop dashboard, Portfolio settings | Global subscriber shortcuts | Two fixed 208px-wide buttons occupy the lower-left dashboard; screenshot and source confirm always-expanded controls | A single compact launcher occupies minimal space until intentionally opened | Authenticated dev dashboard rendered a 44px launcher at 16px from the lower-left; no expanded actions were present | Pending | N/A | No customer state written | Local pass |
| Explicit access | Collapsed launcher | Shortcut tray | Both actions are always expanded | Opening the launcher exposes Earn more storage and Bug/Feature Request | Keyboard activation exposed both actions and the explicit Minimize control; component regression passed | Pending | N/A | No customer state written | Local pass |
| Auto-clear workspace | Expanded tray, pointer leaves | Shortcut tray | No collapse behavior | Tray collapses without changing customer data | Component regression invoked `onMouseLeave` and confirmed the controlled state returned to collapsed | Pending | N/A | No customer state written | Local pass |
| Reload/stale page | Reload or navigate after expanding | Dashboard mount | Two fixed buttons always return expanded | Every fresh dashboard mount starts safely collapsed | Browser reload returned to the compact launcher; state is intentionally not persisted | Pending | N/A | No customer state written | Local pass |
| Alternate dashboard panels | Library, Website, Portfolio, Account/settings routes | Global shortcut mount and panel-specific CSS | Website-only relocation does not cover Portfolio settings | Compact launcher stays available without a large fixed obstruction | Source regression covers dashboard mounting and right-side relocation for Website/expanded Portfolio menu | Pending | N/A | No customer state written | Local pass |
| Screenshot capture | Feedback screenshot in progress | `data-feedback-capture-hide` | Existing buttons are hidden | Launcher/tray remains omitted from captured screenshots | Launcher and tray wrapper retain `data-feedback-capture-hide`; full regression suite passed | Pending | N/A | No customer state written | Local pass |
| Mobile/narrow viewport | Narrow in-app browser viewport | Shortcut tray | Two fixed buttons reserve most lower-left width | Compact launcher fits; expanded tray stays within viewport and remains closable | 44px launcher and 208px expanded tray rendered within the viewport; both actions and Minimize remained reachable | Pending | N/A | No customer state written | Local pass |
| Production alias/cache | `photoview.io/dashboard` | Vercel production | Baseline serves previous fixed buttons | Production alias serves exact repair commit and authenticated UI shows compact launcher | Pending | Pending | N/A | Pending | Open |

## Completion evidence

- Root cause: panel-specific CSS treated Website and the expanded Portfolio menu as the only obstruction cases, while the two global shortcuts stayed permanently expanded on Catherine's Portfolio settings screen.
- Behavioral regression: the new component test failed before implementation because the compact tray component did not exist; after implementation it passes and proves collapsed-by-default, deliberate expansion, both retained actions, feedback invocation, and pointer-leave collapse.
- Focused/full checks: `npm test` passed 805 core tests and 16 React rendering tests; `npx tsc --noEmit` passed; changed-file ESLint passed with zero findings; full ESLint passed with four unrelated pre-existing warnings; `next build --webpack` completed an optimized production build. The default Turbopack build was blocked by its local helper socket in this restricted environment, not by an application compilation error.
- Local UI: authenticated dev dashboard verified the 44px collapsed launcher, explicit expansion, retained referral and feedback actions, explicit Minimize control, responsive bounds, and reload-to-collapsed behavior.
- Deployment identity and aliases: pending.
- Authenticated production verification: pending.
- Subscriber completion delivery: pending.
- Final classification: open.
