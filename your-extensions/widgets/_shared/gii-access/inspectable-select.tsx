/** @jsx jsx */
import { React, jsx } from 'jimu-core'
import { createPortal, flushSync } from 'react-dom'
import { readGiiConsultationRole } from './read-only'

/** In a new-practice training form the draft is local and can be manipulated. */
export const GiiSupportLocalDraftContext = React.createContext(false)

type Props = React.SelectHTMLAttributes<HTMLSelectElement> & { allowSupportChange?: boolean }
type PreviewOption = { key: string, value: string, label: React.ReactNode, disabled: boolean, group?: string }

function collectOptions (children: React.ReactNode): PreviewOption[] {
  const result: PreviewOption[] = []
  const visit = (nodes: React.ReactNode, group?: string, groupDisabled = false) => {
    React.Children.forEach(nodes, node => {
      if (!React.isValidElement(node)) return
      const v: any = node.props
      if (node.type === 'option') {
        result.push({ key: String(node.key ?? result.length), value: String(v.value ?? v.children ?? ''), label: v.label || v.children, disabled: groupDisabled || !!v.disabled, group })
      } else if (node.type === 'optgroup') visit(v.children, String(v.label || ''), groupDisabled || !!v.disabled)
      else if (v?.children) visit(v.children, group, groupDisabled)
    })
  }
  visit(children)
  return result
}

/** Preserve native selects for every operational role. SUP previews expose options but
 * never call the field's onChange. The overlay works even in a disabled fieldset. */
