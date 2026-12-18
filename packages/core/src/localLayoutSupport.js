import { isDeepStrictEqual } from 'node:util'
import { limitsAsGuides } from './edsFieldLimits.mjs'
import { LAYOUT_ROWS } from './layoutRows.js'
import { STARTING_CONTENT, hasStartingContentMark, isStartingContentOnly } from './edsLayoutStarting.mjs'

// This allowlist describes the exact template/schema implemented by the local
// editing renderer. Similar names, source metadata and matching field names are
// insufficient: a designer may have changed layout or conditional rendering.
// Starting content is not part of that: the renderer works from each email's own rows.
// Recognize only the two complete schemas shipped by Builder. A partial edit is still custom.
const supported = new Map(LAYOUT_ROWS.map(({ key, template, fields }) => [key, { template, schemas: [fields, limitsAsGuides(fields)] }]))

export function supportsLocalLayout(component) {
  const expected = supported.get(component?.key)
  if (!expected || component.missingVersion || component.template !== expected.template) return false
  return expected.schemas.some(fields => isDeepStrictEqual(component.fields, fields) ||
    (hasStartingContentMark(component.fields) && isStartingContentOnly(component.fields, fields)))
}

const withoutMark = fields => fields.map(({ [STARTING_CONTENT]: _mark, ...field }) => field)

/**
 * The fields to keep for an edit of a standard layout, marked when what changed is only its starting content.
 * Worked out here on every edit, so a client's mark means nothing. A layout already custom with other starting
 * content stays so until that content is edited again: a version published before this rule is left alone.
 */
export function markedLayoutFields(existing, fields, template) {
  const expected = supported.get(existing?.key)
  if (!expected || !Array.isArray(fields)) return fields
  const unmarked = withoutMark(fields)
  if (template !== expected.template || !expected.schemas.some(schema => isStartingContentOnly(unmarked, schema))) return unmarked
  if (expected.schemas.some(schema => isDeepStrictEqual(unmarked, schema))) return unmarked
  const untouched = template === existing.template && Array.isArray(existing.fields) && isDeepStrictEqual(unmarked, withoutMark(existing.fields))
  if (untouched && !supportsLocalLayout(existing)) return unmarked
  return fields.map(field => field[STARTING_CONTENT] === true ? field : { ...field, [STARTING_CONTENT]: true })
}

/** Presentation capability only. Recompute from trusted server content on every response. */
export function editorComponent(component) {
  return { ...component, localLayoutSupported: supportsLocalLayout(component) }
}
