/**
 * Translation plumbing for the panel.
 *
 * `fill` substitutes `{name}` placeholders; `makeTranslator` builds the
 * plugin's translate function from the slot's `t` or the locale service,
 * falling back to the bundled Chinese dictionary; `describeError` turns a
 * thrown value into readable, localized copy. All pure — none of them need React.
 */
import { DICTIONARIES } from './dictionaries.js'
import { LOCALIZED_ERROR_CODES, NS } from './constants.js'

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
 * Build the plugin's translate function: the slot's own `t` when the surface
 * supplies one, the locale service otherwise, and the bundled Chinese
 * dictionary as the last fallback.
 * @param {object} ctx the plugin context.
 * @param {Function} [t] the slot's translate function.
 * @returns {(key: string, params?: Record<string, unknown>) => string} translate.
 */
export function makeTranslator(ctx, t) {
  const read = typeof t === 'function'
    ? (key, params) => t(key, params)
    : (key, params) => ctx.locale.bind(NS)(key, params)
  return (key, params) => {
    try {
      const value = read(key, params)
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