export function GiiInspectableSelect (props: Props) {
  const { allowSupportChange, ...nativeProps } = props
  const support = readGiiConsultationRole((window as any).__giiUserRole) === 'SUP'
  const localDraft = React.useContext(GiiSupportLocalDraftContext)
  const inspectOnly = support && (nativeProps.disabled === true || (!allowSupportChange && !localDraft))
  const hostRef = React.useRef<HTMLSpanElement>(null)
  const triggerRef = React.useRef<HTMLSpanElement>(null)
  const menuRef = React.useRef<HTMLDivElement>(null)
  const nativeRef = React.useRef<HTMLSelectElement>(null)
  const [nativePosition, setNativePosition] = React.useState<{ left: number, top: number, width: number, height: number } | null>(null)
  const [position, setPosition] = React.useState<{ left: number, top: number, width: number, maxHeight: number } | null>(null)
  const options = collectOptions(nativeProps.children)
  const selected = String(nativeProps.value ?? nativeProps.defaultValue ?? '')
  const close = React.useCallback(() => { setPosition(null); setNativePosition(null) }, [])
  const open = () => {
    const rect = hostRef.current?.getBoundingClientRect()
    if (!rect || !options.length) return
    // Prefer the browser's original native dropdown: a temporary portal is outside
    // the disabled fieldset and never forwards changes to the record.
    if (typeof (HTMLSelectElement.prototype as any).showPicker === 'function') {
      try {
        flushSync(() => setNativePosition({ left: rect.left, top: rect.top, width: rect.width, height: rect.height }))
        const el = nativeRef.current as any
        if (el) {
          el.focus({ preventScroll: true })
          el.showPicker()
          return
        }
      } catch {}
      setNativePosition(null)
    }
    const margin = 8
    const below = window.innerHeight - rect.bottom - margin
    const above = rect.top - margin
    const useAbove = below < 160 && above > below
    const maxHeight = Math.max(72, Math.min(290, useAbove ? above - 3 : below - 3))
    const left = Math.max(margin, Math.min(rect.left, window.innerWidth - margin - 120))
    const width = Math.min(Math.max(rect.width, 180), window.innerWidth - left - margin)
    const actualHeight = Math.min(maxHeight, options.length * 31 + 18)
    setPosition({ left, width, maxHeight, top: useAbove ? Math.max(margin, rect.top - actualHeight - 3) : rect.bottom + 3 })
    triggerRef.current?.focus()
  }
  React.useEffect(() => {
    if ((!position && !nativePosition) || !inspectOnly) return
    const outside = (e: PointerEvent) => {
      const t = e.target as Node
      if (!hostRef.current?.contains(t) && !menuRef.current?.contains(t) && !nativeRef.current?.contains(t)) close()
    }
    const moved = (e: Event) => { if (!(e.target instanceof Node) || (!menuRef.current?.contains(e.target) && !nativeRef.current?.contains(e.target))) close() }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); close() } }
    document.addEventListener('pointerdown', outside, true)
    window.addEventListener('resize', moved)
    window.addEventListener('scroll', moved, true)
    document.addEventListener('keydown', key, true)
    return () => {
      document.removeEventListener('pointerdown', outside, true)
      window.removeEventListener('resize', moved)
      window.removeEventListener('scroll', moved, true)
      document.removeEventListener('keydown', key, true)
    }
  }, [position, nativePosition, inspectOnly, close])

  if (!inspectOnly) return <select {...nativeProps} />

  const style = nativeProps.style || {}
  const selectedOption = options.find(o => o.value === selected)
  return <span ref={hostRef} style={{ position: 'relative', display: 'block', width: style.width ?? '100%', maxWidth: style.maxWidth, minWidth: style.minWidth, margin: style.margin, marginTop: style.marginTop, marginRight: style.marginRight, marginBottom: style.marginBottom, marginLeft: style.marginLeft, flex: style.flex, boxSizing: 'border-box' }}>
    <select {...nativeProps} disabled aria-hidden='true' tabIndex={-1} onChange={() => {}} style={{ ...style, display: 'block', width: '100%', margin: 0, pointerEvents: 'none' }} />
    <span ref={triggerRef} role='combobox' aria-haspopup='listbox' aria-expanded={!!position || !!nativePosition} aria-label={String(nativeProps['aria-label'] || nativeProps.title || (selectedOption?.value || 'Opzioni del campo')) + ' — consultazione'} tabIndex={0}
      title='Apri per consultare i valori disponibili (senza modificarli)'
      style={{ position: 'absolute', inset: 0, borderRadius: style.borderRadius, cursor: options.length ? 'pointer' : 'default', outlineOffset: 2 }}
      onClick={e => { e.preventDefault(); e.stopPropagation(); if (position || nativePosition) close(); else open() }}
      onKeyDown={e => {
        if (e.key === 'Tab') { close(); return }
        if (e.key === 'Escape') { e.preventDefault(); close(); return }
        if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
          e.preventDefault(); e.stopPropagation()
          if (!position) open()
          else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') menuRef.current?.scrollBy({ top: e.key === 'ArrowDown' ? 32 : -32 })
        }
      }}
    />
    {nativePosition && createPortal(
      <select ref={nativeRef} value={selected} aria-label='Valori disponibili — sola consultazione'
        style={{ ...style, position: 'fixed', ...nativePosition, margin: 0, boxSizing: 'border-box', zIndex: 2147483500 }}
        onChange={e => { e.currentTarget.value = selected; close() }}
        onBlur={close}
        onKeyDown={e => { if (e.key === 'Escape' || e.key === 'Tab') close() }}>
        {nativeProps.children}
      </select>, document.body
    )}
    {position && createPortal(
      <div ref={menuRef} role='listbox' aria-label='Valori disponibili — sola consultazione'
        style={{ position: 'fixed', ...position, zIndex: 2147483500, boxSizing: 'border-box', overflowY: 'auto', background: '#fff', color: '#1f2937', border: '1px solid #9db6d2', borderRadius: 5, boxShadow: '0 6px 18px rgba(0,0,0,0.2)', fontFamily: 'inherit', fontSize: style.fontSize || 14, fontWeight: style.fontWeight || 400 }}
        onClick={e => e.stopPropagation()}>
        {options.map((opt, index) => <React.Fragment key={opt.key + '|' + index}>
          {opt.group && opt.group !== options[index - 1]?.group && <div style={{ padding: '7px 10px 3px', fontWeight: 700, color: '#64748b' }}>{opt.group}</div>}
          <div role='option' aria-selected={opt.value === selected} aria-disabled={opt.disabled}
            style={{ padding: '6px 10px', lineHeight: '19px', background: opt.value === selected ? '#dbeafe' : '#fff', color: opt.disabled ? '#94a3b8' : '#1f2937', cursor: 'default' }}
            onClick={close}>{opt.label}</div>
        </React.Fragment>)}
      </div>, document.body
    )}
  </span>
}
