# PhotoView Archival Storage — Review-First Build Plan

**Status:** STANDARD ARCHIVE PHASE 1, WEB CONTROL PLANE, AND PAIRED-DESKTOP REFERENCE AGENT IMPLEMENTED LOCALLY; SIGNED DESKTOP PACKAGING AND MOBILE CLIENT REMAIN PILOT GATES
**Pricing status:** Standard Archive uses the subscriber's existing plan allowance with a one-time $19.97 setup fee; Premier waives that fee. Stripe activation remains disabled and no Premier price change is authorized.
**Purpose:** Define the customer workflow, protection model, delivery phases, and economic guardrails for Standard Archive now and optional Archive Protect later.

## 1. Product outcome

PhotoView Archival Storage gives a photographer a private, verified, recoverable copy of the source files behind their work. It is deliberately separate from PhotoView's public-facing Library and portfolios.

A subscriber should be able to:

1. Choose folders, drives, memory-card imports, phone media, or individual files to protect.
2. Let PhotoView copy new and changed files automatically without deleting or reorganizing the source.
3. See exactly what is archived, where it came from, how much space it uses, and whether each file passed integrity verification.
4. Recover one file, a selection, a folder, a drive, or an entire device to its original location or a new location.
5. Trust that PhotoView will not call a file available until its size and SHA-256 fingerprint have been verified.

## 2. Confirmed product decisions

- **Two distinct pathways:**
  - **Finished Work / Library:** edited files used in portfolios, websites, blogs, trip reports, social posts, and downloads.
  - **Archive:** private source files and masters preserved for backup and recovery; never published automatically.
- Archive upload is available from selected files, folders, drives, and supported phones/devices.
- Desktop folder protection is **one-way from the subscriber's source to PhotoView**. PhotoView does not continuously sync cloud deletions or changes back to the source.
- Recovery can target the original location or a new destination.
- **Non-destructive recovery is the default.** Existing local files are never overwritten silently.
- A destructive/overwrite recovery is available only after a preflight report and explicit confirmation.
- Each subscriber gets an Archive Dashboard with file, source, device, health, usage, and recovery statistics.
- The archive must support camera RAW files and TIFF masters. The final supported-file policy must also preserve the companion files needed to make a photographic archive useful.
- Standard Archive has a one-time $19.97 provisioning fee, waived for Premier and eligible promotions. It has no separate recurring Archive, per-file, or restore fee; retained Archive bytes consume the subscriber's existing PhotoView plan allowance.
- **Standard Archive uses one logical cloud copy with provider-managed redundancy, SHA-256 integrity verification, and 30-day deleted-file recovery.**
- **Archive Protect is a future premium option** for an independently managed second copy and longer recovery. It is not part of Standard Archive or the pilot.

## 3. What Archival Storage is not

- It is not another portfolio or gallery.
- It is not a two-way Dropbox-style synchronization service.
- It is not an editing environment.
- It does not automatically move archived originals into the Library.
- It does not silently delete cloud files when a local file disappears.
- It is not marketed as an independently managed off-site backup; Standard Archive is one logical cloud copy.
- It does not call a file available when upload or integrity verification is incomplete.
- It does not treat a second bucket in the same account as an independent disaster-recovery copy.

## 4. Complete customer workflows

### 4.1 Manual archive upload

1. Subscriber opens **Archive** separately from **Library**.
2. Subscriber selects files or folders.
3. PhotoView shows the detected source, estimated size, file types, remaining allowance, and any unsupported files before upload.
4. Upload is resumable and goes directly to object storage using short-lived authorization.
5. PhotoView computes and records a cryptographic checksum.
6. Object storage verifies the SHA-256 checksum supplied with the upload.
7. PhotoView verifies stored size and checksum before recording the file as available.
8. The file becomes **Available** only after verification succeeds.

### 4.2 Desktop folder and drive protection

1. Subscriber installs the signed PhotoView Archive agent for macOS or Windows.
2. Subscriber chooses one or more folders or mounted drives.
3. The agent performs a read-only inventory and presents file counts, file types, total size, exclusions, and estimated upload time.
4. Subscriber confirms the protection set.
5. The agent uploads in the background, survives sleep/restarts, throttles bandwidth, and resumes partial transfers.
6. After the initial upload, the agent watches for new or changed files and uploads them as new versions according to policy.
7. Local deletions create a tombstone/notice; they do not immediately erase the cloud archive.
8. A sudden high-volume change or deletion pauses the source automatically for ransomware review.

