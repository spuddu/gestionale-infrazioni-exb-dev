/** @jsx jsx */
/** @jsxFrag React.Fragment */
import { React, jsx, type AllWidgetProps } from 'jimu-core'
import * as cbsm from '../../../_shared/gii-runtime/catalogo'
import type { IMConfig } from '../config'
import GiiActiveToggle from '../../../_shared/gii-ui/active-toggle'
import { GiiPageTitle } from '../../../_shared/gii-ui/page-title'

const { Fragment } = React




type NewRecordButtonProps = {
  onClick: (event: any) => void
  disabled?: boolean
  title: string
}

function NewRecordButton (props: NewRecordButtonProps) {
  const disabled = !!props.disabled
  return (
    <button
      type='button'
      disabled={disabled}
      onClick={props.onClick}
      title={props.title}
      aria-label={props.title}
      style={{
        width: 32,
        height: 32,
        minHeight: 32,
        boxSizing: 'border-box',
        padding: 0,
        borderRadius: 7,
        border: disabled ? '1.5px solid #e5e7eb' : '1.5px solid #0d3b66',
        background: disabled ? '#e5e7eb' : '#ffffff',
        color: disabled ? '#9ca3af' : '#0d3b66',
        cursor: disabled ? 'not-allowed' : 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        lineHeight: 1,
        whiteSpace: 'nowrap',
        flex: '0 0 auto',
        opacity: disabled ? 0.6 : 1
      }}
    >
      <svg width={19} height={19} viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true' focusable='false'>
        <path d='M21 13.1v5.9c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2v-4'/>
        <path d='M3 15V5c0-1.1.9-2 2-2h5.9'/>
        <path d='M16.5 3v9'/>
        <path d='M12 7.5h9'/>
      </svg>
    </button>
  )
}

type RecordActionButtonProps = {
  onClick: (event: any) => void
  disabled?: boolean
  title?: string
  ariaLabel?: string
  marginRight?: number
}

function recordActionStyle (color: string, disabled: boolean, marginRight = 0): React.CSSProperties {
  return {
    border: disabled ? '1.5px solid #e5e7eb' : `1.5px solid ${color}`,
    borderRadius: 7,
    background: disabled ? '#e5e7eb' : '#ffffff',
    color: disabled ? '#9ca3af' : color,
    cursor: disabled ? 'not-allowed' : 'pointer',
    width: 32,
    height: 32,
    minHeight: 32,
    padding: 0,
    boxSizing: 'border-box',
    marginRight,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: 1,
    whiteSpace: 'nowrap',
    flex: '0 0 auto',
    opacity: disabled ? 0.6 : 1
  }
}

function RecordEditButton (props: RecordActionButtonProps) {
  const disabled = !!props.disabled
  const title = props.title || 'Modifica'
  const ariaLabel = props.ariaLabel || title
  return (
    <button type='button' disabled={disabled} onClick={props.onClick} title={title} aria-label={ariaLabel} style={recordActionStyle('#0d3b66', disabled, props.marginRight ?? 4)}>
      <svg width={19} height={19} viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true' focusable='false'>
        <path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7'/>
        <path d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z'/>
      </svg>
    </button>
  )
}

function RecordDeleteButton (props: RecordActionButtonProps) {
  const disabled = !!props.disabled
  const title = props.title || 'Elimina'
  const ariaLabel = props.ariaLabel || title
  return (
    <button type='button' disabled={disabled} onClick={props.onClick} title={title} aria-label={ariaLabel} style={recordActionStyle('#b42318', disabled, props.marginRight ?? 0)}>
      <svg width={19} height={19} viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true' focusable='false'>
        <path d='M3 6h18'/>
        <path d='M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'/>
        <path d='M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6'/>
        <path d='M10 11v6'/>
        <path d='M14 11v6'/>
      </svg>
    </button>
  )
}

function loadEsriModule<T = any>(path: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const req = (window as any).require
    if (!req) { reject(new Error('AMD require non disponibile')); return }
    try { req([path], (mod: T) => resolve(mod), (err: any) => reject(err)) } catch (e) { reject(e) }
  })
}

function normalizeUrl(raw: any): string {
  const s = String(raw || '').trim()
  if (!s) return ''
  try {
    const u = new URL(s)
    u.search = ''
    u.hash = ''
    let out = u.toString().replace(/\/$/, '')
    if (/\/(FeatureServer|MapServer)$/i.test(out)) out += '/0'
    return out
  } catch { return '' }
}


function normalizeGiiAccessCode(v: any): string {
  return String(v ?? '').trim().toUpperCase().replace(/-/g, '_')
}

function getGiiOperationalProfileCodes(): string[] {
  const u: any = (window as any).__giiUserRole || {}
  const codes = new Set<string>()

  const direct = normalizeGiiAccessCode(u?.profiloCod ?? u?.profilo_cod ?? u?.profileCode ?? u?.profile_code)
  if (direct) codes.add(direct)

  const role = normalizeGiiAccessCode(u?.ruoloCod ?? u?.ruolo_cod ?? u?.roleCod ?? u?.roleCode ?? u?.role_code)
  if (role) codes.add(role)
  if (u?.isAdmin === true) codes.add('ADMIN')

  const assignments = Array.isArray(u?.assignments) ? u.assignments : []
  assignments.forEach((assignment: any) => {
    const assignmentCode = normalizeGiiAccessCode(
      assignment?.profiloCod ?? assignment?.profilo_cod ??
      assignment?.profileCode ?? assignment?.profile_code ??
      assignment?.ruoloCod ?? assignment?.ruolo_cod ??
      assignment?.roleCod ?? assignment?.roleCode ?? assignment?.role_code
    )
    if (assignmentCode) codes.add(assignmentCode)
  })

  return Array.from(codes)
}

function isRitOrAdminUser(): boolean {
  const profiloCodes = getGiiOperationalProfileCodes()
  return profiloCodes.includes('RIT') || profiloCodes.includes('ADMIN')
}

const LAYER_CACHE: Record<string, Promise<any>> = {}
async function getLayer(urlRaw: any): Promise<any> {
  const url = normalizeUrl(urlRaw)
  if (!url) throw new Error('URL tabella non configurato.')
  if (!LAYER_CACHE[url]) {
    LAYER_CACHE[url] = (async () => {
      const FeatureLayer = await loadEsriModule<any>('esri/layers/FeatureLayer')
      const fl = new FeatureLayer({ url })
      if (typeof fl.load === 'function') await fl.load()
      return fl
    })().catch(error => { delete LAYER_CACHE[url]; throw error })
  }
  return LAYER_CACHE[url]
}

function num(v: any): number {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0
  const s0 = String(v ?? '').trim()
  if (!s0) return 0
  let s = s0.replace(/\s+/g, '')
  if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.')
  else if (s.includes(',')) s = s.replace(',', '.')
  const n = Number(s)
  return Number.isFinite(n) ? n : 0
}
function round(v: number, d = 2): number { const f = Math.pow(10, d); return Math.round((Number(v) + Number.EPSILON) * f) / f }
function esc(v: string): string { return String(v || '').replace(/'/g, "''") }
function money(n: any, d = 2): string { return num(n).toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d }) }
function pad4(v: any): string {
  const digits = String(v == null ? '' : v).replace(/\D/g, '').slice(0, 4)
  return digits ? digits.padStart(4, '0') : ''
}
function asYear(v: any): number { const y = Math.trunc(num(v)); return y > 0 ? y : new Date().getFullYear() }
function upper(v: any): string { return String(v || '').trim().toUpperCase() }

const MODALITA: Record<number, string> = { 1: 'ELEMENTARE', 2: 'ANALIZZATA' }
const FAMIGLIE_NUM: Record<number, string> = { 1: 'AT', 2: 'PR', 3: 'RU', 4: 'SL', 5: 'PF' }
const FAMILY_CODES = ['AT', 'PR', 'RU', 'SL', 'PF'] as const
const FAMILY_DESCRIPTIONS: Record<string, string> = {
  AT: 'Attrezzature e trasporti',
  PR: 'Materiali da costruzione',
  RU: 'Risorse umane',
  SL: 'Semilavorati',
  PF: 'Prodotti finiti'
}
const ORIGINI: Record<number, string> = { 1: 'REGIONALE', 2: 'INTERNO' }
const TIPO_RECORD: Record<number, string> = { 1: 'PARAMETRO', 2: 'UM', 3: 'SUPERCAPITOLO', 4: 'CAPITOLO', 5: 'SUBCAPITOLO' }
const CATEGORY_OPTIONS = ['MANODOPERA', 'NOLO', 'TRASPORTO', 'MATERIALI'] as const

function normalizeModality(v: any): number {
  const s = upper(v)
  if (s === 'ELEMENTARE') return 1
  if (s === 'ANALIZZATA') return 2
  return num(v) === 2 ? 2 : 1
}
function modalityLabel(v: any): string { return MODALITA[normalizeModality(v)] || 'ELEMENTARE' }
function normalizeFamily(v: any): string {
  const s = upper(v)
  if (!s) return ''
  if ((FAMILY_CODES as readonly string[]).includes(s)) return s
  const n = Math.trunc(num(v))
  return FAMIGLIE_NUM[n] || ''
}
function familyLabel(v: any): string { return normalizeFamily(v) || 'AT' }
function familyDisplay(v: any): string { const code = familyLabel(v); return `${FAMILY_DESCRIPTIONS[code] || code} (${code})` }
function normalizeOrigin(v: any): number {
  const s = upper(v)
  if (s === 'REGIONALE' || s === 'REGIONE' || s === '1') return 1
  if (s === 'INTERNO' || s === '2') return 2
  return num(v) === 2 ? 2 : 1
}
function originLabel(v: any): string { return ORIGINI[normalizeOrigin(v)] || 'REGIONALE' }

function validateMoneyInput(raw: any): { ok: boolean, value?: number, text?: string, message?: string } {
  const s0 = String(raw ?? '').trim()
  if (!s0) return { ok: false, message: 'Indica il prezzo.' }
  const s = s0.replace(/\s+/g, '')
  if (/[^0-9.,]/.test(s)) return { ok: false, message: 'Il prezzo può contenere solo cifre e un separatore decimale.' }
  const dots = (s.match(/\./g) || []).length
  const commas = (s.match(/,/g) || []).length
  if (dots + commas > 1) return { ok: false, message: 'Il prezzo non è valido.' }
  const normalized = s.replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(normalized)) return { ok: false, message: 'Il prezzo non è valido.' }
  const n = Number(normalized)
  if (!Number.isFinite(n)) return { ok: false, message: 'Il prezzo non è valido.' }
  return { ok: true, value: n, text: moneyInput(n) }
}

function moneyInput(n: any): string { return num(n).toLocaleString('it-IT', { useGrouping:false, minimumFractionDigits:4, maximumFractionDigits:15 }) }

const DEFAULT_UM_OPTIONS = ['cad', 'h', 'kg', 'm', 'm²', 'm³', 'km', 'l', 't', 'mq', 'mc', 'ha', 'giorno', 'ora', 'viaggio', 'corpo'] as const
function normalizeUm(raw: any, options: readonly string[] = DEFAULT_UM_OPTIONS): string {
  const s = String(raw ?? '').trim()
  if (!s) return ''
  const found = (options || []).find((um) => String(um) === s) || (options || []).find((um) => String(um).toLowerCase() === s.toLowerCase())
  return found || ''
}
function normalizeTipoRecord(v: any): number {
  const s = upper(v)
  if (s === 'PARAMETRO' || s === '1') return 1
  if (s === 'UM' || s === '2') return 2
  if (s === 'SUPERCAPITOLO' || s === '3') return 3
  if (s === 'CAPITOLO' || s === '4') return 4
  if (s === 'SUBCAPITOLO' || s === '5') return 5
  const n = Math.trunc(num(v))
  return TIPO_RECORD[n] ? n : 0
}
function normalizeCategory(v: any): string {
  const s = upper(v)
  if (s === 'NOLI') return 'NOLO'
  if (s === 'TRASPORTI') return 'TRASPORTO'
  if (s === 'MATERIALE') return 'MATERIALI'
  if (CATEGORY_OPTIONS.includes(s as any)) return s
  return 'MATERIALI'
}
function deriveCategoryFromFamilyCode(family: any): string {
  const label = familyLabel(family)
  if (label === 'RU') return 'MANODOPERA'
  if (label === 'AT') return 'NOLO'
  return 'MATERIALI'
}
function buildCode(year: any, family: any, chapter: any, subchapter: any, progressive: any): string {
  const yy = String(asYear(year)).slice(-2)
  return `CBSM${yy}_${familyLabel(family)}.${pad4(chapter)}.${pad4(subchapter)}.${pad4(progressive)}`
}
function parseProgressivoFromCode(code: any): string {
  const m = String(code || '').trim().match(/\.(\d{4})$/)
  return m?.[1] || ''
}

function uniqueSortedCodes(values: any[]): string[] {
  return Array.from(new Set((values || []).map((v) => pad4(v)).filter((v) => !!v && v !== '0000'))).sort()
}
function getAttr(obj: any, candidates: string[]): any {
  const keys = Object.keys(obj || {})
  for (const c of candidates) {
    const key = keys.find((k) => k.toLowerCase() === c.toLowerCase())
    if (key) return obj[key]
  }
  return undefined
}
function pickField(fields: any[], candidates: string[]): string {
  const names = (fields || []).map((f: any) => String(f?.name || ''))
  for (const c of candidates) {
    const hit = names.find((n) => n.toLowerCase() === c.toLowerCase())
    if (hit) return hit
  }
  return ''
}
async function queryRows(urlRaw: any, where = '1=1', orderBy = 'OBJECTID DESC', outFields: string[] = ['*']): Promise<any[]> {
  const fl = await getLayer(urlRaw)
  const q = fl.createQuery ? fl.createQuery() : {}
  q.where = where
  q.outFields = ['*']
  q.returnGeometry = false
  if (orderBy) q.orderByFields = [orderBy]
  const [ids, count] = await Promise.all([fl.queryObjectIds(q), fl.queryFeatureCount(q)])
  if (!Array.isArray(ids) || ids.length !== count || new Set(ids).size !== count) throw new Error('Lettura incompleta della tabella.')
  const out:any[] = []
  const readBatch = async (chunk: number[]) => {
    const batch = fl.createQuery(); batch.objectIds = chunk; batch.outFields = outFields.includes('*') ? ['*'] : Array.from(new Set(['OBJECTID', ...outFields])); batch.returnGeometry=false
    const result = await fl.queryFeatures(batch)
    const resultRows = result.features.map((f:any)=>({...f.attributes,objectid:Number(f.attributes?.OBJECTID || f.attributes?.objectid || 0)}))
    const returnedIds = new Set(resultRows.map((r:any)=>r.objectid))
    if (resultRows.length !== chunk.length || returnedIds.size !== chunk.length || chunk.some(id=>!returnedIds.has(id))) throw new Error('Lettura incompleta dei record.')
    return resultRows
  }
  // Massimo tre blocchi contemporanei, anche per annualità più grandi.
  for(let i=0;i<ids.length;i+=600){
    const chunks: number[][] = []
    for(let j=i;j<Math.min(i+600,ids.length);j+=200) chunks.push(ids.slice(j,j+200))
    const results = await Promise.all(chunks.map(readBatch))
    results.forEach(rows=>out.push(...rows))
  }
  const fields = orderBy.split(',').map(x=>x.trim().split(/\s+/))
  out.sort((a,b)=>{for(const [field,dir] of fields){const x=a[field],y=b[field];const d=typeof x==='number' && typeof y==='number'?x-y:String(x??'').localeCompare(String(y??''),'it',{numeric:true});if(d)return dir==='DESC'?-d:d}return 0})
  return out
}
// Lettura rapida per elenchi e dettaglio: una richiesta dati e un conteggio
// in parallelo. Se la risposta non è completa, usare la lettura per OBJECTID.
async function queryOverviewRows(urlRaw: any, where = '1=1', orderBy = 'OBJECTID DESC', outFields: string[] = ['*']): Promise<any[]> {
  const fl = await getLayer(urlRaw)
  const q = fl.createQuery()
  q.where = where
  q.outFields = outFields.includes('*') ? ['*'] : Array.from(new Set(['OBJECTID', ...outFields]))
  q.returnGeometry = false
  q.orderByFields = orderBy.split(',').map(x => x.trim()).filter(Boolean)
  q.num = 1000
  try {
    const countQuery = fl.createQuery(); countQuery.where = where
    const [result, count] = await Promise.all([fl.queryFeatures(q), fl.queryFeatureCount(countQuery)])
    const resultRows = (result.features || []).map((f: any) => ({...f.attributes, objectid: Number(f.attributes?.OBJECTID || f.attributes?.objectid || 0)}))
    const ids = new Set(resultRows.map((r: any) => r.objectid))
    if (!result.exceededTransferLimit && resultRows.length === count && ids.size === count && !ids.has(0)) return resultRows
  } catch { /* Il percorso per OBJECTID resta disponibile anche se il servizio non supporta la query rapida. */ }
  return queryRows(urlRaw, where, orderBy, outFields)
}
type SourceDetail = {
  objectid: number,
  code: string,
  description: string,
  unita_misura: string,
  prezzo_unitario: number,
  famiglia: string
}

