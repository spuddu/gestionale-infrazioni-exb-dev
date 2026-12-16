/** @jsx jsx */
/** @jsxFrag React.Fragment */
import { React, jsx, type AllWidgetProps } from 'jimu-core'
import { createPortal } from 'react-dom'
import type { IMConfig } from '../config'
import GiiActiveToggle from '../../../_shared/gii-ui/active-toggle'
import { GiiPageTitle } from '../../../_shared/gii-ui/page-title'

const { Fragment } = React


type TransferActionIconName = 'upload' | 'download'

function TransferActionIcon (props: { name: TransferActionIconName, size?: number }): React.ReactElement {
  const size = Number(props.size || 18)
  // Dal punto di vista dell’operatore: upload verso AGOL, download verso il PC.
  if (props.name === 'download') {
    return (
      <svg width={size} height={size} viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true' focusable='false'>
        <path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'/>
        <path d='M7 10l5 5 5-5'/>
        <path d='M12 15V3'/>
      </svg>
    )
  }
  return (
    <svg width={size} height={size} viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true' focusable='false'>
      <path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'/>
      <path d='M17 8l-5-5-5 5'/>
      <path d='M12 3v12'/>
    </svg>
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
    border: 'none',
    background: 'transparent',
    color,
    cursor: disabled ? 'not-allowed' : 'pointer',
    width: 28,
    height: 28,
    padding: 0,
    boxSizing: 'border-box',
    marginRight,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: 1,
    opacity: disabled ? 0.45 : 1
  }
}

