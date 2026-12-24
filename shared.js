/**
 * The names and routes both halves of this bundle must agree on.
 *
 * The host half serves these routes and registers the analysis skill; the
 * browser half posts to them and names the skill in its prompts. One module
 * keeps the two sides from drifting apart.
 */

/** This bundle's package name, which identifies the module and the tab type. */
export const PACKAGE_NAME = 'dsh-jira-board'

/** This bundle's locale namespace. */
export const NS = 'jiraPanel'

/** Tab kind this bundle opens; namespaced so it can never claim another type's. */
export const TAB_KIND = `${PACKAGE_NAME}/jira`

/** Host route the panel posts to, registered by this package's host half. */
export const RPC_PATH = `/api/${PACKAGE_NAME}/rpc`

/** Host route that streams inline images and attachment downloads. */
export const ATTACHMENT_PATH = `/api/${PACKAGE_NAME}/attachment`

/** Name of the bundled analysis skill the analysis prompt tells the agent to load. */
export const SKILL_NAME = 'jira-issue-analysis'
