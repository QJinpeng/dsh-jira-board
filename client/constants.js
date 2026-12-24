/**
 * Shared constants for the Jira panel's browser half.
 *
 * Names, routes, limits and the panel's default state — the things every other
 * client module reads without depending on React or the host.
 */

/** This bundle's package name, which identifies the module and the tab type. */
export const PACKAGE_NAME = 'dsh-jira-board'

/** This bundle's locale namespace. */
export const NS = 'jiraPanel'

/** Tab kind this bundle opens; namespaced so it can never claim another type's. */
export const TAB_KIND = `${PACKAGE_NAME}/jira`

/** Host route the panel posts to, registered by this package's host half. */
export const RPC_PATH = '/api/dsh-jira-board/rpc'

/** Host route that streams inline images and attachment downloads. */
export const ATTACHMENT_PATH = '/api/dsh-jira-board/attachment'

/** Name of the bundled analysis skill the analysis prompt tells the agent to load. */
export const ANALYSIS_SKILL = 'jira-issue-analysis'

/** Site the connection form starts from; empty so no customer instance is baked in. */
export const DEFAULT_SITE = ''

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
