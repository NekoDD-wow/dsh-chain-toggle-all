/**
 * dsh-chain-toggle-all — browser half (official bundle format).
 *
 * Adds one button to the session header action row that expands or collapses
 * every reasoning chain (Think rows) and tool chain (ToolRow) in the current
 * session with a single click.
 *
 * Mechanism: both chains render through the shared DisclosureRow component,
 * whose row carries `data-disclosure-row` and an `aria-expanded` attribute and
 * toggles on row click. The button scans the session scrollport for all such
 * rows, decides the target state (any collapsed row -> expand all, otherwise
 * collapse all) and clicks them programmatically. A MutationObserver keeps the
 * button label in sync with manual per-row toggles.
 */
window.__ModuleLoader__.load({ id: 'dsh-chain-toggle-all', factory: (require) => {
  var module = { exports: {} }
  var exports = module.exports
  const React = require('react')

  // 思维链 (ReasoningRow) 根节点带 data-variant="think"；工具链 (ToolRow)
  // 根节点带 data-tool。两者内部都是同一个 DisclosureRow：行上有
  // data-disclosure-row + aria-expanded，整行点击即切换展开状态。
  const ROW_SELECTOR = '[data-variant="think"] [data-disclosure-row], [data-tool] [data-disclosure-row]'

  function collectRows() {
    const scroll = document.querySelector('[data-conversation-scroll]')
    const root = scroll !== null ? scroll : document
    return Array.from(root.querySelectorAll(ROW_SELECTOR))
  }

  function ChainToggleButton() {
    const [state, setState] = React.useState({ visible: false, allExpanded: false })

    const refresh = React.useCallback(() => {
      const rows = collectRows()
      if (rows.length === 0) {
        setState(current => current.visible ? { visible: false, allExpanded: false } : current)
        return
      }
      const collapsed = rows.filter(row => row.getAttribute('aria-expanded') !== 'true').length
      setState(current => (current.visible && current.allExpanded === (collapsed === 0))
        ? current
        : { visible: true, allExpanded: collapsed === 0 })
    }, [])

    React.useEffect(() => {
      refresh()
      const observer = new MutationObserver(refresh)
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['aria-expanded'],
      })
      return () => { observer.disconnect() }
    }, [refresh])

    const onToggle = React.useCallback(() => {
      const rows = collectRows()
      if (rows.length === 0) return
      const target = state.allExpanded
        ? rows.filter(row => row.getAttribute('aria-expanded') === 'true')
        : rows.filter(row => row.getAttribute('aria-expanded') !== 'true')
      for (const row of target) row.click()
    }, [state.allExpanded])

    if (!state.visible) return null

    return React.createElement(
      'button',
      {
        type: 'button',
        onClick: onToggle,
        title: state.allExpanded ? '收起会话内全部思维链与工具链' : '展开会话内全部思维链与工具链',
        style: {
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          minHeight: '28px',
          padding: '3px 8px',
          border: '1px solid var(--dsw-alias-border-l2)',
          borderRadius: '6px',
          background: 'transparent',
          color: 'var(--dsw-alias-label-tertiary)',
          fontSize: '12px',
          lineHeight: '18px',
          cursor: 'pointer',
        },
        onMouseEnter: (event) => {
          event.currentTarget.style.color = 'var(--dsw-alias-label-primary)'
          event.currentTarget.style.borderColor = 'var(--dsw-alias-border-l3)'
        },
        onMouseLeave: (event) => {
          event.currentTarget.style.color = 'var(--dsw-alias-label-tertiary)'
          event.currentTarget.style.borderColor = 'var(--dsw-alias-border-l2)'
        },
      },
      state.allExpanded ? '收起全部' : '展开全部',
    )
  }

  exports.name = 'dsh-chain-toggle-all'
  exports.inject = ['slots']
  exports.apply = function apply(ctx) {
    const slots = ctx.get('slots')
    if (slots === undefined) return
    slots.inject('conversation.session.header.actions', () => slots.register(
      { name: 'conversation.session.header.actions', id: 'chain-toggle-all', order: 30 },
      ChainToggleButton,
    ))
  }

  return module.exports
} })
