const PALETTE = ['#18A0FB', '#9747FF', '#F24E1E', '#0FA958', '#F59E0B', '#E1306C', '#0EA5E9', '#6366F1']

export function initials(name) {
  const words = String(name || '?').trim().split(/\s+/).filter(Boolean)
  return ((words[0]?.[0] || '?') + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase()
}

export function avatarColor(name) {
  let hash = 0
  for (const char of String(name || '')) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return PALETTE[hash % PALETTE.length]
}

export function timeAgo(value, now = Date.now()) {
  const then = new Date(value).getTime()
  if (!Number.isFinite(then)) return ''
  const seconds = Math.max(0, Math.round((now - then) / 1000))
  if (seconds < 45) return 'a few seconds ago'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return minutes === 1 ? 'a minute ago' : `${minutes} minutes ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return hours === 1 ? 'an hour ago' : `${hours} hours ago`
  const days = Math.round(hours / 24)
  if (days < 7) return days === 1 ? 'yesterday' : `${days} days ago`
  return new Date(then).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

/** The open comments on each block that have no spot of their own, for the pins on the email: a client's has its number, the team's none. */
export function commentMarksByBlock(threads = [], numbers = new Map(), openId = null) {
  const marks = {}
  for (const thread of threads) {
    if (!thread.block_id || thread.anchor || thread.resolved) continue
    ;(marks[thread.block_id] ||= []).push({ id: thread.id, number: numbers.get(thread.id) ?? null, name: thread.author_name || 'a teammate', open: String(thread.id) === String(openId) })
  }
  return marks
}