function RecordEditButton (props: RecordActionButtonProps) {
  const disabled = !!props.disabled
  const title = props.title || 'Modifica'
  const ariaLabel = props.ariaLabel || title
  return (
    <button type='button' disabled={disabled} onClick={props.onClick} title={title} aria-label={ariaLabel} style={recordActionStyle('#1F4E79', disabled, props.marginRight ?? 4)}>
      <svg width={18} height={18} viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true' focusable='false'>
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
      <svg width={18} height={18} viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true' focusable='false'>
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

const LAYER_CACHE: Record<string, any> = {}
async function getLayer(urlRaw: any): Promise<any> {
  const url = normalizeUrl(urlRaw)
  if (!url) throw new Error('URL tabella non configurato.')
  if (LAYER_CACHE[url]) return LAYER_CACHE[url]
  const FeatureLayer = await loadEsriModule<any>('esri/layers/FeatureLayer')
  const fl = new FeatureLayer({ url })
  try { if (typeof fl.load === 'function') await fl.load() } catch {}
  LAYER_CACHE[url] = fl
  return fl
}

function num(v: any): number { const n = Number(v); return Number.isFinite(n) ? n : 0 }
function round(v: number, d = 2): number { const f = Math.pow(10, d); return Math.round((Number(v) + Number.EPSILON) * f) / f }
function esc(v: string): string { return String(v || '').replace(/'/g, "''") }
function trimText(v: any): string { return String(v ?? '').trim() }
function toDateLabel(v: any): string {
  if (v == null || v === '') return ''
  try {
    const d = new Date(v)
    if (Number.isNaN(d.getTime())) return ''
    return d.toLocaleString('it-IT')
  } catch { return '' }
}
function boolLike(v: any): boolean { return String(v ?? '').trim() === '1' || num(v) === 1 }
function importTypeLabel(v: any): string {
  const s = trimText(v)
  if (s === '1') return 'Regionale'
  if (s === '2') return 'Interno'
  return s || '—'
}

function decodeHtmlEntities(v: any): string {
  const s = String(v ?? '')
  if (!s || s.indexOf('&') < 0) return s
  try {
    const el = document.createElement('textarea')
    el.innerHTML = s
    return String(el.value || '')
  } catch {
    return s
      .replace(/&quot;/gi, '"')
      .replace(/&#34;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&apos;/gi, "'")
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&amp;/gi, '&')
  }
}
function sanitizeText(v: any): string {
  return decodeHtmlEntities(v)
    .replace(/\u0000/g, '')
    .replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/\r\n?/g, '\n')
    // Mantiene il significato delle disuguaglianze senza introdurre markup HTML.
    .replace(/<=/g, '≤')
    .replace(/>=/g, '≥')
    .replace(/</g, '＜')
    .replace(/>/g, '＞')
    .replace(/\u00A0/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, ' ')
    .trim()
}
function getFieldMap(fl: any): Record<string, any> {
  const out: Record<string, any> = {}
  ;((fl?.fields || []) as any[]).forEach((f: any) => {
    const name = String(f?.name || '')
    if (name) out[name] = f
  })
  return out
}
function fieldTypeName(f: any): string { return String(f?.type || '').toLowerCase() }
function checkTextForField(v: string, f: any): string {
  const len = Number(f?.length || 0)
  if (len > 0 && v.length > len) throw new Error(`Campo ${f.name}: testo di ${v.length} caratteri, limite ${len}.`)
  return v
}
function prepareAttrsForLayer(fl: any, attrs: any): any {
  const fieldMap = getFieldMap(fl)
  const out: any = {}
  Object.keys(attrs || {}).forEach((k) => {
    const f = fieldMap[k]
    if (!f) return
    const raw = attrs[k]
    if (raw == null) { out[k] = raw; return }
    const t = fieldTypeName(f)
    if (t.includes('string')) {
      out[k] = checkTextForField(sanitizeText(String(raw)), f)
      return
    }
    if ((t.includes('integer') || t.includes('double') || t.includes('single') || t.includes('small')) && typeof raw === 'string') {
      const n = Number(String(raw).replace(',', '.'))
      out[k] = Number.isFinite(n) ? n : raw
      return
    }
    if (t.includes('date') && raw instanceof Date) {
      out[k] = raw.getTime()
      return
    }
    out[k] = raw
  })
  return out
}
function formatApplyEditsError(err: any): string {
  if (!err) return 'Errore sconosciuto.'
  const msg = String(err?.message || err?.description || err || '').trim()
  const details = Array.isArray(err?.details) ? err.details.map((x: any) => String(x || '').trim()).filter(Boolean) : []
  return [msg, ...details].filter(Boolean).join(' | ') || 'Errore sconosciuto.'
}

async function queryRows(urlRaw: any, where = '1=1', orderBy = 'OBJECTID DESC'): Promise<any[]> {
  const fl = await getLayer(urlRaw)
  const q = fl.createQuery ? fl.createQuery() : {}
  q.where = where
  q.outFields = ['*']
  q.returnGeometry = false
  if (orderBy) q.orderByFields = [orderBy]
  const res = await fl.queryFeatures(q)
  return (res?.features || []).map((f: any) => ({ ...f.attributes, objectid: Number(f.attributes?.OBJECTID || f.attributes?.objectid || 0) }))
}
async function queryAllObjectIds(urlRaw: any, where = '1=1'): Promise<number[]> {
  const fl = await getLayer(urlRaw)
  const q = fl.createQuery ? fl.createQuery() : {}
  q.where = where
  q.returnGeometry = false
  if (typeof fl.queryObjectIds === 'function') {
    const ids = await fl.queryObjectIds(q)
    return Array.isArray(ids) ? ids.map((x: any) => Number(x)).filter((x: number) => Number.isFinite(x) && x > 0) : []
  }
  const oidField = String(fl?.objectIdField || 'OBJECTID')
  q.outFields = [oidField]
  const res = await fl.queryFeatures(q)
  return (res?.features || []).map((f: any) => Number(f?.attributes?.[oidField] || 0)).filter((x: number) => Number.isFinite(x) && x > 0)
}
async function addFeatureAndReturnObjectId(urlRaw: any, attrs: any): Promise<number> {
  const fl = await getLayer(urlRaw)
  const prepared = prepareAttrsForLayer(fl, attrs)
  const res = await fl.applyEdits({ addFeatures: [{ attributes: prepared }] } as any)
  const row = res?.addFeatureResults?.[0]
  if (row?.error) throw new Error(formatApplyEditsError(row.error) || 'Salvataggio non riuscito.')
  const oid = Number(row?.objectId || row?.objectID || 0)
  if (!oid) throw new Error('OBJECTID del record inserito non restituito dal servizio.')
  return oid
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
    if ((res?.deleteFeatureResults || []).length!==chunk.length) throw new Error('Risposta di eliminazione incompleta.')
    if (bad?.error) throw new Error(formatApplyEditsError(bad.error) || 'Eliminazione non riuscita.')
  }
}
async function deleteWhere(urlRaw: any, where: string): Promise<number> {
  const ids = await queryAllObjectIds(urlRaw, where)
  await deleteObjectIds(urlRaw, ids)
  return ids.length
}
async function updateRows(urlRaw: any, attrsList: any[]): Promise<void> {
  if (!attrsList.length) return
  const fl = await getLayer(urlRaw)
  const prepared = attrsList.map((attrs) => ({ attributes: prepareAttrsForLayer(fl, attrs) }))
  for (let i = 0; i < prepared.length; i += 200) {
    const batch = prepared.slice(i, i + 200)
    const res = await fl.applyEdits({ updateFeatures: batch } as any)
    const bad = (res?.updateFeatureResults || []).find((x: any) => x?.error)
    if ((res?.updateFeatureResults || []).length!==batch.length) throw new Error('Risposta di aggiornamento incompleta.')
    if (bad?.error) throw new Error(formatApplyEditsError(bad.error) || 'Aggiornamento non riuscito.')
  }
}
async function addOneByOne(fl: any, attrsList: any[], startIndex: number, total: number, label: string, onProgress?: (done: number, total: number) => void): Promise<void> {
  const createdIds: number[] = []
  for (let i = 0; i < attrsList.length; i++) {
    const attrs = prepareAttrsForLayer(fl, attrsList[i])
    const res = await fl.applyEdits({ addFeatures: [{ attributes: attrs }] } as any)
    const row = res?.addFeatureResults?.[0]
    if (row?.error) {
      if (createdIds.length) {
        try { await deleteObjectIds(fl.url, createdIds) } catch {}
      }
      throw new Error(`${label} riga ${startIndex + i + 1}: ${formatApplyEditsError(row.error)}`)
    }
    const oid = Number(row?.objectId || row?.objectID || 0)
    if (oid) createdIds.push(oid)
    if (onProgress) onProgress(startIndex + i + 1, total)
  }
}
async function addInChunks(urlRaw: string, attrsList: any[], label: string, onProgress?: (done: number, total: number) => void, preferredChunkSize = 250): Promise<void> {
  if (!attrsList.length) return
  const fl = await getLayer(urlRaw)
  const total = attrsList.length
  const tryRange = async (start: number, endExclusive: number, chunkSize: number): Promise<void> => {
    for (let i = start; i < endExclusive; i += chunkSize) {
      const rawSlice = attrsList.slice(i, Math.min(i + chunkSize, endExclusive))
      const slice = rawSlice.map((attrs) => ({ attributes: prepareAttrsForLayer(fl, attrs) }))
      try {
        const res = await fl.applyEdits({ addFeatures: slice } as any, { rollbackOnFailureEnabled: true } as any)
        const bad = (res?.addFeatureResults || []).find((x: any) => x?.error)
        if (bad?.error) {
          if (rawSlice.length === 1) {
            await addOneByOne(fl, rawSlice, i, total, label, onProgress)
          } else {
            const smaller = Math.max(1, Math.floor(chunkSize / 2))
            await tryRange(i, i + rawSlice.length, smaller)
          }
        } else if (onProgress) {
          onProgress(Math.min(i + rawSlice.length, total), total)
        }
      } catch (e: any) {
        const msg = String(e?.message || e || '')
        if (/failed to fetch/i.test(msg) || /network/i.test(msg)) {
          if (rawSlice.length === 1) throw new Error(`${label} riga ${i + 1}: ${msg || 'Failed to fetch'}`)
          const smaller = Math.max(1, Math.floor(chunkSize / 2))
          await tryRange(i, i + rawSlice.length, smaller)
        } else throw e
      }
    }
  }
  await tryRange(0, total, Math.max(1, preferredChunkSize))
}

// Accodamenti: registrare solo gli identificativi restituiti dall'operazione.
async function addTracked(url:string,rows:any[],ids:number[],label:string,onProgress?:(done:number,total:number)=>void):Promise<void>{
  const fl=await getLayer(url)
  for(let i=0;i<rows.length;i+=100){
    const chunk=rows.slice(i,i+100)
    const res=await fl.applyEdits({addFeatures:chunk.map(a=>({attributes:prepareAttrsForLayer(fl,a)}))} as any,{rollbackOnFailureEnabled:true} as any)
    const results=res?.addFeatureResults||[]
    for(const result of results){const id=Number(result?.objectId||result?.objectID);if(!result?.error&&Number.isSafeInteger(id)&&id>0)ids.push(id)}
    if(results.length!==chunk.length || results.some((x:any)=>x?.error || !Number(x?.objectId||x?.objectID)))throw new Error(`${label}: inserimento incompleto.`)
    onProgress?.(Math.min(i+chunk.length,rows.length),rows.length)
  }
}
function planInternalImport(existing:any[],parsed:ParsedPriceFile,choice:PriceChoice){
  const byCode=new Map<string,any>()
  for(const a of existing){const code=String(a.codice_articolo).toUpperCase();if(byCode.has(code))throw new Error(`Codice già duplicato nel prezzario: ${code}.`);byCode.set(code,a)}
  const duplicates=parsed.articoli.filter(a=>byCode.has(a.codice_articolo.toUpperCase()))
  const accepted=choice===false?[]:parsed.articoli.filter(a=>choice!=='keep'||!byCode.has(a.codice_articolo.toUpperCase()))
  const acceptedCodes=new Set(accepted.map(a=>a.codice_articolo))
  const replacementCodes=new Set(accepted.filter(a=>byCode.has(a.codice_articolo.toUpperCase())).map(a=>a.codice_articolo))
  return {byCode,duplicates,accepted,replacementCodes,analyses:parsed.analisi.filter(a=>acceptedCodes.has(a.codice_articolo_parent))}
}
function validateCombinedAnalysisGraph(rows:any[]):void{
  const links=new Map<string,string[]>(), visiting=new Set<string>(),visited=new Set<string>()
  for(const row of rows){const a=String(row.codice_articolo_parent),b=String(row.codice_elemento);const l=links.get(a)||[];l.push(b);links.set(a,l)}
  function visit(code:string){if(visiting.has(code))throw new Error(`Riferimento circolare nelle analisi: ${code}.`);if(visited.has(code))return;visiting.add(code);for(const n of links.get(code)||[])if(links.has(n))visit(n);visiting.delete(code);visited.add(code)}
  for(const code of links.keys())visit(code)
}

function inferCategory(famiglia: string, codice: string, descr: string): string {
  const tok = String(famiglia || codice || '').trim().toUpperCase()
  const d = String(descr || '').trim().toUpperCase()
  if (tok.startsWith('RU')) return 'MANODOPERA'
  if (tok.startsWith('AT')) return /TRASPORT/.test(d) ? 'TRASPORTO' : 'NOLO'
  if (tok.startsWith('PR') || tok.startsWith('SL')) return 'MATERIALI'
  return 'MATERIALI'
}
function normalizeCategory(v: any): string {
  const s = String(v || '').trim().toUpperCase()
  if (s === 'NOLI') return 'NOLO'
  if (s === 'TRASPORTI') return 'TRASPORTO'
  if (s === 'MATERIALE') return 'MATERIALI'
  return s
}
function decodeBytes(data: Uint8Array): string {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(data) } catch { return new TextDecoder('windows-1252').decode(data) }
}
async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  const W: any = window as any
  if (!W.DecompressionStream) throw new Error('Il browser non supporta DecompressionStream per caricare il file ZIP.')
  const ds = new W.DecompressionStream('deflate-raw')
  const ab = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer
  const stream = new Blob([ab]).stream().pipeThrough(ds)
  const buf = await new Response(stream).arrayBuffer()
  return new Uint8Array(buf)
}
async function unzipEntries(file: File): Promise<Array<{ name: string; data: Uint8Array }>> {
  const bytes = new Uint8Array(await file.arrayBuffer()), dv = new DataView(bytes.buffer)
  const out: Array<{ name: string; data: Uint8Array }> = []
  const u16 = (o: number) => dv.getUint16(o, true), u32 = (o: number) => dv.getUint32(o, true)
  let end = bytes.length - 22
  while (end >= Math.max(0, bytes.length - 65557) && !(u32(end) === 0x06054b50 && end + 22 + u16(end + 20) === bytes.length)) end--
  if (end < Math.max(0, bytes.length - 65557)) throw new Error('Archivio ZIP non valido.')
  const count = u16(end + 10), centralSize = u32(end + 12), centralStart = u32(end + 16)
  if (u16(end + 4) || u16(end + 6) || u16(end + 8) !== count || count === 65535 || centralStart + centralSize > end) throw new Error('Archivio ZIP multidisco o ZIP64 non supportato.')
  let off = centralStart, total = 0
  const names = new Set<string>()
  for (let i = 0; i < count; i++) {
    if (off + 46 > end || u32(off) !== 0x02014b50) throw new Error('Directory ZIP non valida.')
    const flags = u16(off + 8), method = u16(off + 10), crc = u32(off + 16), compSize = u32(off + 20), size = u32(off + 24)
    const nl = u16(off + 28), extra = u16(off + 30), comment = u16(off + 32), local = u32(off + 42)
    if (off + 46 + nl + extra + comment > end || local + 30 > centralStart || u32(local) !== 0x04034b50 || flags & 1) throw new Error('Voce ZIP non valida o cifrata.')
    const name = decodeBytes(bytes.slice(off + 46, off + 46 + nl))
    if (names.has(name)) throw new Error(`Voce ZIP duplicata: ${name}.`)
    names.add(name); total += size
    if (total > 256 * 1024 * 1024) throw new Error('Archivio troppo grande (limite 256 MB decompressi).')
    const start = local + 30 + u16(local + 26) + u16(local + 28)
    if (start + compSize > centralStart) throw new Error('Dati ZIP incompleti.')
    const comp = bytes.slice(start, start + compSize)
    const data = method === 0 ? comp : method === 8 ? await inflateRaw(comp) : null
    if (!data || data.length !== size || crc32(data) !== crc) throw new Error(`Voce ZIP non valida o non supportata: ${name}.`)
    out.push({ name, data }); off += 46 + nl + extra + comment
  }
  return out
}
// CSV pipe-delimited: gestisce campi quotati, doppi apici e terminatori LFCR/CRLF.
function parsePipeCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = [], field = '', quoted = false
  const endField = () => { row.push(field.trim()); field = '' }
  const endRow = () => { endField(); if (row.some(Boolean)) rows.push(row); row = [] }
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++ } else quoted = false
      } else field += c
    } else if (c === '"' && !field.trim()) { quoted = true }
    else if (c === '|') endField()
    else if (c === '\n' || c === '\r') {
      if ((c === '\n' && text[i + 1] === '\r') || (c === '\r' && text[i + 1] === '\n')) i++
      endRow()
    } else field += c
  }
  if (quoted) throw new Error('CSV non valido: campo tra virgolette non chiuso.')
  if (field || row.length) endRow()
  return rows
}
function csvHeaderKey(v: string): string {
  return v.replace(/^\uFEFF/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase().replace(/\s+/g, ' ')
}
function requiredColumns(header: string[], names: string[], label: string): number[] {
  const keys = header.map(csvHeaderKey)
  return names.map((name) => {
    const i = keys.indexOf(csvHeaderKey(name))
    if (i < 0) throw new Error(`${label}: colonna obbligatoria mancante: ${name}.`)
    return i
  })
}
function officialNumber(value: string, context: string): number {
  const raw = trimText(value)
  // Il nuovo tracciato usa il punto per i prezzi e la virgola per le quantità.
  const italian = /^[+-]?\d{1,3}(?:\.\d{3})+,\d+$/.test(raw)
  if (!italian && !/^[+-]?\d+(?:[.,]\d+)?$/.test(raw)) throw new Error(`${context}: valore numerico non valido (${raw}).`)
  const n = Number((italian ? raw.replace(/\./g, '') : raw).replace(',', '.'))
  if (!Number.isFinite(n)) throw new Error(`${context}: valore numerico non valido (${raw}).`)
  return n
}
function familyFromPriceCode(code: string): string {
  return (code.match(/^(?:SAR|CBSM)\d{2,4}_(AT|PR|RU|SL|PF)\./i)?.[1] || '').toUpperCase()
}
function zipBaseName(path: string): string {
  const norm = String(path || '').replace(/\\/g, '/')
  const parts = norm.split('/')
  return String(parts[parts.length - 1] || '').trim()
}
function progressivoFromCode(code: string): string {
  const m = String(code || '').trim().match(/\.([^.]+)$/)
  return String(m?.[1] || '').trim()
}

type ImportRow = {
  objectid: number
  tipo_prezzario?: any
  anno_prezzario?: any
  descrizione_import?: string
  file_origine?: string
  file_articoli?: string
  file_analisi?: string
  data_import?: any
  utente_import?: string
  articoli_importati?: any
  analisi_importate?: any
  stato_import?: any
  attivo?: any
  note?: string
}
type ContractAttrs = {
  cig?: string | null
  rup?: string | null
  data_contratto?: number | null
  anno_gara?: number | null
  fornitore?: string | null
  codice_articolo_contrattuale?: string | null
  iva_perc?: number | null
}
type ParsedArticolo = ContractAttrs & {
  origine?: number
  codice_articolo: string
  descrizione: string
  um: string
  prezzo: number
  famiglia: string
  capitolo: string
  sottocapitolo: string
  progressivo_articolo: string
  note: string
  attivo: string
}
type ParsedAnalisi = {
  codice_articolo_parent: string
  ordine_riga: number
  categoria: string
  codice_elemento: string
  descrizione_elemento: string
  um: string
  quantita: number
  prezzo_unitario: number
  importo: number
  note: string
}

// Tracciato comune, identico ai CSV del prezzario regionale.
const ARTICLE_CSV_HEADER = "Codice|Tipologia|Capitolo|Sottocapitolo|Articolo|Unità di misura|Prezzo senza S. G.|Prezzo|Utili di impresa|Spese generali|Di cui oneri di sicurezza afferenti l'impresa|Di cui oneri di sicurezza afferenti l'impresa %|Incidenza Manodopera sul totale|Manodopera|Incidenza Oneri di sicurezza sul totale"
const ANALYSIS_CSV_HEADER = "Codice analisi|Codice dettaglio|Commento|Unità di misura|Quantità|Prezzo unitario|Importo"

const CONTRACT_COLUMNS = [
  { field: 'cig', header: 'CIG' }, { field: 'rup', header: 'RUP' },
  { field: 'data_contratto', header: 'Data contratto' }, { field: 'anno_gara', header: 'Anno gara' },
  { field: 'fornitore', header: 'Fornitore' }, { field: 'codice_articolo_contrattuale', header: 'Codice articolo contrattuale' },
  { field: 'iva_perc', header: 'IVA (%)' }
] as const
const CONTRACT_FIELDS = CONTRACT_COLUMNS.map(c => c.field)
const INTERNAL_EXTRA_FIELDS = ['origine', 'note', 'attivo']
function optionalCell(header: string[], row: string[], label: string): string {
  const i = header.map(csvHeaderKey).indexOf(csvHeaderKey(label))
  return i < 0 ? '' : trimText(row[i])
}
function internalExtras(header: string[], row: string[], code: string): any {
  const origine = optionalCell(header, row, 'Origine') || '1', attivo = optionalCell(header, row, 'Attivo') || '1'
  if (!['1','2'].includes(origine) || !['0','1'].includes(attivo)) throw new Error(`${code}: Origine o Attivo non validi.`)
  return { origine: Number(origine), attivo, note: optionalCell(header,row,'Note') }
}
function articleHeader(type: string): string {
  return ARTICLE_CSV_HEADER + (type === '2' ? '|' + CONTRACT_COLUMNS.map(c => c.header).join('|') + '|Origine|Note|Attivo' : '')
}
function contractDate(raw: string, context: string): number | null {
  const value = trimText(raw)
  if (!value) return null
  let year: number, month: number, day: number
  const iso = /^(\d{4})-(\d{2})-(\d{2})(?:T00:00:00(?:\.000)?Z?)?$/.exec(value)
  const it = /^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/.exec(value)
  if (iso) { year = +iso[1]; month = +iso[2]; day = +iso[3] }
  else if (it) { year = +it[3]; month = +it[2]; day = +it[1] }
  else if (/^\d+(?:\.0+)?$/.test(value) && Number(value) >= 61 && Number(value) <= 2958465) {
    const date = new Date(Date.UTC(1899, 11, 30) + Number(value) * 86400000)
    year = date.getUTCFullYear(); month = date.getUTCMonth() + 1; day = date.getUTCDate()
  } else throw new Error(`${context}: data contratto non valida (${value}).`)
  const millis = Date.UTC(year, month - 1, day), d = new Date(millis)
  if (year < 1900 || year > 9999 || d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) throw new Error(`${context}: data contratto non valida (${value}).`)
  return millis
}
function contractDateLabel(value: any): string {
  if (value == null || value === '') return ''
  const d = new Date(value instanceof Date ? value.getTime() : typeof value === 'string' && /^-?\d+$/.test(value) ? Number(value) : value)
  if (!Number.isFinite(d.getTime())) throw new Error('Data contratto non valida nei dati esportati.')
  return d.toISOString().slice(0, 10)
}
function parseContract(header: string[], row: string[], code: string): ContractAttrs {
  const keys = header.map(csvHeaderKey), out: any = {}
  for (const c of CONTRACT_COLUMNS) {
    const indices = keys.map((k, i) => (k === csvHeaderKey(c.header) || k === csvHeaderKey(c.field)) ? i : -1).filter(i => i >= 0)
    if (indices.length > 1) throw new Error(`Articoli: colonna contrattuale duplicata ${c.header}.`)
    const raw = indices.length ? trimText(row[indices[0]]) : ''
    if (!raw) { out[c.field] = null; continue }
    if (c.field === 'data_contratto') out[c.field] = contractDate(raw, code)
    else if (c.field === 'anno_gara') {
      const n = officialNumber(raw, `${code}: anno gara`)
      if (!Number.isInteger(n) || n < 1900 || n > 9999) throw new Error(`${code}: anno gara non valido.`)
      out[c.field] = n
    } else if (c.field === 'iva_perc') {
      const n = officialNumber(raw.replace(/%$/, '').trim(), `${code}: IVA (%)`)
      if (n < 0 || n > 100) throw new Error(`${code}: IVA (%) fuori intervallo.`)
      out[c.field] = n
    } else out[c.field] = raw
  }
  return out
}
function exportContract(a: any, type: string): any[] {
  if (type !== '2') return []
  return [...CONTRACT_COLUMNS.map(c => c.field === 'data_contratto' ? contractDateLabel(a[c.field]) : a[c.field] ?? ''), a.origine ?? 1, a.note ?? '', a.attivo ?? 1]
}
function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff
  for (const byte of bytes) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0)
  }
  return (crc ^ 0xffffffff) >>> 0
}
// ZIP non compresso, con directory centrale e CRC; nessuna libreria aggiuntiva.
function makeStoredZip(files: Array<{ name: string; text: string }>): Blob {
  const local: ArrayBuffer[] = [], central: ArrayBuffer[] = []
  const encoder = new TextEncoder()
  let offset = 0, centralSize = 0
  for (const file of files) {
    const name = encoder.encode(file.name), data = encoder.encode(file.text), crc = crc32(data)
    const lh = new ArrayBuffer(30 + name.length), ch = new ArrayBuffer(46 + name.length)
    const l = new DataView(lh), c = new DataView(ch)
    l.setUint32(0, 0x04034b50, true); l.setUint16(4, 20, true); l.setUint16(6, 0x800, true)
    l.setUint16(12, 0x21, true); l.setUint32(14, crc, true); l.setUint32(18, data.length, true); l.setUint32(22, data.length, true); l.setUint16(26, name.length, true)
    new Uint8Array(lh).set(name, 30)
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true)
    c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, offset, true)
    new Uint8Array(ch).set(name, 46)
    local.push(lh, data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer)
    central.push(ch); offset += lh.byteLength + data.length; centralSize += ch.byteLength
  }
  const end = new ArrayBuffer(22), e = new DataView(end)
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, centralSize, true); e.setUint32(16, offset, true)
  return new Blob([...local, ...central, end], { type: 'application/zip' })
}
// Esportazione dal singolo import: lettura integrale per OBJECTID, non la prima pagina.
async function readExportRows(url: string, where: string, fields: string[], label: string, onProgress: (done: number, total: number) => void): Promise<any[]> {
  const fl = await getLayer(url)
  const oidField = String(fl.objectIdField || 'OBJECTID')
  const available = getFieldMap(fl)
  for (const field of fields) if (!available[field]) throw new Error(`${label}: campo ${field} non disponibile.`)
  if (typeof fl.queryObjectIds !== 'function' || typeof fl.queryFeatureCount !== 'function') throw new Error(`${label}: il servizio non consente una verifica completa dei record.`)
  const getIds = async (): Promise<number[]> => {
    const q = fl.createQuery(); q.where = where; q.returnGeometry = false
    const count = await fl.queryFeatureCount(q)
    const raw = await fl.queryObjectIds(q)
    const ids = (raw || []).map(Number).sort((a: number, b: number) => a - b)
    if (!Array.isArray(raw) || ids.some((id: number) => !Number.isSafeInteger(id) || id <= 0) || new Set(ids).size !== ids.length || ids.length !== count) throw new Error(`${label}: conteggio o identificativi non coerenti. Ripetere l’esportazione.`)
    return ids
  }
  const ids = await getIds()
  const result: any[] = []
  const readBatch = async (batch: number[]): Promise<void> => {
    const q = fl.createQuery(); q.where = where; q.objectIds = batch; q.returnGeometry = false; q.outFields = [oidField, ...fields]
    const res = await fl.queryFeatures(q)
    const rows = (res?.features || []).map((f: any) => f.attributes)
    const found = new Set(rows.map((a: any) => Number(a?.[oidField])))
    if (res?.exceededTransferLimit || rows.length !== batch.length || found.size !== batch.length || batch.some(id => !found.has(id))) {
      if (batch.length <= 1) throw new Error(`${label}: lettura incompleta del record ${batch[0]}.`)
      const middle = Math.floor(batch.length / 2)
      await readBatch(batch.slice(0, middle)); await readBatch(batch.slice(middle)); return
    }
    for (const row of rows) {
      if (fields.some(field => !Object.prototype.hasOwnProperty.call(row, field))) throw new Error(`${label}: attributi mancanti nella risposta.`)
      result.push(row)
    }
    onProgress(result.length, ids.length)
  }
  onProgress(0, ids.length)
  for (let i = 0; i < ids.length; i += 250) await readBatch(ids.slice(i, i + 250))
  const finalIds = await getIds()
  if (finalIds.length !== ids.length || finalIds.some((id, i) => id !== ids[i])) throw new Error(`${label}: i record sono cambiati durante la lettura. Ripetere l’esportazione.`)
  return result.sort((a, b) => Number(a[oidField]) - Number(b[oidField]))
}
const EXPORT_ART_FIELDS = ['codice_articolo', 'famiglia', 'capitolo', 'sottocapitolo', 'descrizione', 'um', 'prezzo']
const EXPORT_ANA_FIELDS = ['codice_articolo_parent', 'codice_elemento', 'descrizione_elemento', 'um', 'quantita', 'prezzo_unitario', 'importo', 'ordine_riga']
const EXPORT_FAMILY_NAMES: Record<string, string> = { AT: 'ATTREZZATURE E TRASPORTI', PR: 'MATERIALI DA COSTRUZIONE', RU: 'RISORSE UMANE', SL: 'SEMILAVORATI', PF: 'PRODOTTI FINITI' }
function exportNumber(value: any, label: string): string {
  if (value == null || value === '' || !Number.isFinite(Number(value))) throw new Error(`${label}: valore numerico mancante o non valido.`)
  const raw = String(Number(value))
  // Il parser accetta decimali ordinari, non notazione esponenziale; non arrotondare.
  const m = raw.match(/^(-?)(\d+)(?:\.(\d+))?e([+-]?\d+)$/i)
  if (!m) return raw
  const digits = m[2] + (m[3] || ''), pos = m[2].length + Number(m[4])
  return m[1] + (pos <= 0 ? '0.' + '0'.repeat(-pos) + digits : pos >= digits.length ? digits + '0'.repeat(pos - digits.length) : digits.slice(0, pos) + '.' + digits.slice(pos))
}
function exportCsvRow(values: any[]): string {
  return values.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join('|')
}
function buildExportZip(year: number, articles: any[], analyses: any[], type = articles.some(a => /^CBSM/i.test(a.codice_articolo)) ? '2' : '1'): Blob {
  const cmp = (a: any, b: any) => String(a ?? '').localeCompare(String(b ?? ''), 'it', { numeric: true })
  const artLines = [articleHeader(type)]
  const anaLines = [ANALYSIS_CSV_HEADER + (type === '2' ? '|Categoria|Note' : '')]
  for (const a of [...articles].sort((a, b) => cmp(a.codice_articolo, b.codice_articolo))) {
    artLines.push(exportCsvRow([a.codice_articolo, EXPORT_FAMILY_NAMES[trimText(a.famiglia).toUpperCase()] || a.famiglia, a.capitolo, a.sottocapitolo, a.descrizione, a.um, '', exportNumber(a.prezzo, `Prezzo ${a.codice_articolo}`), '', '', '', '', '', '', '', ...exportContract(a, type)]))
  }
  for (const a of [...analyses].sort((a, b) => cmp(a.codice_articolo_parent, b.codice_articolo_parent) || Number(a.ordine_riga) - Number(b.ordine_riga))) {
    anaLines.push(exportCsvRow([a.codice_articolo_parent, a.codice_elemento, a.descrizione_elemento, a.um, exportNumber(a.quantita, `Quantità ${a.codice_elemento}`), exportNumber(a.prezzo_unitario, `Prezzo ${a.codice_elemento}`), exportNumber(a.importo, `Importo ${a.codice_elemento}`), ...(type === '2' ? [a.categoria ?? '', a.note ?? ''] : [])]))
  }
  return makeStoredZip([
    { name: `Prezzario-Articolo-${year}.csv`, text: '\uFEFF' + artLines.join('\r\n') + '\r\n' },
    { name: `Prezzario-Analisi-${year}.csv`, text: '\uFEFF' + anaLines.join('\r\n') + '\r\n' }
  ])
}
function downloadExportZip(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url; a.download = name
  try { document.body.appendChild(a); a.click() } finally { a.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 30000) }
}