async function querySourceDetails(urlRaw: any, objectIds: number[]): Promise<Record<number, SourceDetail>> {
  const ids = Array.from(new Set((objectIds || []).map((v) => Math.trunc(num(v))).filter((v) => v > 0)))
  if (!urlRaw || !ids.length) return {}
  const fl = await getLayer(urlRaw)
  const codeField = pickField(fl?.fields || [], ['codice_articolo', 'codice_voce', 'codice_interno', 'tariffa', 'codice', 'articolo', 'codice_articolo'])
  const descField = pickField(fl?.fields || [], ['descrizione', 'descrizione_elemento'])
  const umField = pickField(fl?.fields || [], ['unita_misura', 'um', 'u_m'])
  const priceField = pickField(fl?.fields || [], ['prezzo_unitario', 'prezzo'])
  const familyField = pickField(fl?.fields || [], ['famiglia'])
  if (!codeField && !descField && !umField && !priceField && !familyField) return {}
  const out: Record<number, SourceDetail> = {}
  const batchSize = 200
  for (let i = 0; i < ids.length; i += batchSize) {
    const chunk = ids.slice(i, i + batchSize)
    const q = fl.createQuery ? fl.createQuery() : {}
    q.where = `OBJECTID IN (${chunk.join(',')})`
    q.outFields = Array.from(new Set(['OBJECTID', codeField, descField, umField, priceField, familyField].filter(Boolean)))
    q.returnGeometry = false
    const res = await fl.queryFeatures(q)
    ;(res?.features || []).forEach((f: any) => {
      const a = f?.attributes || {}
      const oid = Number(a?.OBJECTID || a?.objectid || 0)
      if (oid <= 0) return
      out[oid] = {
        objectid: oid,
        code: String(getAttr(a, [codeField]) || ''),
        description: String(getAttr(a, [descField]) || ''),
        unita_misura: String(getAttr(a, [umField]) || ''),
        prezzo_unitario: round(num(getAttr(a, [priceField])), 4),
        famiglia: familyLabel(getAttr(a, [familyField]) || '')
      }
    })
  }
  return out
}
async function queryLookupOptions(urlRaw: any, searchRaw: string, excludeCode?: string, includeCurrent?: { objectid?: any, code?: any }, limit = 50, sourceYear?: number): Promise<any[]> {
  if (!validYear(sourceYear)) return []
  const fl = await getLayer(urlRaw)
  const codeField = pickField(fl?.fields || [], ['codice_articolo', 'codice_voce', 'codice_interno', 'tariffa', 'codice', 'articolo', 'codice_articolo'])
  const descField = pickField(fl?.fields || [], ['descrizione', 'descrizione_elemento'])
  const umField = pickField(fl?.fields || [], ['unita_misura', 'um', 'u_m'])
  const priceField = pickField(fl?.fields || [], ['prezzo_unitario', 'prezzo'])
  const categoryField = pickField(fl?.fields || [], ['categoria_default', 'categoria'])
  const familyField = pickField(fl?.fields || [], ['famiglia'])
  const activeField = pickField(fl?.fields || [], ['attivo'])
  const includeObjectId = Number(includeCurrent?.objectid || 0)
  const includeCode = upper(includeCurrent?.code || '')
  const search = upper(searchRaw || '').trim()
  if ((!codeField && !descField) || !search) return []
  const clauses: string[] = [`anno_prezzario = ${Number(sourceYear)}`]
  if (excludeCode && codeField) clauses.push(`UPPER(${codeField}) <> '${esc(upper(excludeCode))}'`)
  if (activeField) {
    const keepCurrent: string[] = []
    if (includeObjectId > 0) keepCurrent.push(`OBJECTID = ${includeObjectId}`)
    if (includeCode && codeField) keepCurrent.push(`UPPER(${codeField}) = '${esc(includeCode)}'`)
    clauses.push(keepCurrent.length ? `(${activeField} IS NULL OR ${activeField} = 1 OR ${keepCurrent.join(' OR ')})` : `(${activeField} IS NULL OR ${activeField} = 1)`)
  }
  const searchClauses: string[] = []
  if (codeField) searchClauses.push(`UPPER(${codeField}) LIKE '%${esc(search)}%'`)
  if (descField) searchClauses.push(`UPPER(${descField}) LIKE '%${esc(search)}%'`)
  if (searchClauses.length) clauses.push(`(${searchClauses.join(' OR ')})`)
  const q = fl.createQuery ? fl.createQuery() : {}
  q.where = clauses.length ? clauses.join(' AND ') : '1=1'
  q.outFields = Array.from(new Set(['OBJECTID', codeField, descField, umField, priceField, categoryField, familyField, 'note'].filter(Boolean)))
  q.returnGeometry = false
  q.orderByFields = [codeField ? `${codeField} ASC` : 'OBJECTID ASC']
  try { (q as any).num = limit } catch {}
  const res = await fl.queryFeatures(q)
  const features = res?.features || []
  return features.map((f: any) => {
    const a = f.attributes || {}
    const code = String(getAttr(a, [codeField]) || '')
    if (/^SAR/i.test(code) && !String(getAttr(a,['note']) ?? '').startsWith('[GII:NETTO]')) {
      throw new Error(`Ricaricare il prezzario regionale ${sourceYear} dal file originale con i prezzi senza spese generali e utili di impresa.`)
    }
    const desc = String(getAttr(a, [descField]) || '')
    const um = String(getAttr(a, [umField]) || '')
    const price = round(num(getAttr(a, [priceField])), 4)
    const category = normalizeCategory(getAttr(a, [categoryField]) || deriveCategoryFromFamilyCode(getAttr(a, [familyField]) || ''))
    return {
      objectid: Number(a?.OBJECTID || a?.objectid || 0),
      code,
      description: desc,
      unita_misura: um,
      prezzo_unitario: price,
      categoria_costo: category,
      famiglia: familyLabel(getAttr(a, [familyField]) || ''),
      raw: a
    }
  }).filter((r: any) => !!r.code || !!r.description)
    .sort((a: any, b: any) => String(a.code || '').localeCompare(String(b.code || ''), 'it', { numeric: true, sensitivity: 'base' }) || String(a.description || '').localeCompare(String(b.description || ''), 'it', { sensitivity: 'base' }))
    .slice(0, limit)
}
async function applyAttrs(urlRaw: any, attrs: any, objectid?: number | null): Promise<number> {
  const fl = await getLayer(urlRaw)
  const oidField = String(fl?.objectIdField || 'OBJECTID')
  const fieldNames = new Set(((fl?.fields || []) as any[]).map((f: any) => String(f?.name || '')))
  const out: any = {}
  Object.keys(attrs || {}).forEach((k) => { if (!fieldNames.has(k)) throw new Error(`Campo non disponibile: ${k}`); const f=fl.fields.find((x:any)=>x.name===k); if(typeof attrs[k]==='string' && f?.length && attrs[k].length>f.length)throw new Error(`Campo ${k}: lunghezza oltre ${f.length}.`); out[k] = attrs[k] })
  if (objectid != null) out[oidField] = Number(objectid)
  const payload = objectid != null ? { updateFeatures: [{ attributes: out }] } : { addFeatures: [{ attributes: out }] }
  const res = await fl.applyEdits(payload as any)
  const r = objectid != null ? res?.updateFeatureResults?.[0] : res?.addFeatureResults?.[0]
  if (!r || r.error) throw new Error(r?.error?.message || 'Salvataggio non riuscito.')
  return Number(r?.objectId || objectid || 0)
}
async function applyAttrsBatch(urlRaw: any, updates: Array<{ objectid: number, attrs: any }>): Promise<void> {
  if (!updates.length) return
  const fl = await getLayer(urlRaw)
  const oidField = String(fl?.objectIdField || 'OBJECTID')
  const fieldNames = new Set(((fl?.fields || []) as any[]).map((f: any) => String(f?.name || '')))
  const updateFeatures = updates.map((u) => {
    const attrs: any = { [oidField]: Number(u.objectid) }
    Object.keys(u.attrs || {}).forEach((k) => { if (fieldNames.has(k)) attrs[k] = u.attrs[k] })
    return { attributes: attrs }
  })
  const res = await fl.applyEdits({ updateFeatures } as any)
  const bad = (res?.updateFeatureResults || []).find((r: any) => r?.error)
  if (bad?.error) throw new Error(bad.error.message || 'Salvataggio non riuscito.')
}
async function deleteObjectIds(urlRaw: any, objectIds: number[]): Promise<void> {
  if (!objectIds.length) return
  const fl = await getLayer(urlRaw)
  const oidField = String(fl?.objectIdField || 'OBJECTID')
  const Graphic = await loadEsriModule<any>('esri/Graphic')
  for (let i = 0; i < objectIds.length; i += 200) {
    const chunk = objectIds.slice(i, i + 200)
    const dels = chunk.map((id) => new Graphic({ attributes: { [oidField]: id } }))
    const res = await fl.applyEdits({ deleteFeatures: dels } as any)
    const bad = (res?.deleteFeatureResults || []).find((r: any) => r?.error)
    if (bad?.error) throw new Error(bad.error.message || 'Eliminazione non riuscita.')
  }
}

function maxLineOrder(rows: any[]): number {
  return rows.reduce((m: number, r: any) => Math.max(m, Math.trunc(num(r?.ordine))), 0)
}
// A classification change generates a new article code; ordinary edits retain it.
function classificationChanged(form:any):boolean {
  if(form.objectid==null)return false
  const original=String(form.codice_voce||'')
  const progressivo=parseProgressivoFromCode(original)
  return buildCode(form.anno_listino,form.famiglia,form.capitolo,form.sottocapitolo,progressivo)!==original
}
// Update the dependency graph of the internal catalogue, not the historical
// expense records. All dependent prices are computed before any write.
type CascadeEdit = { objectid: number, before: any, attrs: any }
type LineChange = { kind: 'add' | 'update' | 'delete', objectid?: number, attrs?: any }
function planArticleCascade(articles:any[], lines:any[], rootCode:string, oid:number, attrs:any, lineChange?:LineChange) {
  const key=(v:any)=>upper(v)
  const root=key(rootCode), next=key(attrs.codice_articolo ?? rootCode)
  const articlesByCode=new Map<string,any>()
  for(const a of articles){const k=key(a.codice_articolo);if(!k)continue;if(articlesByCode.has(k))throw new Error(`Codice articolo duplicato: ${k}.`);articlesByCode.set(k,a)}
  const original=articlesByCode.get(root)
  if(!original || Number(original.objectid)!==oid)throw new Error('Voce modificata o eliminata. Riaprire il modulo.')
  if(next!==root && articlesByCode.has(next))throw new Error('Nuovo codice già presente.')
  const previousLines=new Map<number,any>(lines.map(r=>[Number(r.objectid),r]))
  let working=lines.map(r=>({...r}))
  const own=(r:any)=>key(r.codice_articolo_parent)===root
  if(next!==root && working.some(r=>key(r.codice_articolo_parent)===next || key(r.codice_elemento)===next))throw new Error('Il nuovo codice è già richiamato nelle analisi.')
  if(lineChange){
    if(lineChange.kind!=='delete')assertInternalComponentYear(root,lineChange.attrs?.codice_elemento)
    if(lineChange.kind==='add')working.push({...lineChange.attrs,objectid:-1})
    else {
      const target=working.find(r=>Number(r.objectid)===lineChange.objectid)
      if(!target || !own(target))throw new Error('Riga non più presente nell’analisi.')
      if(lineChange.kind==='delete')working=working.filter(r=>Number(r.objectid)!==lineChange.objectid)
      else Object.assign(target,lineChange.attrs)
    }
  }
  const byParent=new Map<string,any[]>(), byComponent=new Map<string,any[]>()
  for(const r of working){
    const p=key(r.codice_articolo_parent), c=key(r.codice_elemento)
    if(!byParent.has(p))byParent.set(p,[]);byParent.get(p)!.push(r)
    if(!byComponent.has(c))byComponent.set(c,[]);byComponent.get(c)!.push(r)
  }
  const ownRows=byParent.get(root)||[]
  if(lineChange?.kind==='delete')ownRows.sort((a,b)=>num(a.ordine_riga)-num(b.ordine_riga)||a.objectid-b.objectid).forEach((r,i)=>{r.ordine_riga=i+1})
  const rootNew={...original,...attrs}
  const hadOwnRows=lines.some(own)
  // Imported analysed articles may have no marker. Preserve type on line edits,
  // including when the last line is removed; an explicit mode change is checked separately.
  if(!Object.prototype.hasOwnProperty.call(attrs,'note') && (hadOwnRows || ownRows.length)) rootNew.note=storedNote(original.note,2)
  if(isAnalysedNote(rootNew.note)){
    rootNew.prezzo=round(ownRows.reduce((n,r)=>n+num(r.importo),0),4)
    if(!ownRows.length){
      if((byComponent.get(root)||[]).length)throw new Error('Una voce utilizzata in altre analisi deve avere almeno una componente prima di diventare analizzata.')
      rootNew.attivo=0
    }
  }else if(ownRows.length)throw new Error('Non puoi impostare ELEMENTARE una voce con righe di analisi.')
  const relevant=['codice_articolo','descrizione','um','prezzo','famiglia']
  const changed=relevant.some(k=>rootNew[k]!==original[k])
  const affected=new Set<string>([root]), edges=new Map<string,Set<string>>()
  // Even if only a note changed, check the graph for cycles for edited analyses.
  const stack=[root]
  while(stack.length){const c=stack.pop()!;const targets=new Set<string>();for(const r of byComponent.get(c)||[]){const par=key(r.codice_articolo_parent);assertInternalComponentYear(par,c);if(!articlesByCode.has(par))throw new Error(`Analisi priva dell’articolo ${par}.`);targets.add(par);if(!affected.has(par)){affected.add(par);stack.push(par)}}edges.set(c,targets)}
  const degree=new Map<string,number>(Array.from(affected,k=>[k,0]))
  for(const targets of edges.values())for(const k of targets)degree.set(k,(degree.get(k)||0)+1)
  const queue=Array.from(affected).filter(k=>degree.get(k)===0), order:string[]=[]
  for(let i=0;i<queue.length;i++){const c=queue[i];order.push(c);for(const par of edges.get(c)||[]){degree.set(par,degree.get(par)!-1);if(degree.get(par)===0)queue.push(par)}}
  if(order.length!==affected.size)throw new Error('Riferimento circolare nelle analisi. Nessuna modifica effettuata.')
  const articleEdits:CascadeEdit[]=[], lineEdits:CascadeEdit[]=[]
  const diff=(before:any,after:any,fields:string[])=>{const out:any={};for(const k of fields)if(after[k]!==before[k])out[k]=after[k];return out}
  const addEdit=(arr:CascadeEdit[],before:any,after:any,fields:string[])=>{const delta=diff(before,after,fields);if(Object.keys(delta).length)arr.push({objectid:Number(before.objectid),before,attrs:delta})}
  if(next!==root)for(const r of ownRows)r.codice_articolo_parent=rootNew.codice_articolo
  const dirty=new Set<string>(changed?[root]:[])
  for(const c of order){
    const before=articlesByCode.get(c)
    const after=c===root?rootNew:{...before}
    if(c!==root && dirty.has(c))after.prezzo=round((byParent.get(c)||[]).reduce((n,r)=>n+num(r.importo),0),4)
    addEdit(articleEdits,before,after,c===root?Array.from(new Set([...Object.keys(attrs),'prezzo','attivo','note'])):['prezzo'])
    if(c===root&&!changed || c!==root&&after.prezzo===before.prezzo)continue
    for(const r of byComponent.get(c)||[]){
      if(c===root){
        r.codice_elemento=after.codice_articolo
        r.descrizione_elemento=after.descrizione
        r.um=after.um
        if(after.famiglia!==before.famiglia)r.categoria=deriveCategoryFromFamilyCode(after.famiglia)
      }
      r.prezzo_unitario=round(num(after.prezzo),4)
      r.importo=round(num(r.quantita)*r.prezzo_unitario,4)
      dirty.add(key(r.codice_articolo_parent))
    }
  }
  const lineFields=['anno_prezzario','objectid_import','codice_articolo_parent','codice_elemento','descrizione_elemento','um','categoria','quantita','prezzo_unitario','importo','ordine_riga','note']
  for(const r of working){const old=previousLines.get(Number(r.objectid));if(old)addEdit(lineEdits,old,r,lineFields)}
  const added=working.find(r=>r.objectid===-1)
  const addAttrs=added?Object.fromEntries(lineFields.filter(k=>k in added).map(k=>[k,added[k]])):null
  return {articleEdits,lineEdits,addAttrs,deleteId:lineChange?.kind==='delete'?lineChange.objectid:undefined,total:rootNew.prezzo,dependents:affected.size-1,updatedDependents:dirty.size-(dirty.has(root)?1:0)}
}
async function saveArticleCascade(articleUrl:string,analysisUrl:string,rootCode:string,oid:number,attrs:any,lineChange?:LineChange){
  const [articles,lines]=await Promise.all([queryRows(articleUrl),queryRows(analysisUrl)])
  const plan=planArticleCascade(articles,lines,rootCode,oid,attrs,lineChange)
  // Validate field lengths before applying any changes (in particular analysis UM).
  const [artLayer,anaLayer]=await Promise.all([getLayer(articleUrl),getLayer(analysisUrl)])
  const validate=(layer:any,values:any)=>{for(const [k,v] of Object.entries(values)){const f=layer.fields.find((x:any)=>x.name===k);if(!f)throw new Error(`Campo non disponibile: ${k}`);if(typeof v==='string'&&f.length&&v.length>f.length)throw new Error(`Campo ${k}: lunghezza oltre ${f.length}.`)}}
  for(const edit of plan.articleEdits)validate(artLayer,edit.attrs)
  for(const edit of plan.lineEdits)validate(anaLayer,edit.attrs)
  if(plan.addAttrs)validate(anaLayer,plan.addAttrs)
  const attempted:Array<{url:string,edit:CascadeEdit}>=[]
  let addedId=0
  try{
    if(plan.addAttrs){addedId=await applyAttrs(analysisUrl,plan.addAttrs);if(!addedId)throw new Error('Inserimento riga non verificabile.')}
    for(const edit of plan.lineEdits){attempted.push({url:analysisUrl,edit});await applyAttrs(analysisUrl,edit.attrs,edit.objectid)}
    for(const edit of plan.articleEdits){attempted.push({url:articleUrl,edit});await applyAttrs(articleUrl,edit.attrs,edit.objectid)}
    if(plan.deleteId){
      try{await deleteObjectIds(analysisUrl,[plan.deleteId]);if((await queryRows(analysisUrl,`OBJECTID = ${plan.deleteId}`)).length)throw new Error('Eliminazione riga non riuscita.')}
      catch(e){if((await queryRows(analysisUrl,`OBJECTID = ${plan.deleteId}`)).length)throw e}
    }
    return plan
  }catch(e:any){
    const failed:string[]=[]
    for(const {url,edit} of attempted.reverse()){
      const restore=Object.fromEntries(Object.keys(edit.attrs).map(k=>[k,edit.before[k]??null]))
      try{await applyAttrs(url,restore,edit.objectid)}catch(_){failed.push(`${url} / ${edit.objectid}`)}
    }
    if(addedId){try{await deleteObjectIds(analysisUrl,[addedId])}catch(_){failed.push(`Riga aggiunta ${addedId}`)}}
    if(failed.length)throw new Error(`Ripristino incompleto: ${failed.join('; ')}. Verificare AGOL prima di riprovare.`)
    throw e
  }
}
function nextProgressiveFromRows(rows: any[], year: any, family: any, chapter: any, subchapter: any, excludeObjectId?: number): string {
  const y = asYear(year)
  const fam = familyLabel(family)
  const cap = pad4(chapter)
  const sub = pad4(subchapter)
  let maxProg = 0
  rows.forEach((r: any) => {
    if (excludeObjectId && Number(r.objectid) === Number(excludeObjectId)) return
    if (asYear(r.anno_listino) !== y) return
    if (familyLabel(r.famiglia) !== fam) return
    if (pad4(r.capitolo) !== cap) return
    if (pad4(r.sottocapitolo) !== sub) return
    const prog = num(parseProgressivoFromCode(r.codice_voce || r.codice_articolo) || r.progressivo_voce || r.progressivo_articolo)
    if (prog > maxProg) maxProg = prog
  })
  return maxProg>=9999?'':pad4(maxProg+1)
}

