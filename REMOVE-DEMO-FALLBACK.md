# Remove the local demo fallback

Use this guide after Puter uploads and analysis are available again. It removes only the local demo fallback added for testing.

## Files to change

### `app/routes/upload.tsx`

1. Remove this import:

   ```tsx
   import {saveDemoResume} from "~/lib/demoStorage";
   ```

2. In `handleAnalyze`, remove the `try`/`catch` that saves the resume with `saveDemoResume` when Puter fails.
3. Restore a Puter-only upload and analysis flow:
   - Upload the selected PDF with `fs.upload([file])`.
   - Convert it with `convertPdfToImage(file)` and upload the preview.
   - Request feedback with `ai.feedback(...)`.
   - Save the resume record through `kv.set` and navigate to `/resume/${uuid}`.
4. Keep `imagePath` set to the uploaded preview's `.path`, and use the key format `resume:${uuid}` consistently.

### `app/routes/resume.tsx`

1. Remove this import:

   ```tsx
   import {getDemoResume} from "~/lib/demoStorage";
   ```

2. Remove the `getDemoResume(id)` lookup branch from the effect. Load resume metadata from Puter KV and its PDF and preview from Puter FS.
3. Keep URL cleanup for any object URLs created with `URL.createObjectURL`.

### `app/lib/demoStorage.ts`

Delete this file after removing its imports and calls from the two route files. It contains the IndexedDB helper used only by the local demo fallback.

## Optional browser data cleanup

The fallback stores uploaded PDF and preview blobs in the browser's IndexedDB database named `resumind-demo`. To delete those local demo records, open the browser developer tools, go to **Application** (Chrome/Edge) → **IndexedDB** → `resumind-demo`, and delete the database. This does not affect Puter files or records.