// XLSX: formato Open XML standard, senza dipendenze esterne.
const XLSX_NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const REL_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const PKG_REL_NS = 'http://schemas.openxmlformats.org/package/2006/relationships'
const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
function xmlText(v: any): string {
  return String(v ?? '').replace(/_x[0-9a-f]{4}_/gi, m => '_x005F_' + m.slice(1)).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, c => `_x${c.charCodeAt(0).toString(16).padStart(4, '0')}_`).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\r/g, '&#13;')
}
function excelText(v: string): string { return v.replace(/_x([0-9a-f]{4})_/gi, (_, h) => String.fromCharCode(parseInt(h, 16))) }
function colName(i: number): string { let s = ''; for (i++; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s }
function xlsxInstructions(year: number, type: string): string[][] {
  const prefix = `${type === '2' ? 'CBSM' : 'SAR'}${String(year).slice(-2)}`
  return [
    ['Istruzioni di compilazione', `Prezzario ${type === '2' ? 'interno CBSM' : 'regionale'} ${year}`],
    ['Struttura', 'Compilare i fogli Articoli e Analisi senza modificare le intestazioni. Il foglio Istruzioni non viene caricato.'],
    ['Codici', `Esempio: ${prefix}_AT.0001.0001.0001. Non duplicare i codici articolo. Per una nuova annualità aggiornare tutti i codici e i riferimenti nelle analisi.`],
    ['Famiglie', 'AT Attrezzature e trasporti; PR Materiali da costruzione; RU Risorse umane; SL Semilavorati; PF Prodotti finiti.'],
    ['Articoli', 'Compilare Codice, Tipologia, Capitolo, Sottocapitolo, Articolo, Unità di misura e Prezzo. Le altre colonne economiche possono restare vuote.'],
    ['Prezzi', 'Inserire valori numerici nelle celle. Per il prezzario interno utilizzare prezzi al netto dell’IVA.'],
    ...(type === '2' ? [
      ['Riferimenti contrattuali', 'Le sette colonne finali del foglio Articoli sono facoltative: CIG, RUP, Data contratto, Anno gara, Fornitore, Codice articolo contrattuale, IVA (%).'],
      ['Date e codici', 'Data contratto: AAAA-MM-GG o data Excel. Conservare CIG e codice articolo contrattuale come testo, anche se contengono solo cifre.'],
      ['IVA (%)', 'Indicare il numero 22 per IVA al 22%, senza formattazione percentuale. Lasciare vuoto se non noto. Il prezzo rimane al netto dell’IVA.']
    ] : []),
    ['Analisi', type === '2' ? 'Il codice analisi deve essere nel foglio Articoli. Il codice dettaglio può riferirsi anche a un’altra voce del prezzario interno o regionale: indicare sempre descrizione, UM e prezzo unitario storicizzati.' : 'Una riga per componente. Entrambi i codici devono essere presenti nel foglio Articoli.'],
    ...(type === '2' ? [['Origine e stato', 'Origine: 1 caricata da file, 2 elaborata nel GII. Attivo: 0 no, 1 sì. Se assenti si assumono 1. Conservare le note esportate, incluse le indicazioni tecniche delle analisi.']] : []),
    ['Importi', 'Per il prezzario interno: quantità positiva, prezzi non negativi; importo = quantità × prezzo unitario; il prezzo analizzato corrisponde alla somma degli importi.'],
    ['Formule', 'Se si utilizzano formule, ricalcolare e salvare il file in Excel prima di caricarlo. Il GII legge i risultati salvati, non esegue formule.'],
    ['Analisi assenti', 'Per un prezzario interno con sole voci elementari lasciare il foglio Analisi con le sole intestazioni.'],
    ['Caricamento', 'Salvare il file XLSX e caricarlo direttamente nel GII. Tipo e anno sono rilevati dai codici articolo. Non occorre creare uno ZIP.'],
    ['Esportazione', 'I dati esportati sono quelli memorizzati nel GII, non una copia integrale dei metadati o delle colonne economiche non archiviate.']
  ]
}
function xlsxSheet(rows: any[][], widths: number[], numeric: number[], filter: boolean, familyDropdown = false, integerCols: number[] = [], vatCols: number[] = []): string {
  const last = colName(widths.length - 1), endRow = Math.max(1, rows.length)
  const data = rows.map((row, ri) => `<row r="${ri + 1}"${ri === 0 ? ' ht="30" customHeight="1"' : !filter ? ' ht="42" customHeight="1"' : ''}>${row.map((v, ci) => {
    if (v == null || v === '') return ''
    const ref = colName(ci) + (ri + 1), isNum = ri > 0 && numeric.includes(ci)
    if (isNum) return `<c r="${ref}" s="${integerCols.includes(ci) ? 4 : vatCols.includes(ci) ? 5 : 2}"><v>${xmlText(exportNumber(v, ref))}</v></c>`
    return `<c r="${ref}" s="${ri === 0 ? 1 : 3}" t="inlineStr"><is><t xml:space="preserve">${xmlText(v)}</t></is></c>`
  }).join('')}</row>`).join('')
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="${XLSX_NS}"><dimension ref="A1:${last}${endRow}"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1" style="${integerCols.includes(i) ? 4 : vatCols.includes(i) ? 5 : numeric.includes(i) ? 2 : 3}"/>`).join('')}</cols><sheetData>${data}</sheetData>${filter ? `<autoFilter ref="A1:${last}${endRow}"/>` : ''}${familyDropdown ? `<dataValidations count="1"><dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="B2:B1048576"><formula1>"${Object.values(EXPORT_FAMILY_NAMES).join(',')}"</formula1></dataValidation></dataValidations>` : ''}</worksheet>`
}
function buildPriceXlsx(year: number, type: string, articles: any[], analyses: any[]): Blob {
  const cmp = (a: any, b: any) => String(a ?? '').localeCompare(String(b ?? ''), 'it', { numeric: true })
  const artRows = [articleHeader(type).split('|'), ...[...articles].sort((a, b) => cmp(a.codice_articolo, b.codice_articolo)).map(a => [a.codice_articolo, EXPORT_FAMILY_NAMES[trimText(a.famiglia).toUpperCase()] || a.famiglia, a.capitolo, a.sottocapitolo, a.descrizione, a.um, '', exportNumber(a.prezzo, `Prezzo ${a.codice_articolo}`), '', '', '', '', '', '', '', ...exportContract(a, type)])]
  const anaRows = [(ANALYSIS_CSV_HEADER + (type === '2' ? '|Categoria|Note' : '')).split('|'), ...[...analyses].sort((a, b) => cmp(a.codice_articolo_parent, b.codice_articolo_parent) || Number(a.ordine_riga) - Number(b.ordine_riga)).map(a => [a.codice_articolo_parent, a.codice_elemento, a.descrizione_elemento, a.um, exportNumber(a.quantita, `Quantità ${a.codice_elemento}`), exportNumber(a.prezzo_unitario, `Prezzo ${a.codice_elemento}`), exportNumber(a.importo, `Importo ${a.codice_elemento}`), ...(type === '2' ? [a.categoria ?? '', a.note ?? ''] : [])])]
  const names = ['Articoli', 'Analisi', 'Istruzioni']
  const styles = `<?xml version="1.0" encoding="UTF-8"?><styleSheet xmlns="${XLSX_NS}"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.00000#########"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F4E79"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf><xf numFmtId="1" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="2" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`
  const content = `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${names.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`
  const workbook = `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="${XLSX_NS}" xmlns:r="${REL_NS}"><bookViews><workbookView/></bookViews><sheets>${names.map((n, i) => `<sheet name="${n}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`
  const rels = (body: string) => `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="${PKG_REL_NS}">${body}</Relationships>`
  return new Blob([makeStoredZip([
    { name: '[Content_Types].xml', text: content },
    { name: '_rels/.rels', text: rels(`<Relationship Id="rId1" Type="${REL_NS}/officeDocument" Target="xl/workbook.xml"/>`) },
    { name: 'xl/workbook.xml', text: workbook },
    { name: 'xl/_rels/workbook.xml.rels', text: rels(names.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${REL_NS}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('') + `<Relationship Id="rId4" Type="${REL_NS}/styles" Target="styles.xml"/>`) },
    { name: 'xl/styles.xml', text: styles },
    { name: 'xl/worksheets/sheet1.xml', text: xlsxSheet(artRows, [32,32,40,44,75,18,18,18,18,18,24,24,24,20,24, ...(type === '2' ? [20,28,20,15,48,30,15,12,40,12] : [])], [6,7,8,9,10,11,12,13,14, ...(type === '2' ? [18,21] : [])], true, true, type === '2' ? [18] : [], type === '2' ? [21] : []) },
    { name: 'xl/worksheets/sheet2.xml', text: xlsxSheet(anaRows, [32,32,75,18,18,18,18, ...(type === '2' ? [24,40] : [])], [4,5,6], true) },
    { name: 'xl/worksheets/sheet3.xml', text: xlsxSheet(xlsxInstructions(year, type), [27,110], [], false) }
  ])], { type: XLSX_MIME })
}
function readXml(data: Uint8Array, label: string): Document {
  const text = decodeBytes(data)
  if (/<!DOCTYPE/i.test(text)) throw new Error(`${label}: DTD non consentita.`)
  const doc = new DOMParser().parseFromString(text, 'application/xml')
  if (doc.getElementsByTagNameNS('*', 'parsererror').length) throw new Error(`${label}: XML non valido.`)
  return doc
}
function xmlNodes(el: Document | Element, name: string): Element[] { return Array.from(el.getElementsByTagNameNS('*', name)) }
function relationTarget(base: string, target: string): string {
  if (!target || /[\\:?#]/.test(target)) throw new Error('Percorso interno XLSX non valido.')
  const out: string[] = []
  for (const p of (target.startsWith('/') ? target : base + '/' + target).split('/')) {
    if (!p || p === '.') continue
    if (p === '..') { if (!out.length) throw new Error('Percorso interno XLSX non valido.'); out.pop() } else out.push(p)
  }
  return out.join('/')
}
async function readXlsxRows(file: File): Promise<{ art: string[][]; ana: string[][] }> {
  const entries = new Map((await unzipEntries(file)).map(e => [e.name, e.data]))
  const doc = (path: string) => { const data = entries.get(path); if (!data) throw new Error(`XLSX: componente mancante ${path}.`); return readXml(data, path) }
  const wb = doc('xl/workbook.xml'), rels = xmlNodes(doc('xl/_rels/workbook.xml.rels'), 'Relationship')
  const relation = (id: string) => { const r = rels.find(e => e.getAttribute('Id') === id); if (!r || r.getAttribute('TargetMode') === 'External') throw new Error('Relazione XLSX non valida.'); return relationTarget('xl', r.getAttribute('Target') || '') }
  const sr = rels.find(e => /\/sharedStrings$/.test(e.getAttribute('Type') || ''))
  const stringValue = (e: Element) => excelText(xmlNodes(e, 't').filter(t => t.parentElement?.localName !== 'rPh').map(t => t.textContent || '').join(''))
  const shared = sr ? xmlNodes(doc(relation(sr.getAttribute('Id') || '')), 'si').map(stringValue) : []
  const sheet = (name: string, header: string) => {
    const s = xmlNodes(wb, 'sheet').find(e => (e.getAttribute('name') || '').trim().toLowerCase() === name.toLowerCase())
    if (!s) throw new Error(`XLSX: foglio ${name} mancante.`)
    const d = doc(relation(s.getAttributeNS(REL_NS, 'id') || s.getAttribute('r:id') || ''))
    const rows: string[][] = []
    const width = header.split('|').length + (name === 'Articoli' ? CONTRACT_COLUMNS.length + 3 : 2)
    const date1904 = ['1','true'].includes(xmlNodes(wb, 'workbookPr')[0]?.getAttribute('date1904') || '')
    for (const r of xmlNodes(d, 'row')) {
      const values = Array<string>(width).fill('')
      let next = 0
      for (const c of xmlNodes(r, 'c')) {
        const addr = c.getAttribute('r') || '', match = /^([A-Z]+)\d+$/i.exec(addr)
        const col = match ? [...match[1].toUpperCase()].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1 : next
        next = col + 1
        if (col >= width || col < 0) continue
        const t = c.getAttribute('t') || 'n', v = xmlNodes(c, 'v')[0], raw = v?.textContent || ''
        if (t === 'e') throw new Error(`XLSX ${name}, ${addr}: errore Excel ${raw}.`)
        if (xmlNodes(c, 'f').length && (!v || raw === '')) throw new Error(`XLSX ${name}, ${addr}: formula senza risultato salvato. Ricalcolare e salvare in Excel.`)
        if (t === 's') { const i = Number(raw); if (!/^\d+$/.test(raw) || i >= shared.length) throw new Error(`XLSX ${name}, ${addr}: testo non valido.`); values[col] = shared[i] }
        else if (t === 'inlineStr') values[col] = stringValue(c)
        else if (t === 'n' && raw !== '') {
          const key = csvHeaderKey(rows[0]?.[col] || '')
          const isDate = name === 'Articoli' && ['data contratto','data_contratto'].includes(key)
          values[col] = exportNumber(isDate && date1904 ? Number(raw) + 1462 : raw, `${name}, ${addr}`)
        }
        else values[col] = excelText(raw)
      }
      if (values.some(v => v.trim())) rows.push(values)
    }
    const expected = header.split('|').map(csvHeaderKey)
    if (!rows.length || expected.some((h, i) => csvHeaderKey(rows[0][i]) !== h)) throw new Error(`XLSX: intestazioni del foglio ${name} non conformi al modello.`)
    return rows
  }
  return { art: sheet('Articoli', ARTICLE_CSV_HEADER), ana: sheet('Analisi', ANALYSIS_CSV_HEADER) }
}
type ParsedPriceFile = { articoli: ParsedArticolo[]; analisi: ParsedAnalisi[]; artFile: string; anaFile: string; year: number; typeCode: string }

function detectPriceIdentity(rows: string[][], codeIndex: number): { year: number; typeCode: string } {
  let identity: { year: number; typeCode: string } | null = null
  for (const [i, row] of rows.entries()) {
    const code = trimText(row[codeIndex])
    const match = /^(SAR|CBSM)(20\d{2}|\d{2})_(.+)$/i.exec(code)
    if (!match) throw new Error(`Articoli, riga ${i + 2}: codice non riconosciuto (${code || 'codice mancante'}).`)
    const typeCode = match[1].toUpperCase() === 'CBSM' ? '2' : '1'
    const year = match[2].length === 2 ? 2000 + Number(match[2]) : Number(match[2])
    if (identity && (identity.year !== year || identity.typeCode !== typeCode)) throw new Error(`Articoli, riga ${i + 2}: tipo o annualità discordante (${code}). Tutti gli articoli devono appartenere allo stesso prezzario.`)
    identity = { year, typeCode }
  }
  if (!identity) throw new Error('Il file non contiene articoli. Compilare il modello prima di caricarlo.')
  return identity
}

async function parsePriceFile(file: File, year?: number, type?: string): Promise<ParsedPriceFile> {
  if (/\.zip$/i.test(file.name)) return parsePriceZip(file, year, type)
  if (!/\.xlsx$/i.test(file.name)) throw new Error('Selezionare un file ZIP/CSV o Excel (.xlsx).')
  const rows = await readXlsxRows(file)
  return parsePriceRows(rows.art, rows.ana, 'Articoli', 'Analisi', year, type)
}
function downloadInternalTemplate(year: number): void {
  downloadExportZip(buildPriceXlsx(year, '2', [], []), `Modello_prezzario_interno_CBSM_${year}.xlsx`)
}

function validateInternalAnalyses(articoli: ParsedArticolo[], analisi: ParsedAnalisi[]): void {
  const artMap = new Map(articoli.map(a => [a.codice_articolo, a]))
  const groups = new Map<string, ParsedAnalisi[]>()
  const tolerance = 0.000051
  for (const r of analisi) {
    const parent = r.codice_articolo_parent, element = r.codice_elemento
    if (parent === element) throw new Error(`Analisi ${parent}: riferimento a se stessa.`)
    if (!r.um || r.quantita <= 0 || r.prezzo_unitario < 0 || r.importo < 0) throw new Error(`Analisi ${parent}: quantità, unità di misura o prezzi non validi.`)
    if (Math.abs(r.quantita * r.prezzo_unitario - r.importo) > tolerance) throw new Error(`Analisi ${parent}: importo non coerente per ${element}.`)
    // Il prezzo unitario è uno snapshot: può differire dal prezzo corrente.
    const group = groups.get(parent) || []
    group.push(r); groups.set(parent, group)
  }
  for (const [parent, group] of groups) {
    if (Math.abs(group.reduce((sum, r) => sum + r.importo, 0) - artMap.get(parent)!.prezzo) > tolerance) throw new Error(`Analisi ${parent}: il totale non corrisponde al prezzo dell’articolo.`)
  }
  const visiting = new Set<string>(), visited = new Set<string>()
  function visit(code: string): void {
    if (visiting.has(code)) throw new Error(`Riferimento circolare nelle analisi: ${code}.`)
    if (visited.has(code)) return
    visiting.add(code)
    for (const row of groups.get(code) || []) visit(row.codice_elemento)
    visiting.delete(code); visited.add(code)
  }
  for (const code of groups.keys()) visit(code)
}

async function parsePriceZip(file: File, year?: number, type?: string): Promise<ParsedPriceFile> {
  const entries = await unzipEntries(file)
  const artEntry = entries.find((e) => /(?:anagrafica_articoli_prezzario|prezzario-articolo-20\d{2})\.csv$/i.test(zipBaseName(e.name))) || entries.find((e) => /anagrafica.*\.csv$/i.test(zipBaseName(e.name)))
  const anaEntry = entries.find((e) => /(?:analisi_prezzario|prezzario-analisi-20\d{2})\.csv$/i.test(zipBaseName(e.name))) || entries.find((e) => /analisi.*\.csv$/i.test(zipBaseName(e.name)))
  if (!artEntry || !anaEntry) throw new Error('Nel pacchetto non trovo i due CSV di articoli e analisi.')
  if (zipBaseName(artEntry.name) === zipBaseName(anaEntry.name)) throw new Error('Il CSV analisi non è stato individuato correttamente nello ZIP.')

  const artCsv = parsePipeCsv(decodeBytes(artEntry.data))
  const anaCsv = parsePipeCsv(decodeBytes(anaEntry.data))
  return parsePriceRows(artCsv, anaCsv, zipBaseName(artEntry.name), zipBaseName(anaEntry.name), year, type)
}

function parsePriceRows(artCsv: string[][], anaCsv: string[][], artFile: string, anaFile: string, year?: number, type?: string): ParsedPriceFile {
  const [artHeader = [], ...artRows] = artCsv, [anaHeader = [], ...anaRows] = anaCsv
  const newArt = artHeader.map(csvHeaderKey).includes('tipologia')
  const newAna = anaHeader.map(csvHeaderKey).includes('codice dettaglio')
  const modern = newArt || newAna || /prezzario-articolo-20\d{2}\.csv$/i.test(artFile)
  const codeIndex = modern ? requiredColumns(artHeader, ['Codice'], 'Articoli')[0] : 0
  const { year: expectedYear, typeCode } = detectPriceIdentity(artRows, codeIndex)
  if ((year !== undefined && year !== expectedYear) || (type !== undefined && type !== typeCode)) throw new Error('Tipo o annualità del file non corrispondenti al prezzario atteso.')
  const internal = typeCode === '2'
  const prefix = internal ? 'CBSM' : 'SAR'
  const shortPrefix = `${prefix}${String(expectedYear).slice(-2)}_`
  const validateCode = (code: string) => {
    if (!code.toUpperCase().startsWith(shortPrefix) && (internal || !code.toUpperCase().startsWith(`${prefix}${expectedYear}_`))) throw new Error(`Il codice ${code} non corrisponde al tipo di prezzario e all’anno ${expectedYear}.`)
    if (internal && !/^CBSM\d{2}_(AT|PR|RU|SL|PF)\.\d{4}\.\d{4}\.\d{4}$/.test(code)) throw new Error(`Codice interno non valido: ${code}.`)
  }
  if (modern) {
    const [ac, , ach, asub, ad, au, ap] = requiredColumns(artHeader, ['Codice', 'Tipologia', 'Capitolo', 'Sottocapitolo', 'Articolo', 'Unità di misura', 'Prezzo'], 'CSV articoli')
    const [np, ne, nd, nu, nq, npr, ni] = requiredColumns(anaHeader, ['Codice analisi', 'Codice dettaglio', 'Commento', 'Unità di misura', 'Quantità', 'Prezzo unitario', 'Importo'], 'CSV analisi')
    const articoli: ParsedArticolo[] = []
    const artMap = new Map<string, ParsedArticolo>()
    for (const r of artRows) {
      const codice = trimText(r[ac]), descrizione = trimText(r[ad])
      const famiglia = familyFromPriceCode(codice)
      if (!codice || !descrizione || !famiglia) throw new Error(`CSV articoli: voce non valida (${codice || 'codice mancante'}).`)
      validateCode(codice)
      if (artMap.has(codice)) throw new Error(`CSV articoli: codice duplicato ${codice}.`)
      const art: ParsedArticolo = {
        codice_articolo: codice, descrizione, um: trimText(r[au]),
        prezzo: officialNumber(r[ap], `Prezzo ${codice}`),
        famiglia, capitolo: trimText(r[ach]), sottocapitolo: trimText(r[asub]),
        progressivo_articolo: progressivoFromCode(codice), note: '', attivo: '1',
        ...(internal ? { ...parseContract(artHeader, r, codice), ...internalExtras(artHeader,r,codice) } : {})
      }
      if (internal && (!art.um || !art.capitolo || !art.sottocapitolo || art.prezzo < 0)) throw new Error(`CSV articoli: dati obbligatori mancanti o prezzo negativo (${codice}).`)
      articoli.push(art); artMap.set(codice, art)
    }
    const analisi: ParsedAnalisi[] = [], orderMap = new Map<string, number>()
    for (const r of anaRows) {
      const codiceParent = trimText(r[np]), codiceElemento = trimText(r[ne])
      // Totali, percentuali e separatori del file regionale non sono componenti.
      if (!codiceParent && !codiceElemento) {
        if (internal && r.some(Boolean)) throw new Error('CSV analisi: riga senza codici.')
        continue
      }
      const art = artMap.get(codiceElemento)
      if (!artMap.has(codiceParent) || (!internal && !art)) throw new Error(`CSV analisi: riferimento non trovato (${codiceParent} / ${codiceElemento}).`)
      if (internal && !/^(?:CBSM\d{2}|SAR(?:\d{2}|\d{4}))_[A-Z]{2}\./i.test(codiceElemento)) throw new Error(`Codice componente non valido: ${codiceElemento}.`)
      const descrizioneElemento = internal ? (trimText(r[nd]) || art?.descrizione || '') : art!.descrizione
      if (!descrizioneElemento) throw new Error(`Analisi ${codiceParent}: descrizione del componente ${codiceElemento} mancante.`)
      const ordine = (orderMap.get(codiceParent) || 0) + 1
      orderMap.set(codiceParent, ordine)
      const context = `${codiceParent} / ${codiceElemento}, riga ${ordine}`
      analisi.push({
        codice_articolo_parent: codiceParent, ordine_riga: ordine,
        categoria: (internal && optionalCell(anaHeader,r,'Categoria')) || normalizeCategory(inferCategory(art?.famiglia || familyFromPriceCode(codiceElemento), codiceElemento, descrizioneElemento)),
        codice_elemento: codiceElemento, descrizione_elemento: descrizioneElemento,
        um: trimText(r[nu]) || art?.um || '',
        quantita: officialNumber(r[nq], `Quantità ${context}`),
        prezzo_unitario: officialNumber(r[npr], `Prezzo unitario ${context}`),
        importo: officialNumber(r[ni], `Importo ${context}`), note: internal ? optionalCell(anaHeader,r,'Note') : ''
      })
    }
    if (!articoli.length || (!internal && !analisi.length)) throw new Error('Prezzario vuoto o privo delle analisi richieste.')
    if (internal) {
      validateInternalAnalyses(articoli, analisi)
      const analysed=new Set(analisi.map(a=>a.codice_articolo_parent))
      for(const a of articoli){
        if(a.origine===2 && analysed.has(a.codice_articolo) && !a.note.startsWith('[GII:ANALISI]'))a.note='[GII:ANALISI]'+(a.note?' '+a.note:'')
        if(a.origine===2 && a.note.startsWith('[GII:ANALISI]')&&!analysed.has(a.codice_articolo))a.attivo='0'
      }
    }
    return { articoli, analisi, artFile, anaFile, year: expectedYear, typeCode }
  }

  if (internal) throw new Error('CSV del prezzario interno non conformi al modello scaricabile.')
  // Compatibilità con il tracciato precedente (es. SAR24).
  if (artHeader.length < 11 || anaHeader.length < 5) throw new Error('Tracciato CSV precedente non riconosciuto.')
  const articoli: ParsedArticolo[] = artRows.map((r) => {
    const codice = trimText(r[0])
    const famiglia = trimText(r[1]).toUpperCase()
    const capitolo = trimText(r[2])
    const sottocapitolo = trimText(r[3])
    const descrizione = trimText(r[4])
    return {
      codice_articolo: codice,
      descrizione,
      um: trimText(r[5]),
      prezzo: round(num(String(r[10] || '').replace(/\./g, '').replace(',', '.')), 4),
      famiglia,
      capitolo,
      sottocapitolo,
      progressivo_articolo: progressivoFromCode(codice),
      note: '',
      attivo: '1'
    }
  }).filter((r) => !!r.codice_articolo && !!r.descrizione)

  const artMap = new Map<string, ParsedArticolo>()
  articoli.forEach((a) => {
    validateCode(a.codice_articolo)
    if (artMap.has(a.codice_articolo)) throw new Error(`CSV articoli: codice duplicato ${a.codice_articolo}.`)
    artMap.set(a.codice_articolo, a)
  })
  const orderMap = new Map<string, number>()

  const analisi: ParsedAnalisi[] = anaRows.map((r) => {
    const codiceParent = trimText(r[0])
    const codiceElemento = trimText(r[1])
    if (codiceParent && codiceElemento && (!artMap.has(codiceParent) || !artMap.has(codiceElemento))) throw new Error(`CSV analisi: riferimento non trovato (${codiceParent} / ${codiceElemento}).`)
    const art = artMap.get(codiceElemento)
    const nextOrder = (orderMap.get(codiceParent) || 0) + 1
    orderMap.set(codiceParent, nextOrder)
    return {
      codice_articolo_parent: codiceParent,
      ordine_riga: nextOrder,
      categoria: normalizeCategory(art?.famiglia ? inferCategory(art.famiglia, codiceElemento, art.descrizione) : ''),
      codice_elemento: codiceElemento,
      descrizione_elemento: trimText(art?.descrizione || ''),
      um: trimText(art?.um || ''),
      quantita: num(String(r[2] || '').replace(/\./g, '').replace(',', '.')),
      prezzo_unitario: round(num(String(r[3] || '').replace(/\./g, '').replace(',', '.')), 4),
      importo: round(num(String(r[4] || '').replace(/\./g, '').replace(',', '.')), 4),
      note: ''
    }
  }).filter((r) => !!r.codice_articolo_parent && !!r.codice_elemento)

  return { articoli, analisi, artFile, anaFile, year: expectedYear, typeCode }
}

async function textLengthWarnings(url: string, rows: Array<Record<string, any>>, label: string): Promise<string[]> {
  const fields = getFieldMap(await getLayer(url))
  const warnings: string[] = []
  const required = label === 'Articoli' ? ['codice_articolo','descrizione','um','prezzo','famiglia','capitolo','sottocapitolo','progressivo_articolo','note','attivo'] : ['codice_articolo_parent','ordine_riga','categoria','codice_elemento','descrizione_elemento','um','quantita','prezzo_unitario','importo','note']
  for (const name of [...required, 'objectid_import', 'anno_prezzario', ...(label === 'Articoli' && rows.some(r => CONTRACT_FIELDS.some(k => Object.prototype.hasOwnProperty.call(r, k))) ? [...CONTRACT_FIELDS, 'origine'] : [])]) {
    if (!fields[name]) warnings.push(`${label}: campo mancante ${name}.`)
  }
  for (const [name, field] of Object.entries(fields)) {
    const limit = Number(field?.length || 0)
    if (!limit || !fieldTypeName(field).includes('string')) continue
    let count = 0, max = 0
    for (const row of rows) {
      if (row[name] == null) continue
      const length = sanitizeText(String(row[name])).length
      if (length > limit) { count++; max = Math.max(max, length) }
    }
    if (count) warnings.push(`${label}.${name}: ${count} valori oltre ${limit} caratteri (max ${max}).`)
  }
  return warnings
}

function urlsByType(cfg: any, typeCode: string): { articoliUrl: string; analisiUrl: string } {
  if (String(typeCode) === '2') {
    return { articoliUrl: String(cfg.internoArticoliUrl || '').trim(), analisiUrl: String(cfg.internoAnalisiUrl || '').trim() }
  }
  return { articoliUrl: String(cfg.regionaleArticoliUrl || '').trim(), analisiUrl: String(cfg.regionaleAnalisiUrl || '').trim() }
}

async function cleanupImportRow(importUrl: string, row: ImportRow, cfg: any): Promise<{ articoli: number; analisi: number; meta: number }> {
  const typeCode = trimText(row.tipo_prezzario)
  const { articoliUrl, analisiUrl } = urlsByType(cfg, typeCode)
  if (!articoliUrl || !analisiUrl) throw new Error(`URL tabelle non configurati per il tipo ${importTypeLabel(typeCode)}.`)
  const whereChildren = `objectid_import = ${Number(row.objectid || 0)}`
  const deletedArticoli = await deleteWhere(articoliUrl, whereChildren)
  const deletedAnalisi = await deleteWhere(analisiUrl, whereChildren)
  await deleteObjectIds(importUrl, [Number(row.objectid || 0)])
  return { articoli: deletedArticoli, analisi: deletedAnalisi, meta: 1 }
}

async function setOnlyOneActiveForType(importUrl: string, allRows: ImportRow[], typeCode: string, targetObjectId: number): Promise<void> {
  const rows = allRows.filter((r) => trimText(r.tipo_prezzario) === trimText(typeCode))
  if (!rows.length) return
  const updates = rows.map((r) => ({ objectid: r.objectid, attivo: String(r.objectid) === String(targetObjectId) ? '1' : '0' }))
  const fl = await getLayer(importUrl)
  const oidField = String(fl?.objectIdField || 'OBJECTID')
  await updateRows(importUrl, updates.map((r) => ({ [oidField]: r.objectid, attivo: r.attivo, stato_import:r.attivo==='1'?'1':'2' })))
}

type PriceChoice = boolean | 'keep'
type PriceConfirmation = { title: string; message: string; action: string; alternate?: string }

function PriceConfirmationPopup ({ confirmation, onClose, id }: { confirmation: PriceConfirmation; onClose: (accepted: PriceChoice) => void; id: string }) {
  const cancelRef = React.useRef<HTMLButtonElement | null>(null)
  const confirmRef = React.useRef<HTMLButtonElement | null>(null)
  React.useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    cancelRef.current?.focus()
    return () => { if (previous?.isConnected && !(previous as HTMLButtonElement).disabled) previous.focus() }
  }, [])
  return createPortal(
    <div className='gpw-confirm-backdrop' role='alertdialog' aria-modal='true' aria-labelledby={`${id}-title`} aria-describedby={`${id}-body`}
      onClick={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()} onWheel={e => e.stopPropagation()}
      onKeyDown={e => {
        e.stopPropagation()
        if (e.key === 'Escape') { e.preventDefault(); onClose(false) }
        if (e.key === 'Tab' && !confirmation.alternate) {
          e.preventDefault()
          if (document.activeElement === cancelRef.current) confirmRef.current?.focus()
          else cancelRef.current?.focus()
        }
      }}>
      <div className='gpw-confirm-modal'>
        <div className='gpw-confirm-head' id={`${id}-title`}>{confirmation.title}</div>
        <div className='gpw-confirm-body' style={{maxHeight:'55vh',overflowY:'auto',whiteSpace:'pre-wrap'}} id={`${id}-body`}>{confirmation.message}</div>
        <div className='gpw-confirm-actions'>
          <button type='button' ref={cancelRef} className='gpw-confirm-cancel' onClick={() => onClose(false)}>Annulla</button>
          {confirmation.alternate && <button type='button' className='gpw-confirm-cancel' onClick={() => onClose('keep')}>{confirmation.alternate}</button>}
          <button type='button' ref={confirmRef} className='gpw-confirm-danger' onClick={() => onClose(true)}>{confirmation.action}</button>
        </div>
      </div>
    </div>, document.body)
}

const styles = `
.gpw { font-size: 13px; padding: 12px; height: 100%; display:flex; flex-direction:column; gap:10px; box-sizing:border-box; }
.gpw-title { font-size:15px; font-weight:700; color:#1F4E79; border-bottom:2px solid #1F4E79; padding-bottom:6px; }
.gpw-card { background:var(--gpw-detail-card-background, #f5f9ff); border:1px solid #c5d9f1; border-radius:6px; padding:12px; }
.gpw-grid { display:grid; grid-template-columns:minmax(280px,1.35fr) 170px 120px minmax(260px,1.2fr); gap:10px; }
.gpw-field { display:flex; flex-direction:column; gap:3px; }
.gpw-label { font-size:var(--gpw-toolbar-label-font-size, 11px); font-weight:700; color:var(--gpw-toolbar-label-color, #1F4E79); }
.gpw-input, .gpw-select { width:100%; height:38px; min-height:38px; padding:7px 10px; border:1px solid #aac4e0; border-radius:4px; font-size:13px; box-sizing:border-box; background:#fff; }
.gpw-detected { background:#f1f5f9; color:#374151; }
.gpw-input:focus, .gpw-select:focus { outline:none; border-color:#1F4E79; box-shadow:0 0 0 3px rgba(31,78,121,0.12); }
.gpw-file-row { display:grid; grid-template-columns:auto 1fr; gap:8px; align-items:center; }
.gpw-file-display { position:relative; display:flex; align-items:center; height:38px; min-height:38px; padding:0 34px 0 10px; border:1px solid #aac4e0; border-radius:4px; background:#fff; color:#111827; box-sizing:border-box; overflow:hidden; }
.gpw-file-display-empty { color:#6b7280; }
.gpw-file-name { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.gpw-file-clear { position:absolute; right:8px; top:50%; transform:translateY(-50%); width:22px; height:22px; border:none; border-radius:999px; background:transparent; color:#6b7280; cursor:pointer; font-size:15px; line-height:22px; padding:0; }
.gpw-file-clear:hover { background:#eef4fb; color:#1F4E79; }
.gpw-file-picker-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; box-sizing:border-box; height:38px; min-height:38px; padding:0 14px; border:1px solid #1F4E79; border-radius:4px; background:#fff; color:#1F4E79; font-size:13px; font-weight:700; cursor:pointer; white-space:nowrap; }
.gpw-file-picker-btn > svg { flex:0 0 auto; }
.gpw-file-picker-btn:hover { background:#eef4fb; }
.gpw-template-row { display:flex; flex-wrap:wrap; align-items:flex-end; gap:8px; margin-top:8px; }
.gpw-template-row > .gpw-field { width:140px; margin:0; }
.gpw-template-actions { display:flex; flex-wrap:wrap; align-items:center; align-self:flex-end; gap:8px; margin:0; }
.gpw-template-row .gpw-input, .gpw-template-row .gpw-file-picker-btn { box-sizing:border-box; height:38px; min-height:38px; margin:0; }
.gpw-file-native { display:none; }
.gpw-load-actions { display:flex; align-items:center; justify-content:flex-start; flex-wrap:wrap; gap:8px 14px; margin-top:8px; }
.gpw-load-status { min-width:0; font-size:13px; font-weight:600; color:var(--gpw-section-title-color, #1F4E79); }
.gpw-template-section { border-top:1px solid #aac4e0; padding-top:10px; margin-top:10px; }
.gpw-load-actions .gpw-file-picker-btn:disabled { background:#e5e7eb; border-color:#cbd5e1; color:#9ca3af; cursor:not-allowed; }
.gpw-btns { display:flex; gap:8px; flex-wrap:wrap; }
.gpw-btns-inline { display:flex; gap:10px; align-items:center; flex-wrap:wrap; }
.gpw-btn { min-height:38px; padding:7px 16px; border:none; border-radius:4px; font-size:13px; cursor:pointer; font-weight:700; }
.gpw-primary { background:#1F4E79; color:#fff; }
.gpw-secondary { background:#375623; color:#fff; }
.gpw-warning { background:#b45f06; color:#fff; }
.gpw-danger { background:#c00; color:#fff; }
.gpw-table-wrap { flex:1; min-height:0; overflow:auto; border:1px solid #c5d9f1; border-radius:6px; background:var(--gpw-records-card-background, #f5f9ff); }
.gpw-table { width:100%; border-collapse:collapse; font-size:15px; font-weight:500; } /* come il Regolamento irriguo */
.gpw-table th { background:#1F4E79; color:#fff; padding:7px 8px; text-align:left; position:sticky; top:0; z-index:1; white-space:nowrap; }
.gpw-table td { padding:6px 8px; border-bottom:1px solid #e0eaf4; vertical-align:middle; }
.gpw-table tbody tr:nth-child(odd) td { background:var(--gpw-records-card-background, #f5f9ff); }
.gpw-table tbody tr:nth-child(even) td { background:linear-gradient(rgba(255,255,255,0.55), rgba(255,255,255,0.55)), var(--gpw-records-card-background, #f5f9ff); }
/* Righe come la Rubrica: selezionabili, hover e riga selezionata evidenziata */
.gpw-table tbody tr { cursor:pointer; }
.gpw-table tbody tr:hover > td { background:#ddeeff !important; }
.gpw-table tbody tr.gpw-row-sel > td { background:#cfe6ff !important; color:#08233f; }
.gpw-table tbody tr.gpw-row-sel > td:first-child { box-shadow:inset 4px 0 0 #1F4E79; font-weight:700; }
.gpw-msg { padding:7px 12px; border-radius:4px; font-size:12px; font-weight:700; }
.gpw-msg-ok { background:#e2efda; color:#375623; border:1px solid #b8d4b0; }
.gpw-msg-err { background:#fce4e4; color:#c00; border:1px solid #f5b8b8; }
.gpw-confirm-backdrop { position:fixed; inset:0; z-index:2147483647; background:rgba(15,23,42,0.72); display:flex; align-items:center; justify-content:center; padding:24px; box-sizing:border-box; pointer-events:auto; }
.gpw-confirm-modal { width:min(560px,100%); max-height:calc(100vh - 48px); overflow:auto; background:#fff; border-radius:10px; border:1px solid #f5b8b8; box-shadow:0 18px 48px rgba(15,23,42,0.55); pointer-events:auto; }
.gpw-confirm-head { background:#c00; color:#fff; font-weight:700; font-size:18px; padding:12px 16px; }
.gpw-confirm-body { color:#2b2b2b; font-size:15px; line-height:1.5; padding:16px; white-space:pre-line; overflow-wrap:anywhere; }
.gpw-confirm-actions { display:flex; flex-wrap:wrap; justify-content:flex-end; gap:8px; padding:0 16px 16px; }
.gpw-confirm-cancel, .gpw-confirm-danger { border:none; border-radius:5px; padding:7px 18px; font-size:15px; font-weight:700; cursor:pointer; }
.gpw-confirm-cancel { background:#e0e0e0; color:#333; }
.gpw-confirm-cancel:hover { background:#ccc; }
.gpw-confirm-danger { background:#c00; color:#fff; }
.gpw-confirm-danger:hover { background:#a00000; }
.gpw-confirm-actions button:focus-visible { outline:2px solid #1F4E79; outline-offset:2px; }
`

export default function Widget(props: AllWidgetProps<IMConfig>) {
  const cfg: any = props.config || {}
  const importUrl = String(cfg.importUrl || '').trim()
  const title = String(cfg.title || 'GII - Caricatore Prezzari')
  const titleColor = String(cfg.titleColor || '#1F4E79')
  const titleFontSize = Number(cfg.titleFontSize || 15)
  const sectionTitleColor = String(cfg.sectionTitleColor || '#1F4E79')
  const sectionTitleFontSize = Number(cfg.sectionTitleFontSize || 12.5)
  const toolbarLabelColor = String(cfg.toolbarLabelColor || '#1F4E79')
  const toolbarLabelFontSize = Number(cfg.toolbarLabelFontSize || 11.5)
  const detailCardBackgroundColor = String(cfg.detailCardBackgroundColor || '#f5f9ff')
  const recordsCardBackgroundColor = String(cfg.recordsCardBackgroundColor || '#f5f9ff')
  const [rows, setRows] = React.useState<ImportRow[]>([])
  const [selectedRowId, setSelectedRowId] = React.useState<any>(null)
  const [loading, setLoading] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [msg, setMsg] = React.useState<{ text: string; ok: boolean } | null>(null)
  const [isRitOrAdmin, setIsRitOrAdmin] = React.useState<boolean>(isRitOrAdminUser())
  const [file, setFile] = React.useState<File | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement | null>(null)
  const [parsed, setParsed] = React.useState<ParsedPriceFile | null>(null)
  const [reading, setReading] = React.useState(false)
  const readSequence = React.useRef(0)
  const [templateOpen, setTemplateOpen] = React.useState(false)
  const [templateYear, setTemplateYear] = React.useState(String(new Date().getFullYear()))
  const typeCode = parsed?.typeCode || ''
  const anno = parsed ? String(parsed.year) : '' 
  const [descrizione, setDescrizione] = React.useState('')
  const [activateAfterImport, setActivateAfterImport] = React.useState(true)
  const [progress, setProgress] = React.useState('')
  const [exportRow, setExportRow] = React.useState<ImportRow | null>(null)
  const [confirmation, setConfirmation] = React.useState<PriceConfirmation | null>(null)
  const confirmationResolver = React.useRef<((accepted: PriceChoice) => void) | null>(null)
  const requestConfirmation = React.useCallback((request: PriceConfirmation): Promise<PriceChoice> => {
    if (confirmationResolver.current) return Promise.resolve(false)
    return new Promise<PriceChoice>(resolve => {
      confirmationResolver.current = resolve
      setConfirmation(request)
    })
  }, [])
  const closeConfirmation = React.useCallback((accepted: PriceChoice) => {
    const resolve = confirmationResolver.current
    confirmationResolver.current = null
    setConfirmation(null)
    resolve?.(accepted)
  }, [])
  React.useEffect(() => () => {
    const resolve = confirmationResolver.current
    confirmationResolver.current = null
    resolve?.(false)
  }, [])
  React.useEffect(() => { if (!isRitOrAdmin && confirmationResolver.current) closeConfirmation(false) }, [isRitOrAdmin, closeConfirmation])


  React.useEffect(() => {
    const refresh = () => setIsRitOrAdmin(isRitOrAdminUser())
    refresh()
    window.addEventListener('gii:userLoaded', refresh)
    return () => window.removeEventListener('gii:userLoaded', refresh)
  }, [])
  React.useEffect(() => { if (!msg || !msg.ok) return; const t = window.setTimeout(() => setMsg(null), 7000); return () => window.clearTimeout(t) }, [msg])

  const load = React.useCallback(async () => {
    if (!importUrl) { setRows([]); return }
    setLoading(true)
    try {
      const rr = await queryRows(importUrl, '1=1', 'anno_prezzario DESC, OBJECTID DESC')
      setRows(rr as any)
      try{window.dispatchEvent(new CustomEvent('gii:prezzari-updated'))}catch{}
    } catch (e: any) {
      setMsg({ text: 'Errore caricamento: ' + (e?.message ?? e), ok: false })
    }
    setLoading(false)
  }, [importUrl])

  React.useEffect(() => { void load() }, [load])

  const applyFileDefaults = React.useCallback(async (selected: File | null) => {
    const seq = ++readSequence.current
    setFile(selected)
    setParsed(null)
    setDescrizione('')
    setMsg(null)
    setReading(!!selected)
    if (!selected) return
    try {
      const result = await parsePriceFile(selected)
      if (seq !== readSequence.current) return
      if (!result.articoli.length || (result.typeCode === '1' && !result.analisi.length)) throw new Error('Prezzario vuoto o privo delle analisi richieste.')
      setParsed(result)
      setDescrizione(`Prezzario ${importTypeLabel(result.typeCode).toLowerCase()} ${result.year}`)
    } catch (e: any) {
      if (seq === readSequence.current) setMsg({ text: 'Impossibile caricare il file: ' + (e?.message ?? e), ok: false })
    } finally {
      if (seq === readSequence.current) setReading(false)
    }
  }, [])

  const openFileDialog = React.useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const clearSelectedFile = React.useCallback(() => {
    ++readSequence.current
    setFile(null)
    setParsed(null)
    setReading(false)
    setDescrizione('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }, [])

  const onImport = async () => {
    if (!importUrl) { setMsg({ text: 'Configura l\'URL della tabella dei caricamenti dei prezzari.', ok: false }); return }
    if (saving || reading || !parsed || !isRitOrAdmin) return
    const year = parsed.year
    const desc = trimText(descrizione)
    if (!file) { setMsg({ text: 'Seleziona un file da caricare.', ok: false }); return }
    if (!/\.(zip|xlsx)$/i.test(file.name)) { setMsg({ text: 'Seleziona un file ZIP/CSV o Excel (.xlsx).', ok: false }); return }
    if (!Number.isInteger(year) || year < 2000 || year > 2099) { setMsg({ text: 'Anno non valido.', ok: false }); return }
    if (!desc) { setMsg({ text: 'Indica una descrizione.', ok: false }); return }

    const { articoliUrl, analisiUrl } = urlsByType(cfg, typeCode)
    if (!articoliUrl || !analisiUrl) { setMsg({ text: `Configura gli URL delle tabelle del prezzario ${importTypeLabel(typeCode).toLowerCase()}.`, ok: false }); return }

    if (normalizeUrl(articoliUrl) === normalizeUrl(analisiUrl) || ([articoliUrl, analisiUrl].some(u => Object.values(urlsByType(cfg, typeCode === '2' ? '1' : '2')).some(v => normalizeUrl(u) === normalizeUrl(v))))) { setMsg({ text: 'Le tabelle dei due prezzari devono essere distinte.', ok: false }); return }
    let createdImportId = 0
    setMsg(null)
    setSaving(true)
    setProgress('Verifica prezzario…')
    try {
      if (!parsed.articoli.length || (typeCode === '1' && !parsed.analisi.length)) throw new Error('Prezzario vuoto o privo delle analisi richieste.')
      setProgress('Verifica lunghezza dei campi…')
      const lengthWarnings = [
        ...await textLengthWarnings(articoliUrl, parsed.articoli, 'Articoli'),
        ...await textLengthWarnings(analisiUrl, parsed.analisi, 'Analisi')
      ]
      if (lengthWarnings.length) throw new Error('Schema di destinazione non conforme. Nessun testo verrà troncato. ' + lengthWarnings.join(' '))
      const allRows = importUrl ? await queryRows(importUrl, '1=1', 'anno_prezzario DESC, OBJECTID DESC') : []
      const sameYear = (allRows as ImportRow[]).filter((r) => trimText(r.tipo_prezzario) === typeCode && num(r.anno_prezzario) === year)
      if (typeCode === '2' && sameYear.length) {
        if (sameYear.length !== 1) throw new Error('Sono presenti più registrazioni per l’annualità interna. Risolvere prima l’incoerenza.')
        const meta = sameYear[0], id = Number(meta.objectid), where = `anno_prezzario = ${year}`
        const artFields = [...EXPORT_ART_FIELDS, 'progressivo_articolo', 'objectid_import', 'anno_prezzario', ...CONTRACT_FIELDS, ...INTERNAL_EXTRA_FIELDS]
        const anaFields = [...EXPORT_ANA_FIELDS, 'categoria', 'note', 'objectid_import', 'anno_prezzario']
        const existing = await readExportRows(articoliUrl, where, artFields, 'Articoli esistenti', () => {})
        const initialPlan=planInternalImport(existing,parsed,true)
        const {byCode,duplicates:duplicate}=initialPlan
        let choice: PriceChoice = true
        if (duplicate.length) {
          choice = await requestConfirmation({ title:'Voci duplicate', message:`Il file contiene ${parsed.articoli.length} articoli, di cui ${duplicate.length} già presenti e ${parsed.articoli.length-duplicate.length} nuovi.\n\nSostituisci: aggiorna le voci duplicate e le relative analisi. Mantieni: esclude dal caricamento le voci duplicate e le relative analisi. Le altre voci rimangono inalterate.\n\n${duplicate.map(a => { const old = byCode.get(a.codice_articolo.toUpperCase()); return `${a.codice_articolo} — ${a.descrizione}\nEsistente: € ${old.prezzo} | File: € ${a.prezzo}` }).join('\n\n')}`, action:'Sostituisci voci esistenti', alternate:'Mantieni voci esistenti' })
          if (choice === false) return
        }
        const {accepted,replacementCodes,analyses}=planInternalImport(existing,parsed,choice)
        if (!accepted.length) { setMsg({ text:'Nessuna nuova voce da caricare. Le voci esistenti sono state mantenute.',ok:true }); clearSelectedFile(); return }
        const allAnalyses = await readExportRows(analisiUrl, '1=1', anaFields, 'Analisi esistenti', () => {})
        const oldAnalyses = allAnalyses.filter(a=>replacementCodes.has(a.codice_articolo_parent))
        validateCombinedAnalysisGraph([...allAnalyses.filter(a=>!replacementCodes.has(a.codice_articolo_parent)),...analyses])
        const oldArticles = [...replacementCodes].map(code=>byCode.get(code.toUpperCase()))
        const beforeArt = new Set(await queryAllObjectIds(articoliUrl,where)), beforeAna = new Set(await queryAllObjectIds(analisiUrl,where))
        const artOid = String((await getLayer(articoliUrl)).objectIdField || 'OBJECTID'), anaOid = String((await getLayer(analisiUrl)).objectIdField || 'OBJECTID')
        const attrs = (a:any) => ({...a, anno_prezzario:year,objectid_import:id})
        const strip = (a:any, oid:string) => Object.fromEntries(Object.entries(a).filter(([k])=>k!==oid))
        const addedArt:number[]=[],addedAna:number[]=[]
        let oldDeleted = false, committed = false
        if(beforeArt.size!==existing.length || existing.some(a=>!beforeArt.has(Number(a[artOid]))) || beforeAna.size!==allAnalyses.filter(a=>Number(a.anno_prezzario)===year).length)throw new Error('Dati cambiati durante la verifica. Ripetere il caricamento.')
        try {
          setProgress('Accodamento nuove voci…')
          await addTracked(articoliUrl, accepted.filter(a=>!replacementCodes.has(a.codice_articolo)).map(attrs),addedArt,'Articoli', (d,t)=>setProgress(`Accodamento articoli ${d}/${t}…`))
          await updateRows(articoliUrl, accepted.filter(a=>replacementCodes.has(a.codice_articolo)).map(a=>({...attrs(a),[artOid]:byCode.get(a.codice_articolo.toUpperCase())[artOid]})))
          await addTracked(analisiUrl, analyses.map(attrs),addedAna,'Analisi', (d,t)=>setProgress(`Caricamento analisi ${d}/${t}…`))
          oldDeleted = true
          await deleteObjectIds(analisiUrl,oldAnalyses.map(a=>Number(a[anaOid])))
          const counts = await Promise.all([queryAllObjectIds(articoliUrl,where),queryAllObjectIds(analisiUrl,where)])
          if (counts[0].length !== beforeArt.size + accepted.length - replacementCodes.size || counts[1].length !== beforeAna.size + analyses.length - oldAnalyses.length) throw new Error('Conteggi finali non conformi.')
          await updateRows(importUrl,[{OBJECTID:id,descrizione_import:desc,file_origine:file.name,file_articoli:parsed.artFile,file_analisi:parsed.anaFile,data_import:Date.now(),articoli_importati:counts[0].length,analisi_importate:counts[1].length}])
          committed = true
          if (activateAfterImport) await setOnlyOneActiveForType(importUrl,allRows as ImportRow[],typeCode,id)
          await load(); clearSelectedFile()
          setMsg({text:`Caricamento completato: ${accepted.length-replacementCodes.size} nuove voci, ${replacementCodes.size} sostituite, ${duplicate.length-replacementCodes.size} mantenute. Totale: ${counts[0].length} articoli e ${counts[1].length} righe di analisi.`,ok:true})
        } catch(e:any) {
          if (committed) throw new Error('Voci caricate; errore nella fase finale: '+(e?.message ?? e))
          try {
            // Non cancellare record eventualmente inseriti da altri utenti.
            await deleteObjectIds(analisiUrl,addedAna)
            await deleteObjectIds(articoliUrl,addedArt)
            await updateRows(articoliUrl,oldArticles)
            if (oldDeleted) { const still = new Set(await queryAllObjectIds(analisiUrl,where)); await addTracked(analisiUrl,oldAnalyses.filter(a=>!still.has(Number(a[anaOid]))).map(a=>strip(a,anaOid)),[],'Ripristino analisi') }
            const restored = await Promise.all([queryAllObjectIds(articoliUrl,where),queryAllObjectIds(analisiUrl,where)])
            if(restored[0].length!==beforeArt.size || restored[1].length!==beforeAna.size)throw new Error('Conteggi di ripristino non conformi: verificare eventuali scritture prive di risposta dal servizio.')
          } catch(restore:any) { throw new Error(`Caricamento non riuscito; ripristino incompleto: ${restore?.message ?? restore}. Errore originale: ${e?.message ?? e}`) }
          throw e
        }
        return
      }
      if (sameYear.length) {
        if (!await requestConfirmation({
          title: 'Conferma sostituzione',
          message: `Esiste già un prezzario ${importTypeLabel(typeCode).toLowerCase()} per l'anno ${year}. Sostituirlo?\n\nLa versione precedente sarà eliminata dopo il completamento del nuovo caricamento.`,
          action: 'Sostituisci'
        })) return
      }

      if (typeCode === '2' && (await queryAllObjectIds(articoliUrl, `anno_prezzario = ${year}`)).length) throw new Error('Esistono voci interne senza registrazione annuale. Verificare i dati prima del caricamento.')
      if(typeCode==='2'){const rows=await readExportRows(analisiUrl,'1=1',['codice_articolo_parent','codice_elemento'],'Controllo analisi',()=>{});validateCombinedAnalysisGraph([...rows,...parsed.analisi])}
      setProgress('Registrazione prezzario…')
      createdImportId = await addFeatureAndReturnObjectId(importUrl, {
        tipo_prezzario: typeCode,
        anno_prezzario: String(year),
        descrizione_import: desc,
        file_origine: String(file.name || ''),
        file_articoli: parsed.artFile,
        file_analisi: parsed.anaFile,
        data_import: Date.now(),
        utente_import: String((window as any).__giiUserRole?.username || (window as any).__giiUserRole?.utente || ''),
        articoli_importati: String(parsed.articoli.length),
        analisi_importate: String(parsed.analisi.length),
        attivo: '0',
        note: `Caricato dal widget il ${new Date().toLocaleString('it-IT')}`
      })

      setProgress(`Caricamento articoli 0/${parsed.articoli.length}…`)
      await addInChunks(articoliUrl, parsed.articoli.map((r) => ({ ...r, objectid_import: createdImportId, anno_prezzario: String(year) })), 'Articolo prezzario', (done, total) => setProgress(`Caricamento articoli ${done}/${total}…`))

      setProgress(`Caricamento analisi 0/${parsed.analisi.length}…`)
      await addInChunks(analisiUrl, parsed.analisi.map((r) => ({ ...r, objectid_import: createdImportId, anno_prezzario: String(year) })), 'Analisi prezzario', (done, total) => setProgress(`Caricamento analisi ${done}/${total}…`), 100)

      const [artIds, anaIds] = await Promise.all([queryAllObjectIds(articoliUrl, `objectid_import = ${createdImportId}`), queryAllObjectIds(analisiUrl, `objectid_import = ${createdImportId}`)])
      if (artIds.length !== parsed.articoli.length || anaIds.length !== parsed.analisi.length) throw new Error(`Numero di record salvati non conforme: ${artIds.length} articoli, ${anaIds.length} analisi.`)
      const refreshed = await queryRows(importUrl, '1=1', 'anno_prezzario DESC, OBJECTID DESC') as ImportRow[]
      if (activateAfterImport) await setOnlyOneActiveForType(importUrl, refreshed, typeCode, createdImportId)
      // Non cancellare l'import precedente prima del completamento di quello nuovo.
      // Dopo il completamento, un errore di pulizia non deve eliminare il nuovo import.
      createdImportId = 0
      let cleanupWarning = ''
      if (sameYear.length) {
        setProgress('Eliminazione versione precedente…')
        try {
          for (const row of sameYear) await cleanupImportRow(importUrl, row, cfg)
        } catch (e: any) { cleanupWarning = ' Attenzione: eliminazione della versione precedente non completata: ' + (e?.message ?? e) }
      }
      await load()
      setMsg({ text: `Caricamento completato: ${parsed.articoli.length} articoli e ${parsed.analisi.length} righe di analisi.${cleanupWarning}`, ok: !cleanupWarning })
      clearSelectedFile()
      setProgress('')
    } catch (e: any) {
      try {
        if (createdImportId) {
          const row = { objectid: createdImportId, tipo_prezzario: typeCode } as ImportRow
          await cleanupImportRow(importUrl, row, cfg)
        }
      } catch (cleanupError: any) {
        setMsg({ text: 'Errore durante il caricamento: ' + (e?.message ?? e) + '. Pulizia dei dati del caricamento incompleta: ' + (cleanupError?.message ?? cleanupError), ok: false })
        return
      }
      setMsg({ text: 'Errore durante il caricamento: ' + (e?.message ?? e), ok: false })
    } finally {
      setSaving(false)
      setProgress('')
    }
  }

  const onExport = async (r: ImportRow, format: 'zip' | 'xlsx') => {
    setExportRow(null)
    if (saving || !isRitOrAdmin) return
    const type = trimText(r.tipo_prezzario), year = Number(r.anno_prezzario), id = Number(r.objectid)
    if (!['1', '2'].includes(type) || !Number.isInteger(year) || year < 2000 || year > 2099 || !Number.isSafeInteger(id) || id <= 0) { setMsg({ text: 'Prezzario non valido per l’esportazione.', ok: false }); return }
    const { articoliUrl, analisiUrl } = urlsByType(cfg, type)
    if (!articoliUrl || !analisiUrl || normalizeUrl(articoliUrl) === normalizeUrl(analisiUrl)) { setMsg({ text: 'Configura le tabelle del prezzario da esportare.', ok: false }); return }
    setSaving(true); setMsg(null)
    const where = `anno_prezzario = ${year}`
    try {
      setProgress('Esportazione: lettura articoli…')
      const art = await readExportRows(articoliUrl, where, [...EXPORT_ART_FIELDS, ...(type === '2' ? [...CONTRACT_FIELDS,...INTERNAL_EXTRA_FIELDS] : [])], 'Articoli', (done, total) => setProgress(`Esportazione articoli ${done}/${total}…`))
      const ana = await readExportRows(analisiUrl, where, [...EXPORT_ANA_FIELDS,...(type === '2' ? ['categoria','note'] : [])], 'Analisi', (done, total) => setProgress(`Esportazione analisi ${done}/${total}…`))
      if (!art.length) throw new Error('Nessun articolo associato al prezzario selezionato.')
      if(new Set(art.map(a=>String(a.codice_articolo).toUpperCase())).size!==art.length)throw new Error('Sono presenti codici duplicati nell’annualità. Verificare i dati prima dell’esportazione.')
      setProgress('Esportazione: creazione file…')
      const blob = format === 'xlsx' ? buildPriceXlsx(year, type, art, ana) : buildExportZip(year, art, ana, type)
      const name = `Prezzario_${type === '2' ? 'interno_CBSM' : 'regionale'}_${year}.${format}`
      // Controllo di reimportabilità col parser effettivo, prima di scaricare.
      // Se il listino è stato modificato o contiene riferimenti storici non validi,
      // consentire comunque di salvare la copia, indicando che richiede verifica.
      let warning = ''
      try {
        const parsed = await parsePriceFile(new File([blob], name), year, type)
        if (parsed.articoli.length !== art.length || parsed.analisi.length !== ana.length) throw new Error('Conteggi non coincidenti.')
        if (type === '2') {
          const byCode = new Map(parsed.articoli.map(a => [a.codice_articolo, a]))
          for (const a of art) {
            const restored = byCode.get(a.codice_articolo)
            if (!restored || exportContract(a, type).map(String).join('\u0000') !== exportContract(restored, type).map(String).join('\u0000')) throw new Error(`Riferimenti contrattuali non coincidenti: ${a.codice_articolo}.`)
          }
        }
      } catch (e: any) { warning = ' Attenzione: il controllo di ricaricamento ha rilevato: ' + (e?.message ?? e) }
      if (art.length !== num(r.articoli_importati) || ana.length !== num(r.analisi_importate)) warning += ' I conteggi attuali differiscono da quelli registrati al caricamento.'
      downloadExportZip(blob, name)
      setMsg({ text: `File ${format.toUpperCase()} generato: ${art.length} articoli e ${ana.length} righe di analisi.${warning}`, ok: !warning })
    } catch (e: any) {
      setMsg({ text: 'Errore esportazione: ' + (e?.message ?? e), ok: false })
    } finally { setSaving(false); setProgress('') }
  }

  const onToggleActive = async (r: ImportRow) => {
    if (!importUrl) return
    setSaving(true)
    try {
      const allRows = await queryRows(importUrl, '1=1', 'anno_prezzario DESC, OBJECTID DESC') as ImportRow[]
      const oidField = String((await getLayer(importUrl))?.objectIdField || 'OBJECTID')
      if (boolLike(r.attivo)) {
        await updateRows(importUrl, [{ [oidField]: r.objectid, attivo: '0',stato_import:'2' }])
        setMsg({ text: `Prezzario ${importTypeLabel(r.tipo_prezzario).toLowerCase()} ${num(r.anno_prezzario)} disattivato.`, ok: true })
      } else {
        await setOnlyOneActiveForType(importUrl, allRows, trimText(r.tipo_prezzario), r.objectid)
        setMsg({ text: `Prezzario ${importTypeLabel(r.tipo_prezzario).toLowerCase()} ${num(r.anno_prezzario)} attivato.`, ok: true })
      }
      await load()
    } catch (e: any) {
      setMsg({ text: 'Errore: ' + (e?.message ?? e), ok: false })
    }
    setSaving(false)
  }

  const onDelete = async (r: ImportRow) => {
    if (boolLike(r.attivo)) { setMsg({ text: 'Disattiva prima il prezzario attivo, poi eliminalo.', ok: false }); return }
    if (saving || !isRitOrAdmin || confirmationResolver.current) return
    setSaving(true)
    try {
      if (!await requestConfirmation({
        title: 'Conferma eliminazione',
        message: `Eliminare il prezzario ${importTypeLabel(r.tipo_prezzario).toLowerCase()} ${num(r.anno_prezzario)} e tutti i record collegati?\n\nL’operazione non può essere annullata.`,
        action: 'Elimina'
      })) return
      setProgress('Eliminazione record collegati…')
      const type = trimText(r.tipo_prezzario), year = Number(r.anno_prezzario)
      if (!Number.isInteger(year) || year < 2000 || year > 2099) throw new Error('Annualità non valida.')
      const {articoliUrl,analisiUrl} = urlsByType(cfg,type)
      const registrations = (await queryRows(importUrl, `anno_prezzario = ${year} AND tipo_prezzario = '${type}'`)) as ImportRow[]
      if (registrations.some(x=>boolLike(x.attivo))) throw new Error('Disattivare prima il prezzario.')
      const analisi = await deleteWhere(analisiUrl, `anno_prezzario = ${year}`)
      const articoli = await deleteWhere(articoliUrl, `anno_prezzario = ${year}`)
      await deleteObjectIds(importUrl,registrations.map(x=>Number(x.objectid)))
      const deleted = {articoli,analisi,meta:registrations.length}
      await load()
      setMsg({ text: `Prezzario eliminato. Rimossi: ${deleted.articoli} articoli, ${deleted.analisi} analisi, ${deleted.meta} record di registrazione.`, ok: true })
    } catch (e: any) {
      setMsg({ text: 'Errore: ' + (e?.message ?? e), ok: false })
    } finally {
      setSaving(false)
      setProgress('')
    }
  }

  if (!isRitOrAdmin) return <div style={{ padding: 12, color: '#7a1c1c', background: '#fce4e4', border: '1px solid #f5b8b8', borderRadius: 6 }}>Funzione riservata al Responsabile dell’istruttoria tecnica o all’Amministratore.</div>

  return (
    <Fragment>
      <style>{styles}</style>
      {confirmation && <PriceConfirmationPopup confirmation={confirmation} onClose={closeConfirmation} id={`gpw-confirm-${props.id}`} />}
      <div className='gpw' style={{ '--gpw-toolbar-label-color': toolbarLabelColor, '--gpw-toolbar-label-font-size': `${toolbarLabelFontSize}px`, '--gpw-section-title-color': sectionTitleColor, '--gpw-section-title-font-size': `${sectionTitleFontSize}px`, '--gpw-detail-card-background': detailCardBackgroundColor, '--gpw-records-card-background': recordsCardBackgroundColor } as React.CSSProperties}>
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
        {(!importUrl || (!!parsed && (!urlsByType(cfg, typeCode).articoliUrl || !urlsByType(cfg, typeCode).analisiUrl))) ? <div className='gpw-msg gpw-msg-err'>Configura la tabella dei caricamenti e le due tabelle del prezzario selezionato nelle impostazioni del widget.</div> : null}
        {msg && <div className={`gpw-msg ${msg.ok ? 'gpw-msg-ok' : 'gpw-msg-err'}`}>{msg.text}</div>}

        <div className='gpw-card'>
          <div className='gpw-grid'>
            <div className='gpw-field'>
              <div className='gpw-label'>File prezzario</div>
              <div className='gpw-file-row'>
                <button type='button' className='gpw-file-picker-btn' disabled={saving} onClick={openFileDialog}>Scegli file</button>
                <div className={`gpw-file-display ${file ? '' : 'gpw-file-display-empty'}`} title={file?.name || 'Nessun file selezionato'}>
                  <span className='gpw-file-name'>{file?.name || 'Nessun file selezionato'}</span>
                  {file ? <button type='button' className='gpw-file-clear' disabled={saving} aria-label='Rimuovi file selezionato' onClick={() => { clearSelectedFile(); setMsg(null) }}>×</button> : null}
                </div>
                <input ref={fileInputRef} className='gpw-file-native' type='file' accept='.zip,.xlsx' disabled={saving} onChange={(e) => void applyFileDefaults(((e.target as HTMLInputElement).files || [])[0] || null)} />
              </div>
            </div>
            <div className='gpw-field'>
              <div className='gpw-label'>Tipo prezzario</div>
              <input className='gpw-input gpw-detected' readOnly value={parsed ? importTypeLabel(typeCode) : ''} placeholder='Rilevato dal file' />
            </div>
            <div className='gpw-field'>
              <div className='gpw-label'>Anno</div>
              <input className='gpw-input gpw-detected' readOnly value={anno} placeholder='—' />
            </div>
            <div className='gpw-field'>
              <div className='gpw-label'>Descrizione prezzario</div>
              <input className='gpw-input' disabled={saving || !parsed} value={descrizione} onChange={(e) => setDescrizione(e.target.value)} />
            </div>
          </div>

          <div className='gpw-load-actions' data-layout-revision='168'>
            <button type='button' className='gpw-file-picker-btn' disabled={saving || reading || !parsed || !file} onClick={onImport} title={saving ? 'Caricamento in corso…' : 'Carica prezzario'} aria-label={saving ? 'Caricamento in corso…' : 'Carica prezzario'}>
              <TransferActionIcon name='upload' size={16} /> {saving ? 'Caricamento in corso…' : 'Carica prezzario'}
            </button>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600, color: '#374151', margin: 0 }}>
              <GiiActiveToggle checked={activateAfterImport} onChange={setActivateAfterImport} ariaLabel="Attiva dopo il caricamento" />
              <span>Attiva dopo il caricamento</span>
            </label>
            {reading ? <div role='status' className='gpw-load-status'>Lettura e verifica del file…</div> : null}
            {parsed ? <div role='status' className='gpw-load-status'>{parsed.articoli.length.toLocaleString('it-IT')} articoli · {parsed.analisi.length.toLocaleString('it-IT')} righe di analisi{rows.some(r => trimText(r.tipo_prezzario) === typeCode && num(r.anno_prezzario) === parsed.year) ? ' · Prezzario già presente: sostituzione da confermare.' : ''}</div> : null}
          </div>
          {progress ? <div style={{ marginTop: 8, fontSize: sectionTitleFontSize, color: sectionTitleColor, fontWeight: 700 }}>{progress}</div> : null}
          <div style={{ marginTop: 10, padding: '8px 10px', background: '#fff8e1', border: '1px solid #f3d48b', borderRadius: 4, color: '#6b4e00', fontSize: 12, lineHeight: 1.5 }}>
            Selezionare il file ZIP del prezzario regionale dei lavori pubblici in formato CSV, scaricato dal sito istituzionale della Regione Sardegna, oppure il file Excel del prezzario interno predisposto con l’apposito modello. Sono accettati anche i file ZIP/CSV e XLSX esportati dal GII. Tipo e anno sono rilevati automaticamente.
          </div>
          <div className='gpw-template-section'>
            <button type='button' className='gpw-file-picker-btn' disabled={saving} onClick={() => setTemplateOpen(v => !v)}><TransferActionIcon name='download' size={16} /> Scarica modello prezzario interno</button>
            {templateOpen ? <div role='group' aria-label='Modello prezzario interno' className='gpw-template-row'>
              <label className='gpw-field'><span className='gpw-label'>Anno del modello</span><input className='gpw-input' type='number' min={2000} max={2099} step={1} value={templateYear} disabled={saving} onChange={e => setTemplateYear(e.target.value)} /></label>
              <div className='gpw-template-actions'>
              <button type='button' className='gpw-file-picker-btn' disabled={saving} onClick={() => {
                const year = Number(templateYear)
                if (!Number.isInteger(year) || year < 2000 || year > 2099) { setMsg({ text: 'Indica un anno valido per scaricare il modello.', ok: false }); return }
                try { downloadInternalTemplate(year); setTemplateOpen(false) } catch (e: any) { setMsg({ text: 'Errore generazione modello: ' + (e?.message ?? e), ok: false }) }
              }}><TransferActionIcon name='download' size={16} /> Scarica Excel</button>
              <button type='button' className='gpw-file-picker-btn' onClick={() => setTemplateOpen(false)}>Annulla</button>
              </div>
            </div> : null}
          </div>
        </div>

        {exportRow ? <div role='dialog' aria-label='Esporta prezzario' className='gpw-card' style={{ marginBottom: 10 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>Esporta prezzario {importTypeLabel(exportRow.tipo_prezzario).toLowerCase()} {num(exportRow.anno_prezzario)}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button type='button' className='gpw-file-picker-btn' disabled={saving} onClick={() => void onExport(exportRow, 'xlsx')}><TransferActionIcon name='download' size={16} /> Excel (.xlsx)</button>
            <button type='button' className='gpw-file-picker-btn' disabled={saving} onClick={() => void onExport(exportRow, 'zip')}><TransferActionIcon name='download' size={16} /> ZIP (CSV)</button>
            <button type='button' className='gpw-file-picker-btn' onClick={() => setExportRow(null)}>Annulla</button>
          </div>
        </div> : null}

        <div className='gpw-table-wrap'>
          <table className='gpw-table'>
            <thead><tr><th>Anno</th><th>Tipo</th><th>Descrizione</th><th>Stato</th><th>File</th><th>Articoli</th><th>Analisi</th><th>Caricato il</th><th>Azioni</th></tr></thead>
            <tbody>
              {rows.length === 0 ? <tr><td colSpan={9} style={{ padding: 16, textAlign: 'center', color: '#6b7280' }}>{loading ? 'Caricamento…' : 'Nessun prezzario caricato.'}</td></tr> : rows.map((r) => (
                <tr key={r.objectid} className={selectedRowId === r.objectid ? 'gpw-row-sel' : ''} onClick={() => setSelectedRowId(r.objectid)}>
                  <td>{num(r.anno_prezzario) || ''}</td>
                  <td>{importTypeLabel(r.tipo_prezzario)}</td>
                  <td>{r.descrizione_import || ''}</td>
                  <td>{boolLike(r.attivo) ? 'Attivo' : 'Disattivato'}</td>
                  <td>{r.file_origine || ''}</td>
                  <td>{num(r.articoli_importati) || 0}</td>
                  <td>{num(r.analisi_importate) || 0}</td>
                  <td>{toDateLabel(r.data_import)}</td>
                  <td>
                    <div className='gpw-btns-inline'>
                      <GiiActiveToggle
                        checked={boolLike(r.attivo)}
                        disabled={saving}
                        onChange={() => void onToggleActive(r)}
                        ariaLabel={`Stato prezzario ${importTypeLabel(r.tipo_prezzario).toLowerCase()} ${num(r.anno_prezzario)}`}
                      />
                      <button type='button' disabled={saving || loading} onClick={(event) => { event.stopPropagation(); setExportRow(r) }} title='Esporta prezzario' aria-label={`Esporta prezzario ${importTypeLabel(r.tipo_prezzario)} ${num(r.anno_prezzario)}`} style={recordActionStyle('#1F4E79', saving || loading)}><TransferActionIcon name='download' /></button>
                      <RecordDeleteButton disabled={saving} onClick={() => void onDelete(r)} title='Elimina prezzario' ariaLabel='Elimina prezzario' />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Fragment>
  )
}
