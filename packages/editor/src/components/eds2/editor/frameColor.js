import { emailPageBackground } from './layoutStyle.js'
import { pageInDark } from '../../../../../core/src/darkColors.js'

const color = value => /^#[0-9a-f]{3,8}$/i.test(value || '') ? value : null

/** The color round the email in the canvas's frame: its own Background (Email settings), else its design system's; in dark mode, what the export turns that into. */
export function frameColorOf(doc, tokens, dark = false) {
  const own = emailPageBackground(doc)
  if (dark) return own ? pageInDark(tokens, own) : color(tokens?.dark?.page) || '#000000'
  return own || color(tokens?.color?.background) || '#ffffff'
}
