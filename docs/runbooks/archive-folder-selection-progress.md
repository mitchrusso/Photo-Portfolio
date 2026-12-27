# Archive folder-selection progress

## Recurrence trigger

A hidden `input[type=file]` retains its previous selection. Selecting the same folder again may therefore produce no `change` event, leaving the Archive screen with no new review, status, or progress update.

Folder enumeration and a synchronous whole-folder review can also delay the first browser paint, which makes a valid large selection look stalled.

## Required prevention

- Clear the hidden file or folder input immediately before opening its picker.
- Show a waiting status as soon as the picker is opened.
- Review selected files in bounded batches and yield to the browser between batches.
- Keep a determinate review gauge with processed and total file counts.
- During upload, show one overall batch gauge in addition to the current file and phase.
- End every path with an explicit ready, completed, canceled, or actionable error message.

## Regression evidence

`tests/archive-storage.test.ts` verifies batched review progress, browser yielding, preview and signed-in progress surfaces, and stale folder-input clearing.