### 4.3 Phone and tablet upload

The PhotoView iOS app presents an explicit destination choice:

- **Add to Library** for finished photographs intended for portfolio use.
- **Protect in Archive** for private originals or masters.

Mobile uploads use the same size and SHA-256 verification rules. Background-transfer limitations must be clearly disclosed and resumable.

### 4.4 Non-destructive recovery

1. Subscriber selects files, folders, a source, a snapshot date, or an entire device.
2. PhotoView displays the recovery size, destination capacity, conflicts, unavailable files, and expected time.
3. Default conflict policy is **Keep both** or **Skip existing**.
4. The restore agent downloads, verifies, recreates the folder structure, and reports every result.
5. The dashboard retains a recovery manifest and audit trail.

### 4.5 Destructive/overwrite recovery

Overwrite is never the default. Before it can begin, PhotoView must:

1. Scan the destination and produce a conflict report.
2. Offer a safety copy of replaced files when space permits.
3. Require explicit acknowledgement of the affected file count and bytes.
4. Verify each restored file before removing or replacing its predecessor.
5. Produce a signed recovery manifest with successes, skips, conflicts, and failures.

### 4.6 Integrity failure during download

PhotoView rechecks stored size and SHA-256 metadata before releasing a private download URL. A missing or mismatched object is withheld and creates an operational incident. Standard Archive does not claim that PhotoView can recreate a missing object from a second independently managed copy; that capability belongs to future Archive Protect.

## 5. Archive Dashboard requirements

### Overview

- Logical protected storage used and plan allowance.
- Standard Archive protection tier and any future Archive Protect coverage, shown clearly and separately.
- Total protected files, protected bytes, pending files, failed files, and unprotected files.
- Integrity-verified percentage and latest successful verification.
- Last sync by source and next integrity check.
- Active warnings, interrupted uploads, checksum failures, and sources not seen recently.

### Breakdown and navigation

- File counts and bytes by file type.
- File counts and bytes by folder.
- File counts and bytes by drive, phone, memory card, or device.
- File counts and bytes by source computer and source label.
- Original folder tree with search, filters, sorting, and pagination.
- Versions per file and storage used by retained versions.
- Duplicate and near-duplicate reporting without destructive automatic cleanup.
- CSV/JSON inventory export and downloadable recovery manifests.

### Recovery controls

- Restore one file, selected files, folder, source, snapshot, or all files.
- Restore to original location or choose a new location.
- Default non-destructive conflict behavior.
- Explicit destructive recovery workflow.
- Job progress, estimated time, transfer speed, pause/resume/cancel, and final verification report.

## 6. Files and metadata that must be preserved

### Phase-one required formats

- Major camera RAW formats: CR2/CR3, NEF/NRW, ARW/SR2, RAF, ORF, RW2, DNG, PEF, and common legacy RAW formats.
- TIFF/TIF, JPEG/JPG, HEIC/HEIF, PNG.
- XMP sidecars and common metadata sidecars.
- ICC profiles stored alongside a protected project.

### Formats requiring an explicit launch decision

- PSD/PSB and layered masters.
- Lightroom catalogs, previews, and catalog backups.
- Capture One sessions/catalogs.
- Video originals and project files.
- ZIP or other photographer-created packages.

### Metadata

Preserve original name, relative path, source ID, filesystem timestamps where available, capture metadata where available, file size, MIME type, extension, checksum, version, upload timestamps, copy-verification timestamps, and restore history.

## 7. System architecture

### 7.1 Subscriber applications

- PhotoView web dashboard for inventory, policy, reporting, and restore preparation.
- Signed macOS desktop agent.
- Signed Windows desktop agent.
- PhotoView iOS upload surface.

### 7.2 Control plane

- Authentication and workspace authorization.
- Source registration and policy management.
- Archive inventory and version metadata.
- Upload-session orchestration using short-lived signed URLs.
- Verification, replication, restore, lifecycle, and notification jobs.
- Usage metering and entitlement enforcement.
- Audit logs and admin health controls.

### 7.3 Data plane

