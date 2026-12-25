/**
 * The Jira connection settings, rendered as one section of DSH's Settings
 * panel (`settings.section`). The panel itself no longer owns a connection
 * form: the address and the PAT live here, and the panel only reads them.
 */
import { callHost, isAbort, readStatus } from './host.js'
import { makeComponents } from './components.js'
import { makeTranslator } from './i18n.js'

/**
 * The account the host reports, as one line of text. Jira answers with a
 * record of names, so the display name is preferred over the login name.
 * @param {any} account the account record.
 * @returns {string} the name to show.
 */
function accountName(account) {
  if (typeof account === 'string') return account
  if (typeof account?.displayName === 'string' && account.displayName !== '') return account.displayName
  if (typeof account?.name === 'string' && account.name !== '') return account.name
  return ''
}

/**
 * Build the settings section component for one plugin context.
 * @param {{ctx: object, ui: {h: Function, React: object, primitives: object}}} parts the plugin context and the runtime.
 * @returns {Function} the section component.
 */
export function createJiraSettings({ ctx, ui }) {
  const { h, React, primitives } = ui
  const { SettingsForm, SettingsSecretField, SettingsValueField } = primitives
  const { Failure } = makeComponents(ui)

  const translate = makeTranslator(ctx)

  return function JiraSettingsSection() {
    const [site, setSite] = React.useState('')
    const [pat, setPat] = React.useState('')
    const [stored, setStored] = React.useState('')
    const [account, setAccount] = React.useState(null)
    const [configured, setConfigured] = React.useState(false)
    const [busy, setBusy] = React.useState(false)
    const [error, setError] = React.useState(null)
    const [saved, setSaved] = React.useState(false)

    // Read the stored connection once: it shows which site and account the
    // panel is talking to, and prefills the address for a token rotation.
    React.useEffect(() => {
      let cancelled = false
      const controller = new AbortController()
      void (async () => {
        try {
          const status = await readStatus(controller.signal)
          if (cancelled) return
          setSite(status.siteUrl)
          setStored(status.siteUrl)
          setAccount(status.account)
          setConfigured(status.configured === true)
        } catch (err) {
          if (cancelled || isAbort(err)) return
          if (err?.code === 'invalid-credentials') {
            setSite(typeof err.details?.siteUrl === 'string' ? err.details.siteUrl : '')
            setAccount(null)
            setConfigured(false)
            setError(err)
            return
          }
          setError(err)
        }
      })()
      return () => { cancelled = true; controller.abort() }
    }, [])

    /**
     * Verify the entered address and token, then store them.
     */
    async function save() {
      if (busy) return
      if (site.trim() === '') {
        setError({ code: 'setup', message: translate('setup.errorSite') })
        return
      }
      if (pat.trim() === '') {
        setError({ code: 'setup', message: translate('setup.errorPat') })
        return
      }
      setBusy(true)
      setError(null)
      setSaved(false)
      try {
        const value = await callHost('connect', { siteUrl: site, pat })
        const address = typeof value?.siteUrl === 'string' && value.siteUrl !== '' ? value.siteUrl : site
        setSite(address)
        setStored(address)
        setAccount(value?.account ?? null)
        setConfigured(true)
        setPat('')
        setSaved(true)
      } catch (err) {
        if (!isAbort(err)) setError(err)
      } finally {
        setBusy(false)
      }
    }

    return h(SettingsForm, {
      labels: {
        unavailable: translate('settings.unavailable'),
        readOnly: translate('settings.readOnly'),
        saveFailed: translate('settings.saveFailed'),
        save: translate('setup.connect'),
        saving: translate('setup.connecting'),
      },
      state: {
        available: true,
        writable: true,
        dirty: site !== stored || pat !== '',
        // Required fields are validated in save(); the async status load starts empty.
        invalid: false,
        saving: busy,
        failed: false,
      },
      onSave: () => { void save() },
      onDiscard: () => setPat(''),
      children: h('div', { className: 'jira-settings' },
        h('h3', { className: 'jira-settings-title' }, translate('settings.title')),
        h('p', { className: 'jira-hint' }, translate('settings.hint')),
        configured
          ? h('p', { className: 'jira-settings-state' },
            h('span', { className: 'jira-chip-key' }, translate('settings.state')),
            h('span', { className: 'jira-settings-value' },
              site,
              account === null ? null : h('span', { className: 'jira-settings-account' }, ` · ${accountName(account)}`)))
          : null,
        h(SettingsValueField, {
          id: 'jira-site',
          label: translate('setup.site'),
          text: site,
          placeholder: translate('setup.sitePlaceholder'),
          overridden: false,
          overriddenLabel: '',
          resetLabel: '',
          invalidLabel: translate('setup.errorSite'),
          invalid: false,
          disabled: busy,
          onEdit: setSite,
        }),
        h(SettingsSecretField, {
          id: 'jira-pat',
          label: translate('setup.pat'),
          hint: translate('settings.hint'),
          text: pat,
          configured,
          stateLabel: configured ? translate('settings.configured') : translate('settings.notConfigured'),
          disabled: busy,
          onEdit: setPat,
        }),
        error === null ? null : h(Failure, { error, t: translate }),
        saved ? h('p', { className: 'jira-success' }, translate('settings.saved')) : null,
      ),
    })
  }
}
