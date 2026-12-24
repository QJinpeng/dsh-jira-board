/**
 * The Jira panel body: its state, the host reads and writes behind that state,
 * and the list / detail / analysis renders.
 *
 * `createJiraPanel(ctx, ui)` builds the slot component for one plugin context;
 * `ui` carries the runtime `h` and `React` the host injects, since React is not
 * importable at module top level in the browser bundle.
 */
import { DEFAULT_SITE, DEFAULT_FILTERS, ANALYSIS_SKILL } from './constants.js'
import { translateOf } from './i18n.js'
import { callHost, isAbort } from './host.js'
import { localeTag, formatDateTime, formatRelative, formatBytes, truncateText } from './format.js'
import { sanitizeHtml, attachmentProxyUrl } from './sanitize.js'
import { extractArchivesInPlace } from './unzip.js'
import { makeIcons } from './icons.js'
import { makeComponents } from './components.js'

/**
 * Subscribe to the Client locale preference.
 * @param {object} ctx client plugin context.
 * @param {object} React the runtime React.
 * @returns {string} the active locale id.
 */
function useLocaleId(ctx, React) {
  const [, force] = React.useReducer(revision => revision + 1, 0)
  React.useEffect(() => {
    if (typeof ctx.locale?.subscribe !== 'function') return undefined
    return ctx.locale.subscribe(() => force())
  }, [])
  try {
    return ctx.locale?.getLocale?.().active ?? 'en'
  } catch {
    return 'en'
  }
}

/**
 * Build the panel body bound to its plugin context.
 * @param {object} ctx client plugin context, used for locale only.
 * @param {{ h: Function, React: object }} ui runtime React.createElement and React.
 * @returns {Function} the slot component.
 */