- Direct multipart uploads from the device to the primary object store.
- Standard Archive: one logical object-store copy with provider-managed redundancy.
- Archive Protect (future): independent secondary copy in a different provider or, at minimum, a different account and credential boundary.
- No permanent cloud-storage credentials shipped in client applications.
- Short-lived restore URLs or agent-authorized multipart downloads.

### 7.4 Required records

- **ArchiveSource:** device, drive, folder, ownership, last seen, policy, and agent version.
- **ArchiveAsset:** logical file identity and current protection state.
- **ArchiveVersion:** immutable version, checksum, size, source timestamps, and change reason.
- **ArchiveCopy (Archive Protect only):** provider, region/account boundary, object reference, checksum, verification state, and last verification.
- **ArchiveUpload:** multipart state, retries, bytes transferred, and expiry.
- **ArchiveSnapshot:** coherent recovery point for a protected source.
- **ArchiveRestoreJob:** selection, destination, conflict policy, progress, manifest, and result.
- **ArchiveIntegrityJob:** scheduled verification work and findings.
- **ArchivePolicy:** retention, version limits, exclusions, bandwidth, and deletion behavior.
- **ArchiveProvisioning:** activation, waiver, pricing version, and commercial terms accepted.

## 8. Protection and security model

- SHA-256 or stronger checksum generated from file contents; size and provider ETags alone are insufficient.
- A Standard Archive file is not **Available** until its stored size and SHA-256 fingerprint verify successfully.
- Archive Protect must not be called protected until both independently managed copies verify successfully.
- Encryption in transit and at rest for every copy.
- Provider credentials isolated by role and environment; least-privilege access only.
- Separate production and test buckets/accounts.
- Immutable versions or object lock for the defined recovery window where supported.
- Deletion enters a 30-day recoverable state before an auditable lifecycle job permanently removes the object.
- Mass change/delete detection pauses synchronization and alerts the subscriber and PhotoView operations.
- Signed desktop agents, automatic security updates, and revocable device sessions.
- Complete audit history for uploads, verification, policy changes, deletes, restores, admin access, and waivers.
- Restore URLs expire quickly and must never be placed in analytics or logs.
- Quarterly restore drills using real protected test sets, not only API health checks.

## 9. Retention and versioning policy requiring approval

Recommended default for launch review:

- New and changed files create immutable versions.
- Keep the latest version plus previous versions for a defined recovery window.
- Local deletion creates a tombstone and retains cloud versions during the recovery window.
- Every retained version counts toward logical subscriber storage unless the commercial model explicitly includes a version reserve.
- Failed/incomplete uploads are removed automatically after 24 hours.
- A canceled PhotoView account currently has a seven-day private retention window. Archival customers may reasonably expect more; the launch decision must explicitly choose whether archive accounts retain seven days, thirty days, or a separately purchased continuation period.
- Before cancellation deletion begins, PhotoView must show the bytes and files affected and provide a clear bulk-recovery path.

## 10. Reliability objectives

- **Standard Archive availability:** zero acknowledged available files without a verified size and SHA-256 fingerprint.
- **Archive Protect protection point:** zero acknowledged protected files with only one verified independently managed copy.
- **Inventory accuracy:** logical file/byte totals reconcile to provider inventories daily.
- **Restore integrity:** every restored file is checksum-verified before completion.
- **Upload resumability:** network loss, device sleep, app restart, and expired signed URLs do not require restarting a completed multipart upload.
- **Failure visibility:** no verification or restore failure remains silent; repeated failures become incidents.
- **Recovery target:** individual-file restores begin within minutes; large restores show a realistic queue and transfer estimate.
- **Provider outage:** uploads and downloads fail safely without marking incomplete work successful. Archive Protect adds healthy-copy failover in a later phase.

## 11. Commercial and cost guardrails

The customer-facing structure is approved, but commercial launch remains gated on the buffered full-capacity margin model. Archive must not launch merely because today's raw storage rate looks affordable.

### Required pricing inputs

- Logical customer capacity.
- One logical Standard Archive copy; separately model two full physical copies only for Archive Protect.
- Multipart upload and request charges.
- Integrity scanning and replication work.
- Database metadata, queues, monitoring, and email.
- Restore bandwidth and request volume.
- Desktop/mobile distribution and signing costs.
- Support and manual recovery labor.
- Payment processing, refunds, disputes, and taxes.
- Retained versions, deleted-file recovery, and abandoned-upload reserve.
- A vendor-rate increase reserve and currency/tax exposure.

