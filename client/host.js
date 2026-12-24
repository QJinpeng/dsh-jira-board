/**
 * One POST to this package's host half, plus the cancellation and error
 * classification the panel's async flows share.
 */
import { RPC_PATH } from './constants.js'

/**
 * Post one request to this package's host half.
 * @param {string} op operation name.
 * @param {Record<string, unknown> | undefined} args operation arguments.
 * @param {AbortSignal | undefined} signal tab lifetime.
 * @returns {Promise<any>} the host's value.
 */
export async function callHost(op, args, signal) {
  let response
  try {
    response = await fetch(RPC_PATH, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(args === undefined ? { op } : { op, ...args }),
      credentials: 'same-origin',
      cache: 'no-store',
      signal,
    })
  } catch (error) {
    if (error !== null && typeof error === 'object' && error.name === 'AbortError') throw error
    const failure = new Error('The local host did not answer.')
    failure.code = 'host-unreachable'
    throw failure
  }
  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }
  if (payload === null || typeof payload !== 'object') {
    const failure = new Error(`The local host answered HTTP ${response.status} without data.`)
    failure.code = response.status === 401 || response.status === 403 ? 'forbidden' : 'host-unreachable'
    throw failure
  }
  if (payload.ok !== true) {
    const failure = new Error(typeof payload.error?.message === 'string' ? payload.error.message : 'The request failed.')
    failure.code = typeof payload.error?.code === 'string' ? payload.error.code : 'jira-failed'
    failure.details = payload.error?.details
    throw failure
  }
  return payload.value
}

/**
 * Read the stored connection, normalized for the panel and the settings page.
 * @param {AbortSignal} [signal] request cancellation.
 * @returns {Promise<{configured: boolean, siteUrl: string, account: string|null, defaultJql: string}>} the connection state.
 */
export async function readStatus(signal) {
  const value = await callHost('status', {}, signal)
  return {
    configured: value?.configured === true,
    siteUrl: typeof value?.siteUrl === 'string' ? value.siteUrl : '',
    account: value?.account ?? null,
    defaultJql: typeof value?.defaultJql === 'string' ? value.defaultJql.trim() : '',
  }
}

/**
 * Whether a thrown value is this panel's own cancellation.
 * @param {any} error thrown value.
 * @returns {boolean} true for an aborted or cancelled request.
 */
export function isAbort(error) {
  return error !== null && typeof error === 'object' && (error.name === 'AbortError' || error.code === 'cancelled')
}