export function createJiraPanel(ctx, ui) {
  const { h, React } = ui
  const { JiraGlyph } = makeIcons(ui)
  const { Field, StatusChip, Failure, Loading, MultiSelect } = makeComponents(ui)

  /**
   * A detail value clamped to two lines. The toggle only appears when the text
   * really overflows; a hidden clamped copy does the measuring.
   * @param {{text: string, expanded: boolean, onToggle: Function, expandLabel: string, collapseLabel: string}} props text and labels.
   * @returns {React.ReactElement} the value and optional toggle.
   */
  function ClampedValue({ text, expanded, onToggle, expandLabel, collapseLabel }) {
    const measureRef = React.useRef(null)
    const [overflowing, setOverflowing] = React.useState(false)
    React.useLayoutEffect(() => {
      setOverflowing(false)
      const node = measureRef.current
      if (node === null) return undefined
      const measure = () => setOverflowing(node.scrollHeight > node.clientHeight + 1)
      measure()
      if (typeof ResizeObserver === 'function') {
        const observer = new ResizeObserver(measure)
        observer.observe(node)
        return () => observer.disconnect()
      }
      window.addEventListener('resize', measure)
      return () => window.removeEventListener('resize', measure)
    }, [text])
    return h(React.Fragment, null,
      h('span', { className: expanded === true ? undefined : 'jira-clamp' }, text),
      h('span', { ref: measureRef, className: 'jira-clamp jira-measure', 'aria-hidden': true }, text),
      overflowing === true
        ? h('button', {
          type: 'button', className: 'jira-field-more',
          'aria-expanded': expanded === true,
          onClick: () => onToggle(),
        }, expanded === true ? collapseLabel : expandLabel)
        : null,
    )
  }

  /**
   * @param {{useTabInfo?: Function, t?: Function, sessionId?: string}} props slot props.
   * @returns {React.ReactElement} the panel.
   */
  return function JiraPanel({ useTabInfo, t, sessionId }) {
    const info = typeof useTabInfo === 'function' ? useTabInfo() : undefined
    const signal = info?.tab?.signal
    const tabActions = info?.tab?.actions
    const localeId = useLocaleId(ctx, React)
    const translate = translateOf(t)

    /** One of `opening`, `setup`, `ready`, or `failed`. */
    const [phase, setPhase] = React.useState('opening')
    const [bootError, setBootError] = React.useState(null)
    const [bootAttempt, setBootAttempt] = React.useState(0)
    const [connection, setConnection] = React.useState(null)
    const [setupSite, setSetupSite] = React.useState(DEFAULT_SITE)
    const [setupPat, setSetupPat] = React.useState('')
    const [setupBusy, setSetupBusy] = React.useState(false)
    const [setupError, setSetupError] = React.useState(null)
    const [query, setQuery] = React.useState('')
    const [filters, setFilters] = React.useState(DEFAULT_FILTERS)
    const [meta, setMeta] = React.useState(null)
    const [metaError, setMetaError] = React.useState(null)
    const [advanced, setAdvanced] = React.useState(false)
    /** Whether the filter bar shows every filter trigger, or only the active ones. */
    const [filtersOpen, setFiltersOpen] = React.useState(false)
    /** Multiple {id, path, branch, branches, error, loading} entries prepared for analysis. */
    const [sources, setSources] = React.useState([{ id: 1, path: '', branch: '', branches: [], error: null, loading: false }])
    const [analyzeBusy, setAnalyzeBusy] = React.useState(false)
    /** Installed skills offered as extra analysis instructions. */
    const [skillOptions, setSkillOptions] = React.useState([])
    const [selectedSkills, setSelectedSkills] = React.useState([])
    const [skillLoading, setSkillLoading] = React.useState(false)
    const [skillError, setSkillError] = React.useState(null)
    const sourceId = React.useRef(1)
    /** @returns {object} a fresh blank source entry with a stable id. */
    function blankSource() {
      sourceId.current += 1
      return { id: sourceId.current, path: '', branch: '', branches: [], error: null, loading: false }
    }
    const [list, setList] = React.useState(null)
    const [listError, setListError] = React.useState(null)
    const [listLoading, setListLoading] = React.useState(null)
    const [screen, setScreen] = React.useState('list')
    const [issueKey, setIssueKey] = React.useState(null)
    const [detail, setDetail] = React.useState(null)
    const [detailError, setDetailError] = React.useState(null)
    const [detailLoading, setDetailLoading] = React.useState(false)
    const [commentText, setCommentText] = React.useState('')
    const [commentBusy, setCommentBusy] = React.useState(false)
    const [transitionId, setTransitionId] = React.useState('')
    const [transitionBusy, setTransitionBusy] = React.useState(false)
    /** Keys of long detail fields the user has expanded. */
    const [expandedFields, setExpandedFields] = React.useState([])
    /** Attachment ids ticked in the current issue. */
    const [selectedAttachments, setSelectedAttachments] = React.useState([])
    /** FileSystemDirectoryHandle chosen for attachment downloads, when supported. */
    const [attachmentDir, setAttachmentDir] = React.useState(null)
    const [attachmentDirName, setAttachmentDirName] = React.useState('')
    const [attachmentBusy, setAttachmentBusy] = React.useState(false)
    /** { index, fraction, count } while downloading, else null. */
    const [attachmentProgress, setAttachmentProgress] = React.useState(null)
    const [attachmentError, setAttachmentError] = React.useState(null)
    const [actionError, setActionError] = React.useState(null)
    const [notice, setNotice] = React.useState(null)

    const listGeneration = React.useRef(0)
    const detailGeneration = React.useRef(0)
    /** The pasted query last submitted, which refresh repeats. */
    const searchTerm = React.useRef('')
    /** The stored site, so a mid-session rejection can pre-fill the form. */
    const siteRef = React.useRef(DEFAULT_SITE)

    React.useEffect(() => {
      if (screen !== 'issue' || sessionId === undefined) return undefined
      if (typeof ctx.remote?.skills?.list !== 'function') {
        setSkillError({ code: 'skills', message: translate('analyze.skillsFailed') })
        return undefined
      }
      let cancelled = false
      const controller = new AbortController()
      setSkillLoading(true)
      setSkillError(null)
      ;(async () => {
        try {
          const result = await ctx.remote.skills.list({ sessionId }, controller.signal)
          if (result?.ok !== true) throw new Error(result?.error?.message ?? translate('analyze.skillsFailed'))
          const skills = Array.isArray(result.value?.skills) ? result.value.skills : []
          const names = skills
            .map(skill => skill?.name)
            .filter(name => typeof name === 'string' && name !== '' && name !== ANALYSIS_SKILL)
          if (cancelled) return
          setSkillOptions(names.map(name => ({ value: name, label: name })))
          setSelectedSkills(current => current.filter(name => names.includes(name)))
        } catch (error) {
          if (!cancelled && !isAbort(error)) setSkillError({ code: 'skills', message: translate('analyze.skillsFailed') })
        } finally {
          if (!cancelled) setSkillLoading(false)
        }
      })()
      return () => {
        cancelled = true
        controller.abort()
      }
    }, [sessionId, screen])

    /**
     * Read one search page into the list, replacing it or appending to it.
     * @param {Record<string, unknown>} args host search arguments.
     * @param {'replace' | 'append'} mode how the page joins the list.
     * @param {AbortSignal} [ctrlSignal] request cancellation.
     */
    async function loadPage(args, mode, ctrlSignal) {
      const generation = ++listGeneration.current
      setListLoading(mode)
      setListError(null)
      try {
        const value = await callHost('search', args, ctrlSignal ?? signal)
        if (generation !== listGeneration.current) return
        if (typeof args.query === 'string' && mode === 'replace') searchTerm.current = args.query
        const issues = Array.isArray(value?.issues) ? value.issues : []
        const total = typeof value?.total === 'number' ? value.total : issues.length
        setList(current => {
          if (mode === 'append' && current !== null) {
            return {
              jql: value?.jql ?? current.jql,
              filterName: value?.filterName ?? current.filterName,
              issues: current.issues.concat(issues),
              total,
            }
          }
          return { jql: value?.jql ?? '', filterName: value?.filterName ?? null, issues, total }
        })
      } catch (error) {
        if (generation !== listGeneration.current || isAbort(error)) return
        if (error?.code === 'not-connected') {
          setPhase('setup')
          return
        }
        if (error?.code === 'invalid-credentials') {
          setSetupSite(siteRef.current)
          setSetupError(error)
          setPhase('setup')
          return
        }
        setListError(error)
      } finally {
        if (generation === listGeneration.current) setListLoading(null)
      }
    }

    /**
     * Run the query the filter box currently holds.
     * @param {string} raw the filter box value.
     */
    function runQuery(raw) {
      void loadPage({ query: raw, startAt: 0 }, 'replace')
    }

    /**
     * Run the structured filter bar from its first page.
     * @param {Record<string, any>} [next] the filter state to run; defaults to the bar's current state.
     */
    function runFilters(next = filters) {
      const value = {
        projects: next.projects.slice(),
        issueTypes: next.issueTypes.slice(),
        statuses: next.statuses.slice(),
        priorities: next.priorities.slice(),
        assignee: next.assignee,
        text: next.text.trim(),
        unresolvedOnly: next.unresolvedOnly !== false,
      }
      searchTerm.current = ''
      setList(null)
      void loadPage({ filters: value, startAt: 0 }, 'replace')
    }

    /** Clear every filter and read the default list again. */
    function resetFilters() {
      const empty = {
        projects: [], issueTypes: [], statuses: [], priorities: [], assignee: 'currentUser', text: '',
        unresolvedOnly: true,
      }
      setFilters(empty)
      setQuery('')
      setAdvanced(false)
      searchTerm.current = ''
      setList(null)
      void loadPage({ filters: empty, startAt: 0 }, 'replace')
    }

    /** Read the next page of the current query. */
    function loadMore() {
      if (list === null || listLoading !== null) return
      void loadPage({ jql: list.jql, filterName: list.filterName, startAt: list.issues.length }, 'append')
    }

    /** Re-read the first page of the current query. */
    function refreshList() {
      if (list !== null) void loadPage({ jql: list.jql, filterName: list.filterName, startAt: 0 }, 'replace')
      else void loadPage({ query: searchTerm.current, startAt: 0 }, 'replace')
    }

    /**
     * Read one issue with its comments and available transitions.
     * A comments or transitions failure does not hide the issue itself.
     * @param {string} key issue key.
     * @param {AbortSignal} ctrlSignal request cancellation.
     * @returns {Promise<Record<string, any>>} the bundle the detail view draws.
     */
    async function loadIssueBundle(key, ctrlSignal) {
      const [issueResult, commentsResult, transitionsResult] = await Promise.allSettled([
        callHost('issue', { key }, ctrlSignal),
        callHost('comments', { key }, ctrlSignal),
        callHost('transitions', { key }, ctrlSignal),
      ])
      if (issueResult.status === 'rejected') throw issueResult.reason
      return {
        issue: issueResult.value,
        comments: commentsResult.status === 'fulfilled' ? commentsResult.value : null,
        commentsError: commentsResult.status === 'rejected' ? commentsResult.reason : null,
        transitions: transitionsResult.status === 'fulfilled' && Array.isArray(transitionsResult.value)
          ? transitionsResult.value
          : [],
        transitionsError: transitionsResult.status === 'rejected' ? transitionsResult.reason : null,
      }
    }

    /**
     * Open one issue in the detail view.
     * @param {string} key issue key.
     */
    async function openIssue(key) {
      const generation = ++detailGeneration.current
      setScreen('issue')
      setIssueKey(key)
      setDetail(null)
      setDetailError(null)
      setActionError(null)
      setNotice(null)
      setCommentText('')
      setTransitionId('')
      setExpandedFields([])
      setSelectedAttachments([])
      setAttachmentError(null)
      setAttachmentProgress(null)
      setSources([blankSource()])
      setDetailLoading(true)
      try {
        const value = await loadIssueBundle(key, signal)
        if (generation !== detailGeneration.current) return
        setDetail(value)
        setTransitionId('')
      } catch (error) {
        if (generation !== detailGeneration.current || isAbort(error)) return
        setDetailError(error)
      } finally {
        if (generation === detailGeneration.current) setDetailLoading(false)
      }
    }

    /** Re-read the open issue after the user changed it. */
    async function refreshDetail() {
      const key = issueKey
      if (key === null) return
      const generation = ++detailGeneration.current
      setDetailLoading(true)
      try {
        const value = await loadIssueBundle(key, signal)
        if (generation !== detailGeneration.current) return
        setDetail(value)
        setDetailError(null)
        setTransitionId(previous => (value.transitions.some(transition => transition.id === previous) ? previous : ''))
      } catch (error) {
        if (generation !== detailGeneration.current || isAbort(error)) return
        setDetailError(error)
      } finally {
        if (generation === detailGeneration.current) setDetailLoading(false)
      }
    }

    /** Post the comment composer's text, then re-read the issue. */
    async function submitComment() {
      const key = issueKey
      const text = commentText.trim()
      if (key === null || text === '' || commentBusy) return
      setCommentBusy(true)
      setActionError(null)
      setNotice(null)
      try {
        await callHost('comment', { key, body: text }, signal)
        setCommentText('')
        setNotice(translate('notice.commentAdded'))
        await refreshDetail()
      } catch (error) {
        if (!isAbort(error)) setActionError(error)
      } finally {
        setCommentBusy(false)
      }
    }

    /** Apply the selected transition, then re-read the issue and the list. */
    async function submitTransition() {
      const key = issueKey
      if (key === null || transitionId === '' || transitionBusy) return
      const id = transitionId
      setTransitionBusy(true)
      setActionError(null)
      setNotice(null)
      try {
        await callHost('transition', { key, transitionId: id }, signal)
        setNotice(translate('notice.transitioned'))
        setTransitionId('')
        await refreshDetail()
        if (list !== null) void loadPage({ jql: list.jql, filterName: list.filterName, startAt: 0 }, 'replace')
      } catch (error) {
        if (!isAbort(error)) setActionError(error)
      } finally {
        setTransitionBusy(false)
      }
    }

    /**
     * Sanitize a Jira filename so it can be used as a local file name.
     * @param {unknown} name Jira attachment filename.
     * @returns {string} a safe file name.
     */
    function safeAttachmentName(name) {
      const cleaned = String(name ?? 'attachment').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').trim()
      return cleaned.slice(0, 120) || 'attachment'
    }

    /**
     * Sort attachments oldest first, then by id for a stable order.
     * @param {any[]} list raw attachments.
     * @returns {any[]} sorted copy.
     */
    function sortAttachments(list) {
      return list.slice().sort((a, b) => {
        const left = Date.parse(typeof a?.created === 'string' ? a.created : '')
        const right = Date.parse(typeof b?.created === 'string' ? b.created : '')
        return (Number.isFinite(left) ? left : 0) - (Number.isFinite(right) ? right : 0)
          || String(a?.id ?? '').localeCompare(String(b?.id ?? ''))
      })
    }

    /** Ask the user for a download folder, when the browser allows it. */
    async function chooseAttachmentFolder() {
      if (typeof window === 'undefined' || typeof window.showDirectoryPicker !== 'function') {
        setAttachmentError({ code: 'unsupported', message: translate('attachment.folderUnsupported') })
        return null
      }
      try {
        const handle = await window.showDirectoryPicker()
        setAttachmentDir(handle)
        setAttachmentDirName(typeof handle?.name === 'string' ? handle.name : '')
        setAttachmentError(null)
        return handle
      } catch (error) {
        if (error?.name === 'AbortError') return null
        setAttachmentError({ code: 'folder', message: translate('attachment.failed') })
        return null
      }
    }

    /** Reuse the chosen folder or open the picker once. */
    async function ensureAttachmentFolder() {
      if (attachmentDir !== null) return attachmentDir
      return chooseAttachmentFolder()
    }

    /** Download the ticked attachments into `<folder>/<issue key>/`. */
    async function downloadSelectedAttachments() {
      const key = issueKey
      if (key === null || attachmentBusy || selectedAttachments.length === 0) return
      const chosen = sortAttachments(Array.isArray(detail?.issue?.attachments) ? detail.issue.attachments : [])
        .filter(attachment => selectedAttachments.includes(attachment.id))
      if (chosen.length === 0) return
      setAttachmentBusy(true)
      setAttachmentError(null)
      setNotice(null)
      setAttachmentProgress({ index: 0, fraction: 0, count: chosen.length })
      try {
        const dir = await ensureAttachmentFolder()
        const readBlob = async (url, index, expectedSize) => {
          const response = await fetch(url, { signal })
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
          const headerLength = Number(response.headers.get('content-length'))
          const length = Number.isFinite(headerLength) && headerLength > 0 ? headerLength : Number(expectedSize)
          if (response.body === null || !Number.isFinite(length) || length <= 0) {
            const blob = await response.blob()
            setAttachmentProgress({ index, fraction: 1, count: chosen.length })
            return blob
          }
          const reader = response.body.getReader()
          const chunks = []
          let received = 0
          let lastPaint = 0
          for (;;) {
            const { done, value } = await reader.read()
            if (done === true) break
            chunks.push(value)
            received += value.byteLength
            const now = Date.now()
            if (now - lastPaint > 100) {
              lastPaint = now
              setAttachmentProgress({ index, fraction: Math.min(1, received / length), count: chosen.length })
              if (typeof requestAnimationFrame === 'function') {
                await new Promise(resolve => requestAnimationFrame(() => resolve(undefined)))
              }
            }
          }
          setAttachmentProgress({ index, fraction: 1, count: chosen.length })
          return new Blob(chunks, { type: response.headers.get('content-type') ?? 'application/octet-stream' })
        }
        for (let index = 0; index < chosen.length; index += 1) {
          const attachment = chosen[index]
          const url = attachmentProxyUrl(attachment.id, attachment.filename, true)
          if (dir !== null && typeof dir.getDirectoryHandle === 'function') {
            const folder = await dir.getDirectoryHandle(key, { create: true })
            const handle = await folder.getFileHandle(safeAttachmentName(attachment.filename), { create: true })
            const blob = await readBlob(url, index, attachment.size)
            const writable = await handle.createWritable()
            await writable.write(blob)
            await writable.close()
          } else {
            const link = document.createElement('a')
            link.href = url
            link.download = `${key}-${safeAttachmentName(attachment.filename)}`
            document.body.appendChild(link)
            link.click()
            link.remove()
            setAttachmentProgress({ index, fraction: 1, count: chosen.length })
          }
          setAttachmentProgress({ index: index + 1, fraction: 0, count: chosen.length })
        }
        // Download done: unpack any archive the download left in the issue
        // directory, in place. The browser-download fallback has no directory
        // handle, so there is nothing to scan there.
        let extractedCount = 0
        if (dir !== null && typeof dir.getDirectoryHandle === 'function') {
          extractedCount = await extractArchivesInPlace(await dir.getDirectoryHandle(key, { create: true }))
        }
        const downloaded = translate('attachment.downloaded', { count: chosen.length })
        setNotice(extractedCount > 0
          ? `${downloaded} ${translate('attachment.extracted', { count: extractedCount })}`
          : downloaded)
        setSelectedAttachments([])
      } catch (error) {
        if (!isAbort(error)) setAttachmentError({ code: 'download', message: translate('attachment.failed') })
      } finally {
        setAttachmentBusy(false)
        setAttachmentProgress(null)
      }
    }

    /** Verify and store the connection form's values, then open the list. */
    async function saveConnection(event) {
      if (typeof event?.preventDefault === 'function') event.preventDefault()
      if (setupBusy) return
      if (setupSite.trim() === '') {
        setSetupError({ code: 'setup', message: translate('setup.errorSite') })
        return
      }
      if (setupPat.trim() === '') {
        setSetupError({ code: 'setup', message: translate('setup.errorPat') })
        return
      }
      setSetupBusy(true)
      setSetupError(null)
      try {
        const value = await callHost('connect', { siteUrl: setupSite, pat: setupPat }, signal)
        const siteUrl = typeof value?.siteUrl === 'string' && value.siteUrl !== '' ? value.siteUrl : setupSite
        siteRef.current = siteUrl
        setConnection({ siteUrl, account: value?.account ?? null })
        setSetupPat('')
        setBootError(null)
        setList(null)
        setListError(null)
        setScreen('list')
        setPhase('ready')
        searchTerm.current = ''
        setFilters(DEFAULT_FILTERS)
        const defaultJql = typeof value?.defaultJql === 'string' ? value.defaultJql.trim() : ''
        if (defaultJql !== '') {
          setQuery(defaultJql)
          setAdvanced(true)
        } else {
          setQuery('')
          setAdvanced(false)
        }
        await loadPage({ query: defaultJql, startAt: 0 }, 'replace')
      } catch (error) {
        if (!isAbort(error)) setSetupError(error)
      } finally {
        setSetupBusy(false)
      }
    }

    /** Open the connection form pre-filled with the current site. */
    function openSettings() {
      setSetupSite(connection?.siteUrl ?? DEFAULT_SITE)
      setSetupPat('')
      setSetupError(null)
      setPhase('setup')
    }

    /** Leave the connection form without changing the stored connection. */
    function cancelSettings() {
      setSetupError(null)
      setSetupPat('')
      setPhase('ready')
    }

    /** Open the list from the detail view. */
    function backToList() {
      detailGeneration.current += 1
      setScreen('list')
      setIssueKey(null)
      setDetail(null)
      setDetailError(null)
      setActionError(null)
      setNotice(null)
      setSources([blankSource()])
      setDetailLoading(false)
    }

    // Opening state: ask the host whether a connection exists and which
    // account it speaks for, then start on the list. The tab's signal ends
    // the read when the occurrence disappears.
    React.useEffect(() => {
      let cancelled = false
      const controller = new AbortController()
      const abort = () => { controller.abort() }
      if (signal !== undefined) {
        if (signal.aborted) controller.abort()
        else signal.addEventListener('abort', abort, { once: true })
      }
      setPhase('opening')
      setBootError(null)
      void (async () => {
        try {
          const status = await callHost('status', {}, controller.signal)
          if (cancelled) return
          if (status?.configured === true) {
            setConnection({ siteUrl: status.siteUrl, account: status.account ?? null })
            siteRef.current = typeof status.siteUrl === 'string' && status.siteUrl !== '' ? status.siteUrl : DEFAULT_SITE
            setPhase('ready')
            const defaultJql = typeof status.defaultJql === 'string' ? status.defaultJql.trim() : ''
            if (defaultJql !== '') {
              setQuery(defaultJql)
              setAdvanced(true)
              await loadPage({ query: defaultJql, startAt: 0 }, 'replace', controller.signal)
            } else {
              await loadPage({ query: '', startAt: 0 }, 'replace', controller.signal)
            }
          } else {
            setSetupSite(status?.defaultSite ?? DEFAULT_SITE)
            setPhase('setup')
          }
        } catch (error) {
          if (cancelled || isAbort(error)) return
          if (error?.code === 'invalid-credentials') {
            setSetupSite(error.details?.siteUrl ?? DEFAULT_SITE)
            setSetupError(error)
            setPhase('setup')
          } else {
            setBootError(error)
            setPhase('failed')
          }
        }
      })()
      return () => {
        cancelled = true
        controller.abort()
        signal?.removeEventListener('abort', abort)
      }
    }, [bootAttempt])

    // Filter options: read once per connection, and never block the list.
    React.useEffect(() => {
      if (connection === null) return undefined
      let cancelled = false
      setMeta(null)
      setMetaError(null)
      void (async () => {
        try {
          const value = await callHost('meta', {}, signal)
          if (!cancelled) setMeta(value ?? null)
        } catch (error) {
          if (!cancelled && !isAbort(error)) setMetaError(error)
        }
      })()
      return () => { cancelled = true }
    }, [connection])

    // The kit's refresh command reloads whichever view is showing.
    React.useEffect(() => {
      if (tabActions === undefined || typeof tabActions.bindCommands !== 'function') return undefined
      return tabActions.bindCommands({
        refresh: () => {
          if (screen === 'issue') void refreshDetail()
          else refreshList()
        },
      })
    }, [tabActions, screen])

    /** @returns {React.ReactElement} the panel's header. */
    function renderHeader() {
      // The back arrow leaves the detail view, or returns from the settings
      // form to the list without touching the stored connection.
      const canBack = screen === 'issue' || (phase === 'setup' && connection !== null)
      return h('div', { className: 'jira-header' },
        canBack
          ? h('button', {
            type: 'button', className: 'jira-icon-button', 'aria-label': translate('back'), title: translate('back'),
            onClick: screen === 'issue' ? backToList : cancelSettings,
          }, h('svg', { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
            h('path', { d: 'M10 3 5 8l5 5', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' })))
          : null,
        phase !== 'setup'
          ? h('div', { className: 'jira-header-text' },
            h('div', { className: 'jira-header-title-row' },
              h(JiraGlyph, { size: 18, className: 'jira-header-logo' }),
              screen === 'issue' && issueKey !== '' ? h('div', { className: 'jira-header-title' }, issueKey) : null),
          )
          : h('div', { className: 'jira-header-title' }, translate('setup.title')),
        phase !== 'setup'
          ? h('button', {
            type: 'button', className: 'jira-icon-button', 'aria-label': translate('refresh'), title: translate('refresh'),
            disabled: phase !== 'ready' || (screen === 'list' ? listLoading !== null : detailLoading),
            onClick: () => { if (screen === 'issue') { void refreshDetail() } else { refreshList() } },
          }, h('svg', { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
            h('path', { d: 'M13 8a5 5 0 1 1-1.5-3.6M13 2.5V6h-3.5', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' })))
          : null,
        phase !== 'setup' && screen !== 'issue'
          ? h('button', {
            type: 'button', className: 'jira-icon-button', 'aria-label': translate('settings'), title: translate('settings'),
            disabled: phase === 'opening' || phase === 'setup',
            onClick: openSettings,
          }, h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true },
            h('circle', { cx: 12, cy: 12, r: 3, stroke: 'currentColor', strokeWidth: 2 }),
            h('path', { d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' })))
          : null,
      )
    }

    /** @returns {React.ReactElement} the connection form. */
    function renderSetup() {
      return h('div', { className: 'jira-scroll' },
        h('form', { className: 'jira-form', onSubmit: saveConnection },
          h('p', { className: 'jira-hint jira-setup-hint' }, translate('setup.hint')),
          h('label', { className: 'jira-label' },
            translate('setup.site'),
            h('input', {
              className: 'jira-input', type: 'text', inputMode: 'url', value: setupSite, autoComplete: 'off', spellCheck: false,
              placeholder: translate('setup.sitePlaceholder'),
              onChange: event => setSetupSite(event.target.value),
            }),
          ),
          h('label', { className: 'jira-label' },
            translate('setup.pat'),
            h('input', {
              className: 'jira-input', type: 'password', value: setupPat, autoComplete: 'off', spellCheck: false,
              placeholder: translate('setup.patPlaceholder'),
              onChange: event => setSetupPat(event.target.value),
            }),
          ),
          setupError === null ? null : h(Failure, { error: setupError, t: translate }),
          h('div', { className: 'jira-actions' },
            h('button', { type: 'submit', className: 'jira-button jira-button-primary', disabled: setupBusy },
              setupBusy ? translate('setup.connecting') : translate('setup.connect')),
          ),
        ),
      )
    }

    /**
     * Open the native folder picker and load the chosen repository's branches.
     * @param {number} id stable source entry id.
     */
    async function chooseSource(id) {
      if (typeof ctx.uiWorkspace?.pickDirectory !== 'function') {
        setSources(current => current.map(source => source.id === id
          ? { ...source, error: { message: translate('analyze.pickerUnavailable') } }
          : source))
        return
      }
      try {
        const path = await ctx.uiWorkspace.pickDirectory()
        if (path === null || path === undefined) return
        setSources(current => current.map(source => source.id === id
          ? { ...source, path, branch: '', branches: [], error: null, loading: true }
          : source))
        const value = await callHost('branches', { path }, signal)
        const branches = Array.isArray(value?.branches) ? value.branches : []
        setSources(current => current.map(source => source.id === id
          ? {
            ...source,
            branches,
            branch: branches.includes(value?.current) ? value.current : (branches[0] ?? ''),
            loading: false,
            error: branches.length === 0 ? { message: translate('analyze.branchNone') } : null,
          }
          : source))
      } catch (error) {
        if (isAbort(error)) return
        setSources(current => current.map(source => source.id === id
          ? { ...source, branches: [], branch: '', loading: false, error }
          : source))
      }
    }

    /**
     * Update one source entry.
     * @param {number} id stable source entry id.
     * @param {Record<string, unknown>} patch fields to merge.
     */
    function patchSource(id, patch) {
      setSources(current => current.map(source => source.id === id ? { ...source, ...patch } : source))
    }

    /** True when at least one source is fully ready and none is still loading. */
    const analysisReady = sources.length > 0 && sources.every(source => source.loading !== true)
      && sources.some(source =>
        typeof source.path === 'string' && source.path !== ''
        && typeof source.branch === 'string' && source.branch !== ''
        && source.error === null)

    /** Compose the analysis prompt from the issue and the prepared source/branch list. */
    function analysisPrompt() {
      const issue = detail?.issue
      if (issue === null || issue === undefined) return ''
      const chinese = localeId !== 'en'
      const status = issue.status?.name ?? ''
      const priority = issue.priority?.name ?? ''
      const extraSkills = selectedSkills.filter(name => name !== ANALYSIS_SKILL)
      const lines = []
      if (chinese) {
        lines.push(`先调用 skill 工具加载 ${ANALYSIS_SKILL}，按它的步骤分析这个 Jira issue。`)
        if (extraSkills.length > 0) {
          lines.push(`另外，先加载这些额外 skill 并遵循它们的要求：${extraSkills.join('、')}。`)
        }
        lines.push(`如需最新数据，调用 jira_issue 工具（key: ${issue.key}）。`)
        lines.push('', `Jira issue：${issue.key} ${issue.summary}`)
        lines.push(`状态：${status || '—'}；类型：${issue.issuetype || '—'}；优先级：${priority || '—'}；经办人：${issue.assignee || '—'}`)
        if (issue.description !== '') lines.push('', '描述：', truncateText(issue.description, 2000))
      } else {
        lines.push(`First load the ${ANALYSIS_SKILL} skill with the skill tool and follow its steps to analyze this Jira issue.`)
        if (extraSkills.length > 0) {
          lines.push(`Also load these extra skills first and follow their requirements: ${extraSkills.join(', ')}.`)
        }
        lines.push(`For live data, call the jira_issue tool (key: ${issue.key}).`)
        lines.push('', `Jira issue: ${issue.key} ${issue.summary}`)
        lines.push(`Status: ${status || '-'}; Type: ${issue.issuetype || '-'}; Priority: ${priority || '-'}; Assignee: ${issue.assignee || '-'}`)
        if (issue.description !== '') lines.push('', 'Description:', truncateText(issue.description, 2000))
      }
      const comments = Array.isArray(detail?.comments?.comments) ? detail.comments.comments.slice(-5) : []
      if (comments.length > 0) {
        lines.push('', chinese ? '最近评论：' : 'Recent comments:')
        comments.forEach(comment => lines.push(`- ${comment.author || (chinese ? '（未知）' : 'unknown')}: ${truncateText(comment.body, 300)}`))
      }
      if (Array.isArray(issue.attachments) && issue.attachments.length > 0) {
        lines.push('', `${chinese ? '附件' : 'Attachments'}: ${issue.attachments.map(attachment => attachment.filename).join(chinese ? '、' : ', ')}`)
      }
      const ready = sources.filter(source => source.path && source.branch && !source.error && !source.loading)
      if (ready.length > 0) {
        lines.push('', chinese ? '源码与分支（请在这些路径中定位代码，不要修改代码）：' : 'Source paths and branches (locate code in these paths; do not modify code):')
        ready.forEach(source => lines.push(`- ${source.path} @ ${source.branch}`))
      }
      lines.push('', chinese
        ? '要求：只分析、不修改 Jira。请给出问题定位、影响面、复现/验证步骤和修复建议。'
        : 'Requirements: analyze only; do not modify Jira. Cover the root cause, impact, reproduction or verification steps, and a suggested fix.')
      return lines.join('\n')
    }

    /** Send the analysis prompt into the current Session. */
    async function analyzeCurrent() {
      const prompt = analysisPrompt()
      if (prompt === '' || sessionId === undefined || !analysisReady || analyzeBusy) return
      setAnalyzeBusy(true)
      setActionError(null)
      setNotice(null)
      try {
        const binding = typeof ctx.sessions?.binding === 'function' ? ctx.sessions.binding(sessionId) : undefined
        if (binding === undefined) throw new Error('The Session is not loaded.')
        const result = await binding.session.prompt([{ type: 'text', text: prompt }], 'queue')
        if (result?.ok !== true) throw new Error(result?.error?.message ?? 'The prompt was refused.')
        setNotice(translate('analyze.sent'))
      } catch {
        setActionError({ code: 'analyze', message: translate('analyze.failed') })
      } finally {
        setAnalyzeBusy(false)
      }
    }

    /** Open a new Session with the analysis prompt in its composer. */
    function analyzeNew() {
      const prompt = analysisPrompt()
      if (prompt === '' || !analysisReady) return
      setActionError(null)
      setNotice(null)
      try {
        if (typeof ctx.uiWorkspace?.startSession !== 'function') throw new Error('Workspace service is unavailable.')
        ctx.uiWorkspace.startSession(undefined, { prompt, whenDraftExists: 'append' })
        setNotice(translate('analyze.draft'))
      } catch {
        setActionError({ code: 'analyze', message: translate('analyze.failed') })
      }
    }

    /** Copy the analysis prompt to the clipboard. */
    async function copyPrompt() {
      const prompt = analysisPrompt()
      if (prompt === '' || !analysisReady) return
      setActionError(null)
      try {
        await navigator.clipboard.writeText(prompt)
        setNotice(translate('analyze.copied'))
      } catch {
        setActionError({ code: 'analyze', message: translate('analyze.failed') })
      }
    }

    /** @returns {React.ReactElement} the filter bar above the issue list. */
    function renderFilterBar() {
      if (advanced) {
        return h('div', { className: 'jira-filter' },
          h('input', {
            className: 'jira-control', type: 'text', value: query, spellCheck: false,
            'aria-label': translate('filter.label'),
            placeholder: translate('filter.placeholder'),
            onChange: event => setQuery(event.target.value),
            onKeyDown: event => {
              if (event.key !== 'Enter') return
              event.preventDefault()
              runQuery(event.currentTarget.value)
            },
          }),
          h('div', { className: 'jira-actions' },
            h('button', {
              type: 'button', className: 'jira-button jira-button-primary', disabled: listLoading !== null,
              onClick: () => runQuery(query),
            }, translate('filter.query')),
            h('button', { type: 'button', className: 'jira-button', onClick: () => setAdvanced(false) }, translate('filters.basic')),
          ),
        )
      }
      const projects = Array.isArray(meta?.projects) ? meta.projects : []
      const namesOf = value => (Array.isArray(value) ? value : [])
        .map(item => item?.name)
        .filter(name => typeof name === 'string' && name !== '')
      const issueTypes = namesOf(meta?.issueTypes)
      const statuses = namesOf(meta?.statuses)
      const priorities = namesOf(meta?.priorities)
      const any = translate('filters.all')
      const optionsOf = names => names.map(name => ({ value: name, label: name }))

      const assigneeMode = filters.assignee === 'currentUser' || filters.assignee === 'all'
        ? filters.assignee
        : 'custom'
      const projectOptions = projects.map(project => ({ value: project.key, label: project.key + ' · ' + project.name }))
      const listOf = key => (Array.isArray(filters[key]) ? filters[key] : [])

      /** Every filter that currently narrows the list, as label/value pairs. */
      const activeFilters = []
      if (listOf('projects').length > 0) {
        activeFilters.push({ key: 'projects', label: translate('filters.project'), value: listOf('projects').join(', ') })
      }
      if (listOf('issueTypes').length > 0) {
        activeFilters.push({ key: 'issueTypes', label: translate('filters.issueType'), value: listOf('issueTypes').join(', ') })
      }
      if (listOf('statuses').length > 0) {
        activeFilters.push({ key: 'statuses', label: translate('filters.status'), value: listOf('statuses').join(', ') })
      }
      if (listOf('priorities').length > 0) {
        activeFilters.push({ key: 'priorities', label: translate('filters.priority'), value: listOf('priorities').join(', ') })
      }
      if (assigneeMode === 'custom' && filters.assignee !== '') {
        activeFilters.push({ key: 'assignee', label: translate('filters.assignee'), value: filters.assignee })
      }
      if (filters.unresolvedOnly === false) {
        activeFilters.push({ key: 'unresolvedOnly', label: translate('filters.unresolved'), value: translate('filters.all') })
      }

      /**
       * Drop one filter from the current filter state.
       * @param {string} key filter-state key.
       */
      function clearFilter(key) {
        setFilters(current => key === 'assignee'
          ? { ...current, assignee: 'currentUser' }
          : key === 'unresolvedOnly'
            ? { ...current, unresolvedOnly: true }
            : { ...current, [key]: [] })
      }

      const chip = (key, labelKey, value) => h('span', { key, className: 'jira-filter-chip jira-chip-active' },
        h('span', { className: 'jira-chip-key' }, labelKey),
        h('span', { className: 'jira-chip-value' }, value),
        h('button', {
          type: 'button', className: 'jira-chip-remove', 'aria-label': translate('filters.removeFilter'),
          onClick: () => clearFilter(key),
        }, '×'),
      )

      return h('div', { className: 'jira-filters' },
        h('div', { className: 'jira-filter-bar' },
          h('button', {
            type: 'button', className: 'jira-filter-chip jira-filter-chip-toggle', 'aria-expanded': filtersOpen,
            onClick: () => setFiltersOpen(open => !open),
          },
            h('span', { className: 'jira-chip-key' }, translate('filters.toggle')),
            activeFilters.length > 0
              ? h('span', { className: 'jira-chip-count' }, String(activeFilters.length))
              : null,
            h('span', { className: 'jira-chip-caret', 'aria-hidden': true }, filtersOpen ? '▴' : '▾'),
          ),
          filtersOpen
            ? h(MultiSelect, {
              variant: 'chip', label: translate('filters.project'), options: projectOptions,
              selected: listOf('projects'), allLabel: any, doneLabel: translate('filters.done'),
              searchPlaceholder: translate('filters.findProject'),
              clearLabel: translate('filters.clearSearch'), noMatchLabel: translate('filters.noMatch'),
              onChange: next => setFilters(current => ({ ...current, projects: next })),
            })
            : null,
          filtersOpen
            ? h(MultiSelect, {
              variant: 'chip', label: translate('filters.issueType'), options: optionsOf(issueTypes),
              selected: listOf('issueTypes'), allLabel: any, doneLabel: translate('filters.done'),
              searchPlaceholder: translate('filters.findIssueType'),
              clearLabel: translate('filters.clearSearch'), noMatchLabel: translate('filters.noMatch'),
              onChange: next => setFilters(current => ({ ...current, issueTypes: next })),
            })
            : null,
          filtersOpen
            ? h(MultiSelect, {
              variant: 'chip', label: translate('filters.status'), options: optionsOf(statuses),
              selected: listOf('statuses'), allLabel: any, doneLabel: translate('filters.done'),
              searchPlaceholder: translate('filters.findStatus'),
              clearLabel: translate('filters.clearSearch'), noMatchLabel: translate('filters.noMatch'),
              onChange: next => setFilters(current => ({ ...current, statuses: next })),
            })
            : null,
          filtersOpen
            ? h(MultiSelect, {
              variant: 'chip', label: translate('filters.priority'), options: optionsOf(priorities),
              selected: listOf('priorities'), allLabel: any, doneLabel: translate('filters.done'),
              searchPlaceholder: translate('filters.findPriority'),
              clearLabel: translate('filters.clearSearch'), noMatchLabel: translate('filters.noMatch'),
              onChange: next => setFilters(current => ({ ...current, priorities: next })),
            })
            : null,
          filtersOpen
            ? h('span', { className: 'jira-filter-chip jira-filter-chip-select' },
              h('span', { className: 'jira-chip-key' }, translate('filters.assignee')),
              h('select', {
                className: 'jira-chip-native-select', value: assigneeMode,
                'aria-label': translate('filters.assignee'),
                onChange: event => setFilters(current => ({
                  ...current,
                  assignee: event.target.value === 'custom'
                    ? (current.assignee === 'currentUser' || current.assignee === 'all' ? '' : current.assignee)
                    : event.target.value,
                })),
              },
                h('option', { value: 'currentUser' }, translate('filters.currentUser')),
                h('option', { value: 'all' }, any),
                h('option', { value: 'custom' }, translate('filters.customUser')),
              ),
            )
            : null,
          filtersOpen && assigneeMode === 'custom'
            ? h('span', { className: 'jira-filter-chip jira-filter-chip-input' },
              h('input', {
                className: 'jira-chip-input-field', type: 'text', value: filters.assignee,
                placeholder: translate('filters.userPlaceholder'), spellCheck: false,
                'aria-label': translate('filters.userPlaceholder'),
                onChange: event => setFilters(current => ({ ...current, assignee: event.target.value })),
              }),
            )
            : null,
          filtersOpen
            ? h('label', { className: 'jira-filter-chip jira-filter-chip-check' },
              h('input', {
                type: 'checkbox', checked: filters.unresolvedOnly !== false,
                onChange: event => setFilters(current => ({ ...current, unresolvedOnly: event.target.checked })),
              }),
              h('span', null, translate('filters.unresolved')),
            )
            : null,
          !filtersOpen
            ? activeFilters.map(entry => chip(entry.key, entry.label, entry.value))
            : null,
        ),
        h('input', {
          className: 'jira-control jira-filter-text', type: 'text', value: filters.text, spellCheck: false,
          placeholder: translate('filters.textPlaceholder'), 'aria-label': translate('filters.text'),
          onChange: event => setFilters(current => ({ ...current, text: event.target.value })),
          onKeyDown: event => {
            if (event.key !== 'Enter') return
            event.preventDefault()
            runFilters()
          },
        }),
        h('div', { className: 'jira-actions jira-filter-actions' },
          h('button', {
            type: 'button', className: 'jira-button jira-button-solid', disabled: listLoading !== null,
            onClick: () => runFilters(),
          }, translate('filters.search')),
          h('button', {
            type: 'button', className: 'jira-button', disabled: listLoading !== null,
            onClick: resetFilters,
          }, translate('filters.reset')),
          h('button', {
            type: 'button', className: 'jira-button jira-button-quiet',
            onClick: () => setAdvanced(true),
          }, translate('filters.advanced')),
        ),
        metaError !== null
          ? h('span', { className: 'jira-hint' }, translate('filters.optionsFailed'))
          : (meta === null && connection !== null
            ? h('span', { className: 'jira-hint' }, translate('filters.loadingOptions'))
            : null),
        list !== null && list.filterName !== null
          ? h('span', { className: 'jira-hint jira-filter-name' }, translate('filter.saved', { name: list.filterName }))
          : null,
      )
    }
    /** @returns {React.ReactElement} the issue list with its filter bar. */
    function renderList() {
      const issues = list === null ? [] : list.issues
      const total = list === null ? 0 : list.total
      /**
       * Compact chips after the priority: affects versions, labels, reporter.
       * Full values stay in title attributes when a chip is truncated.
       * @param {Record<string, unknown>} issue the issue record.
       * @returns {React.ReactElement[]} the metadata chips.
       */
      const metaChips = issue => {
        const nodes = []
        const versions = Array.isArray(issue.versions) ? issue.versions : []
        const labels = Array.isArray(issue.labels) ? issue.labels : []
        const versionsText = versions.join(', ')
        if (versionsText !== '') {
          nodes.push(h('span', {
            className: 'jira-meta-chip',
            title: `${translate('list.versions')}: ${versionsText}`,
          }, versionsText))
        }
        labels.slice(0, 2).forEach(label => {
          nodes.push(h('span', {
            className: 'jira-meta-chip jira-meta-chip-label',
            title: `${translate('list.labels')}: ${label}`,
          }, `# ${label}`))
        })
        if (labels.length > 2) {
          nodes.push(h('span', {
            className: 'jira-meta-chip',
            title: `${translate('list.labels')}: ${labels.join(', ')}`,
          }, `+${labels.length - 2}`))
        }
        if (typeof issue.reporter === 'string' && issue.reporter !== '') {
          nodes.push(h('span', {
            className: 'jira-meta-reporter',
            title: `${translate('list.reporter')}: ${issue.reporter}`,
          }, `@ ${issue.reporter}`))
        }
        return nodes
      }
      return h('div', { className: 'jira-scroll' },
        renderFilterBar(),
        h('div', { className: 'jira-filter-divider' }),
        listError === null ? null : h(Failure, { error: listError, t: translate, onRetry: refreshList }),
        listLoading === 'replace' && list === null ? h(Loading, { label: translate('list.loading') }) : null,
        list !== null && issues.length === 0 && listLoading === null
          ? h('div', { className: 'jira-empty' }, translate('list.empty'))
          : null,
        list === null
          ? null
          : h('ul', { className: 'jira-list' }, issues.map(issue => {
            const priorityName = issue.priority === null || issue.priority.name === ''
              ? translate('list.noPriority')
              : issue.priority.name
            const priorityClass = priorityName === translate('list.noPriority')
              ? 'jira-meta-chip jira-meta-chip-none'
              : 'jira-meta-chip jira-meta-chip-priority'
            return h('li', { key: issue.key },
              h('button', { type: 'button', className: 'jira-row', onClick: () => void openIssue(issue.key) },
                h('span', { className: 'jira-row-top' },
                  h('span', { className: 'jira-row-key' }, issue.key),
                  h('span', { className: 'jira-row-title', title: issue.summary },
                    issue.summary === '' ? translate('list.untitled') : issue.summary),
                  h('span', {
                    className: 'jira-row-time',
                    title: formatDateTime(issue.updated, localeId),
                  }, formatRelative(issue.updated, localeId)),
                ),
                h('span', { className: 'jira-row-meta' },
                  h(StatusChip, { status: issue.status, fallback: translate('list.unknownStatus') }),
                  h('span', { className: priorityClass, title: priorityName }, priorityName),
                  ...metaChips(issue),
                ),
              ),
            )
          })),
        list !== null && issues.length > 0 && issues.length < total
          ? h('div', { className: 'jira-more' },
            h('span', { className: 'jira-hint' }, translate('list.progress', { loaded: issues.length, total })),
            h('button', {
              type: 'button', className: 'jira-button', disabled: listLoading !== null, onClick: loadMore,
            }, listLoading === 'append' ? translate('list.loadingMore') : translate('list.more')),
          )
          : null,
      )
    }

    /** @returns {React.ReactElement} the open issue's detail, comments, and actions. */
    function renderDetail() {
      const issue = detail?.issue ?? null
      const comments = detail?.comments ?? null
      const listSeparator = localeTag(localeId).startsWith('zh') ? '、' : ', '
      const listText = items => Array.isArray(items) && items.length > 0 ? items.join(listSeparator) : ''
      const dateText = iso => typeof iso === 'string' && iso !== '' ? formatDateTime(iso, localeId) : ''
      const customValues = new Map(
        (Array.isArray(issue?.customFields) ? issue.customFields : []).map(field => [field.label, field.value]),
      )
      const customValue = label => {
        const value = customValues.get(label)
        return typeof value === 'string' ? value : ''
      }
      const hasValue = value => value !== '' && value !== null && value !== undefined
      const toggleField = key => setExpandedFields(current => current.includes(key)
        ? current.filter(item => item !== key)
        : current.concat(key))
      const pill = (tone, text) => h('span', { className: `jira-pill jira-pill-${tone}` }, text)
      const statusTone = issue?.status?.category === 'done'
        ? 'success'
        : issue?.status?.category === 'indeterminate' ? 'warn' : 'brand'
      const attachments = sortAttachments(Array.isArray(issue?.attachments) ? issue.attachments : [])
      const progressPercent = attachmentProgress === null
        ? 0
        : Math.min(100, Math.max(0, Math.round(
          ((attachmentProgress.index + attachmentProgress.fraction) / attachmentProgress.count) * 100,
        )))
      const renderedComments = Array.isArray(comments?.comments) ? comments.comments : []
      const transitions = Array.isArray(detail?.transitions) ? detail.transitions : []
      const currentStatusName = issue?.status?.name ?? ''
      // A status dropdown offers the statuses the workflow can move to; a
      // transition whose target is the current status changes nothing.
      const nextTransitions = transitions.filter(transition => {
        const target = transition.to?.name ?? ''
        return target !== '' && target !== currentStatusName
      })
      const fieldList = [
        { key: 'assignee', label: translate('field.assignee'), value: issue?.assignee ?? '' },
        { key: 'reporter', label: translate('field.reporter'), value: issue?.reporter ?? '' },
        { key: 'type', label: translate('field.type'), value: issue?.issuetype ?? '' },
        {
          key: 'status', label: translate('field.status'), value: issue?.status?.name ?? '',
          node: () => (nextTransitions.length === 0
            ? h('span', { className: `jira-pill jira-pill-${statusTone}` },
              h('span', { className: 'jira-pill-dot' }), issue.status.name)
            : h('div', { className: 'jira-status-edit' },
              h('select', {
                className: 'jira-control jira-select jira-status-select',
                value: transitionId,
                'aria-label': translate('field.status'),
                disabled: transitionBusy,
                onChange: event => setTransitionId(event.target.value),
              },
                h('option', { value: '' }, currentStatusName === '' ? translate('list.unknownStatus') : currentStatusName),
                nextTransitions.map(transition => h('option', { key: transition.id, value: transition.id },
                  transition.to.name)),
              ),
              transitionId === ''
                ? null
                : h('button', {
                  type: 'button', className: 'jira-status-confirm', disabled: transitionBusy,
                  title: translate('transition.submit'), 'aria-label': translate('transition.submit'),
                  onClick: () => void submitTransition(),
                }, transitionBusy ? '…' : '✓'),
            )),
        },
        {
          key: 'priority', label: translate('field.priority'), value: issue?.priority?.name ?? '',
          node: () => pill('brand', issue.priority.name),
        },
        { key: 'resolution', label: translate('field.resolution'), value: issue?.resolution ?? '' },
        { key: 'affectsVersions', label: translate('field.affectsVersions'), value: listText(issue?.versions) },
        { key: 'fixVersions', label: translate('field.fixVersions'), value: listText(issue?.fixVersions) },
        { key: 'components', label: translate('field.components'), value: listText(issue?.components) },
        { key: 'labels', label: translate('field.labels'), value: listText(issue?.labels) },
        {
          key: 'severity', label: '严重程度', value: customValue('严重程度'),
          node: () => pill('error', customValue('严重程度')),
        },
        { key: 'reproducibility', label: '复现概率', value: customValue('复现概率') },
        { key: 'problemDescription', label: '问题描述', value: customValue('问题描述'), wide: true, clamp: true },
        { key: 'defectType', label: '缺陷类型', value: customValue('缺陷类型') },
        { key: 'delayReason', label: '推迟原因', value: customValue('推迟原因'), wide: true, clamp: true },
        { key: 'regression', label: '回归详情', value: customValue('回归详情'), wide: true, clamp: true },
        { key: 'remark', label: '备注', value: customValue('备注'), wide: true, clamp: true },
        { key: 'due', label: translate('field.due'), value: dateText(issue?.due) },
        { key: 'created', label: translate('field.created'), value: dateText(issue?.created) },
        { key: 'plannedUngroupTime', label: '计划解组时间', value: customValue('计划解组时间') },
      ]
      const visibleFields = fieldList.filter(field => hasValue(field.value))
      const descriptionRich = sanitizeHtml(issue?.descriptionHtml, connection?.siteUrl, ui)
      const descriptionText = issue?.description
      const hasDescription = descriptionRich !== null || hasValue(descriptionText)
      const descriptionNode = descriptionRich !== null
        ? h('div', { className: 'jira-prose jira-rich' }, ...descriptionRich)
        : h('p', { className: 'jira-prose' }, descriptionText)
      return h('div', { className: 'jira-scroll' },
        detailLoading && detail === null ? h(Loading, { label: translate('detail.loading') }) : null,
        detailError === null ? null : h(Failure, {
          error: detailError, t: translate,
          onRetry: () => { if (issueKey !== null) void openIssue(issueKey) },
        }),
        detail === null ? null : h(React.Fragment, null,
          h('div', { className: 'jira-detail-head' },
            h('div', { className: 'jira-detail-heading' },
              h('div', { className: 'jira-detail-eyebrow' },
                h('span', { className: 'jira-detail-key' }, issue.key),
                issue.project?.name ? h('span', { className: 'jira-detail-scope' }, issue.project.name) : null,
                connection?.siteUrl
                  ? h('a', {
                    className: 'jira-detail-link', href: `${connection.siteUrl}/browse/${issue.key}`,
                    target: '_blank', rel: 'noreferrer noopener',
                  }, translate('detail.openInJira'))
                  : null,
              ),
              h('div', { className: 'jira-detail-title', title: issue.summary },
                issue.summary === '' ? translate('list.untitled') : issue.summary),
            ),
          ),
          h('div', { className: 'jira-fields' }, ...visibleFields.map(field => {
            let content
            if (field.node !== undefined) content = field.node()
            else if (field.clamp === true) {
              content = h(ClampedValue, {
                text: field.value,
                expanded: expandedFields.includes(field.key),
                onToggle: () => toggleField(field.key),
                expandLabel: translate('detail.expand'),
                collapseLabel: translate('detail.collapse'),
              })
            } else content = field.value
            return h(Field, {
              key: field.key,
              label: field.label,
              className: field.wide === true ? 'jira-field-wide' : undefined,
            }, content)
          })),
          hasDescription === true
            ? h('section', { className: 'jira-section' },
              h('h3', null, translate('detail.description')),
              descriptionNode,
            )
            : null,
          attachments.length > 0
            ? h('section', { className: 'jira-section' },
              h('h3', null, translate('detail.attachments', { count: attachments.length })),
              h('div', { className: 'jira-attachment-bar' },
                h('button', {
                  type: 'button', className: 'jira-button',
                  disabled: attachmentBusy,
                  title: attachmentDirName === ''
                    ? translate('attachment.chooseFolder')
                    : translate('attachment.folder', { name: attachmentDirName }),
                  onClick: () => void chooseAttachmentFolder(),
                }, attachmentDirName === '' ? translate('attachment.chooseFolder') : attachmentDirName),
                h('button', {
                  type: 'button', className: 'jira-button jira-button-primary jira-download-button',
                  disabled: attachmentBusy || selectedAttachments.length === 0,
                  'aria-label': attachmentProgress === null
                    ? translate('attachment.downloadSelected', { count: selectedAttachments.length })
                    : translate('attachment.downloading', {
                      current: attachmentProgress.index + 1,
                      total: attachmentProgress.count,
                    }),
                  onClick: () => void downloadSelectedAttachments(),
                },
                  attachmentProgress === null
                    ? null
                    : h('span', {
                      className: 'jira-download-fill',
                      style: { width: `${progressPercent}%` },
                    }),
                  h('span', { className: 'jira-download-label' },
                    attachmentProgress === null
                      ? translate('attachment.downloadSelected', { count: selectedAttachments.length })
                      : translate('attachment.downloadingShort', { percent: progressPercent })),
                ),
              ),
              attachmentError === null ? null : h(Failure, { error: attachmentError, t: translate }),
              h('div', { className: 'jira-attachments' }, attachments.map(attachment => h('div', { key: attachment.id, className: 'jira-attachment' },
                h('label', { className: 'jira-attachment-check' },
                  h('input', {
                    type: 'checkbox',
                    checked: selectedAttachments.includes(attachment.id),
                    onChange: () => setSelectedAttachments(current => current.includes(attachment.id)
                      ? current.filter(id => id !== attachment.id)
                      : current.concat(attachment.id)),
                  }),
                ),
                /^image\//i.test(attachment.mimeType)
                  ? h('a', {
                    className: 'jira-attachment-preview',
                    href: attachmentProxyUrl(attachment.id, attachment.filename, true),
                    target: '_blank', rel: 'noreferrer noopener',
                  }, h('img', {
                    src: attachmentProxyUrl(attachment.id, attachment.filename, false),
                    alt: attachment.filename, loading: 'lazy',
                  }))
                  : null,
                h('a', {
                  className: 'jira-attachment-link',
                  href: attachmentProxyUrl(attachment.id, attachment.filename, true),
                  download: attachment.filename, target: '_blank', rel: 'noreferrer noopener',
                }, attachment.filename),
                attachment.size > 0 ? h('span', { className: 'jira-attachment-size' }, formatBytes(attachment.size)) : null,
                attachment.created === ''
                  ? null
                  : h('span', {
                    className: 'jira-attachment-date',
                    title: formatDateTime(attachment.created, localeId),
                  }, formatDateTime(attachment.created, localeId)),
              ))),
            )
            : null,
          h('section', { className: 'jira-section' },
            h('h3', null, comments === null
              ? translate('detail.commentsTitle')
              : translate('detail.comments', {
                count: typeof comments.total === 'number' ? comments.total : renderedComments.length,
              })),
            comments === null && detail.commentsError !== null
              ? h(Failure, { error: detail.commentsError, t: translate, onRetry: () => void refreshDetail() })
              : null,
            comments !== null && renderedComments.length === 0
              ? h('p', { className: 'jira-hint' }, translate('detail.commentsEmpty'))
              : null,
            comments === null
              ? null
              : h('div', { className: 'jira-comments' }, renderedComments.map(comment => h('div', { key: comment.id, className: 'jira-comment' },
                h('div', { className: 'jira-comment-meta' },
                  h('span', { className: 'jira-comment-author' }, comment.author === '' ? translate('field.none') : comment.author),
                  h('span', { title: formatDateTime(comment.created, localeId) }, formatDateTime(comment.created, localeId)),
                ),
                (() => {
                  const rich = sanitizeHtml(comment.bodyHtml, connection?.siteUrl, ui)
                  return rich !== null
                    ? h('div', { className: 'jira-prose jira-rich' }, ...rich)
                    : h('p', { className: 'jira-prose' }, comment.body)
                })(),
              ))),
            comments !== null && comments.omitted > 0
              ? h('p', { className: 'jira-hint' }, translate('detail.commentsOmitted', {
                shown: renderedComments.length, total: comments.total,
              }))
              : null,
            h('div', { className: 'jira-composer' },
              h('textarea', {
                className: 'jira-textarea', value: commentText, maxLength: 32_767,
                placeholder: translate('comment.placeholder'), 'aria-label': translate('comment.placeholder'),
                disabled: commentBusy,
                onChange: event => setCommentText(event.target.value),
              }),
              h('div', { className: 'jira-actions' },
                h('button', {
                  type: 'button', className: 'jira-button jira-button-primary',
                  disabled: commentBusy || commentText.trim() === '',
                  onClick: () => void submitComment(),
                }, commentBusy ? translate('comment.sending') : translate('comment.send')),
              ),
            ),
          ),
          renderAnalyzeBlock(),
          actionError === null ? null : h(Failure, { error: actionError, t: translate }),
          notice === null ? null : h('p', { className: 'jira-success', role: 'status' }, notice),
        ),
      )
    }

    /** @returns {React.ReactElement | null} the analysis block below the comments. */
    function renderAnalyzeBlock() {
      if (phase !== 'ready' || screen !== 'issue' || detail === null) return null
      return h('section', { className: 'jira-section jira-analyze-block' },
        h('h3', null, translate('analyze.title')),
        sources.map((source, index) => h('div', { key: source.id, className: 'jira-source' },
          h('div', { className: 'jira-source-row' },
            h('span', { className: 'jira-source-index' }, String(index + 1)),
            h('span', { className: 'jira-source-label' }, translate('analyze.source')),
            h('button', {
              type: 'button', className: 'jira-control jira-source-button', title: source.path || undefined,
              onClick: () => void chooseSource(source.id),
            }, h('span', { className: 'jira-control-value' }, source.path || translate('analyze.sourceChoose'))),
            h('span', { className: 'jira-source-label' }, translate('analyze.branch')),
            source.loading
              ? h('span', { className: 'jira-hint jira-source-loading' }, translate('analyze.branchLoading'))
              : h('select', {
                className: 'jira-control jira-select jira-source-branch', value: source.branch,
                disabled: source.branches.length === 0,
                'aria-label': translate('analyze.branch'),
                onChange: event => patchSource(source.id, { branch: event.target.value }),
              },
                h('option', { value: '' }, source.path === '' ? translate('analyze.branchPlaceholder') : translate('analyze.branchNone')),
                source.branches.map(branch => h('option', { key: branch, value: branch }, branch)),
              ),
            sources.length > 1
              ? h('button', {
                type: 'button', className: 'jira-icon-button jira-source-remove', 'aria-label': translate('analyze.remove'),
                title: translate('analyze.remove'),
                onClick: () => setSources(current => current.filter(item => item.id !== source.id)),
              }, '−')
              : null,
          ),
          source.error !== null
            ? h('p', { className: 'jira-hint jira-source-error' },
              translate('analyze.branchFailed', { message: source.error?.message ?? '' }))
            : null,
        )),
        h('button', {
          type: 'button', className: 'jira-analyze-add',
          onClick: () => setSources(current => current.concat([blankSource()])),
        }, '+ ' + translate('analyze.add')),
        skillLoading ? h('p', { className: 'jira-hint' }, translate('analyze.skillsLoading')) : null,
        skillError === null
          ? null
          : h('p', { className: 'jira-hint jira-source-error' }, translate('analyze.skillsFailed')),
        h('div', { className: 'jira-analyze-footer' },
          h('div', { className: 'jira-analyze-skill' },
            skillOptions.length > 0
              ? h(MultiSelect, {
                label: translate('analyze.skills'),
                options: skillOptions,
                selected: selectedSkills,
                allLabel: translate('analyze.skillsNone'),
                doneLabel: translate('filters.done'),
                searchPlaceholder: translate('analyze.skillsSearch'),
                clearLabel: translate('filters.clearSearch'),
                noMatchLabel: translate('filters.noMatch'),
                onChange: setSelectedSkills,
              })
              : null,
          ),
          h('div', { className: 'jira-analyze-actions' },
            h('button', {
              type: 'button', className: 'jira-menu-item', disabled: !analysisReady || sessionId === undefined,
              onClick: () => void analyzeCurrent(),
            }, analyzeBusy ? translate('analyze.running') : translate('analyze.current')),
            h('button', {
              type: 'button', className: 'jira-menu-item', disabled: !analysisReady,
              onClick: analyzeNew,
            }, translate('analyze.new')),
            h('button', {
              type: 'button', className: 'jira-menu-item', disabled: !analysisReady,
              onClick: () => void copyPrompt(),
            }, translate('analyze.copy')),
          ),
        ),
        analysisReady ? null : h('p', { className: 'jira-hint' }, translate('analyze.disabledHint')),
      )
    }

    let body
    if (phase === 'opening') body = h(Loading, { label: translate('loading') })
    else if (phase === 'setup') body = renderSetup()
    else if (phase === 'failed') {
      body = h('div', { className: 'jira-scroll' },
        h(Failure, { error: bootError, t: translate, onRetry: () => setBootAttempt(attempt => attempt + 1) }))
    } else {
      body = screen === 'issue' ? renderDetail() : renderList()
    }

    return h('div', { className: 'jira-panel' }, renderHeader(), body)
  }
}

/**
 * Build the tab chip title: the official Jira logo wordmark on its own —
 * the artwork already carries the "Jira" label.
 * @param {{ h: Function }} ui runtime React.createElement.
 * @returns {Function} the title slot component.
 */
export function createJiraPanelTitle(ui) {
  const { JiraGlyph } = makeIcons(ui)
  return function JiraPanelTitle() {
    return JiraGlyph({ size: 16, className: 'jira-chip-glyph' })
  }
}