// Classification is shared across annual price lists.
type ClassificationRecord = { code: string, label: string }
function classificationRecords(rows: any[], year: any, family: any, chapter?: string): ClassificationRecord[] {
  const records = new Map<string, string>()
  if (!FAMILY_CODES.includes(normalizeFamily(family) as any) || !/^\d{4}$/.test(String(year))) return []
  if (chapter !== undefined && !/^\d{4}$/.test(chapter)) return []
  for (const [fam,c,cl,s,sl] of rows) {
    if(fam!==normalizeFamily(family))continue
    const r={capitolo:c,chapterLabel:cl,sottocapitolo:s,subchapterLabel:sl}
    if (chapter !== undefined && r.capitolo !== chapter) continue
    const code = String(chapter === undefined ? r.capitolo : r.sottocapitolo)
    if (!/^\d{4}$/.test(code) || code === '0000') continue
    const label = String(chapter === undefined ? r.chapterLabel : r.subchapterLabel).trim()
    if (!records.has(code) || (!records.get(code) && label)) records.set(code, label)
  }
  return Array.from(records, ([code, label]) => ({ code, label })).sort((a,b)=>a.code.localeCompare(b.code))
}
function resolveClassification(records: ClassificationRecord[], code: string, isNew: boolean, label: any, kind: string): string {
  const existing = records.find(r=>r.code===code)
  if (!isNew) {
    if (!existing) throw new Error(`${kind} non più presente nel prezzario. Selezionalo nuovamente.`)
    return existing.label
  }
  const value = String(label || '').trim()
  if(!value) throw new Error(`Inserisci la denominazione: ${kind.toLowerCase()}.`)
  if(existing) throw new Error(`${kind}: codice già assegnato. Seleziona nuovamente il nuovo codice.`)
  if(records.some(r=>r.label.trim().toLocaleLowerCase('it')===value.toLocaleLowerCase('it'))) throw new Error(`${kind} già presente. Selezionalo dall’elenco.`)
  return value
}

async function countInternalReferences(detailUrl: string, sourceCode:string): Promise<number> {
  if (!detailUrl || !sourceCode) return 0
  const fl = await getLayer(detailUrl), q=fl.createQuery()
  q.where=`codice_elemento = '${esc(sourceCode)}' AND codice_articolo_parent <> '${esc(sourceCode)}'`
  return await fl.queryFeatureCount(q)
}
const ANALYSIS_MARKER = '[GII:ANALISI]'
function isAnalysedNote(note:any):boolean { return String(note||'').startsWith(ANALYSIS_MARKER) }
function userNote(note:any):string { const s=String(note||''); return isAnalysedNote(s)?s.slice(ANALYSIS_MARKER.length).trim():s }
function storedNote(note:any,mode:number):string { const value=userNote(note).trim(); const result=mode===2?`${ANALYSIS_MARKER}${value?' '+value:''}`:value; if(result.length>4000)throw new Error('Note troppo lunghe.'); return result }
async function internalRegistration(url:string,year:number):Promise<any> {
  if (!url) throw new Error('Configurare il registro dei prezzari.')
  const found=await queryRows(url,`tipo_prezzario = '2' AND anno_prezzario = ${year}`)
  if(found.length>1)throw new Error('Più registrazioni per la stessa annualità interna.')
  if(found.length)return found[0]
  const active=await queryRows(url,"tipo_prezzario = '2' AND attivo = 1")
  const oid=await applyAttrs(url,{tipo_prezzario:'2',anno_prezzario:year,descrizione_import:`Prezzario interno ${year}`,data_import:Date.now(),utente_import:String((window as any).__giiUserRole?.username || ''),articoli_importati:0,analisi_importate:0,attivo:active.length?0:1,stato_import:active.length?'2':'1',note:'Annualità creata nel GII.'})
  if(!oid)throw new Error('Registrazione annualità non riuscita.')
  return {objectid:oid,anno_prezzario:year}
}
async function refreshRegistration(url:string,articleUrl:string,analysisUrl:string,year:number,sourceWidgetId:string):Promise<void>{
  const meta=await internalRegistration(url,year)
  const art=await getLayer(articleUrl),ana=await getLayer(analysisUrl)
  const q=(fl:any)=>{const a=fl.createQuery();a.where=`anno_prezzario = ${year}`;return a}
  const [artCount,anaCount]=await Promise.all([art.queryFeatureCount(q(art)),ana.queryFeatureCount(q(ana))])
  await applyAttrs(url,{articoli_importati:artCount,analisi_importate:anaCount},meta.objectid)
  try{window.dispatchEvent(new CustomEvent('gii:prezzari-updated',{detail:{sourceWidgetId}}))}catch{}
}
async function assertNoCircularReference(url:string,parentCode:string,componentCode:string):Promise<void>{
  if (!/^CBSM/i.test(componentCode))return
  const visited=new Set<string>(), stack=[componentCode]
  while(stack.length){const code=stack.pop()!;if(code===parentCode)throw new Error('Riferimento circolare nelle analisi.');if(visited.has(code))continue;visited.add(code);const list=await queryRows(url,`codice_articolo_parent = '${esc(code)}'`);for(const row of list)if(/^CBSM/i.test(row.codice_elemento))stack.push(String(row.codice_elemento))}
}

const styles = `
.gap { font-size: 13px; padding: 12px; height: 100%; display:flex; flex-direction:column; gap:10px; box-sizing:border-box; }
.gap-title { font-size:15px; font-weight:700; color:#1F4E79; border-bottom:2px solid #1F4E79; padding-bottom:6px; }
.gap-toolbar, .gap-subtoolbar { display:flex; gap:10px; flex-wrap:wrap; align-items:end; }
.gap-panel { background:#f5f9ff; border:1px solid #c5d9f1; border-radius:6px; padding:12px; }
.gap-detail-card { background:var(--gap-detail-card-background, #f5f9ff); }
.gap-form-grid { display:grid; grid-template-columns: minmax(100px, 0.45fr) minmax(145px, 0.65fr) minmax(0, 1.5fr) minmax(0, 0.8fr) minmax(0, 0.8fr) minmax(0, 1.4fr); gap:10px; align-items:end; }
.gap-row-grid { display:grid; grid-template-columns: 0.9fr 1.3fr 1.1fr 1fr 0.9fr 0.9fr; gap:10px; align-items:end; }
.gap-field { display:flex; flex-direction:column; gap:3px; min-width:0; }
.gap-label { font-size:11px; font-weight:700; color:#1F4E79; }
.gap-input, .gap-select, .gap-textarea { width:100%; padding:6px 8px; border:1px solid #aac4e0; border-radius:4px; font-size:13px; box-sizing:border-box; background:#fff; }
.gap-input, .gap-select { height:32px; line-height:18px; }
.gap-select { padding-top:4px; padding-bottom:8px; }
.gap-combo-wrap { position:relative; }
.gap-combo-wrap .gap-input { padding-right:28px; }
.gap-combo-toggle { position:absolute; right:6px; top:50%; transform:translateY(-50%); border:0; background:transparent; color:#1F4E79; cursor:pointer; font-size:12px; line-height:1; padding:0 2px; height:20px; }
.gap-combo-dropdown { position:absolute; left:0; right:0; top:calc(100% + 2px); z-index:20; max-height:180px; overflow:auto; border:1px solid #aac4e0; border-radius:4px; background:#fff; box-shadow:0 4px 10px rgba(0,0,0,.08); }
.gap-combo-option { display:block; width:100%; text-align:left; border:0; background:#fff; padding:6px 8px; font-size:13px; cursor:pointer; }
.gap-combo-option:hover, .gap-combo-option.is-active { background:#eaf3fb; }
.gap-clear-wrap { position:relative; width:100%; }
.gap-clear-wrap .gap-select, .gap-clear-wrap .gap-input { padding-right:44px; }
.gap-clear-inside { position:absolute; right:26px; top:50%; transform:translateY(-50%); width:18px; height:18px; border:0; background:transparent; color:#1F4E79; cursor:pointer; font-size:16px; line-height:16px; padding:0; display:flex; align-items:center; justify-content:center; }
.gap-clear-inside:disabled { opacity:.35; cursor:not-allowed; }
.gap-clear-wrap.gap-input-wrap .gap-clear-inside { right:8px; }
.gap-input::-webkit-outer-spin-button, .gap-input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.gap-input[type=number] { -moz-appearance: textfield; }
.gap-textarea { min-height:64px; resize:vertical; }
.gap-line-panel { max-height:min(78vh, 720px); overflow:auto; }
.gap-line-note { min-height:84px; max-height:140px; resize:none; overflow:auto; }
.gap-readonly { background:#eef4fb; color:#3f4d5a; }
.gap-error-input { border-color:#c62828 !important; box-shadow:0 0 0 1px rgba(198,40,40,.08); }
.gap-error-text { margin-top:4px; font-size:12px; color:#c62828; }
.gap-btn { padding:6px 14px; border:1px solid transparent; border-radius:4px; font-size:13px; cursor:pointer; font-weight:700; }
.gap-btn:disabled { opacity:0.55; cursor:not-allowed; }
.gap-primary { background:#1F4E79; color:#fff; }
.gap-success { background:#375623; color:#fff; }
.gap-neutral { background:#fff; color:#1F4E79; border-color:#7ea6ce; }
.gap-danger { background:#c00000; color:#fff; }
.gap-danger-outline { background:#fff; color:#c00000; border-color:#c00000; }
.gap-success-outline { background:#fff; color:#375623; border-color:#375623; }
.gap-lookup { max-height:180px; overflow:auto; border:1px solid #c5d9f1; border-radius:6px; background:#fff; }
.gap-lookup-item { padding:8px 10px; border-bottom:1px solid #e0eaf4; cursor:pointer; }
.gap-lookup-item:hover { background:#eef4fb; }
.gap-table-wrap { flex:1; min-height:0; overflow:auto; border:1px solid #c5d9f1; border-radius:6px; background:var(--gap-records-card-background, #f5f9ff); }
.gap-table { width:100%; border-collapse:collapse; font-size:15px; font-weight:500; } /* come il Regolamento irriguo */
.gap-table th { background:#1F4E79; color:#fff; padding:7px 8px; text-align:left; position:sticky; top:0; z-index:1; white-space:nowrap; }
.gap-table td { padding:6px 8px; border-bottom:1px solid #e0eaf4; vertical-align:top; }
.gap-table tbody tr:nth-child(odd) td { background:var(--gap-records-card-background, #f5f9ff); }
.gap-table tbody tr:nth-child(even) td { background:linear-gradient(rgba(255,255,255,0.55), rgba(255,255,255,0.55)), var(--gap-records-card-background, #f5f9ff); }
/* Righe come la Rubrica: hover e riga selezionata evidenziata */
.gap-table tbody tr.gap-row-clickable { cursor:pointer; }
.gap-table tbody tr.gap-row-clickable:hover > td { background:#ddeeff !important; }
.gap-table tbody tr.gap-row-selected > td { background:#cfe6ff !important; color:#08233f; }
.gap-table tbody tr.gap-row-selected > td:first-child { box-shadow:inset 4px 0 0 #1F4E79; font-weight:700; }
.gap-msg { padding:7px 12px; border-radius:4px; font-size:12px; font-weight:700; }
.gap-ok { background:#e2efda; color:#375623; border:1px solid #b8d4b0; }
.gap-err { background:#fce4e4; color:#c00; border:1px solid #f5b8b8; }
.gap-muted { color:#6b7280; }
.gap-kpi { white-space:nowrap; font-weight:700; color:#1F4E79; }
.gap-article-summary { display:flex; flex-direction:column; gap:7px; }
.gap-article-summary-top { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; }
.gap-article-type { display:inline-block; padding:4px 9px; border:1px solid #1F4E79; border-radius:4px; background:#1F4E79; color:#fff; font-size:12px; font-weight:700; }
.gap-article-price { font-size:16px; font-weight:700; color:#1F4E79; font-variant-numeric:tabular-nums; }
.gap-article-summary-hint { border-top:1px solid #d5e3f2; padding-top:6px; color:#526579; font-size:12px; }
.gap-parent-filters { display:grid; grid-template-columns:minmax(105px,145px) minmax(210px,1.15fr) minmax(140px,175px) minmax(200px,2fr); gap:10px; margin-bottom:10px; align-items:end; }
@media (max-width:950px) { .gap-parent-filters { grid-template-columns:minmax(100px,1fr) minmax(140px,2fr); } }
@media (max-width:490px) { .gap-parent-filters { grid-template-columns:minmax(0,1fr); } }
.gap-inline { display:flex; gap:6px; align-items:center; }
.gap-field-grow { flex:1 1 auto; min-width:0; }
.gap-btn-icon { min-width:30px; width:30px; height:30px; padding:0; display:inline-flex; align-items:center; justify-content:center; font-size:15px; line-height:1; }
.gap-confirm-backdrop { position:fixed; inset:0; background:rgba(0,0,0,.28); display:flex; align-items:center; justify-content:center; z-index:9999; }
.gap-confirm-modal { width:min(560px, calc(100vw - 32px)); background:#fff; border:1px solid #c5d9f1; border-radius:6px; box-shadow:0 12px 28px rgba(0,0,0,.18); padding:16px; }
.gap-confirm-title { font-size:18px; font-weight:700; color:#1F4E79; margin-bottom:8px; }
.gap-confirm-text { font-size:15px; line-height:1.5; color:#243447; white-space:pre-line; }
.gap-confirm-actions { display:flex; gap:8px; justify-content:flex-end; margin-top:14px; }
.gap-confirm-actions .gap-btn { font-size:15px; }
`

const CONTRACT_EDIT_FIELDS = [
  { key:'cig', label:'CIG', max:20 },
  { key:'rup', label:'RUP', max:256 },
  { key:'data_contratto', label:'Data contratto', type:'date' },
  { key:'anno_gara', label:'Anno gara', type:'number' },
  { key:'fornitore', label:'Fornitore', max:512 },
  { key:'codice_articolo_contrattuale', label:'Codice articolo contrattuale', max:100 }
] as const
function contractFormValues(row:any = {}): Record<string,string> {
  return Object.fromEntries(CONTRACT_EDIT_FIELDS.map(f=>{
    const v=row[f.key]
    if(v==null || v==='') return [f.key,'']
    if(f.key==='data_contratto') { const d=new Date(typeof v==='number'?v:String(v)); return [f.key,Number.isFinite(d.getTime())?d.toISOString().slice(0,10):''] }
    return [f.key,String(v)]
  }))
}
function contractFormAttrs(form:any): Record<string,any> {
  const out:Record<string,any>={}
  for(const f of CONTRACT_EDIT_FIELDS){
    const v=String(form[f.key]??'').trim()
    if(!v){out[f.key]=null;continue}
    if(f.key==='data_contratto'){
      const d=new Date(v+'T00:00:00Z')
      if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==v||Number(v.slice(0,4))<1900)throw new Error('Data contratto non valida.')
      out[f.key]=d.getTime()
    }else if(f.key==='anno_gara'){
      if(!/^\d{4}$/.test(v)||Number(v)<1900||Number(v)>9999)throw new Error('Anno gara non valido.')
      out[f.key]=Number(v)
    }else{
      if('max' in f && v.length>f.max)throw new Error(`${f.label}: testo troppo lungo.`)
      out[f.key]=v
    }
  }
  return out
}
function emptyParentForm(y = new Date().getFullYear()) {
  return {
    objectid: undefined,
    codice_voce: '',
    descrizione: '',
    unita_misura: '',
    prezzo_unitario: '',
    categoria_default: 'MATERIALI',
    attivo: '1',
    note: '',
    modalita_voce: 1,
    anno_listino: y,
    famiglia: '',
    capitolo: '',
    sottocapitolo: '',
    chapterNew: false, subchapterNew: false,
    chapterLabel: '', subchapterLabel: '',
    progressivo_voce: '',
    ...contractFormValues()
  } as any
}
function emptyLineForm(parentCode = '') {
  return {
    objectid: undefined,
    codice_voce_parent: parentCode,
    origine_riga: 2,
    anno_sorgente: "",
    objectid_sorgente: '',
    categoria_costo: 'MATERIALI',
    codice_riferimento: '',
    descrizione: '',
    unita_misura: '',
    quantita: '',
    prezzo_unitario: '',
    importo: '',
    ordine: '',
    note: '',
    famiglia_sorgente: '',
    lookupSearch: ''
  } as any
}


