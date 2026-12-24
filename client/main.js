/**
 * Jira panel — the browser half's entry.
 *
 * This is the build source: esbuild bundles it (and the modules it imports)
 * into the published client.js, which the host's ModuleLoader loads. The
 * panel's body lives in panel.js; edit the modules under client/, then run
 * `npm run build:client`.
 *
 * One tab type for the session's right Sidebar. The guide's entry opens it;
 * the body lists issues through the host's Jira RPC route, opens one issue
 * for its details and comments, and comments or transitions it from there.
 * The host owns every Jira call and every stored credential; this half only
 * renders what the host answered and sends the two user-confirmed writes.
 */
import { INJECT, PACKAGE_NAME, NS, TAB_KIND } from './constants.js'
import { DICTIONARIES } from './dictionaries.js'
import { makeTranslator } from './i18n.js'
import { CSS } from './styles.js'
import { makeIcons } from './icons.js'
import { createJiraPanel, createJiraPanelTitle } from './panel.js'
import { createJiraSettings } from './settings.js'

window.__ModuleLoader__.load({
  id: PACKAGE_NAME,
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { JiraGlyph, JiraMark } = makeIcons({ h, React })

    return {
      inject: INJECT,
      apply(ctx) {
        // DSH's own UI atoms (buttons, chips, tags, notices). They are part of
        // the shared client baseline, so the host answers this request without
        // the plugin declaring an external. Reading them here — not in the
        // factory — keeps the row order irrelevant: every baseline row has
        // arrived by the time a plugin activates.
        const primitives = require('@deepseek-ai/dsh-client-ui-primitives/client')
        const ui = { h, React, primitives }
        try {
          ctx.effect(() => ctx.locale.register(NS, DICTIONARIES), 'dsh-jira-board: dictionaries')
        } catch (error) {
          console.warn('dsh-jira-board: locale registration failed', error)
        }

        ctx.effect(() => {
          const style = document.createElement('style')
          style.dataset.plugin = PACKAGE_NAME
          style.textContent = CSS
          document.head.appendChild(style)
          return () => { style.remove() }
        }, 'dsh-jira-board: styles')

        const translate = makeTranslator(ctx)

        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: PACKAGE_NAME,
          kind: TAB_KIND,
          keepMounted: true,
          title: () => translate('chipTitle'),
          guide: [{
            id: 'panel',
            order: 40,
            title: () => translate('title'),
            description: () => translate('guide.description'),
            icon: JiraMark,
          }],
        }), 'dsh-jira-board: tab type')

        // The Jira connection (address and PAT) lives in DSH's own Settings
        // panel, as one section beside the host's pages. The slot belongs to
        // the settings shell, so a deployment without it only loses the
        // section — the panel keeps working.
        ctx.effect(() => {
          try {
            return ctx.slots.inject('settings.section', () => ctx.slots.register({
              name: 'settings.section',
              id: 'jira',
              order: 30,
              label: () => translate('settings.title'),
              locale: NS,
            }, createJiraSettings({ ctx, ui })))
          } catch (error) {
            console.warn('dsh-jira-board: the settings shell is unavailable', error)
            return undefined
          }
        }, 'dsh-jira-board: settings section')

        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: PACKAGE_NAME,
          locale: NS,
        }, createJiraPanel(ctx, ui))), 'dsh-jira-board: tab body')

        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab.title',
          key: PACKAGE_NAME,
          locale: NS,
        }, createJiraPanelTitle(ui))), 'dsh-jira-board: tab title')

        // Quick entry from the Session header's utility row, like the GitLab
        // panel's branch chip: one click opens this plugin's tab for the
        // Session on screen.
        ctx.effect(() => ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
          name: 'conversation.session.header.utilities',
          id: 'jira-panel',
          // Far left of the utility row, ahead of change-request and sharing chips
          // that can grow wide; the row is right-aligned and clips at the edge.
          order: -100,
          locale: NS,
        }, function JiraHeaderAction() {
          return h('button', {
            type: 'button',
            className: 'jira-header-button',
            title: translate('title'),
            onClick: () => {
              try {
                if (typeof ctx.sidebarRight?.openTab === 'function') ctx.sidebarRight.openTab(TAB_KIND)
              } catch (error) {
                console.warn('dsh-jira-board: opening the panel from the header failed', error)
              }
            },
          },
            h(JiraMark, { size: 14, className: 'jira-chip-glyph' }),
          )
        })), 'dsh-jira-board: header quick entry')

        // Teardown: stop this plugin's tab occurrences and leave every other tab
        // alone. A saved layout for a Session this window never adopted has no
        // store to close into; `closeIn` is a no-op there, as the Sidebar's own
        // supported cleanup allows.
        ctx.effect(() => () => {
          if (typeof ctx.get !== 'function') return
          const sidebar = ctx.get('sidebarRight')
          if (sidebar === undefined || sidebar === null) return
          let open = []
          try {
            open = sidebar.openTabs?.getSnapshot?.() ?? []
          } catch (error) {
            console.warn('dsh-jira-board: reading open tabs failed', error)
            return
          }
          for (const occurrence of open) {
            if (occurrence?.kind !== TAB_KIND) continue
            try {
              sidebar.closeIn(occurrence.sessionId, occurrence.tabId)
            } catch (error) {
              console.warn('dsh-jira-board: closing its tab failed', error)
            }
          }
        }, 'dsh-jira-board: close own tabs')
      },
    }
  },
})
