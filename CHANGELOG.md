# Editor changelog

## 0.7.0 · December 12, 2026

- TypeScript declarations for the editor and hosted entry points.
- React toolbar slots named `leading` and `actions`.
- Restore a document with `session.replaceDocument(snapshot)`. This creates one undoable change and follows the existing save settings.
- Plain JS can discard pending edits with `await editor.destroy({ save: false })`. A recoverable component warning no longer rejects `editor.ready`. Destroying before opening rejects it with SESSION_CLOSED.
- `readTokenResponse` preserves endpoint failures. Hosted request errors include the retry header when available.

### Upgrade from 0.6.0

Keep the same document format and design-system versions. Existing calls to destroy and close still save dirty drafts. Give each user and draft a fresh editor and hosted client. Handle early shutdown in any pending ready promise. Install matching React types for TypeScript. Test your saved documents and custom components before rolling out. See [examples](integrations).

## 0.6.0

Published baseline for this changelog. The editor supports a collaboration adapter and optional hosted co-editing. Email storage remains with the host app.
