// Copying to the clipboard can be refused: no permission for the site, the page not in focus, or no clipboard
// at all outside https. Then we say so in plain words; the browser's own message goes to the console.
export const CLIPBOARD_BLOCKED = 'Couldn’t copy to your clipboard. Allow clipboard access for this site and try again.'
export const COPY_HTML_BLOCKED = 'Couldn’t copy to your clipboard. Use Download HTML instead, or allow clipboard access for this site.'
// Refused with the HTML already made (and the export counted): the same HTML as a file.
export const COPY_HTML_REFUSED = 'Couldn’t copy to your clipboard. Download the same HTML instead.'

/** Whether the browser is known to refuse a copy: no clipboard, or the site not allowed it. Not every browser says so beforehand. */
export async function clipboardRefused(nav = globalThis.navigator) {
  if (typeof nav?.clipboard?.writeText !== 'function') return true
  try { return (await nav.permissions.query({ name: 'clipboard-write' })).state === 'denied' } catch { return false }
}

/** Writes text to the clipboard; on a refusal it throws an Error saying `words`. */
export async function copyText(text, words = CLIPBOARD_BLOCKED, clipboard = globalThis.navigator?.clipboard) {
  try {
    if (typeof clipboard?.writeText !== 'function') throw new Error('navigator.clipboard is not available')
    await clipboard.writeText(text)
  } catch (error) {
    console.warn('[clipboard] copy refused:', error)
    throw new Error(words)
  }
}
