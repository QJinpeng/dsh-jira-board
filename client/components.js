/**
 * The panel's small presentational components: one labelled field, a status
 * pill, a failure notice, a loading row, and the filter bar's multi-select
 * popover. Built as a factory because `h` is supplied by the host at runtime.
 */
import { describeError } from './i18n.js'

/** The menu rows that clear a filter and the one that closes the popover. */
const ALL_ID = 'jira-filter-all'
const DONE_ID = 'jira-filter-done'

/** Jira's status categories, mapped onto DSH's shared state dot. */
const CATEGORY_STATE = {
  done: 'done',
  indeterminate: 'warning',
  new: 'idle',
}

/**
 * Build the panel's presentational components for one runtime `h`.
 * @param {{ h: Function, primitives: object }} ui React.createElement and DSH's shared UI atoms.
 * @returns {{ Field: Function, StatusChip: Function, Failure: Function, Loading: Function, MultiSelect: Function }} the components.
 */
export function makeComponents(ui) {
  const { h, React, primitives } = ui
  const { FailureNotice, StateDot } = primitives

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
      h(StateDot, { state: CATEGORY_STATE[category] ?? 'idle' }),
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
    return h(FailureNotice, {
      message: describeError(error, t),
      retryLabel: t('retry'),
      onRetry,
    })
  }

  /**
   * The shared small spinner and its line.
   * @param {{label: string}} props the line beside the spinner.
   * @returns {React.ReactElement} the loading row.
   */
  function Loading({ label }) {
    return h('div', { className: 'jira-loading', role: 'status' },
      h(StateDot, { state: 'ongoing' }),
      h('span', null, label),
    )
  }

  /**
   * A labelled multi-select popover used by every filter of the filter bar.
   * Options are plain strings, or {value, label} objects when the stored value
   * differs from what the user reads (the project filter stores keys).
   * `searchPlaceholder` adds a search box that narrows the visible options;
   * selections hidden by the search stay selected. The shared menu closes on
   * the first click outside it, so only one popover is open at a time.
   * The label rides inside the trigger, so the control reads as one chip.
   * @param {{label: string, options: (string | {value: string, label: string})[], selected: string[], allLabel: string, doneLabel: string, onChange: (next: string[]) => void, searchPlaceholder?: string, clearLabel?: string, noMatchLabel?: string}} props control data.
   * @returns {React.ReactElement} the popover control.
   */
  function MultiSelect({ label, options, selected, allLabel, doneLabel, onChange, searchPlaceholder, clearLabel, noMatchLabel }) {
    const valueOf = option => (typeof option === 'string' ? option : option.value)
    const labelOf = option => (typeof option === 'string' ? option : option.label)
    const [open, setOpen] = React.useState(false)
    const [term, setTerm] = React.useState('')
    const close = () => {
      setOpen(false)
      setTerm('')
    }
    const needle = term.trim().toLowerCase()
    const visible = needle === ''
      ? options
      : options.filter(option => labelOf(option).toLowerCase().includes(needle))
    const labels = new Map(options.map(option => [valueOf(option), labelOf(option)]))
    const shown = selected.map(value => labels.get(value) ?? value)
    const summary = shown.length === 0
      ? allLabel
      : (shown.length === 1 ? shown[0] : `${shown[0]} +${shown.length - 1}`)
    return h(primitives.Menu, {
      open,
      portal: true,
      align: 'start',
      side: 'bottom',
      dense: true,
      maxVisibleRows: 12,
      anchor: h('button', {
        type: 'button', className: 'jira-filter-chip-field', 'aria-expanded': open, 'aria-haspopup': 'menu',
        title: shown.join(', '),
        onClick: () => (open ? close() : setOpen(true)),
      },
        h('span', { className: 'jira-chip-key' }, label),
        h('span', { className: 'jira-chip-value' }, summary),
        h('span', { className: 'jira-chip-caret', 'aria-hidden': true }, '▾'),
      ),
      items: visible.map(option => ({ id: valueOf(option), label: labelOf(option) })),
      selectedIds: selected,
      search: searchPlaceholder === undefined ? undefined : {
        label: searchPlaceholder,
        value: term,
        onChange: setTerm,
        clearLabel,
        emptyMessage: noMatchLabel,
      },
      footer: [
        { id: ALL_ID, label: allLabel },
        { id: DONE_ID, label: doneLabel },
      ],
      onSelect: id => {
        if (id === ALL_ID) {
          onChange([])
          return
        }
        if (id === DONE_ID) {
          close()
          return
        }
        onChange(selected.includes(id)
          ? selected.filter(item => item !== id)
          : selected.concat(id))
      },
      onClose: close,
    })
  }

  return { Field, StatusChip, Failure, Loading, MultiSelect }
}
