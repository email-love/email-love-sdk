# Embed the editor

From the repository root, use Node 22.22.2 or newer in the 22 series, or Node 24.15 or newer.

```sh
npm install
npm run build -w @email-love/editor
node integrations/server.mjs
```

Open http://127.0.0.1:5173 for React or http://127.0.0.1:5173/?plain for the plain JavaScript mount API. Both use the same storage and UI. Pass `--production` to build and preview. The Vite config excludes the worker from pre-bundling and deduplicates React in a workspace.

## Try the lifecycle

Change the subject, save, then open B and return to A. Try Discard, restore an older version, and export HTML. Open the same draft in two tabs and save a change from each to see conflict handling. Local mode prompts for the selected picture's public HTTPS address. The file stays local.

The last 20 versions are in browser storage. Web Locks serialize saves across tabs. Replace this with authenticated storage, an atomic revision check and your own retention policy before deployment.

## Hosted mode

Set EMAIL_LOVE_SECRET_KEY in your server environment to a test key and restart. The loopback-only Node server exchanges it for editor tokens. Check your usage before testing. Uploads, sends and AI consume real allowances. Never deploy the demonstration token endpoint. Your server must authenticate users, check access to the draft and derive a stable person ID. The sample uses one fixed local identity. Read [the token guide](https://help.emaillove.com/sdk/authentication).

## Next.js App Router

This example runs the locally packed editor in a separate application. Run after building the editor above.

```sh
cd packages/editor
npm pack --ignore-scripts --pack-destination ../../integrations/next
cd ../../integrations/next
mv email-love-editor-0.8.0.tgz editor.tgz
npm install
npm run dev
```

Open http://127.0.0.1:3000. The page loads the editor only in the browser, stores a draft locally and adds a Save button to the toolbar. Use the same Next.js version for build and runtime.

## Asset inventory

Run `node integrations/assets.mjs` to inventory starter URLs. See [Self-hosting](https://help.emaillove.com/sdk/self-hosting) for the optional image copy step. Review image and font rights before redistribution. Keep original filenames and paths.

## Browser checks

Install Playwright and Chromium, then run `node integrations/browser.mjs`. The production preview simulates hosted token replies. Tests block external assets and make no real hosted requests.
