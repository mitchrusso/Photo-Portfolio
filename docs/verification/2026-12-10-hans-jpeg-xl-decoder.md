# Hans JPEG XL decoder verification

- Incident/report: `cmxi04q1f000008jsri84co0p`; subscriber reply Gmail message `1a261cdfe7f0c19c`
- Date: 2026-12-10
- Exact symptom: Hans-Dieter's Lightroom-exported `20261011_Z523298-Bearbeitet.jxl` is rejected before upload with “The JPEG XL file could not be decoded,” although the file is valid and opens in his local image applications.
- Real input evidence: Gmail attachment size 6,181,683 bytes; SHA-256 `c754ed762302e7cbb855d582ccca3fa4c2fa1c0abdf16054fb593d6225ae2823`; ISO BMFF JPEG XL container with two `jxlp` codestream fragments; decoded locally through the installed `@jsquash/jxl` codec to 4,803 × 3,602 pixels.
- Production baseline: commit `b1f4948`; deployment `dpl_ADY117UEFJ4SnTv5naUuetduVp8r` READY and aliased to `photoview.io`.
- Root cause boundary: the image and decoder are compatible, but the browser path lets the bundler choose the decoder WASM URL. The production failure is therefore in codec initialization/asset delivery, before the original or its display copy is uploaded.
- Affected flow: dashboard file picker -> `uploadPhotoFromClient` -> `createJpegXlPreview` -> jSquash WASM decoder -> WebP display copy -> signed preview/original uploads -> upload finalization -> Photo/Gallery records.
- Protected state: Hans's existing originals, display copies, portfolios, ordering, captions, storage accounting, billing/authentication, and prior support sent history. The failing attempt must not create a Photo record or retain either signed-upload object.
- External systems: Gmail support intake, production Postgres, R2 object storage, Vercel deployment/CDN, authenticated PhotoView support outbox.

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported path | Hans's 6,181,683-byte fragmented-container JXL | browser decoder and preview creation | Production subscriber error; decoder succeeds only when manually initialized with its WASM | Decode 4,803 × 3,602 and create a WebP preview | Chrome browser replay passed: 2,010,598-byte WebP, 2,400 × 1,800 | Pending | Local HTTP requests for sample, public WASM, and bundle all returned 200 | No customer content mutation during isolated replay | Local pass |
| Concurrent selection | Two callers initialize before codec is ready | decoder loader | New behavioral regression failed before implementation because the loader export did not exist | Fetch and initialize codec once; both callers receive the decoder | Behavioral regression passed with one fetch and one initialization | Pending | N/A | No upload calls in loader test | Local pass |
| Failed/slow codec fetch | First public-codec response fails, then retry | decoder loader | Bundler-selected asset failure becomes generic image error | Explain codec failure and permit same-page retry | Behavioral regression passed: 503 is surfaced as codec failure and the next call succeeds | Pending | Pending | No upload or durable write | Local pass |
| Invalid JXL | Wrong/corrupt bytes | decoder | Existing generic decoder error | Continue to reject before upload | Existing invalid-image branch is unchanged; full suite passed | Pending | N/A | Cleanup path unchanged | Local pass |
| Alternate JXL container | Raw codestream and fragmented ISO BMFF container | decoder | Installed codec decoded both forms in an isolated Node/WASM replay | Preserve both accepted forms | Both forms decode to 4,803 × 3,602; browser replay used the original fragmented container | Pending | N/A | Upload validation unchanged | Local pass |
| Standard image/PSD | Non-JXL upload | format routing | Does not enter JXL decoder path | Behavior unchanged | Full suite and upload regressions passed | Pending | N/A | Existing upload paths unchanged | Local pass |
| Production alias/cache | `https://photoview.io/codecs/jpeg-xl/jxl_dec.wasm` | Vercel public asset/CDN | Stable public asset absent | 200, bytes matching pinned package codec | Public file SHA-256 matches package: `165bde0f48f3bdc39c7806365db5bb3b777df67fefff48050841fb4430062433` | Pending | Pending | No database mutation | Open |

Local gate: behavioral regression failed before and passed after implementation; the exact customer file produced a 2,400 × 1,800 WebP in Chrome; 706 Node tests plus 7 TSX tests passed; TypeScript, changed-file ESLint, `git diff --check`, and the 201-page Webpack production build passed. The local Turbopack build remains blocked because its CSS worker cannot bind an internal sandbox port; the production Vercel Turbopack build is the required external build proof.

Completion classification: correction implemented locally; deployment, production codec/browser verification, support delivery, and protected-state reconciliation remain pending.
