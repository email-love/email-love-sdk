# Changelog

## Editor 0.8.0, Core 0.2.0 and CLI 0.2.0 · December 18, 2026

### Emails

- Nested columns stack on phones, and their items keep their phone settings.
- Social icons wrap on phones instead of making the email wider than the screen.
- Text after a nested button or nested social icons starts below them.
- GIFs keep their shape in Outlook 2019.
- Text and buttons in nested columns keep their spacing in Outlook on Windows.
- Right-aligned social icons stay on the right in Outlook on Mac and phones.
- Buttons from the included components fit inside their row.
- In dark mode, a badge beside the logo is no longer replaced by the logo.

### Editor

- Each email can have its own background color, in Email settings.
- "Show on" works for items inside nested columns.
- A setting you are still typing is saved when you click somewhere else.
- A button's label keeps what you type after its link changes.

### Core

- Fields accept `max_length_enforced: false`, which makes `max_length` guidance instead of a limit. Fields without it are still limited.

### CLI

- The CLI uses Core 0.2.0 and Editor 0.8.0.

### Upgrade from Editor 0.7.0 or Core 0.1.2

Saved documents and design systems work as they are. Emails with nested columns or social icons can look different on phones because of the fixes above, so check your saved emails before you release.

Timers, polls, ratings, images that change on a date and calendar buttons need Email Love's servers. They are part of the hosted Builder and the editor does not offer them.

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