function mapParentRow(r: any, analysed = false) {
  return {
    ...r,
    codice_voce: String(r.codice_articolo || ''),
    unita_misura: String(r.um || ''),
    prezzo_unitario: r.prezzo,
    anno_listino: r.anno_prezzario,
    modalita_voce: analysed || isAnalysedNote(r.note) ? 2 : 1,
    chapterLabel: String(r.capitolo || ''),
    subchapterLabel: String(r.sottocapitolo || ''),
    capitolo: String(r.codice_articolo||'').split('.')[1] || '',
    sottocapitolo: String(r.codice_articolo||'').split('.')[2] || '',
    note: userNote(r.note),
    progressivo_voce: String(r.progressivo_articolo || '')
  }
}
function sourceCodeYear(code: any): number | null {
  const m = /^(?:SAR(20\d{2}|\d{2})|CBSM(\d{2}))_/i.exec(String(code || '').trim())
  const year = m ? m[1] || m[2] : ''
  return year ? (year.length === 2 ? 2000 + Number(year) : Number(year)) : null
}
// Il codice interno identifica univocamente anche l’annualità della componente.
function assertInternalComponentYear(parent: any, component: any): void {
  const code = upper(component)
  if (!code.startsWith('CBSM')) return
  const parentYear = sourceCodeYear(parent), componentYear = sourceCodeYear(code)
  if (parentYear === null || componentYear === null || parentYear !== componentYear) throw new Error(`Analisi ${parent}: la componente interna ${component} deve appartenere alla stessa annualità. Correggere il riferimento prima di procedere.`)
}
function validYear(value: any): boolean {
  return /^\d{4}$/.test(String(value ?? '')) && Number(value) >= 2000 && Number(value) <= 2099
}
function yearList(values: any[]): number[] {
  return Array.from(new Set(values.filter(validYear).map(Number))).sort((a,b)=>b-a)
}
// Le annualità del filtro provengono esclusivamente dai dati effettivi.
function internalPriceYears(articles: any[], registrations: any[]): number[] {
  return yearList([...articles.map(r=>r.anno_listino), ...registrations.filter(r=>String(r.tipo_prezzario)==='2').map(r=>r.anno_prezzario)])
}
function reconcilePriceYear(previous: number | null, years: number[], activeYears: number[]): number | null {
  return previous !== null && years.includes(previous) ? previous : activeYears.find(year=>years.includes(year)) ?? years[0] ?? null
}
function availablePriceFamilies(articles: any[], year: number | null): string[] {
  const present = new Set(articles.filter(r=>year !== null && Number(r.anno_listino)===year).map(r=>normalizeFamily(r.famiglia)))
  return FAMILY_CODES.filter(f=>present.has(f))
}
// Tipologia della componente: informazione derivata dalla voce sorgente, non salvata nella riga.
type ComponentPriceType = 'Elementare' | 'Analizzata' | 'Non disponibile'
function regionalAnalysisTableUrl(articleUrl: string, explicitUrl?: string): string {
  if (explicitUrl && explicitUrl.trim()) return normalizeUrl(explicitUrl)
  const normalized = normalizeUrl(articleUrl)
  const derived = normalized.replace(/(\/GII_(?:VIEW_)?PREZZARIO_REGIONALE_)ARTICOLI(\/FeatureServer\/\d+)$/i, '$1ANALISI$2')
  return derived !== normalized ? derived : ''
}
async function loadRegionalComponentTypes(articleUrl: string, analysisUrl: string, codes: string[], readRows = queryRows): Promise<Record<string, ComponentPriceType>> {
  const result: Record<string, ComponentPriceType> = {}
  const unique = Array.from(new Set(codes.map(upper).filter(c => /^SAR\d{2}_/.test(c))))
  if (!unique.length) return result
  if (!articleUrl || !analysisUrl) throw new Error('Origine dati delle analisi regionali non disponibile.')
  // Interrogazioni limitate alle componenti visualizzate, senza scaricare il prezzario regionale.
  for (let i = 0; i < unique.length; i += 100) {
    const chunk = unique.slice(i, i + 100)
    const values = chunk.map(c => `'${esc(c)}'`).join(',')
    const [articles, analysis] = await Promise.all([
      readRows(articleUrl, `codice_articolo IN (${values})`, 'OBJECTID ASC', ['codice_articolo','anno_prezzario']),
      readRows(analysisUrl, `codice_articolo_parent IN (${values})`, 'OBJECTID ASC', ['codice_articolo_parent','anno_prezzario'])
    ])
    const present = new Set(articles.filter(a => sourceCodeYear(a.codice_articolo) === Number(a.anno_prezzario)).map(a => upper(a.codice_articolo)))
    const analysed = new Set(analysis.filter(a => sourceCodeYear(a.codice_articolo_parent) === Number(a.anno_prezzario)).map(a => upper(a.codice_articolo_parent)))
    for (const code of chunk) result[code] = present.has(code) ? (analysed.has(code) ? 'Analizzata' : 'Elementare') : 'Non disponibile'
  }
  return result
}

function mapLineRow(r: any) {
  return {
    ...r,
    codice_voce_parent: String(r.codice_articolo_parent || ''),
    codice_riferimento: String(r.codice_elemento || ''),
    descrizione: String(r.descrizione_elemento || ''),
    unita_misura: String(r.um || ''),
    origine_riga: /^SAR/i.test(String(r.codice_elemento)) ? 1 : 2,
    famiglia_sorgente: String(r.codice_elemento||'').split('_')[1]?.split('.')[0] || '',
    ordine: r.ordine_riga
  }
}

