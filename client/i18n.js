/**
 * Translation plumbing for the panel.
 *
 * `fill` substitutes `{name}` placeholders; `translateOf` builds the panel's
 * translate function from the slot's `t`, falling back to the bundled Chinese
 * dictionary; `describeError` turns a thrown value into readable, localized
 * copy. All pure — none of them need React.
 */
import { DICTIONARIES } from './dictionaries.js'
import { LOCALIZED_ERROR_CODES } from './constants.js'

/**
 * Fill `{name}` placeholders for the dictionary fallback used before the
 * locale service is available.
 * @param {string} template dictionary text.
 * @param {Record<string, unknown> | undefined} params values.
 * @returns {string} filled text.
 */
export function fill(template, params) {
  if (params === undefined) return template
  return template.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match))
}

/**
 * Build a translate function from the slot's `t`, falling back to the
 * plugin's own Chinese dictionary.
 * @param {Function | undefined} t the slot's translate function.
 * @returns {(key: string, params?: Record<string, unknown>) => string} translate.
 */
export function translateOf(t) {
  if (typeof t !== 'function') return (key, params) => fill(DICTIONARIES.zh[key] ?? key, params)
  return (key, params) => {
    try {
      const value = t(key, params)
      return typeof value === 'string' && value !== '' ? value : fill(DICTIONARIES.zh[key] ?? key, params)
    } catch {
      return fill(DICTIONARIES.zh[key] ?? key, params)
    }
  }
}

/**
 * Readable text for a failure, localizing the codes the panel owns.
 * @param {any} error thrown value.
 * @param {Function} t translate function.
 * @returns {string} readable text.
 */
export function describeError(error, t) {
  const code = typeof error?.code === 'string' ? error.code : ''
  if (LOCALIZED_ERROR_CODES.has(code)) {
    const localized = t(`error.${code}`)
    if (typeof localized === 'string' && localized !== `error.${code}`) return localized
  }
  if (typeof error?.message === 'string' && error.message !== '') return error.message
  return t('error.unknown')
}
