# Contact body line-break verification

Subscriber feedback report: `cmxqzb5sm000308l4gtu45kgb`

## Reproduction

The report attachment shows saved blank lines in the Contact page Body editor while the adjacent rendered Contact section collapses the text into one paragraph. The Contact rendering paths did not apply the whitespace-preservation rule already used by other multiline website bodies.

The regression tests were added before the implementation change and failed in all three affected readers:

- desktop builder canvas
- mobile builder canvas
- published website renderer

## Repair

The Contact body now uses `white-space: pre-wrap` in both the website builder canvas and the shared draft/published renderer. React continues to escape subscriber-entered markup as plain text, and the saved body visibility setting still hides the text.

## Verification

- Focused regression tests: 16 passed.
- Complete automated suite: 786 passed.
- TypeScript: passed after generating the pinned Prisma client.
- ESLint: 0 errors, 4 pre-existing warnings.
- Production build: passed, including TypeScript and all 204 static pages.
- Diff whitespace check: passed.

Production and subscriber-notification evidence is recorded by the support monitor only after the exact release commit is deployed and the live Contact path is verified.
