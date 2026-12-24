/**
 * Sanitizing of Jira's rendered HTML into React nodes, plus the attachment
 * proxy URLs the sanitizer rewrites image and link sources to.
 *
 * An allowlist keeps scripts, event handlers and external styles from the
 * page out of the DOM; bodies are memoized because DOMParser per comment
 * per render is the detail view's costliest step.
 */
import { ATTACHMENT_PATH } from './constants.js'

/**
 * Build the host URL of one attachment.
 * @param {string} id Jira attachment id.
 * @param {string} name file name, used for the download name.
 * @param {boolean} download whether the response must be a download.
 * @returns {string} the same-origin URL.
 */
export function attachmentProxyUrl(id, name, download) {
  const query = new URLSearchParams({ id: String(id), name: name || 'attachment' })
  if (download) query.set('download', '1')
  return `${ATTACHMENT_PATH}?${query.toString()}`
}

/** Tags Jira's rendered description may use; other tags are unwrapped. */
const ALLOWED_TAGS = new Set([
  'A', 'B', 'BLOCKQUOTE', 'BR', 'CODE', 'DEL', 'DIV', 'EM', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
  'HR', 'I', 'IMG', 'LI', 'OL', 'P', 'PRE', 'S', 'SPAN', 'STRONG', 'TABLE', 'TBODY', 'TD', 'TH',
  'THEAD', 'TR', 'U', 'UL',
])

/** URL shapes a rendered link or image may keep. */
const SAFE_URL = /^(https?:|mailto:|\/)/i

/**
 * Turn one Jira attachment URL into the host proxy URL, or keep a safe one.
 * @param {string} raw URL from Jira's rendered HTML.
 * @returns {string} a URL the browser may load, or an empty string.
 */
export function proxiedUrl(raw, siteUrl) {
  const value = typeof raw === 'string' ? raw.trim() : ''
  if (value === '') return ''
  const secure = /\/secure\/attachment\/(\d+)(?:\/([^?#]*))?/.exec(value)
  if (secure !== null) {
    let name = 'attachment'
    try { name = decodeURIComponent(secure[2] ?? 'attachment') } catch { name = 'attachment' }
    return attachmentProxyUrl(secure[1], name, false)
  }
  const rest = /\/rest\/api\/2\/attachment\/content\/(\d+)/.exec(value)
  if (rest !== null) return attachmentProxyUrl(rest[1], 'attachment', false)
  if (!SAFE_URL.test(value)) return ''
  return value.startsWith('/') && typeof siteUrl === 'string' && siteUrl !== '' ? `${siteUrl}${value}` : value
}

/** Sanitized rendered-HTML bodies, memoized; React elements are descriptions, so sharing them across renders is safe. */
const sanitizedCache = new Map()
/** Entries kept before the cache clears itself; long comment lists re-render often. */
const SANITIZE_CACHE_LIMIT = 200

/**
 * Convert Jira's rendered HTML into React nodes with an allowlist, so no
 * script, event handler, or external style from the page reaches the DOM.
 * @param {unknown} html rendered description or comment body.
 * @param {string} [siteUrl] Jira site, used to resolve relative links.
 * @param {{ h: Function, React: object }} ui runtime React.createElement and React.
 * @returns {React.ReactNode[] | null} the nodes, or null when there is nothing usable.
 */
export function sanitizeHtml(html, siteUrl, ui) {
  if (typeof html !== 'string' || html.trim() === '') return null
  const cacheKey = `${siteUrl ?? ''}\u0000${html}`
  const cached = sanitizedCache.get(cacheKey)
  if (cached !== undefined) return cached
  if (typeof window === 'undefined' || typeof window.DOMParser !== 'function') return null
  let body
  try {
    body = new window.DOMParser().parseFromString(html, 'text/html').body
  } catch {
    return null
  }
  if (body === null) return null
  const { h, React } = ui
  let key = 0
  const convert = node => {
    if (node.nodeType === 3) return node.nodeValue
    if (node.nodeType !== 1) return null
    const tag = node.tagName.toUpperCase()
    if (tag === 'SCRIPT' || tag === 'STYLE') return null
    if (!ALLOWED_TAGS.has(tag)) {
      const children = []
      node.childNodes.forEach(child => {
        const value = convert(child)
        if (value !== null) children.push(value)
      })
      return children.length === 0 ? null : h(React.Fragment, { key: `f-${key++}` }, ...children)
    }
    const props = { key: `n-${key++}` }
    node.getAttributeNames().forEach(name => {
      const attr = name.toLowerCase()
      const value = node.getAttribute(name)
      if (value === null) return
      if (attr === 'href') {
        const link = value.trim()
        if (SAFE_URL.test(link)) {
          props.href = link.startsWith('/') && typeof siteUrl === 'string' && siteUrl !== '' ? `${siteUrl}${link}` : link
        }
      } else if (attr === 'src') {
        const source = proxiedUrl(value, siteUrl)
        if (source !== '') props.src = source
      } else if (attr === 'alt' || attr === 'title' || attr === 'colspan' || attr === 'rowspan'
        || attr === 'width' || attr === 'height') {
        props[attr] = value
      } else if (attr === 'style') {
        const color = /(?:^|;)\s*color\s*:\s*([^;]+)/i.exec(value)
        if (color !== null) props.style = { color: color[1].trim() }
      }
    })
    if (tag === 'A' && props.href !== undefined) {
      props.target = '_blank'
      props.rel = 'noreferrer noopener'
    }
    if (tag === 'IMG') {
      if (props.src === undefined) return null
      props.loading = 'lazy'
      props.style = { maxWidth: '100%', height: 'auto', borderRadius: '4px' }
    }
    const children = []
    node.childNodes.forEach(child => {
      const value = convert(child)
      if (value !== null) children.push(value)
    })
    return h(tag.toLowerCase(), props, ...children)
  }
  const out = []
  body.childNodes.forEach(node => {
    const value = convert(node)
    if (value !== null) out.push(value)
  })
  if (out.length === 0) return null
  if (sanitizedCache.size >= SANITIZE_CACHE_LIMIT) sanitizedCache.clear()
  sanitizedCache.set(cacheKey, out)
  return out
}
