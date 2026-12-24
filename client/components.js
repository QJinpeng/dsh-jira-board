/**
 * The panel's small presentational components: one labelled field, a status
 * pill, a failure notice, a loading row, and the filter bar's multi-select
 * popover. Built as a factory because `h` is supplied by the host at runtime.
 */
import { describeError } from './i18n.js'

/**
 * Build the panel's presentational components for one runtime `h`.
 * @param {{ h: Function }} ui React.createElement.
 * @returns {{ Field: Function, StatusChip: Function, Failure: Function, Loading: Function, MultiSelect: Function }} the components.
 */
export function makeComponents(ui) {
  const { h, React } = ui

  /** The one popover currently open across all filter dropdowns. */
  let activeSelect = null

  /**
   * One labelled field of the detail grid.
   * @param {{label: string, children: React.ReactNode, className?: string}} props field content.
   * @returns {React.ReactElement} the field.
   */
  function Field({ label, children, className }) {
    return h('div', { className: className === undefined ? 'jira-field' : `jira-field ${className}` },
      h('span', { className: 'jira-field-label' }, label),
      h('div', { className: 'jira-field-value' }, children),
    )
  }

  /**
   * A status pill using Jira's own status category for its marker colour.
   * @param {{status: {name: string, category: string}, fallback: string}} props the status.
   * @returns {React.ReactElement} the pill.
   */
  function StatusChipImpl({ status, fallback }) {
    const name = typeof status?.name === 'string' && status.name !== '' ? status.name : fallback
    const category = typeof status?.category === 'string' ? status.category : ''
    return h('span', { className: 'jira-chip', title: name },
      h('span', { className: 'jira-dot', 'data-category': category }),
      h('span', { className: 'jira-chip-text' }, name),
    )
  }

  /** Props are stable per issue, so memo keeps filter-bar keystrokes from re-rendering every chip. */
  const StatusChip = React.memo(StatusChipImpl)

  /**
   * A compact failure notice with an optional retry.
   * @param {{error: any, t: Function, onRetry?: Function}} props the failure.
   * @returns {React.ReactElement} the notice.
   */
  function Failure({ error, t, onRetry }) {
    return h('div', { className: 'jira-notice jira-notice-error', role: 'alert' },
      h('div', { className: 'jira-notice-title' }, t('error.title')),
      h('div', { className: 'jira-notice-text' }, describeError(error, t)),
      typeof onRetry === 'function'
        ? h('div', { className: 'jira-actions' },
          h('button', { type: 'button', className: 'jira-button', onClick: onRetry }, t('retry')))
        : null,
    )
  }

  /**
   * The shared small spinner and its line.
   * @param {{label: string}} props the line beside the spinner.
   * @returns {React.ReactElement} the loading row.
   */
  function Loading({ label }) {
    return h('div', { className: 'jira-loading', role: 'status' },
      h('span', { className: 'jira-spinner', 'aria-hidden': true }),
      h('span', null, label),
    )
  }

  /**
   * A labelled multi-select popover used by every filter of the filter bar.
   * Options are plain strings, or {value, label} objects when the stored value
   * differs from what the user reads (the project filter stores keys).
   * `searchPlaceholder` adds a search box that narrows the visible options;
   * selections hidden by the search stay selected. Only one popover is open
   * at a time across all dropdowns.
   * `variant` picks the trigger's shape: `field` is the label-above-control
   * form used where a filter sits in a labelled grid, `chip` folds the label
   * into the trigger itself for the filter bar's chip flow.
   * @param {{label: string, options: (string | {value: string, label: string})[], selected: string[], allLabel: string, doneLabel: string, onChange: (next: string[]) => void, searchPlaceholder?: string, clearLabel?: string, noMatchLabel?: string, variant?: 'field' | 'chip'}} props control data.
   * @returns {React.ReactElement} the popover control.
   */
  function MultiSelect({ label, options, selected, allLabel, doneLabel, onChange, searchPlaceholder, clearLabel, noMatchLabel, variant = 'field' }) {
    const valueOf = option => (typeof option === 'string' ? option : option.value)
    const labelOf = option => (typeof option === 'string' ? option : option.label)
    const [open, setOpen] = React.useState(false)
    const [term, setTerm] = React.useState('')
    const input = React.useRef(null)
    React.useEffect(() => {
      if (open && searchPlaceholder) input.current?.focus()
    }, [open, searchPlaceholder])
    const selectId = React.useRef(null)
    if (selectId.current === null) selectId.current = Symbol('jira-multi-select')
    const close = () => {
      setOpen(false)
      setTerm('')
      if (activeSelect?.id === selectId.current) activeSelect = null
    }
    const show = () => {
      if (activeSelect !== null && activeSelect.id !== selectId.current) activeSelect.close()
      activeSelect = { id: selectId.current, close }
      setOpen(true)
    }
    React.useEffect(() => () => {
      if (activeSelect?.id === selectId.current) activeSelect = null
    }, [])
    const needle = term.trim().toLowerCase()
    const visible = needle === ''
      ? options
      : options.filter(option => labelOf(option).toLowerCase().includes(needle))
    const labels = new Map(options.map(option => [valueOf(option), labelOf(option)]))
    const shown = selected.map(value => labels.get(value) ?? value)
    const summary = shown.length === 0
      ? allLabel
      : (shown.length === 1 ? shown[0] : `${shown[0]} +${shown.length - 1}`)
    const isChip = variant === 'chip'
    const trigger = h('button', {
      type: 'button', className: isChip ? 'jira-chip-trigger' : 'jira-control jira-ms-button', 'aria-expanded': open,
      title: shown.join(', '),
      onClick: () => (open ? close() : show()),
    },
      isChip ? h('span', { className: 'jira-chip-key' }, label) : null,
      h('span', { className: isChip ? 'jira-chip-value' : 'jira-control-value' }, summary),
      h('span', { className: isChip ? 'jira-chip-caret' : 'jira-control-caret', 'aria-hidden': true }, '▾'),
    )
    return h('div', { className: isChip ? 'jira-filter-chip-field jira-ms' : 'jira-field jira-ms' },
      isChip ? null : h('span', { className: 'jira-field-label' }, label),
      trigger,
      open
        ? h('div', { className: 'jira-ms-pop', role: 'group', 'aria-label': label },
          searchPlaceholder
            ? h('div', { className: 'jira-ms-search' },
              h('input', {
                className: 'jira-control', type: 'text', value: term, spellCheck: false,
                ref: input, placeholder: searchPlaceholder, 'aria-label': searchPlaceholder,
                onChange: event => setTerm(event.target.value),
              }),
              h('button', {
                type: 'button', className: 'jira-ms-clear', disabled: term === '',
                'aria-label': clearLabel || 'Clear search',
                onClick: () => { setTerm(''); input.current?.focus() },
              }, '×'),
            )
            : null,
          h('div', { className: 'jira-ms-options' },
            visible.length === 0
              ? h('span', { className: 'jira-hint' }, needle === '' ? allLabel : noMatchLabel)
              : visible.map(option => {
                const value = valueOf(option)
                return h('label', { key: value, className: 'jira-ms-option' },
                  h('input', {
                    type: 'checkbox', checked: selected.includes(value),
                    onChange: event => onChange(event.target.checked
                      ? selected.concat(value)
                      : selected.filter(item => item !== value)),
                  }),
                  labelOf(option),
                )
              })),
          h('div', { className: 'jira-ms-actions' },
            h('button', { type: 'button', className: 'jira-button jira-button-small', onClick: () => onChange([]) }, allLabel),
            h('button', { type: 'button', className: 'jira-button jira-button-small jira-button-primary', onClick: close }, doneLabel),
          ),
        )
        : null,
    )
  }

  return { Field, StatusChip, Failure, Loading, MultiSelect }
}
