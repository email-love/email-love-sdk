/**
 * A Timer block on the background it's drawn on, light and dark (housemjml.js, where each background is worked out).
 *
 * A timer is a picture, so dark mode's rules can't recolor it. Where its background goes dark, a second picture in dark
 * mode's colors goes beside it, hidden the way the dark mode logo is (darkLogoSwap.js), and the dark rules swap the two.
 * Mail apps that read no dark rules keep the light one, whose numbers carry the background they were drawn for.
 */
import { contrast } from './contrastGuard.js'
import { TIMER, groundTimers, redrawTimer } from './edsTimer.mjs'
import { darkInk, darkLine, hex6 } from './darkByColour.js'

const DARK = new RegExp(`<!--\\[if !mso\\]><!--><div class="${TIMER.dark}"[\\s\\S]*?</div><!--<!\\[endif\\]-->`, 'g')
const HIDDEN = 'display:none;max-height:0;max-width:0;overflow:hidden;mso-hide:all;'

export const hasTimer = content => String(content || '').includes(`class="${TIMER.light}"`)

/** The colors a timer takes in dark mode. ground: what its background became; dark: the design system's dark colors. */
export function timerInDark(picture, ground, dark) {
  const ink = (color, need) => hex6(darkInk(color, ground, dark, { need }) || color) || color
  if (picture.style === 'boxes') {
    if (contrast(picture.boxColor, ground) >= 1.5) return { ...picture, ground }
    // A dark box is lost on a dark background: a white one, its numbers in the box's own color.
    const numberColor = contrast(picture.boxColor, '#ffffff') >= 4.5 ? picture.boxColor : '#1a1a1a'
    return { ...picture, ground, boxColor: '#ffffff', numberColor, labelColor: numberColor }
  }
  return { ...picture, ground, numberColor: ink(picture.numberColor, 3), labelColor: ink(picture.labelColor, 4.5), boxColor: hex6(darkLine(picture.boxColor, ground, dark) || picture.boxColor) || picture.boxColor }
}

/**
 * A text block's content with its timers on their own background. light: that background in light mode, or null where it's
 * a picture or can't be measured; ground: what it became in dark mode, or null where it kept its color. h, sheet: the
 * block's class and the email's dark rules. Made again from the light timer each time, so running it twice changes nothing.
 */
export function timersOnGround(content, { light, ground, dark, sheet, h }) {
  const under = hex6(ground)
  let swapped = false
  const out = groundTimers(String(content).replace(DARK, ''), hex6(light), (block, own) => {
    if (!under) return own
    swapped = true
    const inDark = redrawTimer(own, picture => timerInDark(picture, under, dark)).replace(`class="${TIMER.light}"`, `class="${TIMER.dark}"`).replace(' style="', ` style="${HIDDEN}`)
    return `<!--[if !mso]><!-->${inDark}<!--<![endif]-->${own}`
  })
  if (swapped && sheet) {
    const box = `.${h} .${TIMER.dark}`
    sheet.add(box, 'display', 'block')
    sheet.add(box, 'max-height', 'none')
    sheet.add(box, 'max-width', 'none')
    sheet.add(box, 'overflow', 'visible')
    // Only where the dark one is there to show in its place.
    sheet.add(`${box}+.${TIMER.light}`, 'display', 'none')
  }
  return out
}