### Margin policy proposed for review

- Model every plan at **100% capacity**, not average utilization.
- Model at least a **25% increase in storage-provider rates**.
- Include a restore/operations reserve rather than assuming free egress makes recovery free.
- Require at least **70% infrastructure gross margin after payment processing under the buffered scenario** before support and company overhead.
- Recalculate quarterly and before any capacity or retention increase.
- Never subsidize unmetered versions, recycle-bin retention, or duplicate physical copies outside the pricing model.

### Commercial structures to compare before launch

1. **Repriced Premier with Standard Archive included:** simplest message, but the plan must sustain full 150 GB use, versions, recovery, operations, and full-capacity margin.
2. **Lower Premier capacity with archive included:** protects margin but weakens the storage promise and changes the Custom threshold.
3. **Separate archive-capacity add-on:** keeps portfolio pricing simple and makes archival economics explicit; can retain a one-time provisioning fee and waiver incentive.
4. **Hybrid:** a small included archive allowance with paid archival blocks above it.

No Stripe products or new Premier prices should be created until one structure passes the buffered cost model and market review.

## 12. Phased delivery plan

### Phase 0 — Approved foundation

- Approve the remaining client-delivery, overwrite-safety, and margin gates.
- Audit the existing uncommitted archive prototype against this plan.
- Decide which prototype pieces are salvageable and which must be replaced.
- Define Archive Protect's independent secondary-storage boundary without making it a Standard Archive dependency.
- Complete the buffered pricing model and legal/terms review.
- Define pilot users and test data.

**Gate:** No production migration, archive activation, or Stripe change before Phase 0 approval.

### Phase 1 — Verified Standard Archive pilot

- Complete the initial asset, provisioning, integrity, deleted-file, and restore-history model.
- Direct signed upload with browser-side SHA-256 calculation.
- Cryptographic checksum verification.
- Manual file/folder upload and non-destructive download/restore.
- Basic inventory, file-type usage, folder attribution, 30-day deleted-file recovery, and admin incident controls.
- Internal pilot only.

**Gate:** Supported file/folder uploads, checksum rejection, download verification, recovery-bin restoration, and permanent lifecycle deletion all pass with Stripe activation disabled.

### Phase 2 — Archive Dashboard and recovery jobs

- Full dashboard breakdowns and folder tree.
- Search, filter, sort, export, source health, and version visibility.
- Asynchronous restore jobs and manifests.
- Restore to new location through the desktop agent.
- Conflict detection and non-destructive defaults.

**Gate:** File, folder, source, and full-set restores pass on macOS and Windows test machines.

### Phase 3 — Desktop automatic protection

- Signed macOS and Windows agents.
- Folder/drive selection, initial inventory, exclusions, throttling, pause/resume, and offline recovery.
- Incremental one-way change detection.
- Source snapshots, tombstones, version policy, and ransomware protection.
- Agent upgrade and revocation process.

**Gate:** Thirty-day pilot with interrupted networks, sleep/restart cycles, renames, moves, duplicates, and mass-change simulations.

### Phase 4 — Mobile intake

- iOS destination choice: Library or Archive.
- Background/resumable uploads.
- Device/source attribution and mobile status reporting.
- Clear behavior when iOS suspends or terminates a transfer.

**Gate:** Real-device uploads survive interruption and produce verified objects without duplicate logical files.

### Phase 5 — Commercial launch and operations

- Approved capacity/pricing structure, Stripe catalog, grandfathering rules, and provisioning waiver controls.
- Updated pricing, terms, privacy, cancellation, retention, and recovery disclosures.
- Support playbooks and escalation paths.
- Capacity alerts, margin reporting, restore drills, vendor-failure drills, and executive dashboard.
- Gradual rollout with kill switches and cohort monitoring.

**Gate:** End-to-end signup, provisioning, upload, verification, failure, recovery, cancellation, export, and deletion tests pass in production-like infrastructure.

## 13. Required test matrix

### Files

- Small, large, and multipart files; sparse and full drives.
- RAW, TIFF, JPEG, HEIC, PNG, XMP, PSD/PSB if approved, and unsupported formats.
- Unicode, long, duplicate, reserved, and malicious path names.
- Same contents with different names; same name with different contents.
- Changed, renamed, moved, deleted, and restored files.

