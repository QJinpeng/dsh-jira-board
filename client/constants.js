/**
 * Shared constants for the Jira panel's browser half.
 *
 * The names and routes come from the bundle's shared module, so the host half
 * and this half cannot drift apart; what is left here is the panel's own
 * default state.
 */
export { PACKAGE_NAME, NS, TAB_KIND, RPC_PATH, ATTACHMENT_PATH, SKILL_NAME } from '../shared.js'

/** The filter bar's state before the user narrows anything. */
export const DEFAULT_FILTERS = {
  projects: [], issueTypes: [], statuses: [], priorities: [], assignee: 'currentUser', text: '',
  unresolvedOnly: true,
}

/** Failure codes whose panel copy replaces the host's technical message. */
export const LOCALIZED_ERROR_CODES = new Set([
  'host-unreachable', 'not-connected', 'invalid-credentials', 'unauthorized', 'forbidden',
  'timeout', 'network', 'credentials-failed', 'too-large',
])

/** Client plugin services this bundle binds to. */
export const INJECT = ['slots', 'locale', 'sidebarRightTabs', 'sidebarRight', 'sessions', 'uiWorkspace', 'remote', 'remote.skills']
