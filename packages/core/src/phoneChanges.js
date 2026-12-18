/**
 * How many phone-only changes an email has: padding, text or Show on settings that live in the head's mobile CSS, so an
 * editor that drops that CSS loses them. Asked by the checks (checks.js) and by a push whose format drops it.
 * blocks: [{ values }], each section's parts as it renders.
 */
export function phoneOnlyChanges(blocks = []) {
  let changes = 0
  for (const b of blocks) {
    const responsive = b.values?.responsive_style
    if (responsive?.phone || responsive?.showOn) changes++
    changes += Object.values(responsive?.fields || {}).filter(setting => setting.phone || setting.showOn).length
    const style = b.values?.layout_style
    if (style && (style.phone || style.showOn)) changes++
    for (const item of Object.values(b.values || {}).filter(Array.isArray).flat()) {
      if (item?.text_style && (item.text_style.phone || item.text_style.showOn)) changes++
      // And each item inside a nested section.
      if (item?.kind === 'nested') changes += (item.content?.columns || []).flatMap((column) => column?.items || []).filter((child) => child?.text_style && (child.text_style.phone || child.text_style.showOn)).length
    }
  }
  return changes
}