### Interruptions and failures

- Offline start, network loss, device sleep, reboot, app termination, expired authorization, and provider timeout.
- Primary available/secondary unavailable and the reverse.
- Size match with checksum mismatch.
- Database success with storage failure and storage success with database failure.
- Storage allowance reached during a multipart upload.
- Cancellation, payment failure, access revocation, and device revocation during upload or restore.

### Recovery

- Single file, folder, source, snapshot, and complete account.
- Empty destination, conflicting destination, insufficient local space, read-only destination, and disconnected drive.
- Non-destructive keep-both, skip-existing, and approved overwrite behavior.
- Primary loss, secondary loss, checksum failure, and partial restore restart.

### Security

- Cross-workspace access attempts.
- Expired and replayed signed URLs.
- Modified client metadata and forged completion calls.
- Mass deletion/ransomware simulation.
- Admin-access and waiver audit verification.

## 14. Current uncommitted prototype assessment

The current worktree contains an uncommitted archive prototype. It is useful evidence, but it is not the complete product described above and must not be migrated or released without review.

### Standard Archive pilot capabilities now present

- Separate Archive surface in the dashboard.
- Manual file/folder upload for common RAW, TIFF, PSD, HEIC, JPEG, and editing-sidecar formats.
- Five-GB per-file limit.
- One logical R2 object with provider-managed redundancy and explicit exclusion from the separate media-backup job.
- Browser-calculated SHA-256 upload verification and download-time integrity checks.
- Basic file/type/folder statistics, one-file download, restore history, and 30-day deleted-file recovery.
- Stripe activation is feature-gated off; administrator waivers support controlled pilots.
- Cleanup of abandoned upload records and several focused tests.

### Remaining gaps relative to this plan

- The web control plane now includes sources/devices, immutable replacement chains, recovery jobs/manifests, scheduled integrity records, inventory exports, search/filter/sort controls, and auditable device credentials.
- No signed resumable macOS or Windows folder/drive agent has been distributed yet.
- Recovery to an original or new filesystem location requires the desktop agent; the web dashboard currently prepares verified browser recovery links and machine-readable manifests.
- No mobile Archive/Library destination choice has shipped in the iOS application.
- Agent-side ransomware/mass-change protection and source snapshots remain required before automatic protection can launch.
- The browser limit is 2 GB and the paired-device protocol limit is 5 GB. Video remains deliberately unsupported.

**Disposition:** Continue the controlled Standard Archive pilot foundation. Do not migrate the schema, enable Stripe, or advertise general availability until validation and pricing review are complete.

## 15. Decisions required before coding resumes

- [x] Pricing structure: Archive uses the existing plan allowance; $19.97 one-time provisioning; Premier waives provisioning; no new Premier price.
- [ ] Required buffered margin and vendor-cost reserve.
- [x] Archive Protect is deferred; Standard Archive is one logical object-store copy with provider-managed redundancy.
- [ ] macOS/Windows delivery order.
- [x] Approved file types are recorded in `src/lib/archive-storage.ts`; video, compressed archives, documents, applications, and catalog files are excluded.
- [x] Maximum individual size is 2 GB in the browser and 5 GB through a paired device.
- [x] Replacement uploads create an immutable successor; the previous active copy enters 30-day recoverable deletion and continues consuming storage until removed.
- [x] Local deletion never silently removes cloud data; a paired client must create a reviewable tombstone/notice.
- [x] Canceled/expired/deleted accounts follow the seven-day private account-retention policy; normal Archive file deletion has a 30-day recovery window.
- [ ] Whether archive storage can continue independently after website cancellation.
- [ ] Overwrite-restore safety-copy policy.
- [x] Initial private pilot account: `mitchrusso@yahoo.com`; no public activation until provider and authenticated workflow verification passes.
- [x] One-time provisioning fee is $19.97; Premier and explicit coupon/admin waivers are auditable.

## 16. Definition of ready to build

Coding resumes only when:

1. The decisions above are recorded.
2. Pricing passes the buffered full-capacity margin model.
3. Archive Protect is either explicitly deferred or its independent-copy architecture is selected.
4. Phase 1 acceptance criteria and test fixtures are approved.
5. The prototype audit identifies explicit keep/replace decisions.
6. Terms, retention, deletion, and recovery promises agree with the product behavior.