export default function Widget(props: AllWidgetProps<IMConfig>) {
  const cfg: any = props.config || {}
  const serviceUrl = String(cfg.serviceUrl || '').trim()
  const parentTableUrl = String(cfg.parentTableUrl || '').trim()
  const regionalTableUrl = String(cfg.regionalTableUrl || '').trim()
  const internalTableUrl = String(cfg.internalTableUrl || '').trim()
  const regionalAnalysisUrl = regionalAnalysisTableUrl(regionalTableUrl, cfg.regionalAnalysisUrl)
  const generalDataUrl = String(cfg.generalDataUrl || '').trim()
  const importUrl = String(cfg.importUrl || '').trim()
  const title = String(cfg.title || 'Gestione prezzario interno')
  const titleColor = String(cfg.titleColor || '#1F4E79')
  const titleFontSize = Number(cfg.titleFontSize || 15)
  const sectionTitleColor = String(cfg.sectionTitleColor || '#1F4E79')
  const sectionTitleFontSize = Number(cfg.sectionTitleFontSize || 12.5)
  const toolbarLabelColor = String(cfg.toolbarLabelColor || '#1F4E79')
  const toolbarLabelFontSize = Number(cfg.toolbarLabelFontSize || 11.5)
  const detailCardBackgroundColor = String(cfg.detailCardBackgroundColor || '#f5f9ff')
  const recordsCardBackgroundColor = String(cfg.recordsCardBackgroundColor || '#f5f9ff')

  const [parents, setParents] = React.useState<any[]>([])
  const [parentsLoaded, setParentsLoaded] = React.useState(false)
  const [parentsLoading, setParentsLoading] = React.useState(true)
  const [registrations, setRegistrations] = React.useState<any[]>([])
  const [selectedYear, setSelectedYearState] = React.useState<number | null>(null)
  const selectedYearRef = React.useRef<number | null>(null)
  const setSelectedYear = React.useCallback((year: number | null) => {
    selectedYearRef.current = year
    setSelectedYearState(year)
  }, [])
  const [catalog,setCatalog]=React.useState<string[][]>([])
  const [classRows,setClassRows]=React.useState<cbsm.ClassRecord[]>([])
  const [allCodes, setAllCodes] = React.useState<any[]>([])
  const [selectedParent, setSelectedParent] = React.useState('')
  const [parentFamilyFilter,setParentFamilyFilter]=React.useState('')
  const [parentTypeFilter,setParentTypeFilter]=React.useState('')
  const [parentSearch,setParentSearch]=React.useState('')
  const [rows, setRows] = React.useState<any[]>([])
  const [regionalComponentTypes, setRegionalComponentTypes] = React.useState<{key: string, values: Record<string, ComponentPriceType>} | null>(null)
  const [selectedLineId, setSelectedLineId] = React.useState<number | null>(null)
  const [generalDataRows, setGeneralDataRows] = React.useState<any[]>([])
  const [parentForm, setParentForm] = React.useState<any>(emptyParentForm())
  const [parentEditing, setParentEditing] = React.useState(false)
  const [lineForm, setLineForm] = React.useState<any>(emptyLineForm())
  const [lineEditing, setLineEditing] = React.useState(false)
  const [lookupRows, setLookupRows] = React.useState<any[]>([])
  const [lookupLoading, setLookupLoading] = React.useState(false)
  const [lookupDropdownOpen, setLookupDropdownOpen] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [msg, setMsg] = React.useState<{ text: string, ok: boolean } | null>(null)
  const [confirmState, setConfirmState] = React.useState<null | { title: string, text: string, confirmLabel: string, confirmClass?: string, action: () => Promise<void> | void }>(null)
  const [confirmBusy, setConfirmBusy] = React.useState(false)
  const [parentPriceError, setParentPriceError] = React.useState('')
  const [parentUmError, setParentUmError] = React.useState('')
  const [umDropdownOpen, setUmDropdownOpen] = React.useState(false)
  const [isRitOrAdmin, setIsRitOrAdmin] = React.useState(isRitOrAdminUser())
  const parentPanelRef = React.useRef<HTMLDivElement | null>(null)
  const linePanelRef = React.useRef<HTMLDivElement | null>(null)
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const selectedParentRef = React.useRef('')
  const lineLoadSeq = React.useRef(0)
  const parentsLoadSeq = React.useRef(0)
  const parentsRequestRunning = React.useRef(false)
  const pendingPricesRefresh = React.useRef(false)
  const lookupCacheRef = React.useRef<Record<string, any[]>>({})
  const interactionLocked = parentEditing || lineEditing

  const closeConfirm = React.useCallback(() => {
    if (confirmBusy) return
    setConfirmState(null)
  }, [confirmBusy])

  const runConfirm = React.useCallback(async () => {
    if (!confirmState || confirmBusy) return
    setConfirmBusy(true)
    try {
      await Promise.resolve(confirmState.action())
      setConfirmState(null)
    } finally {
      setConfirmBusy(false)
    }
  }, [confirmState, confirmBusy])

  const openConfirm = React.useCallback((cfg: { title: string, text: string, confirmLabel: string, confirmClass?: string, action: () => Promise<void> | void }) => {
    setConfirmState(cfg)
  }, [])

  const focusNextInPanel = React.useCallback((panel: HTMLElement | null, currentTarget: EventTarget | null) => {
    if (!panel || !(currentTarget instanceof HTMLElement)) return
    const selectors = [
      'input.gap-input:not([readonly]):not([disabled])',
      'select.gap-select:not([disabled])',
      'textarea.gap-textarea:not([disabled])',
      'button.gap-btn:not([disabled])'
    ].join(',')
    const nodes = Array.from(panel.querySelectorAll<HTMLElement>(selectors)).filter((el) => {
      if (!el) return false
      const style = window.getComputedStyle(el)
      return style.display !== 'none' && style.visibility !== 'hidden'
    })
    const idx = nodes.indexOf(currentTarget)
    if (idx < 0) return
    const next = nodes[idx + 1]
    if (next) next.focus()
  }, [])

  const handlePanelEnterNav = React.useCallback((evt: any, panel: HTMLElement | null) => {
    if (evt?.key !== 'Enter') return
    const target = evt?.target as HTMLElement | null
    if (!target) return
    const tag = String(target.tagName || '').toUpperCase()
    if (tag === 'TEXTAREA' && evt.shiftKey) return
    evt.preventDefault()
    focusNextInPanel(panel, target)
  }, [focusNextInPanel])

  const activeGeneralDataRows = React.useMemo(() => (generalDataRows || []).filter((r: any) => num(r.attivo) !== 0), [generalDataRows])
  const familyRows = React.useMemo(() => {
    const rows = activeGeneralDataRows
      .filter((r: any) => normalizeTipoRecord(r.tipo_record) === 3)
      .map((r: any) => ({
        code: normalizeFamily(r.codice_famiglia),
        number: pad4(r.numero_supercapitolo || r.codice_item),
        label: String(r.descrizione_item || FAMILY_DESCRIPTIONS[normalizeFamily(r.codice_famiglia)] || normalizeFamily(r.codice_famiglia)),
        order: num(r.ordine)
      }))
      .filter((r: any) => !!r.code && r.code !== '0000')
      .sort((a: any, b: any) => (a.order - b.order) || a.number.localeCompare(b.number))
    if (rows.length) return rows
    return FAMILY_CODES.map((code, index) => ({ code, number: pad4(index + 1), label: FAMILY_DESCRIPTIONS[code], order: index + 1 }))
  }, [activeGeneralDataRows])
  const umOptions = React.useMemo(() => {
    const rows = activeGeneralDataRows
      .filter((r: any) => normalizeTipoRecord(r.tipo_record) === 2)
      .map((r: any) => String(r.codice_item || r.descrizione_item || '').trim())
      .filter(Boolean)
    return Array.from(new Set([...(rows.length ? rows : DEFAULT_UM_OPTIONS), ...allCodes.map(r=>String(r.unita_misura||'').trim()).filter(Boolean)]))
  }, [activeGeneralDataRows, allCodes])
  const filteredUmOptions = React.useMemo(() => {
    const q = String(parentForm.unita_misura || '').trim().toLowerCase()
    if (!q) return umOptions
    const starts = umOptions.filter((um) => um.toLowerCase().startsWith(q))
    const contains = umOptions.filter((um) => !um.toLowerCase().startsWith(q) && um.toLowerCase().includes(q))
    return [...starts, ...contains]
  }, [umOptions, parentForm.unita_misura])
  const chapterRecords = React.useMemo(() => classificationRecords(catalog, parentForm.anno_listino, parentForm.famiglia), [catalog, parentForm.anno_listino, parentForm.famiglia])
  const subchapterRecords = React.useMemo(() => parentForm.chapterNew ? [] : classificationRecords(catalog, parentForm.anno_listino, parentForm.famiglia, parentForm.capitolo), [catalog, parentForm.anno_listino, parentForm.famiglia, parentForm.capitolo, parentForm.chapterNew])
  const withCurrent=(options:ClassificationRecord[],code:string,label:string,isNew:boolean)=>{
    if(!parentForm.objectid||!code||isNew||!label)return options
    return [...options.filter(o=>o.code!==code),{code,label}].sort((a,b)=>a.code.localeCompare(b.code))
  }
  const chapterRecordsForEdit = withCurrent(chapterRecords,parentForm.capitolo,parentForm.chapterLabel,parentForm.chapterNew)
  const subchapterRecordsForEdit = withCurrent(subchapterRecords,parentForm.sottocapitolo,parentForm.subchapterLabel,parentForm.subchapterNew)

  React.useEffect(() => {
    const refresh = () => setIsRitOrAdmin(isRitOrAdminUser())
    refresh()
    window.addEventListener('gii:userLoaded', refresh)
    return () => window.removeEventListener('gii:userLoaded', refresh)
  }, [])

  React.useEffect(() => {
    selectedParentRef.current = String(selectedParent || '')
  }, [selectedParent])

  React.useEffect(() => {
    if (!msg) return
    const t = window.setTimeout(() => setMsg(null), 6000)
    return () => window.clearTimeout(t)
  }, [msg])

  React.useEffect(() => {
    if (!interactionLocked) return
    const panels = ['top', 'left', 'right', 'bottom'].map((part) => {
      const el = document.createElement('div')
      el.setAttribute('data-gii-edit-lock', part)
      Object.assign(el.style, {
        position: 'fixed',
        background: 'rgba(0,0,0,0.34)',
        pointerEvents: 'auto',
        zIndex: '9998'
      } as CSSStyleDeclaration)
      document.body.appendChild(el)
      return el
    })

    const bodyOverflow = document.body.style.overflow
    const docOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    const updatePanels = () => {
      const rect = rootRef.current?.getBoundingClientRect()
      const vw = window.innerWidth
      const vh = window.innerHeight
      if (!rect || rect.width <= 0 || rect.height <= 0) {
        panels.forEach((el) => {
          el.style.top = '0px'
          el.style.left = '0px'
          el.style.width = `${vw}px`
          el.style.height = `${vh}px`
        })
        return
      }
      const top = Math.max(0, Math.floor(rect.top) - 6)
      const left = Math.max(0, Math.floor(rect.left) - 11)
      const right = Math.min(vw, Math.ceil(rect.right) + 6)
      const bottom = Math.min(vh, Math.ceil(rect.bottom) + 6)
      Object.assign(panels[0].style, { top: '0px', left: '0px', width: `${vw}px`, height: `${top}px` })
      Object.assign(panels[1].style, { top: `${top}px`, left: '0px', width: `${left}px`, height: `${Math.max(0, bottom - top)}px` })
      Object.assign(panels[2].style, { top: `${top}px`, left: `${right}px`, width: `${Math.max(0, vw - right)}px`, height: `${Math.max(0, bottom - top)}px` })
      Object.assign(panels[3].style, { top: `${bottom}px`, left: '0px', width: `${vw}px`, height: `${Math.max(0, vh - bottom)}px` })
    }

    const blockOutsideFocus = (event: FocusEvent) => {
      const target = event.target as Node | null
      if (!target) return
      if (rootRef.current?.contains(target)) return
      const fallback = rootRef.current?.querySelector<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
      fallback?.focus()
    }

    const preventUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }

    const stopKeys = (event: KeyboardEvent) => {
      if (!interactionLocked) return
      const target = event.target as Node | null
      if (target && rootRef.current?.contains(target)) return
      if (event.key === 'Tab') {
        event.preventDefault()
        const fallback = rootRef.current?.querySelector<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
        fallback?.focus()
      }
    }

    updatePanels()
    const resizeObserver = typeof ResizeObserver !== 'undefined' && rootRef.current ? new ResizeObserver(() => updatePanels()) : null
    if (resizeObserver && rootRef.current) resizeObserver.observe(rootRef.current)
    window.addEventListener('resize', updatePanels)
    window.addEventListener('scroll', updatePanels, true)
    window.addEventListener('beforeunload', preventUnload)
    document.addEventListener('focusin', blockOutsideFocus, true)
    document.addEventListener('keydown', stopKeys, true)

    return () => {
      resizeObserver?.disconnect()
      window.removeEventListener('resize', updatePanels)
      window.removeEventListener('scroll', updatePanels, true)
      window.removeEventListener('beforeunload', preventUnload)
      document.removeEventListener('focusin', blockOutsideFocus, true)
      document.removeEventListener('keydown', stopKeys, true)
      document.body.style.overflow = bodyOverflow
      document.documentElement.style.overflow = docOverflow
      panels.forEach((el) => el.remove())
    }
  }, [interactionLocked])

  const loadParents = React.useCallback(async (preferredSelection?: string) => {
    const sequence = ++parentsLoadSeq.current
    parentsRequestRunning.current = true
    setParentsLoaded(false)
    setParentsLoading(true)
    try {
      if (!parentTableUrl) { setParents([]); return false }
      const [common, articleRows, registerRows, analysisRows] = await Promise.all([
        cbsm.classRecords(parentTableUrl,getLayer),
        queryOverviewRows(parentTableUrl, '1=1', 'codice_articolo ASC, OBJECTID ASC'),
        importUrl ? queryOverviewRows(importUrl, "tipo_prezzario IN ('1','2')") : Promise.resolve([]),
        serviceUrl ? queryOverviewRows(serviceUrl, '1=1', 'OBJECTID ASC', ['codice_articolo_parent']) : Promise.resolve([])
      ])
      if (sequence !== parentsLoadSeq.current) return false
      const analysed = new Set(analysisRows.map(r=>upper(r.codice_articolo_parent)))
      const all = articleRows.map(r=>mapParentRow(r,analysed.has(upper(r.codice_articolo))))
      setRegistrations(registerRows)
      const years = internalPriceYears(all, registerRows)
      const activeYears = yearList(registerRows.filter(r=>String(r.tipo_prezzario)==='2' && Number(r.attivo)===1).map(r=>r.anno_prezzario))
      const previousYear = selectedYearRef.current
      const nextYear = reconcilePriceYear(previousYear, years, activeYears)
      setSelectedYear(nextYear)
      const families = availablePriceFamilies(all, nextYear)
      if (nextYear !== previousYear) {
        setParentFamilyFilter(''); setParentTypeFilter(''); setParentSearch('')
      } else {
        setParentFamilyFilter(previous=>families.includes(previous) ? previous : '')
      }
      setClassRows(common)
      setCatalog(cbsm.activeRows(common))
      setAllCodes(all)
      setParents(all)
      const wanted = String(preferredSelection != null ? preferredSelection : selectedParentRef.current || '')
      const exists = !!wanted && all.some((r: any) => Number(r.anno_listino)===nextYear && String(r.codice_voce || '') === wanted)
      if (exists) {
        selectedParentRef.current = wanted
        setSelectedParent(wanted)
      } else {
        selectedParentRef.current = ''
        ++lineLoadSeq.current
        setSelectedParent(''); setRows([]); setSelectedLineId(null)
        setLookupRows([]); setLookupDropdownOpen(false)
        setParentForm(emptyParentForm()); setLineForm(emptyLineForm(''))
      }
      setParentsLoaded(true)
      return true
    } finally {
      if (sequence === parentsLoadSeq.current) {
        parentsRequestRunning.current = false
        setParentsLoading(false)
      }
    }
  }, [parentTableUrl, importUrl, serviceUrl, setSelectedYear])


  const loadGeneralData = React.useCallback(async () => {
    if (!generalDataUrl) { setGeneralDataRows([]); return }
    const rr = await queryOverviewRows(generalDataUrl, 'tipo_record IN (2,3)', 'tipo_record ASC, ordine ASC, codice_item ASC, OBJECTID ASC', ['tipo_record','ordine','codice_item','codice_famiglia','numero_supercapitolo','descrizione_item','attivo'])
    setGeneralDataRows(rr)
  }, [generalDataUrl])

  const loadLines = React.useCallback(async (preferredSelection?: string) => {
    const parentCode = String(preferredSelection != null ? preferredSelection : selectedParentRef.current || '')
    const sequence = ++lineLoadSeq.current
    if (!serviceUrl || !parentCode) { setRows([]); return }
    const baseRows = (await queryOverviewRows(serviceUrl, `codice_articolo_parent = '${esc(parentCode)}'`, 'ordine_riga ASC, OBJECTID ASC')).map(mapLineRow)
    if (sequence === lineLoadSeq.current) setRows(baseRows)
  }, [serviceUrl, regionalTableUrl, internalTableUrl, parentTableUrl])

  React.useEffect(() => {
    let cancel = false
    const run = async () => {
      try { await loadGeneralData() } catch (e: any) { if (!cancel) setMsg({ text: 'Errore caricamento dati generali: ' + (e?.message ?? e), ok: false }) }
    }
    void run()
    return () => { cancel = true }
  }, [loadGeneralData])

  React.useEffect(() => {
    let cancel = false
    const run = async () => {
      try { await loadParents() } catch (e: any) { if (!cancel) setMsg({ text: 'Errore caricamento voci: ' + (e?.message ?? e), ok: false }) }
    }
    void run()
    return () => { cancel = true }
  }, [loadParents])

  React.useEffect(() => {
    let cancel = false
    const run = async () => {
      setLoading(true)
      try { await loadLines(selectedParent) } catch (e: any) { if (!cancel) setMsg({ text: 'Errore caricamento righe: ' + (e?.message ?? e), ok: false }) }
      if (!cancel) setLoading(false)
    }
    void run()
    return () => { cancel = true }
  }, [loadLines, selectedParent])

  React.useEffect(() => {
    if (!rows.length) {
      if (selectedLineId != null) setSelectedLineId(null)
      return
    }
    if (selectedLineId == null) return
    if (!rows.some((r: any) => Number(r.objectid || 0) === Number(selectedLineId))) setSelectedLineId(null)
  }, [rows, selectedLineId])

  const regionalCodesKey = React.useMemo(() => Array.from(new Set(rows.map(r => upper(r.codice_riferimento)).filter(c => /^SAR\d{2}_/.test(c)))).sort().join('|'), [rows])
  const internalComponentTypes = React.useMemo(() => {
    const types = new Map<string, ComponentPriceType>()
    for (const article of allCodes) {
      const code = upper(article.codice_voce)
      if (code && sourceCodeYear(code) === Number(article.anno_listino)) types.set(code, normalizeModality(article.modalita_voce) === 2 ? 'Analizzata' : 'Elementare')
    }
    return types
  }, [allCodes])
  React.useEffect(() => {
    let cancelled = false
    setRegionalComponentTypes(null)
    if (!regionalCodesKey) return
    const codes = regionalCodesKey.split('|')
    void loadRegionalComponentTypes(regionalTableUrl, regionalAnalysisUrl, codes, queryOverviewRows).then(values => {
      if (!cancelled) setRegionalComponentTypes({ key: regionalCodesKey, values })
    }).catch(() => {
      if (!cancelled) setRegionalComponentTypes({ key: regionalCodesKey, values: {} })
    })
    return () => { cancelled = true }
  }, [regionalCodesKey, regionalTableUrl, regionalAnalysisUrl, registrations])
  const componentTypeLabel = (r: any): string => {
    const code = upper(r.codice_riferimento)
    if (/^CBSM\d{2}_/.test(code)) return internalComponentTypes.get(code) || 'Non disponibile'
    if (/^SAR\d{2}_/.test(code)) {
      if (regionalComponentTypes?.key !== regionalCodesKey) return '…'
      return regionalComponentTypes.values[code] || 'Non disponibile'
    }
    return 'Non disponibile'
  }

  const selectedLineRow = React.useMemo(() => rows.find((r: any) => Number(r.objectid || 0) === Number(selectedLineId || 0)) || null, [rows, selectedLineId])

  const internalYears = React.useMemo(() => internalPriceYears(allCodes, registrations), [allCodes, registrations])
  const visibleFamilies = React.useMemo(() => availablePriceFamilies(parents, selectedYear), [parents, selectedYear])
  const visibleParents = React.useMemo(()=>parents.filter(p=>Number(p.anno_listino)===selectedYear),[parents,selectedYear])
  const filteredParents = React.useMemo(()=>{const q=parentSearch.trim().toLocaleLowerCase('it');return visibleParents.filter(p=>(!parentFamilyFilter||normalizeFamily(p.famiglia)===parentFamilyFilter)&&(!parentTypeFilter||String(normalizeModality(p.modalita_voce))===parentTypeFilter)&&(!q||`${p.codice_voce} ${p.descrizione}`.toLocaleLowerCase('it').includes(q)))},[visibleParents,parentFamilyFilter,parentTypeFilter,parentSearch])
  const selectedParentRow = React.useMemo(() => visibleParents.find((p: any) => String(p.codice_voce || '') === String(selectedParent || '')) || null, [visibleParents, selectedParent])
  const sourceYears = React.useMemo(()=>normalizeOrigin(lineForm.origine_riga)===2
    ? yearList([selectedParentRow?.anno_listino])
    : yearList([...registrations.filter(r=>String(r.tipo_prezzario)==='1').map(r=>r.anno_prezzario), lineForm.anno_sorgente]),
    [registrations,selectedParentRow?.anno_listino,lineForm.origine_riga,lineForm.anno_sorgente])
  const defaultSourceYear = (origin:number) => {
    const year = selectedParentRow?.anno_listino
    if (origin===2) return validYear(year) ? String(year) : ''
    return validYear(year) && (registrations.some(r=>String(r.tipo_prezzario)===String(origin)&&Number(r.anno_prezzario)===Number(year)) || (origin===2&&allCodes.some(r=>Number(r.anno_listino)===Number(year)))) ? String(year) : ''
  }
  const selectedParentMode = normalizeModality(selectedParentRow?.modalita_voce)
  const selectedParentActive = React.useMemo(() => num(selectedParentRow?.attivo) !== 0, [selectedParentRow])
  const selectedParentLabel = selectedParentRow ? `${selectedParentRow.codice_voce} — ${selectedParentRow.descrizione}` : ''
  const selectedParentDisplayPrice = React.useMemo(() => {
    if (!selectedParentRow) return 0
    if (selectedParentMode === 2) return round(rows.reduce((sum: number, r: any) => sum + num(r.importo), 0), 4)
    return round(num(selectedParentRow.prezzo_unitario), 4)
  }, [selectedParentRow, selectedParentMode, rows])

  React.useEffect(() => {
    if (!parentEditing) return
    if (parentForm.objectid != null) return
    const next = parentForm.famiglia && parentForm.capitolo && parentForm.sottocapitolo && /^\d{4}$/.test(String(parentForm.anno_listino)) ? nextProgressiveFromRows(allCodes, parentForm.anno_listino, parentForm.famiglia, parentForm.capitolo, parentForm.sottocapitolo) : ''
    setParentForm((f: any) => ({
      ...f,
      progressivo_voce: next,
      codice_voce: next ? buildCode(f.anno_listino, f.famiglia, f.capitolo, f.sottocapitolo, next) : ''
    }))
  }, [allCodes, parentEditing, parentForm.objectid, parentForm.anno_listino, parentForm.famiglia, parentForm.capitolo, parentForm.sottocapitolo])

  React.useEffect(() => {
    if (!lineEditing) { setLookupRows([]); setLookupLoading(false); setLookupDropdownOpen(false); return }
    const origin = normalizeOrigin(lineForm.origine_riga)
    const sourceUrl = origin === 1 ? regionalTableUrl : internalTableUrl
    if (!sourceUrl || !validYear(lineForm.anno_sorgente) || (origin===2 && Number(lineForm.anno_sorgente)!==sourceCodeYear(selectedParent))) { setLookupRows([]); setLookupLoading(false); return }
    const rawSearch = String(lineForm.lookupSearch || '').trim()
    const currentCode = String(lineForm.codice_riferimento || '').trim()
    const currentRow = currentCode && (origin!==2 || sourceCodeYear(currentCode)===sourceCodeYear(selectedParent)) ? {
      objectid: Number(lineForm.objectid_sorgente || 0),
      code: currentCode,
      description: String(lineForm.descrizione || ''),
      unita_misura: String(lineForm.unita_misura || ''),
      prezzo_unitario: round(num(lineForm.prezzo_unitario), 4),
      categoria_costo: normalizeCategory(lineForm.categoria_costo || deriveCategoryFromFamilyCode(lineForm.famiglia_sorgente || '')),
      famiglia: familyLabel(lineForm.famiglia_sorgente || ''),
      raw: {}
    } : null
    if (!rawSearch) {
      setLookupRows(currentRow ? [currentRow] : [])
      setLookupLoading(false)
      return
    }
    if (rawSearch.length < 2) {
      setLookupRows(currentRow && upper(rawSearch) === upper(currentCode) ? [currentRow] : [])
      setLookupLoading(false)
      return
    }
    const cacheKey = `${sourceUrl}::${lineForm.anno_sorgente}::${origin === 2 ? String(selectedParent || '') : ''}::${upper(rawSearch)}::${upper(currentCode)}::${Number(lineForm.objectid_sorgente || 0)}`
    const cached = lookupCacheRef.current[cacheKey]
    if (cached && cached.length) {
      const nextRows = currentRow && !cached.some((r: any) => String(r.code || '').trim() === currentCode) ? [currentRow, ...cached] : cached
      setLookupRows(nextRows)
      setLookupLoading(false)
      return
    }
    let cancel = false
    const handle = window.setTimeout(() => {
      void (async () => {
        setLookupLoading(true)
        try {
          const rr = await queryLookupOptions(sourceUrl, rawSearch, origin === 2 ? selectedParent : '', {
            objectid: lineForm.objectid_sorgente,
            code: lineForm.codice_riferimento
          }, 50, Number(lineForm.anno_sorgente))
          if (cancel) return
          const matchingRows = origin===2 ? rr.filter(r=>/^CBSM\d{2}_/i.test(r.code) && sourceCodeYear(r.code)===sourceCodeYear(selectedParent)) : rr
          let nextRows = matchingRows
          if (currentRow && !matchingRows.some((r: any) => String(r.code || '').trim() === currentCode)) nextRows = [currentRow, ...matchingRows]
          lookupCacheRef.current[cacheKey] = nextRows
          setLookupRows(nextRows)
        } catch (e: any) {
          if (!cancel) setMsg({ text: 'Errore caricamento voci sorgente: ' + (e?.message ?? e), ok: false })
        }
        if (!cancel) setLookupLoading(false)
      })()
    }, 250)
    return () => { cancel = true; window.clearTimeout(handle) }
  }, [lineEditing, lineForm.origine_riga, lineForm.anno_sorgente, lineForm.lookupSearch, lineForm.objectid_sorgente, lineForm.codice_riferimento, lineForm.descrizione, lineForm.unita_misura, lineForm.prezzo_unitario, lineForm.categoria_costo, lineForm.famiglia_sorgente, regionalTableUrl, internalTableUrl, parentTableUrl, selectedParent])


  const refreshAll = React.useCallback(async (preferredSelection?: string) => {
    lookupCacheRef.current = {}
    if (await loadParents(preferredSelection)) await loadLines(selectedParentRef.current)
  }, [loadParents, loadLines])

  // Una modifica confermata in Caricamento invalida l'elenco anche se la
  // scheda Gestione è nascosta. La navigazione, invece, non richiede una
  // nuova lettura dei widget nascosti. Nessun polling.
  React.useEffect(() => {
    let timer: number | undefined
    let disposed = false
    const locked = parentEditing || lineEditing || saving || confirmBusy
    const schedule = () => {
      if (locked || !isRitOrAdmin) return
      if (timer !== undefined) window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        timer = undefined
        if (disposed) return
        const invalidated = pendingPricesRefresh.current
        if (!invalidated) {
          const root = rootRef.current
          if (!root || !root.getClientRects().length || !root.offsetWidth || !root.offsetHeight || parentsRequestRunning.current) return
        }
        pendingPricesRefresh.current = false
        lookupCacheRef.current = {}
        // Se una lettura è già in corso, loadParents usa un numero di
        // sequenza per scartare le risposte precedenti alla notifica.
        void refreshAll().catch(e => {
          if (!disposed) setMsg({ text: 'Errore aggiornamento prezzario: ' + String(e?.message || e), ok: false })
        })
      }, 120)
    }
    const onPricesUpdated = (e: Event) => {
      if ((e as CustomEvent)?.detail?.sourceWidgetId === props.id) return
      pendingPricesRefresh.current = true
      schedule()
    }
    window.addEventListener('hashchange', schedule)
    window.addEventListener('gii:prezzari-updated', onPricesUpdated)
    // Se l'evento arriva durante una modifica, recuperarlo alla fine,
    // anche se nel frattempo è stata ricreata la sottoscrizione.
    if (pendingPricesRefresh.current) schedule()
    return () => {
      disposed = true
      if (timer !== undefined) window.clearTimeout(timer)
      window.removeEventListener('hashchange', schedule)
      window.removeEventListener('gii:prezzari-updated', onPricesUpdated)
    }
  }, [refreshAll, parentEditing, lineEditing, saving, confirmBusy, isRitOrAdmin, props.id])

  const onNewParent = (newAnnuality = false) => {
    setParentEditing(true)
    setLineEditing(false)
    setLookupRows([])
    const f = { ...emptyParentForm(selectedYear ?? new Date().getFullYear()), ...(newAnnuality ? { anno_listino: '', newAnnuality: true } : {}) }
    setParentForm(f)
    setParentPriceError('')
    setParentUmError('')
  }

  const applyUmSelection = React.useCallback((value: string) => {
    const normalized = normalizeUm(value, umOptions)
    setParentForm((f: any) => ({ ...f, unita_misura: normalized || value }))
    setParentUmError(normalized ? '' : 'Seleziona una UM presente in elenco.')
    setUmDropdownOpen(false)
  }, [umOptions])

  const finalizeUmField = React.useCallback(() => {
    const raw = String(parentForm.unita_misura || '').trim()
    if (!raw) { setParentUmError(''); setUmDropdownOpen(false); return }
    const normalized = normalizeUm(raw, umOptions)
    if (normalized) {
      setParentForm((f: any) => ({ ...f, unita_misura: normalized }))
      setParentUmError('')
    } else {
      setParentUmError('Seleziona una UM presente in elenco.')
    }
    setUmDropdownOpen(false)
  }, [parentForm.unita_misura, umOptions])

  const onResetParentSelection = () => {
    selectedParentRef.current = ''
    ++lineLoadSeq.current
    setSelectedParent('')
    setRows([])
    setSelectedLineId(null)
    setLineEditing(false)
    setLookupRows([])
    setLineForm(emptyLineForm(''))
    setParentEditing(false)
    setParentForm(emptyParentForm())
    setMsg(null)
  }
  const onResetLineSource = () => {
    setLookupRows([])
    setLookupDropdownOpen(false)
    setLineForm((f: any) => ({
      ...f,
      lookupSearch: '',
      objectid_sorgente: '',
      codice_riferimento: '',
      descrizione: '',
      unita_misura: '',
      prezzo_unitario: '',
      famiglia_sorgente: ''
    }))
  }

  const onEditParent = () => {
    if (!selectedParentRow || loading) return
    setParentEditing(true)
    setParentPriceError('')
    setParentUmError('')
    setLineEditing(false)
    setLookupRows([])
    setParentForm({
      objectid: selectedParentRow.objectid,
      codice_voce: String(selectedParentRow.codice_voce || ''),
      descrizione: String(selectedParentRow.descrizione || ''),
      unita_misura: String(selectedParentRow.unita_misura || ''),
      prezzo_unitario: normalizeModality(selectedParentRow.modalita_voce) === 1 ? moneyInput(selectedParentRow.prezzo_unitario) : String(selectedParentDisplayPrice ?? ''),
      categoria_default: '',
      attivo: String(num(selectedParentRow.attivo) === 0 ? '0' : '1'),
      note: String(selectedParentRow.note || ''),
      modalita_voce: normalizeModality(selectedParentRow.modalita_voce),
      anno_listino: asYear(selectedParentRow.anno_listino),
      famiglia: normalizeFamily(selectedParentRow.famiglia),
      capitolo: pad4(selectedParentRow.capitolo),
      sottocapitolo: pad4(selectedParentRow.sottocapitolo),
      chapterNew: false, subchapterNew: false,
      chapterLabel: selectedParentRow.chapterLabel, subchapterLabel: selectedParentRow.subchapterLabel,
      progressivo_voce: pad4(selectedParentRow.progressivo_voce || parseProgressivoFromCode(selectedParentRow.codice_voce)),
      ...contractFormValues(selectedParentRow),
    })
  }
  const onCancelParent = () => {
    setParentEditing(false)
    setParentForm(emptyParentForm())
    setParentPriceError('')
    setParentUmError('')
  }
  const onSaveParent = async (reclassificationConfirmed = false) => {
    const mode = normalizeModality(parentForm.modalita_voce)
    const year = Number(parentForm.anno_listino)
    if(!Number.isInteger(year)||year<2000||year>2099){setMsg({text:'Annualità non valida.',ok:false});return}
    const famiglia = normalizeFamily(parentForm.famiglia)
    const capitolo = pad4(parentForm.capitolo)
    const sottocapitolo = pad4(parentForm.sottocapitolo)
    const changing = classificationChanged(parentForm)
    const oldCode = String(parentForm.codice_voce || '')
    let progressivo = parentForm.objectid != null && !changing ? pad4(parentForm.progressivo_voce || parseProgressivoFromCode(oldCode)) : nextProgressiveFromRows(allCodes, year, famiglia, capitolo, sottocapitolo, parentForm.objectid)
    let code = buildCode(year, famiglia, capitolo, sottocapitolo, progressivo)
    if (!String(parentForm.descrizione || '').trim()) { setMsg({ text: 'Compila la descrizione della voce.', ok: false }); return }
    if (!FAMILY_CODES.includes(famiglia as any)) { setMsg({ text: 'Seleziona una famiglia.', ok: false }); return }
    if (!capitolo || capitolo === '0000') { setMsg({ text: 'Seleziona o crea un capitolo.', ok: false }); return }
    if (!sottocapitolo || sottocapitolo === '0000') { setMsg({ text: 'Seleziona o crea un sottocapitolo.', ok: false }); return }
    if (parentForm.chapterNew && !String(parentForm.chapterLabel||'').trim()) { setMsg({text:'Inserisci la denominazione del nuovo capitolo.',ok:false}); return }
    if (parentForm.subchapterNew && !String(parentForm.subchapterLabel||'').trim()) { setMsg({text:'Inserisci la denominazione del nuovo sottocapitolo.',ok:false}); return }
    let contractAttrs:Record<string,any>
    try{contractAttrs=contractFormAttrs(parentForm);if(parentForm.objectid!=null&&selectedParentRow){const previous=contractFormValues(selectedParentRow);for(const field of CONTRACT_EDIT_FIELDS){if(String(parentForm[field.key]??'')===previous[field.key])delete contractAttrs[field.key]}}}catch(e:any){setMsg({text:String(e?.message||e),ok:false});return}
    const normalizedUm = normalizeUm(parentForm.unita_misura, umOptions)
    if (!normalizedUm) { setParentUmError('Seleziona una UM presente in elenco.'); setMsg({ text: 'Seleziona un’unità di misura valida.', ok: false }); return }
    setParentUmError('')
    if (mode === 1 && String(parentForm.prezzo_unitario || '').trim() === '') { setMsg({ text: 'Per il prezzo elementare devi indicare il prezzo manuale.', ok: false }); return }
    const validatedPrice = mode === 1 ? validateMoneyInput(parentForm.prezzo_unitario) : { ok: true, value: round(num(parentForm.prezzo_unitario), 4), text: money(round(num(parentForm.prezzo_unitario), 4), 2) }
    if (!validatedPrice.ok) { setParentPriceError(String(validatedPrice.message || 'Prezzo non valido.')); return }
    setParentPriceError('')
    if (mode === 1 && String(validatedPrice.text || '').trim()) {
      setParentForm((f: any) => ({ ...f, prezzo_unitario: String(validatedPrice.text || '') }))
    }
    if (mode === 1 && parentForm.objectid != null && rows.length > 0) { setMsg({ text: 'Non puoi impostare ELEMENTARE una voce che ha già righe di analisi.', ok: false }); return }
    if(parentForm.objectid!=null && !reclassificationConfirmed){
      let refs=0
      setSaving(true)
      try{refs=await countInternalReferences(serviceUrl,oldCode)}catch(e:any){setMsg({text:'Impossibile verificare le analisi collegate: '+(e?.message??e),ok:false});return}finally{setSaving(false)}
      if(changing || refs){
        const unitChanged=normalizedUm!==String(selectedParentRow?.unita_misura||'')
        openConfirm({title:changing?'Modifica classificazione':'Conferma modifica',text:[changing?`La modifica della classificazione comporta l’assegnazione di un nuovo codice articolo.\nCodice attuale: ${oldCode}`:'',refs?`La voce è presente in ${refs} righe di altre analisi. Le modifiche verranno riportate nelle analisi collegate e i prezzi ricalcolati anche nelle dipendenze indirette.`:'',refs&&unitChanged?'Attenzione: cambia l’unità di misura. Le quantità delle analisi rimarranno invariate; verificarne la correttezza.':'','Le note spese già compilate non verranno modificate.'].filter(Boolean).join('\n\n'),confirmLabel:'Conferma',action:()=>onSaveParent(true)})
        return
      }
    }
    setSaving(true)
    try {
      if (!Number.isInteger(year)||year<2000||year>2099)throw new Error('Annualità non valida.')
      let chapterLabel=String(parentForm.chapterLabel||''), subchapterLabel=String(parentForm.subchapterLabel||'')
      if(parentForm.objectid==null || changing){
        const fresh=(await queryRows(parentTableUrl,`anno_prezzario = ${year}`)).map(r=>mapParentRow(r))
        setAllCodes(old=>[...old.filter(r=>Number(r.anno_listino)!==year),...fresh])
        const currentRecords=await cbsm.classRecords(parentTableUrl,getLayer)
        const currentCatalog=cbsm.activeRows(currentRecords)
        setClassRows(currentRecords)
        setCatalog(currentCatalog)
        if(parentForm.chapterNew&&capitolo!==cbsm.nextClass(currentRecords,famiglia))throw Error('Numerazione del capitolo cambiata. Riaprire il modulo.')
        if(parentForm.subchapterNew&&sottocapitolo!==cbsm.nextClass(currentRecords,famiglia+'.'+capitolo))throw Error('Numerazione del sottocapitolo cambiata. Riaprire il modulo.')
        chapterLabel=resolveClassification(classificationRecords(currentCatalog,year,famiglia),capitolo,parentForm.chapterNew,chapterLabel,'Capitolo')
        subchapterLabel=resolveClassification(classificationRecords(currentCatalog,year,famiglia,capitolo),sottocapitolo,parentForm.subchapterNew,subchapterLabel,'Sottocapitolo')
        if(changing){
          const original=fresh.find((r:any)=>Number(r.objectid)===Number(parentForm.objectid))
          if(!original || original.codice_voce!==oldCode)throw new Error('La voce è stata modificata o eliminata. Riaprire il modulo.')
          if(mode===1 && (await queryRows(serviceUrl,`codice_articolo_parent = '${esc(oldCode)}'`)).length)throw new Error('Non puoi impostare ELEMENTARE una voce che ha già righe di analisi.')
        }
        progressivo=nextProgressiveFromRows(fresh,year,famiglia,capitolo,sottocapitolo,parentForm.objectid)
        if(!progressivo)throw new Error('Numerazione esaurita.')
        code=buildCode(year,famiglia,capitolo,sottocapitolo,progressivo)
        if(fresh.some((x:any)=>upper(x.codice_voce)===upper(code)))throw new Error('Codice già presente. Ripetere il salvataggio.')
      } else if(code!==selectedParent)throw new Error('Il codice di una voce esistente non può essere modificato.')
      const meta=await internalRegistration(importUrl,year)
      const attrs = {
        codice_articolo: code,
        descrizione: String(parentForm.descrizione || '').trim(),
        um: normalizedUm,
        prezzo: Number(validatedPrice.value || 0),
        attivo: parentForm.objectid != null ? (mode === 2 && !rows.length ? 0 : (String(parentForm.attivo) === '0' ? 0 : 1)) : mode === 2 ? 0 : 1,
        note: storedNote(parentForm.note,mode),
        anno_prezzario: year,
        famiglia,
        capitolo: chapterLabel,
        sottocapitolo: subchapterLabel,
        progressivo_articolo: progressivo,
        ...contractAttrs, objectid_import: meta.objectid
      }
      if(parentForm.chapterNew||parentForm.subchapterNew){
        await cbsm.registry(parentTableUrl,getLayer,[[famiglia,capitolo,chapterLabel,sottocapitolo,subchapterLabel]])
        const updated=await cbsm.classRecords(parentTableUrl,getLayer)
        setClassRows(updated);setCatalog(cbsm.activeRows(updated))
      }
      const result = parentForm.objectid != null
        ? await saveArticleCascade(parentTableUrl,serviceUrl,oldCode,Number(parentForm.objectid),attrs)
        : null
      const oid = result ? Number(parentForm.objectid) : await applyAttrs(parentTableUrl,attrs)
      if (!oid) throw new Error('Salvataggio non riuscito.')
      lookupCacheRef.current={}
      await refreshRegistration(importUrl,parentTableUrl,serviceUrl,year,props.id)
      setSelectedYear(year)
      setParentFamilyFilter('');setParentTypeFilter('');setParentSearch('')
      setSelectedParent(code)
      selectedParentRef.current = code
      setParentEditing(false)
      setParentForm(emptyParentForm())
      await refreshAll(code)
      const suffix=result?.updatedDependents?` Analisi collegate aggiornate: ${result.updatedDependents}.`:''
      setMsg({ text: (parentForm.objectid!=null?`Voce aggiornata: ${code}`:`Nuovo prezzo creato: ${code}`)+suffix,ok:true })
    } catch (e: any) {
      setMsg({ text: 'Errore salvataggio voce: ' + (e?.message ?? e), ok: false })
    }
    setSaving(false)
  }


  const onDeleteParent = async () => {
    if (!selectedParentRow) return
    setSaving(true)
    try {
      const refs = await countInternalReferences(serviceUrl, String(selectedParentRow.codice_voce || ''))
      if (refs > 0) {
        setMsg({ text: 'Non puoi eliminare questa voce perché è utilizzato in una o più analisi del prezzario interno.', ok: false })
        return
      }
      openConfirm({
        title: 'Conferma eliminazione',
        text: `Stai per eliminare definitivamente la voce:
${selectedParentLabel}

Verranno eliminate anche tutte le sue righe di analisi.`,
        confirmLabel: 'Elimina voce',
        confirmClass: 'gap-danger',
        action: async () => {
          setSaving(true)
          try {
            const childIds = (await queryRows(serviceUrl, `codice_articolo_parent = '${esc(selectedParent)}'`)).map((r: any) => Number(r.objectid)).filter(Boolean)
            if (childIds.length) await deleteObjectIds(serviceUrl, childIds)
            await deleteObjectIds(parentTableUrl, [Number(selectedParentRow.objectid)])
            await refreshRegistration(importUrl,parentTableUrl,serviceUrl,asYear(selectedParentRow.anno_listino),props.id)
            setSelectedParent('')
            setRows([])
            setSelectedLineId(null)
            setLineEditing(false)
            setParentEditing(false)
            await loadParents()
            setMsg({ text: 'Voce eliminata.', ok: true })
          } catch (e: any) {
            setMsg({ text: 'Errore eliminazione voce: ' + (e?.message ?? e), ok: false })
          } finally {
            setSaving(false)
          }
        }
      })
    } catch (e: any) {
      setMsg({ text: 'Errore eliminazione voce: ' + (e?.message ?? e), ok: false })
    } finally {
      setSaving(false)
    }
  }

  const onToggleActiveParent = async (nextActive: boolean) => {
    if (!selectedParentRow) return
    if(nextActive && normalizeModality(selectedParentRow.modalita_voce)===2 && !rows.length){setMsg({text:'Completare l’analisi prima di attivare la voce.',ok:false});return}
    openConfirm({
      title: nextActive ? 'Conferma riattivazione' : 'Conferma disattivazione',
      text: nextActive
        ? `Stai per riattivare la voce:
${selectedParentLabel}`
        : `Stai per disattivare la voce:
${selectedParentLabel}

La voce resterà consultabile ma non sarà proposta nelle nuove selezioni finché non verrà riattivata.`,
      confirmLabel: nextActive ? 'Riattiva' : 'Disattiva',
      confirmClass: nextActive ? 'gap-success-outline' : 'gap-danger-outline',
      action: async () => {
        setSaving(true)
        try {
          await applyAttrs(parentTableUrl, { attivo: nextActive ? 1 : 0 }, Number(selectedParentRow.objectid))
          try {
            window.dispatchEvent(new CustomEvent('gii:np-updated', {
              detail: { objectid: Number(selectedParentRow.objectid), attivo: nextActive ? 1 : 0 }
            }))
          } catch (_) {}
          await refreshAll()
          setMsg({ text: nextActive ? 'Voce riattivata.' : 'Voce disattivata.', ok: true })
        } catch (e: any) {
          setMsg({ text: `${nextActive ? 'Errore riattivazione' : 'Errore disattivazione'} voce: ` + (e?.message ?? e), ok: false })
        } finally {
          setSaving(false)
        }
      }
    })
  }

  const onNewLine = () => {
    if (!selectedParentRow) return
    if (normalizeModality(selectedParentRow.modalita_voce) !== 2) {
      setMsg({ text: 'Le righe di analisi sono consentite solo per voci ANALIZZATE.', ok: false })
      return
    }
    setParentEditing(false)
    setLineEditing(true)
    setSelectedLineId(null)
    setLookupRows([])
    setLookupDropdownOpen(false)
    setLineForm({ ...emptyLineForm(selectedParent), anno_sorgente: defaultSourceYear(2), ordine: String(maxLineOrder(rows) + 1) })
  }
  const onPickLookup = (r: any) => {
    if (normalizeOrigin(lineForm.origine_riga)===2 && (!/^CBSM\d{2}_/i.test(String(r.code)) || sourceCodeYear(r.code)!==sourceCodeYear(selectedParent))) {
      setMsg({ text: 'Le componenti interne devono appartenere alla stessa annualità della voce analizzata.', ok: false }); return
    }
    setLineForm((f: any) => ({
      ...f,
      objectid_sorgente: String(r.objectid || ''),
      codice_riferimento: String(r.code || ''),
      descrizione: String(r.description || ''),
      unita_misura: String(r.unita_misura || ''),
      prezzo_unitario: String(r.prezzo_unitario ?? ''),
      categoria_costo: '',
      famiglia_sorgente: String(r.famiglia || ''),
      lookupSearch: String(r.code || '')
    }))
    setLookupRows([])
    setLookupDropdownOpen(false)
  }
  const onEditLine = (r: any) => {
    setParentEditing(false)
    setLineEditing(true)
    setSelectedLineId(Number(r.objectid || 0) || null)
    setLookupRows([])
    setLookupDropdownOpen(false)
    const legacyMismatch = /^CBSM/i.test(String(r.codice_riferimento)) && sourceCodeYear(r.codice_riferimento)!==sourceCodeYear(selectedParent)
    if (legacyMismatch) setMsg({text:'La riga contiene un riferimento interno a un’altra annualità. Selezionare una nuova componente della stessa annualità prima di salvare.',ok:false})
    setLineForm({
      objectid: r.objectid,
      codice_voce_parent: String(r.codice_voce_parent || selectedParent),
      origine_riga: normalizeOrigin(r.origine_riga),
      anno_sorgente: normalizeOrigin(r.origine_riga)===2 ? defaultSourceYear(2) : String(sourceCodeYear(r.codice_riferimento) || ''),
      objectid_sorgente: legacyMismatch ? '' : String(r.objectid_sorgente || ''),
      categoria_costo: '',
      famiglia_sorgente: legacyMismatch ? '' : String(r.famiglia_sorgente || ''),
      codice_riferimento: legacyMismatch ? '' : String(r.codice_riferimento || ''),
      descrizione: legacyMismatch ? '' : String(r.descrizione || ''),
      unita_misura: legacyMismatch ? '' : String(r.unita_misura || ''),
      quantita: String(r.quantita ?? ''),
      prezzo_unitario: legacyMismatch ? '' : String(r.prezzo_unitario ?? ''),
      importo: String(r.importo ?? ''),
      ordine: String(r.ordine ?? ''),
      note: String(r.note || ''),
      lookupSearch: legacyMismatch ? '' : String(r.codice_riferimento || '')
    })
  }
  const onCancelLine = () => {
    setLineEditing(false)
    setLookupRows([])
    setLookupDropdownOpen(false)
    setLineForm(emptyLineForm(selectedParent))
  }
  const onSaveLine = async () => {
    if (!selectedParentRow) { setMsg({ text: 'Seleziona prima una voce.', ok: false }); return }
    if (normalizeModality(selectedParentRow.modalita_voce) !== 2) { setMsg({ text: 'Le righe sono ammesse solo per voci ANALIZZATE.', ok: false }); return }
    if (!validYear(lineForm.anno_sorgente) && lineForm.objectid == null) { setMsg({ text: 'Seleziona l’anno del prezzario sorgente.', ok: false }); return }
    if (!String(lineForm.codice_riferimento || '').trim()) { setMsg({ text: 'Seleziona una voce sorgente dal prezzario regionale o interno.', ok: false }); return }
    if (normalizeOrigin(lineForm.origine_riga)===2 && (!/^CBSM\d{2}_/i.test(String(lineForm.codice_riferimento)) || sourceCodeYear(lineForm.codice_riferimento)!==Number(selectedParentRow.anno_listino) || Number(lineForm.anno_sorgente)!==Number(selectedParentRow.anno_listino))) { setMsg({text:'Le componenti interne devono appartenere alla stessa annualità della voce analizzata.',ok:false}); return }
    if (!String(lineForm.descrizione || '').trim()) { setMsg({ text: 'Compila la descrizione della riga.', ok: false }); return }
    if (String(lineForm.codice_riferimento) === selectedParent) { setMsg({ text: 'Non puoi aggiungere la voce corrente come riga della propria analisi.', ok: false }); return }
    const q = round(num(lineForm.quantita), 4)
    if (q <= 0) { setMsg({ text: 'La quantità deve essere maggiore di zero.', ok: false }); return }
    const pu = round(num(lineForm.prezzo_unitario), 4)
    if (pu < 0 || !Number.isFinite(pu)) {setMsg({text:'Prezzo unitario non valido.',ok:false});return}
    const imp = round(q * pu, 4)
    setSaving(true)
    try {
      await assertNoCircularReference(serviceUrl,selectedParent,String(lineForm.codice_riferimento).trim())
      const meta = await internalRegistration(importUrl,asYear(selectedParentRow.anno_listino))
      const lineAttrs = {
        anno_prezzario: asYear(selectedParentRow.anno_listino), objectid_import: meta.objectid,
        codice_articolo_parent: selectedParent,
        codice_elemento: String(lineForm.codice_riferimento || '').trim(),
        descrizione_elemento: String(lineForm.descrizione || '').trim(),
        um: String(lineForm.unita_misura || '').trim(),
        categoria: deriveCategoryFromFamilyCode(lineForm.famiglia_sorgente),
        quantita: q,
        prezzo_unitario: pu,
        importo: imp,
        ordine_riga: lineForm.objectid != null
          ? Math.max(1, Math.trunc(num(lineForm.ordine)) || 1)
          : Math.max(1, maxLineOrder(rows) + 1),
        note: String(lineForm.note || '').trim()
      }
      const result=await saveArticleCascade(parentTableUrl,serviceUrl,selectedParent,Number(selectedParentRow.objectid),{}, {kind:lineForm.objectid!=null?'update':'add',objectid:lineForm.objectid!=null?Number(lineForm.objectid):undefined,attrs:lineAttrs})
      const total=result.total
      lookupCacheRef.current={}
      await refreshRegistration(importUrl,parentTableUrl,serviceUrl,asYear(selectedParentRow.anno_listino),props.id)
      setLineEditing(false)
      setLineForm(emptyLineForm(selectedParent))
      await loadLines()
      await loadParents()
      setMsg({ text: `Riga analisi salvata. Prezzo voce ricalcolato: ${money(total, 4)}. Analisi collegate aggiornate: ${result.updatedDependents}.`, ok: true })
    } catch (e: any) {
      setMsg({ text: 'Errore salvataggio riga: ' + (e?.message ?? e), ok: false })
    }
    setSaving(false)
  }
  const onDeleteLine = async (r: any) => {
    openConfirm({
      title: 'Conferma eliminazione riga',
      text: `Stai per eliminare la riga di analisi:
${r.codice_riferimento} — ${r.descrizione}`,
      confirmLabel: 'Elimina riga',
      confirmClass: 'gap-danger',
      action: async () => {
        setSaving(true)
        try {
          const result=await saveArticleCascade(parentTableUrl,serviceUrl,selectedParent,Number(selectedParentRow.objectid),{}, {kind:'delete',objectid:Number(r.objectid)})
          const total=result.total
          lookupCacheRef.current={}
          await refreshRegistration(importUrl,parentTableUrl,serviceUrl,asYear(selectedParentRow.anno_listino),props.id)
          await loadLines()
          setSelectedLineId(null)
          await loadParents()
          setMsg({ text: `Riga eliminata. Prezzo voce ricalcolato: ${money(total, 4)}. Analisi collegate aggiornate: ${result.updatedDependents}.`, ok: true })
        } catch (e: any) {
          setMsg({ text: 'Errore eliminazione riga: ' + (e?.message ?? e), ok: false })
        }
        setSaving(false)
      }
    })
  }
  const onMoveLine = async (row: any, direction: -1 | 1) => {
    const ordered = [...rows].sort((a: any, b: any) => {
      const da = Math.trunc(num(a?.ordine))
      const db = Math.trunc(num(b?.ordine))
      if (da !== db) return da - db
      return Number(a?.objectid || 0) - Number(b?.objectid || 0)
    })
    const idx = ordered.findIndex((x: any) => Number(x?.objectid || 0) === Number(row?.objectid || 0))
    if (idx < 0) return
    const swapIdx = idx + direction
    if (swapIdx < 0 || swapIdx >= ordered.length) return

    const current = ordered[idx]
    const target = ordered[swapIdx]
    const currentOrder = Math.max(1, Math.trunc(num(current?.ordine)) || (idx + 1))
    const targetOrder = Math.max(1, Math.trunc(num(target?.ordine)) || (swapIdx + 1))
    const previousRows = rows
    const optimisticRows = rows.map((r: any) => {
      const oid = Number(r?.objectid || 0)
      if (oid === Number(current?.objectid || 0)) return { ...r, ordine: targetOrder }
      if (oid === Number(target?.objectid || 0)) return { ...r, ordine: currentOrder }
      return r
    }).sort((a: any, b: any) => {
      const da = Math.trunc(num(a?.ordine))
      const db = Math.trunc(num(b?.ordine))
      if (da !== db) return da - db
      return Number(a?.objectid || 0) - Number(b?.objectid || 0)
    })

    setRows(optimisticRows)
    setSaving(true)
    try {
      await applyAttrsBatch(serviceUrl, [
        { objectid: Number(current.objectid), attrs: { ordine_riga: targetOrder } },
        { objectid: Number(target.objectid), attrs: { ordine_riga: currentOrder } }
      ])
    } catch (e: any) {
      setRows(previousRows)
      setMsg({ text: 'Errore riordino righe: ' + (e?.message ?? e), ok: false })
    } finally {
      setSaving(false)
    }
  }

  const parentCodePreview = React.useMemo(() => {
    if (!parentEditing) return ''
    if (!/^\d{4}$/.test(String(parentForm.anno_listino)) || !normalizeFamily(parentForm.famiglia) || !pad4(parentForm.capitolo).replace(/0/g, '') || !pad4(parentForm.sottocapitolo).replace(/0/g, '')) return ''
    const prog = parentForm.objectid != null && !classificationChanged(parentForm) ? pad4(parentForm.progressivo_voce || parseProgressivoFromCode(parentForm.codice_voce)) : nextProgressiveFromRows(allCodes, parentForm.anno_listino, parentForm.famiglia, parentForm.capitolo, parentForm.sottocapitolo, parentForm.objectid)
    return prog?buildCode(parentForm.anno_listino,parentForm.famiglia,parentForm.capitolo,parentForm.sottocapitolo,prog):'Numerazione esaurita'
  }, [parentEditing, parentForm.objectid, parentForm.codice_voce, parentForm.anno_listino, parentForm.famiglia, parentForm.capitolo, parentForm.sottocapitolo, parentForm.progressivo_voce, allCodes])

  const lineImportoPreview = React.useMemo(() => round(num(lineForm.quantita) * num(lineForm.prezzo_unitario), 4), [lineForm.quantita, lineForm.prezzo_unitario])

  if (!isRitOrAdmin) {
    return <div style={{ padding: 12, color: '#7a1c1c', background: '#fce4e4', border: '1px solid #f5b8b8', borderRadius: 6 }}>Funzione riservata al Responsabile dell’istruttoria tecnica o all’Amministratore.</div>
  }

  return (
    <Fragment>
      <style>{styles}</style>
      <div className='gap' ref={rootRef} style={{ '--gap-detail-card-background': detailCardBackgroundColor, '--gap-records-card-background': recordsCardBackgroundColor, ...(interactionLocked ? { position: 'relative', zIndex: 9999 } : {}) } as React.CSSProperties}>
        <GiiPageTitle
          showSubtitle={(cfg as any).showTitleSubtitle !== false}
          showDivider={(cfg as any).showTitleDivider !== false}
          showIcon={(cfg as any).showTitleIcon !== false}
          title={title}
          subtitle={String((cfg as any).subtitleText || '').trim() || undefined}
          fallbackIcon='prezzari'
          titleColor={titleColor}
          titleFontSize={titleFontSize}
          titleFontWeight={800}
          subtitleColor={String(cfg.subtitleColor || '#475569')}
          subtitleFontSize={Number(cfg.subtitleFontSize || Math.max(12, titleFontSize - 2))}
          iconSize={Number(cfg.titleIconSize || Math.max(22, titleFontSize + 6))}
          dividerColor={String(cfg.titleDividerColor || titleColor)}
          dividerWidth={Math.max(0, Number(cfg.titleDividerWidth ?? 2))}
          style={{ marginBottom: 10 }}
        />

        {(!serviceUrl || !parentTableUrl || !importUrl) ? <div className='gap-msg gap-err'>Configura gli URL delle tabelle nel setting del widget.</div> : null}
        {msg && !msg.ok ? <div className='gap-msg gap-err'>{msg.text}</div> : null}

        {parentsLoading ? <div className='gap-msg' role='status' aria-live='polite' style={{background:'#e5f2ff',color:'#1F4E79',border:'1px solid #aac4e0'}}>Caricamento delle voci del prezzario interno…</div> : null}
        {!parentsLoading && !parentsLoaded && parentTableUrl && <div className='gap-panel gap-muted'>Impossibile caricare le voci. <button type='button' className='gap-btn' onClick={()=>void loadParents().catch(e=>setMsg({text:String(e?.message||e),ok:false}))}>Riprova</button></div>}
        <div className='gap-parent-filters'>
        <div className='gap-field'>
          <div className='gap-label' style={{ color: toolbarLabelColor, fontSize: toolbarLabelFontSize }}>Anno prezzario</div>
          <select className='gap-select' value={parentEditing && parentForm.newAnnuality ? '__new_annuality' : selectedYear ?? ''} disabled={!parentsLoaded || parentEditing || lineEditing || saving || confirmBusy} onChange={(e)=>{
            const value = e.target.value
            onResetParentSelection()
            setParentFamilyFilter('');setParentTypeFilter('');setParentSearch('')
            if (value === '__new_annuality') {
              onNewParent(true)
            } else if (validYear(value)) {
              setSelectedYear(Number(value))
            }
          }}>
            {selectedYear === null && <option value='' disabled>— Nessuna annualità —</option>}
            {internalYears.map(year=><option key={year} value={year}>{year}</option>)}
            <option value='__new_annuality'>+ Nuova annualità</option>
          </select>
        </div>
        <div className='gap-field'>
          <div className='gap-label' style={{color:toolbarLabelColor,fontSize:toolbarLabelFontSize}}>Famiglia</div>
          <select className='gap-select' value={parentFamilyFilter} disabled={!parentsLoaded||parentEditing||lineEditing||saving||confirmBusy} onChange={e=>{onResetParentSelection();setParentFamilyFilter(e.target.value)}}>
            <option value=''>Tutte</option>{visibleFamilies.map(f=><option key={f} value={f}>{familyDisplay(f)}</option>)}
          </select>
        </div>
        <div className='gap-field'>
          <div className='gap-label' style={{color:toolbarLabelColor,fontSize:toolbarLabelFontSize}}>Tipologia di prezzo</div>
          <select className='gap-select' aria-label='Tipologia di prezzo' value={parentTypeFilter} disabled={!parentsLoaded||parentEditing||lineEditing||saving||confirmBusy} onChange={e=>{onResetParentSelection();setParentTypeFilter(e.target.value)}}>
            <option value=''>Tutte</option>
            <option value='1'>Elementari</option>
            <option value='2'>Analizzati</option>
          </select>
        </div>
        <div className='gap-field'>
          <div className='gap-label' style={{color:toolbarLabelColor,fontSize:toolbarLabelFontSize}}>Cerca voce</div>
          <input className='gap-input' value={parentSearch} placeholder='Codice o descrizione' disabled={!parentsLoaded||parentEditing||lineEditing||saving||confirmBusy} onChange={e=>{onResetParentSelection();setParentSearch(e.target.value)}}/>
        </div>
        <div className='gap-field' style={{gridColumn:'1 / -1'}}>
          <div className='gap-label' style={{ color: toolbarLabelColor, fontSize: toolbarLabelFontSize }}>Seleziona voce ({filteredParents.length} di {visibleParents.length})</div>
          <div className='gap-inline'>
            <div className='gap-field-grow'>
              <div className='gap-clear-wrap'>
                <select className='gap-select' value={selectedParent} onChange={(e) => { if (!parentEditing) { ++lineLoadSeq.current; setRows([]); setSelectedLineId(null); selectedParentRef.current=e.target.value; setSelectedParent(e.target.value) } }} disabled={parentEditing || lineEditing || saving || confirmBusy || !parentsLoaded}>
                  <option value=''>— seleziona —</option>
                  {filteredParents.map((p: any) => <option key={p.objectid} value={String(p.codice_voce || '')}>{`${p.codice_voce} — ${p.descrizione}`}</option>)}
                </select>
                <button className='gap-clear-inside' title='Reset selezione' aria-label='Reset selezione' onClick={onResetParentSelection} disabled={!selectedParent || parentEditing || lineEditing || saving} type='button'>×</button>
              </div>
            </div>
          </div>
        </div>
        </div>

        <div className='gap-toolbar' style={{ alignItems: 'center' }}>
          <div><NewRecordButton onClick={() => onNewParent(selectedYear === null)} disabled={!!selectedParent || parentEditing || saving || confirmBusy || !parentsLoaded} title='Nuovo prezzo' /></div>
          <div><RecordEditButton onClick={onEditParent} disabled={!selectedParentRow || loading || parentEditing || lineEditing || saving || confirmBusy} title='Modifica voce' ariaLabel='Modifica voce' /></div>
          {selectedParentRow ? (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#374151' }}>Stato</span>
              <GiiActiveToggle
                checked={selectedParentActive}
                disabled={loading || parentEditing || lineEditing || saving || confirmBusy}
                onChange={(next) => void onToggleActiveParent(next)}
                ariaLabel='Stato della voce selezionata'
                activeLabel='Attivo'
                inactiveLabel='Disattivato'
              />
            </div>
          ) : null}
          <div><RecordDeleteButton onClick={() => void onDeleteParent()} disabled={!selectedParentRow || loading || parentEditing || lineEditing || saving || confirmBusy} title='Elimina voce' ariaLabel='Elimina voce' /></div>
        </div>

        {parentsLoaded && !visibleParents.length && !parentEditing && !lineEditing && (!msg || msg.ok) ? (
          <div className='gap-panel'>
            <div className='gap-muted'>{selectedYear === null ? 'Non sono presenti annualità del prezzario interno. Seleziona + Nuova annualità per iniziare.' : 'Non sono presenti voci per l’annualità selezionata.'}</div>
          </div>
        ) : null}

        {parentsLoaded && visibleParents.length>0 && !filteredParents.length && !parentEditing && !lineEditing && <div className='gap-panel gap-muted'>Nessuna voce corrisponde ai filtri impostati.</div>}
        {parentEditing && (
          <div className='gap-panel gap-detail-card'  ref={parentPanelRef} onKeyDown={(e) => handlePanelEnterNav(e, parentPanelRef.current)}>
            <div style={{ fontWeight: 700, color: sectionTitleColor, fontSize: sectionTitleFontSize, marginBottom: 10 }}>{parentForm.objectid != null ? 'Modifica prezzo' : 'Nuovo prezzo'}</div>
            <div className='gap-form-grid'>
              <div className='gap-field'>
                <div className='gap-label'>Anno prezzario</div>
                <input className='gap-input' inputMode='numeric' placeholder={parentForm.newAnnuality ? 'AAAA' : undefined} autoFocus={!!parentForm.newAnnuality} value={parentForm.anno_listino || ''} onChange={(e) => setParentForm((f: any) => ({ ...f, anno_listino: e.target.value.replace(/\D/g, '').slice(0, 4), capitolo:'', sottocapitolo:'', chapterNew:false, subchapterNew:false, chapterLabel:'', subchapterLabel:'' }))} disabled={parentForm.objectid != null} />
              </div>
              <div className='gap-field'>
                <div className='gap-label'>Tipologia di prezzo</div>
                <select className='gap-select' value={String(normalizeModality(parentForm.modalita_voce))} onChange={(e) => setParentForm((f: any) => ({ ...f, modalita_voce: Number(e.target.value) }))}>
                  <option value='1'>ELEMENTARE</option>
                  <option value='2'>ANALIZZATA</option>
                </select>
              </div>
              <div className='gap-field'>
                <div className='gap-label'>Famiglia</div>
                <select className='gap-select' value={String(normalizeFamily(parentForm.famiglia))} disabled={!parentsLoaded || saving || confirmBusy} onChange={(e) => setParentForm((f: any) => {
                  const famiglia = upper(e.target.value)
                  return { ...f, famiglia, capitolo: '', sottocapitolo: '', chapterNew:false, subchapterNew:false, chapterLabel:'', subchapterLabel:'', categoria_default: deriveCategoryFromFamilyCode(famiglia) }
                })}>
                  <option value=''>— Seleziona —</option>
                  {familyRows.map((row: any) => <option key={row.code} value={row.code}>{row.number} - {row.label}</option>)}
                </select>
              </div>
              <div className='gap-field'>
                <div className='gap-label'>Capitolo</div>
                <select className='gap-select' value={parentForm.chapterNew ? '__new' : parentForm.capitolo || ''} disabled={confirmBusy || !normalizeFamily(parentForm.famiglia) || !/^\d{4}$/.test(String(parentForm.anno_listino)) || !parentsLoaded || saving} onChange={(e) => {
                  const value=e.target.value, isNew=value==='__new'
                  const capitolo=isNew?cbsm.nextClass(classRows,normalizeFamily(parentForm.famiglia)):value
                  setParentForm((f:any)=>({...f,capitolo,chapterNew:isNew,chapterLabel:isNew?'':chapterRecords.find(r=>r.code===value)?.label||'',sottocapitolo:'',subchapterNew:false,subchapterLabel:''}))
                }}>
                  <option value=''>— Seleziona —</option>
                  {chapterRecordsForEdit.map(row=><option key={row.code} value={row.code}>{row.code}{row.label?` - ${row.label}`:''}</option>)}
                  <option value='__new' disabled={!cbsm.nextClass(classRows,normalizeFamily(parentForm.famiglia))}>+ Nuovo capitolo</option>
                </select>
              </div>
              <div className='gap-field'>
                <div className='gap-label'>Sottocapitolo</div>
                <select className='gap-select' value={parentForm.subchapterNew?'__new':parentForm.sottocapitolo||''} disabled={confirmBusy || !parentForm.capitolo || !parentsLoaded || saving} onChange={(e)=>{
                  const value=e.target.value, isNew=value==='__new'
                  setParentForm((f:any)=>({...f,sottocapitolo:isNew?cbsm.nextClass(classRows,normalizeFamily(parentForm.famiglia)+'.'+parentForm.capitolo):value,subchapterNew:isNew,subchapterLabel:isNew?'':subchapterRecords.find(r=>r.code===value)?.label||''}))
                }}>
                  <option value=''>— Seleziona —</option>
                  {subchapterRecordsForEdit.map(row=><option key={row.code} value={row.code}>{row.code}{row.label?` - ${row.label}`:''}</option>)}
                  <option value='__new' disabled={(!parentForm.chapterNew&&!chapterRecords.some(r=>r.code===parentForm.capitolo))||!cbsm.nextClass(classRows,normalizeFamily(parentForm.famiglia)+'.'+parentForm.capitolo)}>+ Nuovo sottocapitolo</option>
                </select>
              </div>
              <div className='gap-field'>
                <div className='gap-label'>Codice articolo</div>
                <input className='gap-input gap-readonly' value={parentCodePreview} readOnly />
              </div>

              {parentForm.chapterNew && <div className='gap-field' style={{gridColumn:'1 / span 3'}}>
                <div className='gap-label'>Denominazione nuovo capitolo ({parentForm.capitolo})</div>
                <input className='gap-input' maxLength={256} value={parentForm.chapterLabel} onChange={e=>setParentForm((f:any)=>({...f,chapterLabel:e.target.value}))}/>
              </div>}
              {parentForm.subchapterNew && <div className='gap-field' style={{gridColumn:parentForm.chapterNew?'4 / -1':'1 / span 3'}}>
                <div className='gap-label'>Denominazione nuovo sottocapitolo ({parentForm.sottocapitolo})</div>
                <input className='gap-input' maxLength={4000} value={parentForm.subchapterLabel} onChange={e=>setParentForm((f:any)=>({...f,subchapterLabel:e.target.value}))}/>
              </div>}
              {(parentForm.chapterNew !== parentForm.subchapterNew) && <div style={{gridColumn:'4 / -1'}}/>}
              <div className='gap-field' style={{ gridColumn: '1 / span 3' }}>
                <div className='gap-label'>Descrizione</div>
                <input className='gap-input' value={parentForm.descrizione || ''} onChange={(e) => setParentForm((f: any) => ({ ...f, descrizione: e.target.value }))} />
              </div>
              <div className='gap-field'>
                <div className='gap-label'>Unità di misura</div>
                <select
                  className={`gap-select ${parentUmError ? 'gap-error-input' : ''}`}
                  value={String(parentForm.unita_misura || '')}
                  onChange={(e) => {
                    const value = String(e.target.value || '')
                    setParentForm((f: any) => ({ ...f, unita_misura: value }))
                    setParentUmError(value ? '' : 'Seleziona una UM presente in elenco.')
                  }}
                >
                  <option value=''>-- Seleziona --</option>
                  {umOptions.map((um) => <option key={um} value={um}>{um}</option>)}
                </select>
                {parentUmError ? <div className='gap-error-text'>{parentUmError}</div> : null}
              </div>
              <div className='gap-field'>
                <div className='gap-label'>Prezzo unitario (€)</div>
                <input className={`gap-input ${normalizeModality(parentForm.modalita_voce) === 2 ? 'gap-readonly' : ''} ${parentPriceError ? 'gap-error-input' : ''}`} inputMode='decimal' value={parentForm.prezzo_unitario || ''} onChange={(e) => {
                  const value = String(e.target.value || '').replace(/\./g, ',')
                  setParentForm((f: any) => ({ ...f, prezzo_unitario: value }))
                  if (normalizeModality(parentForm.modalita_voce) !== 1) { setParentPriceError(''); return }
                  setParentPriceError('')
                }} onBlur={() => {
                  if (normalizeModality(parentForm.modalita_voce) !== 1) { setParentPriceError(''); return }
                  const trimmed = String(parentForm.prezzo_unitario || '').trim()
                  if (!trimmed) { setParentPriceError(''); return }
                  const v = validateMoneyInput(trimmed)
                  if (v.ok) {
                    setParentForm((f: any) => ({ ...f, prezzo_unitario: String(v.text || '') }))
                    setParentPriceError('')
                  } else {
                    setParentPriceError(String(v.message || 'Prezzo non valido.'))
                  }
                }} readOnly={normalizeModality(parentForm.modalita_voce) === 2} placeholder='es. 5,50' />
                {parentPriceError ? <div className='gap-error-text'>{parentPriceError}</div> : null}
              </div>
              <div className='gap-field' style={{ gridColumn: '1 / -1' }}>
                <div className='gap-label'>Note</div>
                <textarea className='gap-textarea gap-line-note' value={parentForm.note || ''} onChange={(e) => setParentForm((f: any) => ({ ...f, note: e.target.value }))} placeholder='Shift+Invio per andare a capo' />
              </div>
            </div>
            <details style={{marginTop:12}}>
              <summary style={{cursor:'pointer',fontWeight:600,color:sectionTitleColor}}>Riferimenti contrattuali</summary>
              <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:10,marginTop:10}}>
                {CONTRACT_EDIT_FIELDS.map(f=><label key={f.key} className='gap-field' style={{gridColumn:f.key==='fornitore'?'span 2':undefined}}>
                  <span className='gap-label'>{f.label}</span>
                  <input className='gap-input' type={('type' in f&&f.type==='date')?'date':'text'} inputMode={f.key==='anno_gara'?'numeric':undefined} maxLength={'max' in f?f.max:f.key==='anno_gara'?4:undefined} value={parentForm[f.key]??''} onChange={e=>setParentForm((old:any)=>({...old,[f.key]:e.target.value}))}/>
                </label>)}
              </div>
            </details>
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button className='gap-btn gap-primary'  disabled={saving || confirmBusy || !parentsLoaded} onClick={() => void onSaveParent()}>{parentForm.objectid != null ? 'Salva modifiche' : 'Salva'}</button>
              <button className='gap-btn gap-neutral' disabled={saving || confirmBusy} onClick={onCancelParent}>Annulla</button>
              {normalizeModality(parentForm.modalita_voce) === 2 ? <div className='gap-muted' style={{ alignSelf: 'center' }}>Per le voci ANALIZZATE il prezzo sarà ricalcolato dalle righe.</div> : null}
            </div>
          </div>
        )}

        {selectedParentRow && !parentEditing && (
          <div className='gap-panel gap-article-summary'>
            <div className='gap-article-summary-top'>
              <span className='gap-article-type'>{selectedParentMode === 2 ? 'Prezzo analizzato' : 'Prezzo elementare'}</span>
              <div className='gap-article-price'>{money(selectedParentDisplayPrice, 4)} €/{selectedParentRow.unita_misura || '—'}</div>
            </div>
            <div style={{ fontWeight: 700, color: sectionTitleColor, fontSize: sectionTitleFontSize }}>{selectedParentLabel}</div>
            <div style={{color:sectionTitleColor,fontSize:toolbarLabelFontSize}}>Famiglia: {familyDisplay(selectedParentRow.famiglia)}</div>
            <div className='gap-article-summary-hint'>{selectedParentMode === 2 ? 'Il prezzo unitario è determinato dalle righe di analisi.' : 'Il prezzo unitario è modificabile direttamente nella voce.'}</div>
          </div>
        )}

        {selectedParentRow && !parentEditing && !selectedParentActive && (
          <div className='gap-panel'>
            <div className='gap-msg' style={{background:'#e5f2ff',color:'#1F4E79',border:'1px solid #aac4e0'}}>La voce non è attiva e non è selezionabile nelle note spese. {selectedParentMode===2?'Completare l’analisi e attivarla per renderla disponibile.':'Attivarla per renderla disponibile.'}</div>
          </div>
        )}

        {selectedParentRow && !parentEditing && selectedParentMode === 2 && (
          <Fragment>
            <div className='gap-field' style={{ marginBottom: 6 }}>
              <div className='gap-label' style={{ color: toolbarLabelColor, fontSize: toolbarLabelFontSize }}>Righe di analisi</div>
            </div>
            <div className='gap-subtoolbar' style={{ alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div><NewRecordButton onClick={onNewLine} disabled={lineEditing || parentEditing || saving || confirmBusy} title='Nuova riga' /></div>
              <div><RecordEditButton onClick={() => selectedLineRow && onEditLine(selectedLineRow)} disabled={!selectedLineRow || lineEditing || parentEditing || saving || confirmBusy} title='Modifica riga' ariaLabel='Modifica riga' /></div>
              <div><RecordDeleteButton onClick={() => selectedLineRow && void onDeleteLine(selectedLineRow)} disabled={!selectedLineRow || lineEditing || parentEditing || saving || confirmBusy} title='Elimina riga' ariaLabel='Elimina riga' /></div>
            </div>

            {lineEditing && (
              <div className='gap-panel gap-detail-card gap-line-panel' ref={linePanelRef} onKeyDown={(e) => handlePanelEnterNav(e, linePanelRef.current)}>
                <div style={{ fontWeight: 700, color: sectionTitleColor, fontSize: sectionTitleFontSize, marginBottom: 10 }}>{lineForm.objectid != null ? 'Modifica riga di analisi' : 'Nuova riga di analisi'}</div>
                <div className='gap-row-grid'>
                  <div className='gap-field'>
                    <div className='gap-label'>Anno prezzario</div>
                    <select className='gap-select' value={String(lineForm.anno_sorgente || '')} disabled={saving || normalizeOrigin(lineForm.origine_riga)===2} onChange={(e)=>{ setLookupRows([]); setLookupDropdownOpen(false); setLineForm((f:any)=>({...f, anno_sorgente:e.target.value, lookupSearch:'', objectid_sorgente:'', codice_riferimento:'', descrizione:'', unita_misura:'', prezzo_unitario:'', categoria_costo:'', famiglia_sorgente:''})) }}>
                      <option value=''>— seleziona —</option>
                      {sourceYears.map(year=><option key={year} value={year}>{year}</option>)}
                    </select>
                  </div>
                  <div className='gap-field'>
                    <div className='gap-label'>Origine</div>
                    <select className='gap-select' value={String(normalizeOrigin(lineForm.origine_riga))} onChange={(e) => { setLookupRows([]); setLookupDropdownOpen(false); setLineForm((f: any) => ({ ...f, origine_riga: Number(e.target.value), anno_sorgente: Number(e.target.value)===2 ? defaultSourceYear(2) : validYear(f.anno_sorgente) && registrations.some(r=>String(r.tipo_prezzario)==='1'&&Number(r.anno_prezzario)===Number(f.anno_sorgente)) ? String(f.anno_sorgente) : defaultSourceYear(1), lookupSearch: '', objectid_sorgente: '', codice_riferimento: '', descrizione: '', unita_misura: '', prezzo_unitario: '', categoria_costo: '', famiglia_sorgente: '' })) }}>
                      <option value='2'>INTERNO</option>
                      <option value='1'>REGIONALE</option>
                    </select>
                  </div>
                  <div className='gap-field' style={{ gridColumn: '3 / -1' }}>
                    <div className='gap-label'>Cerca voce sorgente</div>
                    <div className='gap-clear-wrap gap-combo-wrap'>
                      <input
                        className='gap-input'
                        value={String(lineForm.lookupSearch || '')}
                        onChange={(e) => {
                          const value = String(e.target.value || '')
                          setLookupRows([])
                          setLineForm((f: any) => ({ ...f, lookupSearch: value, ...(value !== String(f.codice_riferimento || '') ? { objectid_sorgente: '', codice_riferimento: '', descrizione: '', unita_misura: '', prezzo_unitario: '', famiglia_sorgente: '' } : {}) }))
                          setLookupDropdownOpen(true)
                        }}
                        onFocus={() => setLookupDropdownOpen(true)}
                        onBlur={() => window.setTimeout(() => setLookupDropdownOpen(false), 150)}
                        placeholder={validYear(lineForm.anno_sorgente) ? 'Digita almeno 2 caratteri' : 'Seleziona prima l’anno prezzario'}
                        disabled={saving || !validYear(lineForm.anno_sorgente)}
                      />
                      <button className='gap-clear-inside' title='Reset voce sorgente' aria-label='Reset voce sorgente' onClick={onResetLineSource} disabled={!lineForm.lookupSearch && !lineForm.codice_riferimento || saving} type='button'>×</button>
                      {lookupDropdownOpen ? (
                        <div className='gap-combo-dropdown'>
                          {lookupLoading ? <div className='gap-muted' style={{ padding: '8px' }}>Caricamento voci…</div> : null}
                          {!lookupLoading && String(lineForm.lookupSearch || '').trim().length < 2 ? <div className='gap-muted' style={{ padding: '8px' }}>Digita almeno 2 caratteri.</div> : null}
                          {!lookupLoading && String(lineForm.lookupSearch || '').trim().length >= 2 && !lookupRows.length ? <div className='gap-muted' style={{ padding: '8px' }}>Nessuna voce trovata.</div> : null}
                          {!lookupLoading && String(lineForm.lookupSearch || '').trim().length >= 2 ? lookupRows.map((r: any) => (
                            <button key={`${r.objectid}-${r.code}`} className='gap-combo-option' type='button' onMouseDown={(e) => e.preventDefault()} onClick={() => onPickLookup(r)}>{`${r.code}${String(r.description || '').trim() ? ' — ' + r.description : ''}`}</button>
                          )) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className='gap-field' style={{ gridColumn: '1 / span 2' }}>
                    <div className='gap-label'>Voce sorgente selezionata</div>
                    <input className='gap-input gap-readonly' value={lineForm.codice_riferimento || ''} readOnly />
                  </div>
                  <div className='gap-field'>
                    <div className='gap-label'>Prezzo unitario (€)</div>
                    <input className='gap-input gap-readonly' value={lineForm.prezzo_unitario || ''} readOnly />
                  </div>
                  <div className='gap-field'>
                    <div className='gap-label'>Unità di misura</div>
                    <input className='gap-input gap-readonly' value={lineForm.unita_misura || ''} readOnly />
                  </div>
                  <div className='gap-field'>
                    <div className='gap-label'>Quantità</div>
                    <input className='gap-input' inputMode='decimal' value={lineForm.quantita || ''} onChange={(e) => setLineForm((f: any) => ({ ...f, quantita: e.target.value }))} />
                  </div>
                  <div className='gap-field'>
                    <div className='gap-label'>Importo</div>
                    <input className='gap-input gap-readonly' value={money(lineImportoPreview, 4)} readOnly />
                  </div>

                  {(String(lineForm.codice_riferimento || '').trim() || String(lineForm.descrizione || '').trim()) ? (
                    <div className='gap-field' style={{ gridColumn: '1 / -1' }}>
                      <div className='gap-label'>Descrizione completa voce selezionata</div>
                      <div className='gap-lookup'>
                        <div className='gap-lookup-item' style={{ cursor: 'default' }}>
                          <div><b>{lineForm.codice_riferimento || '—'}</b>{String(lineForm.descrizione || '').trim() ? <> — {lineForm.descrizione}</> : null}</div>
                          <div className='gap-muted'>{lineForm.unita_misura || '—'} · {money(lineForm.prezzo_unitario, 4)}</div>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <div className='gap-field' style={{ gridColumn: '1 / -1' }}>
                    <div className='gap-label'>Note</div>
                    <textarea className='gap-textarea gap-line-note' value={lineForm.note || ''} onChange={(e) => setLineForm((f: any) => ({ ...f, note: e.target.value }))} placeholder='Shift+Invio per andare a capo' />
                  </div>

                  <div style={{ display: 'flex', gap: 8, gridColumn: '1 / -1' }}>
                    <button className='gap-btn gap-primary' disabled={saving || confirmBusy} onClick={() => void onSaveLine()}>{lineForm.objectid != null ? 'Aggiorna' : 'Aggiungi'}</button>
                    <button className='gap-btn gap-neutral' disabled={saving || confirmBusy} onClick={onCancelLine}>Annulla</button>
                  </div>
                </div>
              </div>
            )}

            {!lineEditing && (
              <div className='gap-table-wrap'>
                <table className='gap-table'>
                  <thead>
                    <tr>
                      <th style={{ width: 56, minWidth: 56 }}>N.</th>
                      <th style={{ width: 128, minWidth: 128 }}>Origine</th>
                      <th style={{ width: 120, whiteSpace: 'nowrap' }}>Tipologia</th>
                      <th>Codice</th>
                      <th>Descrizione</th>
                      <th>UM</th>
                      <th>Q.tà</th>
                      <th>Prezzo (€)</th>
                      <th>Importo</th>
                      <th>Ordina</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0 ? (
                      <tr><td colSpan={10} style={{ padding: 16, textAlign: 'center', color: '#6b7280' }}>{loading ? 'Caricamento…' : 'Nessuna riga di analisi.'}</td></tr>
                    ) : rows.map((r: any, idx: number) => (
                      <tr
                        key={r.objectid}
                        className={`${Number(selectedLineId || 0) === Number(r.objectid || 0) ? 'gap-row-selected ' : ''}gap-row-clickable`}
                        onClick={() => {
                          if (lineEditing || parentEditing) return
                          const clickedId = Number(r.objectid || 0) || null
                          setSelectedLineId((prev) => (Number(prev || 0) === Number(clickedId || 0) ? null : clickedId))
                        }}
                      >
                        <td><b>{Math.max(1, Math.trunc(num(r.ordine)) || (idx + 1))}</b></td>
                        <td style={{ whiteSpace: 'nowrap', minWidth: 128 }}>{originLabel(r.origine_riga)}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>{componentTypeLabel(r)}</td>
                        <td><b>{r.codice_riferimento}</b></td>
                        <td>{r.descrizione}</td>
                        <td>{r.unita_misura}</td>
                        <td>{money(r.quantita, 4)}</td>
                        <td>{money(r.prezzo_unitario, 4)}</td>
                        <td>{money(r.importo, 4)}</td>
                        <td style={{ whiteSpace: 'nowrap' }}><div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <button className='gap-btn gap-neutral gap-btn-icon' title='Sposta su' aria-label='Sposta su' onClick={(e) => { e.stopPropagation(); void onMoveLine(r, -1) }} disabled={saving || confirmBusy || idx === 0}>↑</button>
                          <button className='gap-btn gap-neutral gap-btn-icon' title='Sposta giù' aria-label='Sposta giù' onClick={(e) => { e.stopPropagation(); void onMoveLine(r, 1) }} disabled={saving || confirmBusy || idx === rows.length - 1}>↓</button>
                        </div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Fragment>
        )}
        {confirmState && (
          <div className='gap-confirm-backdrop'>
            <div className='gap-confirm-modal'>
              <div className='gap-confirm-title'>{confirmState.title}</div>
              <div className='gap-confirm-text'>{confirmState.text}</div>
              <div className='gap-confirm-actions'>
                <button className='gap-btn gap-neutral' type='button' disabled={confirmBusy} onClick={closeConfirm}>Annulla</button>
                <button className={`gap-btn ${confirmState.confirmClass || 'gap-primary'}`} type='button' disabled={confirmBusy} onClick={() => void runConfirm()}>{confirmBusy ? 'Attendere…' : confirmState.confirmLabel}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Fragment>
  )
}
