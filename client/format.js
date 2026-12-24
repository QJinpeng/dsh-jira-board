/**
 * Date, time and text helpers shared by the list and detail views.
 *
 * Formatter caches live here because constructing an `Intl` formatter per row
 * per render dominates list rendering; the caches are keyed by locale tag.
 */

/**
 * The BCP 47 tag used for dates, preferring the locale service's language.
 * @param {string} localeId active locale id.
 * @returns {string} a language tag.
 */
export function localeTag(localeId) {
  return String(localeId ?? 'en').toLowerCase().startsWith('zh') ? 'zh-CN' : 'en'
}

/** Cached date formatters; constructing an Intl.DateTimeFormat per row per render dominates list rendering. */
const dateFormatters = new Map()

/**
 * Format one instant as a local date and time.
 * @param {string} iso ISO instant.
 * @param {string} localeId active locale id.
 * @returns {string} readable date and time, or an empty string.
 */
export function formatDateTime(iso, localeId) {
  if (typeof iso !== 'string' || iso === '') return ''
  const millis = Date.parse(iso)
  if (!Number.isFinite(millis)) return iso
  const tag = localeTag(localeId)
  let formatter = dateFormatters.get(tag)
  if (formatter === undefined) {
    try {
      formatter = new Intl.DateTimeFormat(tag, { dateStyle: 'medium', timeStyle: 'short' })
    } catch {
      return new Date(millis).toLocaleString()
    }
    dateFormatters.set(tag, formatter)
  }
  return formatter.format(new Date(millis))
}

/** Cached relative-time formatters, same reason as the date cache. */
const relativeFormatters = new Map()

/**
 * Format one instant relative to now, falling back to an absolute date far
 * in the past.
 * @param {string} iso ISO instant.
 * @param {string} localeId active locale id.
 * @returns {string} readable relative time, or an empty string.
 */
export function formatRelative(iso, localeId) {
  if (typeof iso !== 'string' || iso === '') return ''
  const millis = Date.parse(iso)
  if (!Number.isFinite(millis)) return iso
  const diff = millis - Date.now()
  const absolute = Math.abs(diff)
  const tag = localeTag(localeId)
  let formatter = relativeFormatters.get(tag)
  if (formatter === undefined) {
    try {
      formatter = new Intl.RelativeTimeFormat(tag, { numeric: 'auto' })
    } catch {
      // Older engines without RelativeTimeFormat read the absolute date below.
      formatter = null
    }
    if (formatter !== null) relativeFormatters.set(tag, formatter)
  }
  if (formatter !== null) {
    if (absolute < 60_000) return formatter.format(Math.round(diff / 1000), 'second')
    if (absolute < 3_600_000) return formatter.format(Math.round(diff / 60_000), 'minute')
    if (absolute < 86_400_000) return formatter.format(Math.round(diff / 3_600_000), 'hour')
    if (absolute < 2_592_000_000) return formatter.format(Math.round(diff / 86_400_000), 'day')
  }
  return formatDateTime(iso, localeId)
}

/**
 * Format a byte count for an attachment row.
 * @param {number} size bytes.
 * @returns {string} the readable size, or an empty string.
 */
export function formatBytes(size) {
  if (!Number.isFinite(size) || size <= 0) return ''
  const units = ['B', 'KB', 'MB', 'GB']
  let value = size
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit += 1 }
  return `${value >= 10 || unit === 0 ? Math.round(value) : value.toFixed(1)} ${units[unit]}`
}

/**
 * Cut a long string for a prompt or a row.
 * @param {unknown} value source text.
 * @param {number} limit maximum code units kept.
 * @returns {string} the trimmed text.
 */
export function truncateText(value, limit) {
  const text = typeof value === 'string' ? value.trim() : ''
  return text.length <= limit ? text : `${text.slice(0, limit)}…`
}
