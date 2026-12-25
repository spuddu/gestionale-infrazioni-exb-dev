import { readGiiSupportRole } from './read-only'
import { getGiiPracticeContextStamp } from '../gii-selection/practice-context'

// This store exists only in this browser window. It is never a source for an
// operational draft, and it cannot survive a change of account/access mode.
type LocalState = { scope: string; snapshots: Map<string, string>; cart: { key: string; payload: string | null } | null }
export function supportScope (): string {
  const role = readGiiSupportRole((window as any).__giiUserRole)
  const { practiceContextUsername, practiceContextEpoch } = getGiiPracticeContextStamp()
  return role && practiceContextUsername && practiceContextEpoch ? JSON.stringify([practiceContextUsername, practiceContextEpoch, role]) : ''
}
function state (): LocalState | null {
  const w = window as any
  const scope = supportScope()
  if (!scope) { delete w.__giiSupportDraft170; return null }
  if (w.__giiSupportDraft170?.scope !== scope) w.__giiSupportDraft170 = { scope, snapshots: new Map(), cart: null }
  return w.__giiSupportDraft170
}
export function localSupportKey (key: string): string {
  const scope = supportScope()
  return scope && key ? 'SUP:' + scope + ':' + key : ''
}
function validKey (s: LocalState | null, key: string): boolean {
  return !!s && key.startsWith('SUP:' + s.scope + ':')
}
export function readSupportDraft (key: string): string | null {
  const s = state()
  return validKey(s, key) ? s!.snapshots.get(key) || null : null
}
export function writeSupportDraft (key: string, value: string): void {
  const s = state()
  if (validKey(s, key)) s!.snapshots.set(key, value)
}
export function clearSupportDraft (key: string): void {
  const s = state()
  if (!validKey(s, key)) return
  s!.snapshots.delete(key)
  if (s!.cart?.key === key) s!.cart = null
}
export function clearSupportSimulation (): void {
  delete (window as any).__giiSupportDraft170
}
export function beginSupportCart (key: string): boolean {
  const s = state()
  if (!validKey(s, key) || readGiiSupportRole((window as any).__giiUserRole) !== 'IT') return false
  s!.cart = { key, payload: null }
  return true
}
export function supportCartKey (): string {
  const s = state()
  return s?.cart?.key || ''
}
export function confirmSupportCart (key: string, payload: string): boolean {
  const s = state()
  if (!validKey(s, key) || s!.cart?.key !== key) return false
  s!.cart.payload = payload
  return true
}
export function takeSupportCart (key: string): string | null {
  const s = state()
  if (!validKey(s, key) || s!.cart?.key !== key || s!.cart.payload == null) return null
  const payload = s!.cart.payload
  s!.cart = null
  return payload
}
export function cancelSupportCart (): void {
  const s = state()
  if (s) s.cart = null
}
