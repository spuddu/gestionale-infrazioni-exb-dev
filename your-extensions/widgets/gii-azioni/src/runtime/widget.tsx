/** @jsx jsx */
/** @jsxFrag React.Fragment */
import { React, jsx, type AllWidgetProps, DataSourceComponent, DataSourceManager, UrlManager, getAppStore } from 'jimu-core'
import { Button } from 'jimu-ui'
import { GII_SUP_LAYER_URL, supportPageForMode, isGiiSupLayerUrl, readGiiSupportMode, readGiiSupportRole, giiLogReadUrl, readGiiConsultationRole } from '../../../_shared/gii-access/read-only'
import { createPortal } from 'react-dom'
import { computeSanzioneAutomatica } from '../../../_shared/gii-anteprime/sanzione-automatica'
import { buildVerbalePdfBlob } from '../../../_shared/gii-anteprime/documenti-amministrativi/proposta-contestazione/proposta-contestazione-data-map'
import { replacePropostaContestazionePdfAttachment } from '../../../_shared/gii-anteprime/documenti-amministrativi/proposta-contestazione/proposta-contestazione-attachment-store'
import { deleteBozzaDeterminazionePdfAttachments } from '../../../_shared/gii-anteprime/documenti-amministrativi/bozza-determinazione/bozza-determinazione-attachment-store'
import type { IMConfig } from '../config'
import { defaultConfig } from '../config'
import { attrezzaturaInstanceTipoCodePdf, loadAttrezzatureCatalogPdf } from '../../../_shared/gii-anteprime/documenti-tecnici/rapporto/rapporto-nota-spese-summary'
import { parseNorma3Codes } from '../../../_shared/gii-anteprime/req-point'
import { ensureAttivitaCorrentiJsonOnlyQueryFormat } from '../../../_shared/gii-alerts/attivita-correnti-query-format-fix'
import { getIaAssignment, hasIaAssignment, isPracticeAssignedToCurrentIa } from '../../../_shared/gii-access/ia-assignment'
import { clearGiiPracticeSelectionContext, getGiiPracticeContextStamp, isGiiPracticeContextStampCurrent, isGiiPracticePayloadCurrent, isGiiPracticeSelectionContextCurrent, stampGiiPracticePayload, type GiiPracticeContextStamp } from '../../../_shared/gii-selection/practice-context'
import { buildAdministrativeRimandoNote } from '../../../_shared/gii-workflow/administrative-rimando'
import { filterGiiAttachmentsForAdministrativeGenericSection } from '../../../_shared/gii-anteprime/allegati/gii-attachment-viewer'


const GII_LOG_EVENTI_CICLI_URL = 'https://services2.arcgis.com/vH5RykSdaAwiEGOJ/arcgis/rest/services/GII_LOG_EVENTI_CICLI/FeatureServer/0'
const GII_UTENTI_URL = 'https://services2.arcgis.com/vH5RykSdaAwiEGOJ/arcgis/rest/services/GII_VIEW_UTENTI_RO/FeatureServer/0'
const GII_ATTIVITA_CORRENTI_URL = 'https://services2.arcgis.com/vH5RykSdaAwiEGOJ/arcgis/rest/services/GII_ATTIVITA_CORRENTI/FeatureServer/0'

// ── Trasferimento di Settore delle rilevazioni del Tecnico rilevatore ───────
// L'IT segnala che il Settore non è competente indicando quello ritenuto competente;
// il CS può solo trasferire la rilevazione a quel Settore (o rimandarla all'IT).
const EVENTO_SETTORE_NON_COMPETENTE = 'ISTRUTTORIA_TRASMESSA_SETTORE_NON_COMPETENTE'
const EVENTO_TRASFERIMENTO_SETTORE = 'RILEVAZIONE_TRASFERITA_SETTORE'
// Righe della nota spese della pratica: al trasferimento vengono eliminate. Vista di scrittura,
// la stessa impostata in gii-editing-tec (nsNotaSpeseDettaglioUrlWrite): il layer madre non è
// accessibile agli utenti del GII.
const GII_NOTA_SPESE_DETTAGLIO_URL = 'https://services2.arcgis.com/vH5RykSdaAwiEGOJ/arcgis/rest/services/GII_VIEW_EB_EDIT_NOTA_SPESE_DETTAGLIO/FeatureServer/0'
// Cartografie e regole del Survey per i Settori proposti al TR: distretto in cui ricade il
// punto, reti attive e manufatti entro 2 m; per l'Area Tecnica il solo Settore DS.
const GII_RETE_IRRIGUA_URL = 'https://services2.arcgis.com/vH5RykSdaAwiEGOJ/arcgis/rest/services/Rete_irrigua_CBSM/FeatureServer/9'
const GII_MANUFATTI_URL = 'https://services2.arcgis.com/vH5RykSdaAwiEGOJ/arcgis/rest/services/Manufatti_rete_irrigua_CBSM/FeatureServer/8'
const GII_DISTRETTI_LORDI_URL = 'https://services2.arcgis.com/vH5RykSdaAwiEGOJ/arcgis/rest/services/Distretti_irrigui_lordi/FeatureServer/108'
const GII_DATI_TECNICI_BUFFER_M = 2
const SETTORI_PER_AREA: Record<string, string[]> = {
  AGR: ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7'],
  TEC: ['DS']
}
const SETTORE_NOME: Record<string, string> = {
  D1: 'Distretto 1 Quartu Sant’Elena',
  D2: 'Distretto 2 Serramanna',
  D3: 'Distretto 3 San Gavino',
  D4: 'Distretto 4 Basso Sulcis',
  D5: 'Distretto 5 Senorbì',
  D6: 'Distretto 6 Cixerri',
  D7: 'Distretto 7 San Sperate',
  DS: 'Manutenzione opere di dreno e di scolo'
}
function settoreNomeCompleto (cod: any): string {
  const c = String(cod ?? '').trim().toUpperCase()
  if (!c) return ''
  return `Settore ${SETTORE_NOME[c] || c}`
}

// ── Cache GII_utenti per risolvere utente_destinatario ──────────────────────
type UtenteCached = {
  username: string
  full_name: string
  email?: string
  area: number | null
  settore: number | null
  ruoloCod: string
  areaCod: string
  settoreCod: string
}
let _utentiCache: Map<string, UtenteCached> | null = null
let _utentiLoading = false
let _utentiCachePromise: Promise<Map<string, UtenteCached> | null> | null = null

const AREA_NUM: Record<string, number> = { AMM:1, AGR:2, TEC:3 }
const SETTORE_NUM: Record<string, number> = { CR:1, GI:2, D1:3, D2:4, D3:5, D4:6, D5:7, D6:8, DS:9, D7:10 }
const AREA_COD_FROM_NUM: Record<number, string> = { 1:'AMM', 2:'AGR', 3:'TEC' }
const SETTORE_COD_FROM_NUM: Record<number, string> = { 1:'CR', 2:'GI', 3:'D1', 4:'D2', 5:'D3', 6:'D4', 7:'D5', 8:'D6', 9:'DS', 10:'D7' }

const WORKFLOW_ROLE_CODES = new Set(['TR','IT','CS','RIT','DT','DA','ADMIN','RIA','IA'])

function normalizeRuoloCod (v: any): string {
  const s = String(v ?? '').trim().toUpperCase().replace(/[\s-]+/g, '_')
  if (!s) return ''
  return WORKFLOW_ROLE_CODES.has(s) ? s : ''
}

function canonicalWorkflowRole (roleValue: any, areaValue?: any): string {
  const role = normalizeRuoloCod(roleValue)
  const area = normalizeAreaCod(areaValue)
  if (role === 'RIA' || role === 'IA') return role
  return role
}

function normalizeAreaCod (v: any): string {
  const s = String(v ?? '').trim().toUpperCase()
  if (!s) return ''
  const n = Number(s)
  if (Number.isFinite(n) && AREA_COD_FROM_NUM[n]) return AREA_COD_FROM_NUM[n]
  if (s === 'AGRARIA' || s === 'AGRICOLA' || s === 'AGRICOLTURA') return 'AGR'
  if (s === 'TECNICA' || s === 'TECNICO') return 'TEC'
  if (s === 'AMMINISTRATIVA' || s === 'AMMINISTRAZIONE') return 'AMM'
  return AREA_NUM[s] != null ? s : s
}

function normalizeSettoreCod (v: any): string {
  const s = String(v ?? '').trim().toUpperCase().replace(/\s+/g, '')
  if (!s) return ''
  const n = Number(s)
  if (Number.isFinite(n) && SETTORE_COD_FROM_NUM[n]) return SETTORE_COD_FROM_NUM[n]
  const distretto = s.match(/DISTRETTO([1-7])/)
  if (distretto) return `D${distretto[1]}`
  if (s.includes('DRENO') || s.includes('SCOLO')) return 'DS'
  if (s.includes('CATASTO') || s.includes('RUOLI')) return 'CR'
  if (s.includes('GESTIONEIRRIGUA')) return 'GI'
  return SETTORE_NUM[s] != null ? s : s
}


function cleanPracticeCodeText (value: any): string {
  return String(value ?? '')
    .trim()
    .replace(/^rapporto\s+tecnico\s+n\.?\s*/i, '')
    .replace(/^rapporto\s+n\.?\s*/i, '')
    .replace(/^rapporto\s*/i, '')
    .replace(/^rilevazione\s+n\.?\s*/i, '')
    .replace(/^rilevazione\s*/i, '')
    .trim()
}

function isRilevazioneCodeText (value: any): boolean {
  const s = cleanPracticeCodeText(value).toUpperCase().replace(/_/g, '-').replace(/\s+/g, '-')
  return /^(TR|IT)-\d+(?:-[A-Z0-9]+)?$/.test(s) || /^\d+-(TR|IT)(?:-[A-Z0-9]+)?$/.test(s)
}

function getOfficialRapportoTecnicoNumber (data: any): string {
  const d = data || {}
  const candidates = [
    d?.numero_rapporto_tecnico, d?.Numero_rapporto_tecnico, d?.NUMERO_RAPPORTO_TECNICO,
    d?.codice_rapporto, d?.Codice_rapporto, d?.CODICE_RAPPORTO,
    d?.n_rapporto, d?.N_RAPPORTO,
    d?.numero_rapporto, d?.Numero_rapporto, d?.NUMERO_RAPPORTO,
    d?.cod_pratica, d?.Cod_pratica, d?.COD_PRATICA
  ]
  for (const c of candidates) {
    const text = cleanPracticeCodeText(c)
    if (!text || /^[-–—]+$/.test(text)) continue
    // I numeri di rilevazione non sono numeri ufficiali di rapporto tecnico.
    if (isRilevazioneCodeText(text)) continue
    if (/^R[-_\s]*\d+/i.test(text) || /^\d+\s*\/\s*\d{4}$/.test(text)) return text.replace(/\s+/g, '')
  }
  return ''
}

function buildRilevazioneNumberFromData (data: any, oid: number | null | undefined): string {
  const d = data || {}
  const rawCandidate = cleanPracticeCodeText(
    d?.numero_rilevazione ?? d?.Numero_rilevazione ?? d?.NUMERO_RILEVAZIONE ??
    d?.cod_pratica ?? d?.Cod_pratica ?? d?.COD_PRATICA ??
    d?.numero_rapporto ?? d?.Numero_rapporto ?? d?.NUMERO_RAPPORTO ??
    d?.n_rapporto ?? d?.N_RAPPORTO ?? ''
  )
  const raw = rawCandidate.toUpperCase().replace(/_/g, '-').replace(/\s+/g, '-')
  const op = d?.origine_pratica ?? d?.Origine_pratica ?? d?.ORIGINE_PRATICA
  let prefix: 'TR' | 'IT' = (op === 2 || op === '2' || String(op || '').toUpperCase() === 'IT') ? 'IT' : 'TR'
  let oidPart = oid != null && Number.isFinite(Number(oid)) ? String(Number(oid)) : ''
  let sectorPart = normalizeSettoreCod(d?.settore_cod ?? d?.Settore_cod ?? d?.SETTORE_COD ?? d?.settore ?? d?.Settore ?? d?.SETTORE ?? '')

  let m = raw.match(/^(TR|IT)-?(\d+)(?:-([A-Z0-9]+))?$/i)
  if (m) {
    prefix = m[1].toUpperCase() as 'TR' | 'IT'
    oidPart = m[2]
    if (!sectorPart && m[3]) sectorPart = normalizeSettoreCod(m[3])
  } else {
    m = raw.match(/^(\d+)-?(TR|IT)(?:-([A-Z0-9]+))?$/i)
    if (m) {
      oidPart = m[1]
      prefix = m[2].toUpperCase() as 'TR' | 'IT'
      if (!sectorPart && m[3]) sectorPart = normalizeSettoreCod(m[3])
    } else if (!oidPart && /^\d+$/.test(raw)) {
      oidPart = raw
    }
  }

  const base = oidPart || rawCandidate || '—'
  if (base === '—') return base
  // Numero di rilevazione: solo l’OID (es. 81). L’origine TR/IT non fa parte del numero.
  return base
}

function buildPracticeCodeFromData (data: any, oid: number | null | undefined): string {
  const official = getOfficialRapportoTecnicoNumber(data)
  if (official) return official
  return buildRilevazioneNumberFromData(data, oid)
}

/**
 * Cerca lo username di una persona in GII_utenti per ruolo+area(+settore).
 * Per IT usare it_assegnato_username — non questa funzione.
 */
function findDestUsername (
  cache: Map<string, UtenteCached> | null,
  roleLabel: string,
  areaLabel: string,
  settoreLabel: string
): string {
  if (!cache) return ''
  const rRaw = String(roleLabel || '').trim().toUpperCase()

  let areaCod = normalizeAreaCod(areaLabel)
  let settoreCod = normalizeSettoreCod(settoreLabel)
  const ruoloCod = canonicalWorkflowRole(rRaw, areaCod)

  if (ruoloCod === 'RIA' || ruoloCod === 'IA' || ruoloCod === 'DA') {
    areaCod = 'AMM'
    settoreCod = ''
  }

  if (!ruoloCod) return ''

  const needsSettore = (ruoloCod === 'TR' || ruoloCod === 'CS') && areaCod !== 'AMM'
  if (ruoloCod !== 'RIA' && ruoloCod !== 'IA' && ruoloCod !== 'DA' && !areaCod) return ''
  if (needsSettore && !settoreCod) return ''

  for (const [, entry] of cache) {
    const entryRuoloCod = canonicalWorkflowRole(entry.ruoloCod, entry.areaCod || entry.area)
    const entryAreaCod = normalizeAreaCod(entry.areaCod || entry.area)
    const entrySettoreCod = normalizeSettoreCod(entry.settoreCod || entry.settore)

    if (entryRuoloCod !== ruoloCod) continue
    if (areaCod && entryAreaCod !== areaCod) continue
    if (needsSettore && entrySettoreCod !== settoreCod) continue
    return String(entry.username || '').trim()
  }
  return ''
}

function findDestEmail (
  cache: Map<string, UtenteCached> | null,
  roleLabel: string,
  areaLabel: string,
  settoreLabel: string
): string {
  if (!cache) return ''
  const rRaw = String(roleLabel || '').trim().toUpperCase()

  let areaCod = normalizeAreaCod(areaLabel)
  let settoreCod = normalizeSettoreCod(settoreLabel)
  const ruoloCod = canonicalWorkflowRole(rRaw, areaCod)

  if (ruoloCod === 'RIA' || ruoloCod === 'IA' || ruoloCod === 'DA') {
    areaCod = 'AMM'
    settoreCod = ''
  }

  if (!ruoloCod) return ''

  const needsSettore = (ruoloCod === 'TR' || ruoloCod === 'CS') && areaCod !== 'AMM'
  if (ruoloCod !== 'RIA' && ruoloCod !== 'IA' && ruoloCod !== 'DA' && !areaCod) return ''
  if (needsSettore && !settoreCod) return ''

  for (const [, entry] of cache) {
    const entryRuoloCod = canonicalWorkflowRole(entry.ruoloCod, entry.areaCod || entry.area)
    const entryAreaCod = normalizeAreaCod(entry.areaCod || entry.area)
    const entrySettoreCod = normalizeSettoreCod(entry.settoreCod || entry.settore)

    if (entryRuoloCod !== ruoloCod) continue
    if (areaCod && entryAreaCod !== areaCod) continue
    if (needsSettore && entrySettoreCod !== settoreCod) continue
    return String(entry.email || '').trim()
  }
  return ''
}

function ensureUtentiCache (): Promise<Map<string, UtenteCached> | null> {
  if (_utentiCache) return Promise.resolve(_utentiCache)
  if (_utentiCachePromise) return _utentiCachePromise

  _utentiLoading = true
  _utentiCachePromise = (async () => {
    try {
      const FeatureLayer = await loadEsriModule<any>('esri/layers/FeatureLayer')
      const fl = new FeatureLayer({ url: GII_UTENTI_URL })
      if (typeof fl?.load === 'function') await fl.load()
      const res = await fl.queryFeatures({
        where: '1=1',
        outFields: ['*'],
        returnGeometry: false
      })
      const map = new Map<string, UtenteCached>()
      let assignmentIndex = 0
      for (const f of (res?.features || [])) {
        const a = f?.attributes
        if (a?.username) {
          const username = String(a.username).trim()
          const areaCod = normalizeAreaCod(a.area_cod || a.area)
          const ruoloCod = canonicalWorkflowRole(a.ruolo_cod, areaCod)
          const settoreCod = normalizeSettoreCod(a.settore_cod || a.settore)
          // Uno stesso username può avere più assegnazioni: non collassarle in cache.
          const assignmentKey = `${username.toLowerCase()}|${ruoloCod}|${areaCod}|${settoreCod}|${assignmentIndex++}`
          map.set(assignmentKey, {
            username,
            full_name: String(a.full_name || ''),
            email: String(a.email || a.e_mail || a.mail || a.pec || '').trim(),
            area: a.area ?? null,
            settore: a.settore ?? null,
            ruoloCod,
            areaCod,
            settoreCod
          })
        }
      }
      _utentiCache = map
      return map
    } catch (ex) {
      console.warn('[GII-Azioni] Errore caricamento GII_utenti cache:', ex)
      return _utentiCache
    } finally {
      _utentiLoading = false
      _utentiCachePromise = null
    }
  })()

  return _utentiCachePromise
}


type MsgKind = 'info' | 'ok' | 'err'
type Msg = { kind: MsgKind; text: string }

type SelState = {
  ds: any
  oid: number | null
  idFieldName: string
  data: any | null
  sig: string
}

function unwrapJsapiLayer (maybe: any) {
  return (maybe && (maybe.layer || maybe)) || null
}

// ─────────────────────────────────────────────────────────────────────────────
// DataSource helpers
// In ExB, an Output DataSource often exposes `belongToDataSource` as an ID string.
// We must resolve the real (root) DataSource object to reliably query/refresh.
function resolveDsObj (dsOrId: any): any {
  try {
    if (!dsOrId) return null
    if (typeof dsOrId === 'string') {
      return DataSourceManager.getInstance().getDataSource(dsOrId)
    }
    return dsOrId
  } catch {
    return (typeof dsOrId === 'string') ? null : dsOrId
  }
}

function getRootDsObj (dsOrId: any): any {
  let cur = resolveDsObj(dsOrId)
  let guard = 0
  while (cur && (cur as any).belongToDataSource && guard < 10) {
    cur = resolveDsObj((cur as any).belongToDataSource)
    guard++
  }
  return cur || resolveDsObj(dsOrId)
}

// Caricamento moduli ArcGIS JS API (AMD) senza dipendenze extra.
// Layer delle particelle catastali (lo stesso usato da gii-header e gii-editing-tec).
const GII_PARTICELLE_CATASTO_URL = 'https://services2.arcgis.com/vH5RykSdaAwiEGOJ/arcgis/rest/services/Particelle/FeatureServer/131'

function loadEsriModule<T = any> (path: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const req = (window as any).require
    if (!req) {
      reject(new Error('AMD require non disponibile'))
      return
    }
    try {
      req([path], (mod: T) => resolve(mod), (err: any) => reject(err))
    } catch (e) {
      reject(e)
    }
  })
}




type SelectedFeatureCacheEntry = {
  layerUrl: string
  oid: number
  idFieldName: string
  data: any
  ts: number
  source: 'edit' | 'list' | 'detail' | 'azioni'
}

function getSelectedFeatureCacheBucket (): Record<string, SelectedFeatureCacheEntry> {
  try {
    const w: any = window as any
    w.__giiSelectedFeatureCache = w.__giiSelectedFeatureCache || {}
    return w.__giiSelectedFeatureCache
  } catch {
    return {}
  }
}

function getSelectedFeatureCacheKey (layerUrl: string, oid: any): string {
  return `${String(layerUrl || '').trim()}::${Number(oid)}`
}

function readSelectedFeatureCache (layerUrl: string, oid: any): SelectedFeatureCacheEntry | null {
  try {
    const key = getSelectedFeatureCacheKey(layerUrl, oid)
    const bucket = getSelectedFeatureCacheBucket()
    const e: any = bucket[key]
    if (!e || !e.layerUrl || !Number.isFinite(Number(e.oid))) return null
    return e as SelectedFeatureCacheEntry
  } catch {
    return null
  }
}

function writeSelectedFeatureCache (
  layerUrl: string,
  oid: any,
  idFieldName: string,
  data: any,
  source: 'edit' | 'list' | 'detail' | 'azioni'
): SelectedFeatureCacheEntry | null {
  try {
    const oidNum = Number(oid)
    const url = String(layerUrl || '').trim()
    if (!url || !Number.isFinite(oidNum) || !data || typeof data !== 'object') return null
    const key = getSelectedFeatureCacheKey(url, oidNum)
    const bucket = getSelectedFeatureCacheBucket()
    const prev: any = bucket[key]
    const now = Date.now()
    const holdMs = 15000
    let nextData = { ...(data || {}) }
    let nextSource: 'edit' | 'list' | 'detail' | 'azioni' = source
    let nextTs = now
    if (prev && prev.source === 'edit' && source !== 'edit' && (now - Number(prev.ts || 0) < holdMs)) {
      nextData = { ...(data || {}), ...(prev.data || {}) }
      nextSource = 'edit'
      nextTs = Number(prev.ts || now)
    }
    const next: SelectedFeatureCacheEntry = {
      layerUrl: url,
      oid: oidNum,
      idFieldName: String(idFieldName || prev?.idFieldName || 'OBJECTID') || 'OBJECTID',
      data: nextData,
      ts: nextTs,
      source: nextSource
    }
    bucket[key] = next
    return next
  } catch {
    return null
  }
}

function invalidateRuntimeProxyCache (layerUrl?: string | null) {
  try {
    const url = String(layerUrl || '').trim()
    if (!url) {
      try { delete (window as any).__giiRuntimeDsProxyCache } catch {}
      return
    }
    try {
      const bucket = (window as any).__giiRuntimeDsProxyCache
      if (bucket && typeof bucket === 'object') delete bucket[url]
    } catch {}
  } catch {}
}
type RuntimeSelection = {
  oid: number | null
  layerUrl: string
  serviceUrl: string
  idFieldName: string
  viewName: string
  data?: any
  operationalRole?: string
  operationalRoleLabel?: string
}


function clearRuntimeSelection (reason = 'azioni'): void {
  try {
    sessionStorage.removeItem('GII_SELECTED_OID')
    sessionStorage.removeItem('GII_SELECTED_LAYER_URL')
    sessionStorage.removeItem('GII_SELECTED_SERVICE_URL')
    sessionStorage.removeItem('GII_SELECTED_IDFIELD')
    sessionStorage.removeItem('GII_SELECTED_VIEW_NAME')
    sessionStorage.removeItem('GII_SELECTED_OPERATIONAL_ROLE')
    sessionStorage.removeItem('GII_SELECTED_OPERATIONAL_ROLE_LABEL')
    sessionStorage.removeItem('GII_SELECTED_DATA')
    clearGiiPracticeSelectionContext()
    try { delete (window as any).__giiSelection } catch {}
    window.dispatchEvent(new CustomEvent('gii-selection-changed', { detail: null }))
    window.dispatchEvent(new CustomEvent('gii-selection-cleared', { detail: { source: reason, ts: Date.now() } }))
  } catch {}
}

function readRuntimeSelection (): RuntimeSelection | null {
  try {
    const mem = (window as any)?.__giiSelection
    if (mem && isGiiPracticePayloadCurrent(mem) && mem.layerUrl && Number.isFinite(Number(mem.oid))) {
      const oid = Number(mem.oid)
      const layerUrl = String(mem.layerUrl || '').trim()
      const idFieldName = String(mem.idFieldName || 'OBJECTID').trim() || 'OBJECTID'
      const cache = readSelectedFeatureCache(layerUrl, oid)
      return {
        oid,
        layerUrl,
        serviceUrl: String(mem.serviceUrl || '').trim(),
        idFieldName,
        viewName: String(mem.viewName || '').trim(),
        operationalRole: String(mem.operationalRole || '').trim(),
        operationalRoleLabel: String(mem.operationalRoleLabel || '').trim(),
        data: cache?.data
      }
    }

    if (!isGiiPracticeSelectionContextCurrent()) return null
    const oidRaw = sessionStorage.getItem('GII_SELECTED_OID')
    const layerUrl = String(sessionStorage.getItem('GII_SELECTED_LAYER_URL') || '').trim()
    const serviceUrl = String(sessionStorage.getItem('GII_SELECTED_SERVICE_URL') || '').trim()
    const idFieldName = String(sessionStorage.getItem('GII_SELECTED_IDFIELD') || 'OBJECTID').trim() || 'OBJECTID'
    const viewName = String(sessionStorage.getItem('GII_SELECTED_VIEW_NAME') || '').trim()
    const operationalRole = String(sessionStorage.getItem('GII_SELECTED_OPERATIONAL_ROLE') || '').trim()
    const operationalRoleLabel = String(sessionStorage.getItem('GII_SELECTED_OPERATIONAL_ROLE_LABEL') || '').trim()
    const oid = oidRaw != null ? Number(oidRaw) : NaN
    if (!layerUrl || !Number.isFinite(oid)) return null
    const cache = readSelectedFeatureCache(layerUrl, oid)
    return { oid, layerUrl, serviceUrl, idFieldName, viewName, operationalRole, operationalRoleLabel, data: cache?.data }
  } catch {
    return null
  }
}

function isRuntimeSelectionFromEditSave (sel: RuntimeSelection | null): boolean {
  try {
    if (!sel?.layerUrl || sel.oid == null || !Number.isFinite(Number(sel.oid))) return false
    const cache = readSelectedFeatureCache(sel.layerUrl, sel.oid)
    return cache?.source === 'edit'
  } catch {
    return false
  }
}

function readRuntimeSelectionForActions (): RuntimeSelection | null {
  const sel = readRuntimeSelection()
  return isRuntimeSelectionFromEditSave(sel) ? null : sel
}

function makeRuntimeRecord (attrs: any, idFieldName: string, sourceKey: string, geometry?: any): any {
  const id = String(attrs?.[idFieldName] ?? attrs?.OBJECTID ?? attrs?.objectid ?? '')
  const data = geometry ? { ...(attrs || {}), geometry } : attrs
  return {
    getData: () => data,
    getId: () => id,
    dataSource: { id: sourceKey }
  }
}

const runtimeDsProxyPromises: Record<string, Promise<any>> = {}

async function createRuntimeDsProxyFromLayerUrl (layerUrl: string, label?: string): Promise<any> {
  try {
    const cached = (window as any)?.__giiRuntimeDsProxyCache?.[layerUrl]
    if (cached) return cached
  } catch {}
  if (runtimeDsProxyPromises[layerUrl]) return runtimeDsProxyPromises[layerUrl]

  runtimeDsProxyPromises[layerUrl] = (async () => {
    const FeatureLayer = await loadEsriModule<any>('esri/layers/FeatureLayer')
    const layer = new FeatureLayer({ url: layerUrl, outFields: ['*'] })
    if (typeof layer.load === 'function') {
      try { await layer.load() } catch {}
    }
    const idFieldName = String(layer?.objectIdField || 'OBJECTID')
    const schemaFields: Record<string, any> = {}
    const fields = Array.isArray(layer?.fields) ? layer.fields : []
    for (const f of fields) {
      if (!f?.name) continue
      schemaFields[String(f.name)] = { alias: String(f.alias || f.name), type: String(f.type || '') }
    }
    const proxy = {
      id: `runtime:${layerUrl}`,
      getIdField: () => idFieldName,
      getSchema: () => ({ fields: schemaFields, idField: idFieldName }),
      getLabel: () => String(label || ''),
      getLayer: () => layer,
      getJSAPILayer: () => layer,
      getJsApiLayer: () => layer,
      layer,
      getDataSourceJson: () => ({ url: layerUrl }),
      query: async (q: any) => {
        const res = await layer.queryFeatures({
          where: q?.where || '1=1',
          outFields: (Array.isArray(q?.outFields) && q.outFields.length ? q.outFields : ['*']) as any,
          returnGeometry: !!q?.returnGeometry
        })
        return { records: (res?.features || []).map((f: any) => makeRuntimeRecord(f?.attributes || {}, idFieldName, layerUrl, f?.geometry)) }
      }
    }
    try {
      const w = window as any
      w.__giiRuntimeDsProxyCache = w.__giiRuntimeDsProxyCache || {}
      w.__giiRuntimeDsProxyCache[layerUrl] = proxy
    } catch {}
    return proxy
  })()

  try {
    return await runtimeDsProxyPromises[layerUrl]
  } catch (e) {
    try { delete runtimeDsProxyPromises[layerUrl] } catch {}
    throw e
  }
}

function pickOidFromData (data: any, idFieldName: string) {
  if (!data) return null
  if (idFieldName && data[idFieldName] != null) return data[idFieldName]
  return data.OBJECTID ?? data.ObjectId ?? data.objectid ?? data.objectId ?? null
}

function norm (v: any): string {
  return String(v ?? '').trim().toLowerCase()
}


function normKey (v: any): string {
  // lowercase + remove diacritics + replace non-alphanum with spaces
  return String(v ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
}


function isEmptyValue (v: any): boolean {
  if (v == null) return true
  if (typeof v === 'string') return v.trim() === ''
  if (Array.isArray(v)) return v.length === 0
  return false
}

function toNumOrNull (v: any, zeroIsNull: boolean = true): number | null {
  if (v == null) return null
  const s = String(v).trim()
  if (!s) return null
  const n = Number(v)
  if (!Number.isFinite(n)) return null
  if (zeroIsNull && n === 0) return null
  return n
}


function escRe (s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function hasToken (hay: string, token: string): boolean {
  const h = normKey(hay)
  const t = normKey(token)
  if (!t) return false
  const re = new RegExp(`(^| )${escRe(t)}( |$)`)
  return re.test(h)
}

function findTipoSoggettoFieldName (ds: any): string | null {
  try {
    const schema = ds?.getSchema?.()
    const fields = schema?.fields || {}
    const names = Object.keys(fields)
    if (!names.length) return null

    const directCandidates = [
      'tipo_soggetto', 'TIPO_SOGGETTO',
      'tipoSoggetto', 'TipoSoggetto',
      'tipo_sogg', 'TIPO_SOGG',
      'tipo', 'TIPO'
    ]
    for (const c of directCandidates) {
      if (c && fields[c]) return c
    }

    // Cerca per alias/label
    for (const n of names) {
      const f = fields[n]
      const alias = norm(f?.alias || f?.label || f?.title || '')
      const nn = norm(n)
      if ((nn.includes('tipo') && nn.includes('sogg')) || alias.includes('tipo soggetto') || alias.includes('tipologia soggetto')) return n
    }

    // Fallback: primo campo che contiene entrambe le parole
    const loose = names.find(n => {
      const nn = norm(n)
      return nn.includes('tipo') && nn.includes('sogg')
    })
    return loose || null
  } catch {
    return null
  }
}

function resolveCodedValueLabel (ds: any, fieldName: string, raw: any): string | null {
  try {
    const schema = ds?.getSchema?.()
    const f = schema?.fields?.[fieldName]
    const coded = f?.domain?.codedValues
    if (!coded || !Array.isArray(coded)) return null
    for (const cv of coded) {
      const code = cv?.code
      // confronto "loose" (numero/stringa)
      if (code == raw) return String(cv?.name ?? '')
      if (String(code) === String(raw)) return String(cv?.name ?? '')
    }
    return null
  } catch {
    return null
  }
}

function classifyTipoSoggettoRobusto (raw: any, labelFromDomain: any): 'PF' | 'PG' | null {
  const sLabel = norm(labelFromDomain)
  const sRaw = norm(raw)

  // Priorità: label del dominio (se presente)
  const s = sLabel || sRaw
  if (!s) return null

  if (s.includes('fisica') || s == 'pf' || s.startsWith('pf ')) return 'PF'
  if (s.includes('giurid') || s == 'pg' || s.startsWith('pg ')) return 'PG'

  // Codici numerici comuni: 1=PF, 2=PG
  if (sRaw == '1') return 'PF'
  if (sRaw == '2') return 'PG'

  return null
}


function filterAttrsToLayerFields (attrs: Record<string, any>, layer: any) {
  const fields = (layer?.fields || []) as Array<{ name: string }>
  if (!fields.length) return attrs
  // Le Data View di ExB possono esporre uno schema parziale o con casing diverso
  // rispetto al FeatureLayer reale. Risolviamo quindi i nomi contro il layer JSAPI
  // in modo case-insensitive, così i campi di routing del ruolo successivo non
  // vengono persi durante filter/applyEdits.
  const byLower = new Map<string, string>()
  fields.forEach((f: any) => {
    const name = String(f?.name || '').trim()
    if (name) byLower.set(name.toLowerCase(), name)
  })
  const out: Record<string, any> = {}
  for (const k of Object.keys(attrs)) {
    const real = byLower.get(String(k).toLowerCase())
    if (real) out[real] = attrs[k]
  }
  return out
}

async function refreshRootAndDerived (ds: any) {
  if (!ds) return
  let root = ds
  try { while (root && root.belongToDataSource) root = root.belongToDataSource } catch {}

  const list: any[] = []
  if (root) list.push(root)

  try {
    const derived = root?.getAllDerivedDataSources ? root.getAllDerivedDataSources() : []
    if (derived && derived.length) list.push(...derived)
  } catch {}

  for (const d of list) {
    try {
      const q = d.getCurrentQueryParams ? d.getCurrentQueryParams() : null
      if (d.clearSourceRecords) d.clearSourceRecords()
      if (d.addVersion) d.addVersion()
      if (d.load) {
        if (q) await d.load(q)
        else await d.load()
      }
    } catch {}
  }
}

function msgStyle (kind: MsgKind, fontSize: number): React.CSSProperties {
  const base: React.CSSProperties = { fontSize, lineHeight: 1.35, whiteSpace: 'normal' }
  if (kind === 'ok') return { ...base, color: '#1a7f37' }
  if (kind === 'err') return { ...base, color: '#b42318' }
  return { ...base, color: '#4b5563' }
}

function getUdsKey (uds: any, idx: number) {
  return String(
    uds?.dataSourceId ??
    uds?.mainDataSourceId ??
    uds?.rootDataSourceId ??
    uds?.outputDataSourceId ??
    `ds_${idx}`
  )
}

function DataSourceSelectionBridge (props: {
  widgetId: string
  uds: any
  dsKey: string
  watchFields: string[]
  queryFields: string[]
  onUpdate: (dsKey: string, state: SelState) => void
}) {
  const { widgetId, uds, dsKey, watchFields, queryFields, onUpdate } = props
  return (
    <DataSourceComponent useDataSource={uds} widgetId={widgetId}>
      {(ds: any) => (
        <SelectionWatcher
          ds={ds}
          dsKey={dsKey}
          watchFields={watchFields}
          queryFields={queryFields}
          onUpdate={onUpdate}
        />
      )}
    </DataSourceComponent>
  )
}

function SelectionWatcher (props: {
  ds: any
  dsKey: string
  watchFields: string[]
  queryFields: string[]
  onUpdate: (dsKey: string, state: SelState) => void
}): React.JSX.Element | null {
  const { ds, dsKey, watchFields, queryFields, onUpdate } = props

  React.useEffect(() => {
    try { ds?.setListenSelection?.(true) } catch {}
  }, [ds])

  // Nota ExB: se nel Builder il DS del widget è impostato su "Feature selezionata",
  // spesso i record arrivano come ds.getRecords() (output DS) e NON come getSelectedRecords().
  // Per essere robusti, usiamo prima la selezione, poi fallback ai record.
  let selected = ds?.getSelectedRecords?.() || []
  if (!selected || selected.length === 0) {
    const recs = ds?.getRecords?.() || []
    if (recs && recs.length) selected = recs
  }
  const r0 = selected.length ? selected[0] : null
  // Nota: in ExB il record selezionato può avere un subset di campi.
// Per il filtro PF/PG dobbiamo avere SEMPRE la tipologia soggetto: la ricaviamo in modo robusto dallo schema/dominio.
let data: any = r0?.getData ? r0.getData() : null

const tipoField = findTipoSoggettoFieldName(ds)
let tipoRaw: any = null
let tipoLabel: any = null
let tipoKind: any = null
try {
  if (tipoField && r0?.getFieldValue) tipoRaw = r0.getFieldValue(tipoField)
} catch {}

try {
  if (tipoField && tipoRaw != null) tipoLabel = resolveCodedValueLabel(ds, tipoField, tipoRaw)
} catch {}

tipoKind = classifyTipoSoggettoRobusto(tipoRaw, tipoLabel)

if (tipoField) {
  data = {
    ...(data || {}),
    __tipo_soggetto_field: tipoField,
    __tipo_soggetto_raw: tipoRaw,
    __tipo_soggetto_label: tipoLabel,
    __tipo_soggetto_kind: tipoKind
  }
}

  const idFieldName = ds?.getIdField ? ds.getIdField() : 'OBJECTID'
  const oidRaw = pickOidFromData(data, idFieldName)
  const oid = oidRaw != null ? Number(oidRaw) : null

  // Forza re-query quando qualche altra parte dell'app lo richiede
  // (es. dopo applyEdits sul FS madre). Event payload opzionale: { oid }.
  const [refreshTick, setRefreshTick] = React.useState(0)

  React.useEffect(() => {
    const handler = (ev: any) => {
      try {
        const targetOid = ev?.detail?.oid
        if (targetOid == null || Number(targetOid) === Number(oid)) {
          setRefreshTick(t => t + 1)
        }
      } catch {
        setRefreshTick(t => t + 1)
      }
    }
    window.addEventListener('gii-force-refresh-selection', handler as any)
    return () => window.removeEventListener('gii-force-refresh-selection', handler as any)
  }, [oid])

const [fullData, setFullData] = React.useState<any>(null)

// reset full data when selection changes
React.useEffect(() => {
  setFullData(null)
}, [ds, oid])

const querySig = Array.isArray(queryFields) ? queryFields.join('|') : ''
const watchSig = Array.isArray(watchFields) ? watchFields.join('|') : ''

// Ensure we have ALL the fields needed by the TAB configuration.
// Selected records in ExB can contain only a subset of attributes: we re-query by OID when needed.
React.useEffect(() => {
  let cancelled = false
  const load = async () => {
    if (!ds || oid == null || !Number.isFinite(oid)) return

    const qf = Array.isArray(queryFields) ? queryFields : []
    const wantsAll = qf.includes('*')

    const outFieldsBase = wantsAll
      ? ['*']
      : Array.from(new Set([
          ...qf,
          ...(Array.isArray(watchFields) ? watchFields : [])
        ])).filter(Boolean)

    const outFields = (wantsAll || outFieldsBase.length === 0) ? ['*'] : outFieldsBase
    const base = data || {}
    const needsQuery = wantsAll || outFields.some(f => {
      if (f === '*') return false
      if (!Object.prototype.hasOwnProperty.call(base, f)) return true
      // In ExB alcuni record includono la chiave ma con valore `undefined` quando il campo non è stato richiesto.
      return (base as any)[f] === undefined
    })
    if (!needsQuery) return

    try {
      const q: any = {
        where: `${idFieldName}=${Number(oid)}`,
        outFields,
        returnGeometry: false,
        pageSize: 1
      }
      // Preferisci SEMPRE il DS root (FeatureLayer DS). L'Output DS spesso non implementa query correttamente.
      const qds = getRootDsObj(ds) || ds
      const res: any = await (qds?.query ? qds.query(q) : null)

      let rec: any = null
      if (Array.isArray(res)) rec = res[0]
      else if (res && Array.isArray(res.records)) rec = res.records[0]
      else if (res && res.data && Array.isArray(res.data.records)) rec = res.data.records[0]

      const d = rec?.getData ? rec.getData() : (rec?.data || rec?.attributes || null)
      if (!cancelled && d) setFullData(d)
    } catch {}
  }
  load()
  return () => { cancelled = true }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [ds, oid, idFieldName, querySig, watchSig, refreshTick])

const mergedData: any = fullData ? { ...(data || {}), ...(fullData || {}) } : data
  const sigParts: string[] = []
  sigParts.push(String(oid ?? ''))
  for (const f of watchFields) sigParts.push(String(mergedData?.[f] ?? ''))
  const sig = sigParts.join('|')

  React.useEffect(() => {
    onUpdate(dsKey, {
      ds,
      oid: (oid != null && Number.isFinite(oid)) ? oid : null,
      idFieldName,
      data: (oid != null && Number.isFinite(oid)) ? mergedData : null,
      sig
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dsKey, ds, idFieldName, sig])

  return null
}

function DetailRow (props: { label: string; value: any; labelSize: number; valueSize: number }) {
  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: '200px 1fr', 
      gap: 12, 
      alignItems: 'baseline' 
    }}>
      <div style={{ fontSize: props.labelSize, color: '#6b7280', textAlign: 'left' }}>
        {props.label}
      </div>
      <div style={{ fontSize: props.valueSize, fontWeight: 600, wordBreak: 'break-word' }}>
        {props.value != null && props.value !== '' ? String(props.value) : '—'}
      </div>
    </div>
  )
}

/**
 * Dropdown custom zebrato:
 * - rende il menu in portal su <body> (non viene tagliato dal widget)
 * - decide automaticamente se aprire sopra o sotto
 * - applica la zebra dalle impostazioni
 */
function ZebraDropdown (props: {
  value: string
  options: string[]
  placeholder?: string
  disabled?: boolean
  onChange: (v: string) => void
  evenBg: string
  oddBg: string
  borderColor: string
  borderWidth: number
  radius: number
  fontSize: number
  // error highlight
  isError?: boolean
}) {
  const [open, setOpen] = React.useState(false)
  const [pos, setPos] = React.useState<any>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const menuRef = React.useRef<HTMLDivElement>(null)

  const safeOptions = Array.isArray(props.options) ? props.options : []
  const currentLabel = props.value ? props.value : (props.placeholder || '— seleziona —')

  const bw = Math.max(0, Number(props.borderWidth) || 0)
  const bc = props.borderColor || 'rgba(0,0,0,0.10)'
  const rowBorder = `${bw}px solid ${bc}`

  const computePos = React.useCallback(() => {
    const el = rootRef.current
    if (!el) return
    const btn = el.querySelector('button') as HTMLButtonElement | null
    const rect = (btn || el).getBoundingClientRect()

    const margin = 8
    const maxMenu = 280
    const below = window.innerHeight - rect.bottom - margin
    const above = rect.top - margin

    const openUp = below < 180 && above > below
    const maxHeightRaw = Math.min(maxMenu, Math.max(140, (openUp ? above : below) - 12))

    setPos({
      left: rect.left,
      width: rect.width,
      openUp,
      top: rect.bottom + 6,
      bottom: window.innerHeight - rect.top + 6,
      maxHeight: maxHeightRaw
    })
  }, [])

  React.useEffect(() => {
    if (!open) return
    computePos()

    const onDown = (e: any) => {
      const root = rootRef.current
      const menu = menuRef.current
      if (!root || !menu) return
      const t = e.target as any
      if (!root.contains(t) && !menu.contains(t)) setOpen(false)
    }
    const onKey = (e: any) => { if (e?.key === 'Escape') setOpen(false) }
    const onResize = () => computePos()
    const onScroll = () => computePos()

    document.addEventListener('mousedown', onDown, true)
    document.addEventListener('keydown', onKey, true)
    window.addEventListener('resize', onResize, true)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      document.removeEventListener('mousedown', onDown, true)
      document.removeEventListener('keydown', onKey, true)
      window.removeEventListener('resize', onResize, true)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [open, computePos])

  const menu = open && !props.disabled && pos
    ? createPortal(
      <div
        ref={menuRef}
        style={{
          position: 'fixed',
          left: pos.left,
          width: pos.width,
          top: pos.openUp ? 'auto' : pos.top,
          bottom: pos.openUp ? pos.bottom : 'auto',
          // Il menu è renderizzato su document.body: deve stare sopra al popup globale
          // di conferma, che usa z-index molto alti per bloccare l'interfaccia.
          zIndex: 2147483647,
          border: rowBorder,
          borderRadius: Math.max(0, Number(props.radius) || 0),
          overflow: 'hidden',
          boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
          background: '#ffffff',
          maxHeight: pos.maxHeight,
          overflowY: 'auto'
        }}
      >
        <div
          onClick={() => { props.onChange(''); setOpen(false) }}
          style={{
            padding: '8px 10px',
            cursor: 'pointer',
            fontSize: props.fontSize,
            backgroundColor: props.evenBg || '#ffffff',
            borderBottom: rowBorder,
            opacity: 0.9
          }}
          title='Svuota selezione'
        >
          — seleziona —
        </div>

        {safeOptions.map((opt: string, idx: number) => {
          const isEven = idx % 2 === 0
          const bg = isEven ? (props.evenBg || '#f6f7f9') : (props.oddBg || '#ffffff')
          const isSel = String(opt) === String(props.value || '')
          return (
            <div
              key={`${opt}-${idx}`}
              onClick={() => { props.onChange(String(opt)); setOpen(false) }}
              style={{
                padding: '8px 10px',
                cursor: 'pointer',
                fontSize: props.fontSize,
                backgroundColor: bg,
                borderBottom: (idx === safeOptions.length - 1) ? 'none' : rowBorder,
                fontWeight: isSel ? 700 : 400
              }}
            >
              {String(opt)}
            </div>
          )
        })}
      </div>,
      document.body
    )
    : null

  const border = props.isError ? '1px solid #b42318' : '1px solid rgba(0,0,0,0.20)'

  return (
    <div ref={rootRef} style={{ position: 'relative', width: '100%' }}>
      <button
        type='button'
        disabled={!!props.disabled}
        onClick={() => {
          if (props.disabled) return
          setOpen(v => {
            const next = !v
            if (next) computePos()
            return next
          })
        }}
        style={{
          width: '100%',
          padding: '8px 10px',
          borderRadius: 8,
          border,
          background: props.disabled ? '#f3f4f6' : '#ffffff',
          color: props.disabled ? '#9ca3af' : '#111827',
          cursor: props.disabled ? 'not-allowed' : 'pointer',
          textAlign: 'left',
          display: 'flex',
          alignItems: 'center',
          gap: 10
        }}
      >
        <span style={{ flex: 1, fontSize: props.fontSize }}>{currentLabel}</span>
        <span style={{ fontSize: props.fontSize, opacity: 0.75 }}>▾</span>
      </button>
      {menu}
    </div>
  )
}

// domini (numeri come da tua nota)
const PRESA_DA_PRENDERE = 1

// ─────────────────────────── OVERLAY EDITING INLINE ──────────────────────────
// Versione semplificata dell'overlay di editing che vive dentro il widget Azioni.
// Per la versione completa (con mappa e tutte le tab) usare il widget gii-editing-tec
// sulla pagina dedicata.

function filterAttrsForLayer(attrs: Record<string, any>, layer: any): Record<string, any> {
  const fields = (layer?.fields || []) as Array<{ name: string }>
  if (!fields.length) return attrs
  const allow = new Set(fields.map((f: any) => String(f.name)))
  const out: Record<string, any> = {}
  for (const k of Object.keys(attrs)) {
    if (allow.has(k)) out[k] = attrs[k]
  }
  return out
}

async function resolveLayerForEdit(ds: any): Promise<any | null> {
  if (!ds) return null
  try {
    const raw = (ds as any)?.getLayer?.() || (ds as any)?.getJSAPILayer?.() || (ds as any)?.getJsApiLayer?.() || (ds as any)?.layer || null
    const resolved = await Promise.resolve(raw)
    const layer = (resolved && (resolved.layer || resolved)) || null
    if (layer && typeof layer.applyEdits === 'function') return layer
  } catch { }
  try {
    const dm = DataSourceManager.getInstance()
    const cds = ds?.id ? dm.getDataSource(ds.id) : null
    if (cds) {
      const raw = (cds as any)?.getLayer?.() || (cds as any)?.layer || null
      const resolved = await Promise.resolve(raw)
      const layer = (resolved && (resolved.layer || resolved)) || null
      if (layer && typeof layer.applyEdits === 'function') return layer
    }
  } catch { }
  return null
}

async function refreshDs(ds: any): Promise<void> {
  if (!ds) return
  let root = ds
  try { while (root?.belongToDataSource) root = root.belongToDataSource } catch { }
  const list: any[] = root ? [root] : []
  try {
    const derived = root?.getAllDerivedDataSources?.() || []
    if (derived?.length) list.push(...derived)
  } catch { }
  for (const d of list) {
    try {
      const q = d.getCurrentQueryParams?.() || null
      if (d.clearSourceRecords) d.clearSourceRecords()
      if (d.addVersion) d.addVersion()
      if (d.load) { if (q) await d.load(q); else await d.load() }
    } catch { }
  }
}

function InlineEditOverlay(props: {
  oid: number
  data: any
  ds: any
  idFieldName: string
  cfg: any   // editConfig
  ui: any
  onClose: (saved: boolean) => void
}) {
  const { oid, data, ds, idFieldName, cfg, ui, onClose } = props

  // Alias e schema dal DS (caricati una volta sola)
  const [aliasMap, setAliasMap] = React.useState<Record<string, string>>({})
  const [layerFields, setLayerFields] = React.useState<Array<{ name: string; type: string; domain?: any }>>([])
  const [aliasReady, setAliasReady] = React.useState(false)

  React.useEffect(() => {
    let cancelled = false
    const load = async () => {
      // Schema dal DS
      try {
        const schema = ds?.getSchema?.()
        const fobj = schema?.fields || {}
        const am: Record<string, string> = {}
        for (const name of Object.keys(fobj)) {
          const f = fobj[name]
          am[name] = String(f?.alias || f?.label || f?.title || name)
        }
        if (!cancelled && Object.keys(am).length) setAliasMap(am)
      } catch { }
      // Layer JSAPI per tipi e domini
      try {
        const raw = ds?.getLayer?.() || ds?.getJSAPILayer?.() || ds?.layer || null
        const resolved = await Promise.resolve(raw)
        const layer = (resolved && (resolved.layer || resolved)) || null
        const fields = (layer?.fields || []) as any[]
        if (fields.length && !cancelled) {
          const am: Record<string, string> = {}
          const lf: typeof layerFields = []
          for (const f of fields) {
            if (!f?.name) continue
            am[f.name] = String(f?.alias || f.name)
            lf.push({ name: f.name, type: f.type || '', domain: f.domain || null })
          }
          setAliasMap(am)
          setLayerFields(lf)
        }
      } catch { }
      if (!cancelled) setAliasReady(true)
    }
    load()
    return () => { cancelled = true }
  }, [ds])

  // Draft editing
  const [draft, setDraft] = React.useState<Record<string, any>>({ ...data })
  const [saving, setSaving] = React.useState(false)
  const [saveMsg, setSaveMsg] = React.useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const [confirmCancel, setConfirmCancel] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState<'anagrafica' | 'violazione'>('anagrafica')

  const updateDraft = (field: string, value: any) => setDraft(prev => ({ ...prev, [field]: value }))

  const handleSave = async () => {
    if (readGiiConsultationRole((window as any).__giiUserRole)) return
    setSaving(true)
    setSaveMsg(null)
    try {
      const layer = await resolveLayerForEdit(ds)
      if (!layer?.applyEdits) throw new Error('Layer non raggiungibile.')
      if (typeof layer.load === 'function') { try { await layer.load() } catch { } }

      const attrs: Record<string, any> = { [idFieldName]: oid }
      for (const [k, v] of Object.entries(draft)) {
        if (!k.startsWith('__')) attrs[k] = v
      }
      const cleanAttrs = filterAttrsForLayer(attrs, layer)
      const res = await layer.applyEdits({ updateFeatures: [{ attributes: cleanAttrs }] })
      const upd = res?.updateFeatureResults?.[0] || res?.updateResults?.[0] || null
      const err = upd?.error
      const ok = !err && (upd?.success === true || upd?.objectId != null || upd?.success == null)
      if (!ok) {
        const detail = err ? `${err.code ?? ''}: ${err.message ?? ''}` : JSON.stringify(res)
        throw new Error(detail)
      }
      await refreshDs(ds)
      setSaveMsg({ kind: 'ok', text: 'Salvato.' })
      setSaving(false)
      window.setTimeout(() => onClose(true), 1000)
    } catch (e: any) {
      setSaving(false)
      setSaveMsg({ kind: 'err', text: `Errore: ${e?.message || String(e)}` })
    }
  }

  // Campi per tab (presi dalla config editConfig o auto-rilevati)
  const anagraficaFields: string[] = []
  const violazioneFields: string[] = []
  // Auto-rilevamento: usa tutti i campi del draft non-sistema
  const allKeys = Object.keys(data || {}).filter(k =>
    !k.startsWith('__') &&
    !/^objectid$/i.test(k) &&
    !/^globalid$/i.test(k) &&
    !/^shape/i.test(k) &&
    !/^stato_/i.test(k) &&
    !/^esito_/i.test(k) &&
    !/^presa_in_carico/i.test(k) &&
    !/^dt_/i.test(k) &&
    !/^GII_/i.test(k) &&
    !/^origine_pratica$/i.test(k)
  )
  const anagraficaRe = /ditta|denom|ragione|nome|cognome|cf|cod.*fisc|piva|partita|indir|via|cap|comune|prov|telefono|cell|mail|pec|tipologia_sogg|tipo_sogg/i
  const violazioneRe = /viol|infraz|descr|art|norm|tipo_preliev|sanz|acqua|volume|turno|utenza|contatore|circostanz|fatti|settore|area_cod/i
  for (const k of allKeys) {
    if (anagraficaRe.test(k)) anagraficaFields.push(k)
    else if (violazioneRe.test(k)) violazioneFields.push(k)
  }
  // residui non classificati → li mettiamo in violazione
  const classified = new Set([...anagraficaFields, ...violazioneFields])
  for (const k of allKeys) {
    if (!classified.has(k)) violazioneFields.push(k)
  }

  const renderField = (fieldName: string) => {
    if (!aliasReady) return null
    const lf = layerFields.find(f => f.name === fieldName)
    const alias = aliasMap[fieldName] || fieldName
    const type = lf?.type || 'esriFieldTypeString'
    const domain = lf?.domain || null
    const val = draft[fieldName]
    const isDate = type.toLowerCase().includes('date')
    const isNum = type.toLowerCase().includes('integer') || type.toLowerCase().includes('double')
    const hasCoded = domain?.codedValues && Array.isArray(domain.codedValues)

    if (hasCoded) {
      return (
        <div key={fieldName} style={{ display: 'grid', gap: 4 }}>
          <div style={{ fontSize: 14, color: '#6b7280' }}>{alias}</div>
          <select
            value={val ?? ''}
            disabled={saving}
            onChange={e => updateDraft(fieldName, (e.target as HTMLSelectElement).value === '' ? null : (isNum ? Number((e.target as HTMLSelectElement).value) : (e.target as HTMLSelectElement).value))}
            style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.20)', fontSize: 15, width: '100%', background: saving ? '#f3f4f6' : '#fff' }}
          >
            <option value=''>— seleziona —</option>
            {domain.codedValues.map((cv: any) => {
              const code = String(cv.code)
              const label = fieldName === 'norma16_17'
                ? (code === 'Art16'
                    ? 'Art. 16 - Presentazione tardiva comunicazione di irrigazione'
                    : (code === 'Art17'
                        ? 'Art. 17 - Presentazione tardiva comunicazione di variazione o di rinuncia'
                        : cv.name))
                : cv.name
              return <option key={code} value={code}>{label}</option>
            })}
          </select>
        </div>
      )
    }
    if (isDate) {
      const toInputVal = (v: any) => {
        if (!v) return ''
        try {
          const n = Number(v)
          const d = Number.isFinite(n) && n > 0 ? new Date(n) : new Date(String(v))
          if (Number.isNaN(d.getTime())) return ''
          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        } catch { return '' }
      }
      return (
        <div key={fieldName} style={{ display: 'grid', gap: 4 }}>
          <div style={{ fontSize: 14, color: '#6b7280' }}>{alias}</div>
          <input type='date' value={toInputVal(val)} disabled={saving}
            onChange={e => {
              const d = new Date((e.target as HTMLInputElement).value)
              updateDraft(fieldName, Number.isNaN(d.getTime()) ? null : d.getTime())
            }}
            style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.20)', fontSize: 15, width: '100%', background: saving ? '#f3f4f6' : '#fff' }}
          />
        </div>
      )
    }
    const isMultiline = /descr|note|fatti|circostanz/i.test(fieldName)
    return (
      <div key={fieldName} style={{ display: 'grid', gap: 4 }}>
        <div style={{ fontSize: 14, color: '#6b7280' }}>{alias}</div>
        {isMultiline
          ? <textarea value={val != null ? String(val) : ''} disabled={saving} rows={3}
            onChange={e => updateDraft(fieldName, (e.target as HTMLTextAreaElement).value || null)}
            style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.20)', fontSize: 15, width: '100%', resize: 'vertical', background: saving ? '#f3f4f6' : '#fff', boxSizing: 'border-box' }}
          />
          : <input type='text' value={val != null ? String(val) : ''} disabled={saving}
            onChange={e => updateDraft(fieldName, (e.target as HTMLInputElement).value === '' ? null : (isNum ? Number((e.target as HTMLInputElement).value) : (e.target as HTMLInputElement).value))}
            style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.20)', fontSize: 15, width: '100%', background: saving ? '#f3f4f6' : '#fff', boxSizing: 'border-box' }}
          />
        }
      </div>
    )
  }

  const praticaCode = buildPracticeCodeFromData(data || {}, oid)

  const praticaLabel = (() => {
    const ufficiale = getOfficialRapportoTecnicoNumber(data || {})
    return ufficiale ? 'Rapporto tecnico' : 'Rilevazione'
  })()

  const overlay = (
    <div style={{ position: 'fixed', inset: 0, zIndex: 99999, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{
        background: '#fff', borderRadius: 12,
        width: '88vw', maxWidth: 860,
        height: '85vh', maxHeight: '85vh',
        display: 'flex', flexDirection: 'column',
        overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        {/* Header */}
        <div style={{ flex: '0 0 auto', padding: '14px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ fontWeight: 700, fontSize: 18, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>
            ✏️ Modifica rilevazione&nbsp;<span style={{ color: '#2f6fed' }}>{praticaCode}</span>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {saveMsg && (
              <span style={{ fontSize: 15, color: saveMsg.kind === 'ok' ? '#1a7f37' : '#b42318' }}>
                {saveMsg.text}
              </span>
            )}
            <button type='button' disabled={saving} onClick={handleSave}
              style={{ padding: '8px 18px', borderRadius: 8, border: 'none', background: saving ? '#e5e7eb' : '#1a7f37', color: saving ? '#9ca3af' : '#fff', fontWeight: 700, fontSize: 15, cursor: saving ? 'not-allowed' : 'pointer' }}>
              {saving ? 'Salvataggio…' : '💾 Salva'}
            </button>
            <button type='button' disabled={saving} onClick={() => setConfirmCancel(true)}
              style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid #d13438', background: '#fff', color: '#d13438', fontWeight: 700, fontSize: 15, cursor: saving ? 'not-allowed' : 'pointer' }}>
              ✕ Annulla
            </button>
          </div>
        </div>

        {/* Tab bar */}
        <div style={{ flex: '0 0 auto', display: 'flex', gap: 8, padding: '10px 20px', borderBottom: '1px solid #e5e7eb' }}>
          {(['anagrafica', 'violazione'] as const).map(t => (
            <button key={t} type='button' disabled={saving} onClick={() => setActiveTab(t)}
              style={{
                padding: '8px 14px', borderRadius: 10, border: `1px solid ${activeTab === t ? '#2f6fed' : 'rgba(0,0,0,0.12)'}`,
                background: activeTab === t ? '#eaf2ff' : 'rgba(0,0,0,0.02)',
                color: activeTab === t ? '#1d4ed8' : '#111827',
                fontWeight: 700, fontSize: 14, cursor: saving ? 'not-allowed' : 'pointer'
              }}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
          <div style={{ fontSize: 14, color: '#9ca3af', alignSelf: 'center', marginLeft: 8 }}>
            Per localizzazione e allegati usa "Modifica (pagina)"
          </div>
        </div>

        {/* Contenuto scrollabile */}
        <div style={{ flex: '1 1 auto', minHeight: 0, overflowY: 'auto', padding: '16px 20px' }}>
          {!aliasReady
            ? <div style={{ color: '#6b7280', fontSize: 15 }}>Caricamento schema campi…</div>
            : (
              <div style={{ display: 'grid', gap: 14 }}>
                {activeTab === 'anagrafica' && (
                  anagraficaFields.length
                    ? anagraficaFields.map(f => renderField(f))
                    : <div style={{ color: '#6b7280', fontSize: 15 }}>Nessun campo rilevato automaticamente. Usare la pagina di editing completa.</div>
                )}
                {activeTab === 'violazione' && (
                  violazioneFields.length
                    ? violazioneFields.map(f => renderField(f))
                    : <div style={{ color: '#6b7280', fontSize: 15 }}>Nessun campo rilevato automaticamente. Usare la pagina di editing completa.</div>
                )}
              </div>
            )
          }
        </div>
      </div>

      {/* Dialog conferma annulla */}
      {confirmCancel && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100000, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 28, maxWidth: 380, width: '90%', boxShadow: '0 8px 32px rgba(0,0,0,0.25)' }}>
            <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 10, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Annullare le modifiche?</div>
            <div style={{ fontSize: 15, color: '#4b5563', marginBottom: 20 }}>Le modifiche non salvate andranno perse.</div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type='button' onClick={() => { setConfirmCancel(false); onClose(false) }}
                style={{ padding: '8px 18px', borderRadius: 8, border: 'none', background: '#d13438', color: '#fff', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>
                Sì, annulla
              </button>
              <button type='button' onClick={() => setConfirmCancel(false)}
                style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.15)', background: '#fff', color: '#111827', fontWeight: 600, fontSize: 15, cursor: 'pointer' }}>
                Torna all'editing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )

  return createPortal(overlay, document.body)
}


const PRESA_IN_CARICO = 2

const STATO_DA_PRENDERE = 1
const STATO_PRESA_IN_CARICO = 2
const STATO_INTEGRAZIONE = 3
const STATO_APPROVATA = 4
const STATO_RESPINTA = 5

const ESITO_INTEGRAZIONE = 1
const ESITO_APPROVATA = 2
const ESITO_RESPINTA = 3

function mapEsitoToStato (esito: number): number | null {
  if (esito === ESITO_INTEGRAZIONE) return STATO_INTEGRAZIONE
  if (esito === ESITO_APPROVATA) return STATO_APPROVATA
  if (esito === ESITO_RESPINTA) return STATO_RESPINTA
  return null
}

type ButtonColors = {
  take: string; takeText: string
  integrazione: string; integrazioneText: string
  approva: string; approvaText: string
  approvaRapporto: string; approvaRapportoText: string
  respingi: string; respingiText: string
}

function isValidHexColor (s: string): boolean {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test((s || '').trim())
}

function normalizeHexColor (maybe: any, fallback: string): string {
  const s = String(maybe ?? '').trim()
  if (!s) return fallback
  if (isValidHexColor(s)) return s
  return fallback
}

function actionButtonStyle (bg: string, disabled: boolean, ui?: { btnBorderRadius?: number; btnFontSize?: number; btnFontWeight?: number; btnPaddingX?: number; btnPaddingY?: number }, textColor?: string): React.CSSProperties {
  const base: React.CSSProperties = {
    borderRadius: ui?.btnBorderRadius ?? 8,
    fontSize: ui?.btnFontSize ?? 13,
    fontWeight: ui?.btnFontWeight ?? 600,
    padding: `${ui?.btnPaddingY ?? 8}px ${ui?.btnPaddingX ?? 16}px`
  }
  if (disabled) {
    return { ...base, backgroundColor: '#e5e7eb', borderColor: '#e5e7eb', color: '#9ca3af', cursor: 'not-allowed' }
  }
  return { ...base, backgroundColor: bg, borderColor: bg, color: textColor || '#ffffff' }
}

type Pending = null | 'TAKE' | 'ASSEGNA_IT' | 'ASSEGNA_IA' | 'INVIA_IA' | 'RESTITUISCI_IA' | 'INTEGRAZIONE' | 'INTEGRAZIONE_IA' | 'INTEGRAZIONE_TECNICA' | 'APPROVA' | 'RESPINGI' | 'TRASMETTI' | 'ELIMINA' | 'SETTORE_NON_COMPETENTE' | 'TRASFERISCI_SETTORE'
type PendingInviaIaContext = null | 'IA_INTEGRATION_OUTCOME'

type WorkflowEsitoChoice = '' | 'CONFORME' | 'DA_INTEGRARE' | 'RESPINTA'

type DirectPracticeAccessGate = {
  status: 'idle' | 'checking' | 'allowed' | 'consultation' | 'denied' | 'unavailable'
}

function ActionsPanel (props: {
  active: { key: string; state: SelState } | null
  roleCode: string
  buttonText: string
  buttonColors: ButtonColors
  ui: {
    panelBg: string
    panelBorderColor: string
    panelBorderWidth: number
    panelBorderRadius: number
    panelPadding: number
    dividerColor: string
    titleFontSize: number
    statusFontSize: number
    msgFontSize: number

    rejectReasons: string[]
    reasonsZebraOddBg: string
    reasonsZebraEvenBg: string
    reasonsRowBorderColor: string
    reasonsRowBorderWidth: number
    reasonsRowRadius: number
    btnBorderRadius: number
    btnFontSize: number
    btnFontWeight: number
    btnPaddingX: number
    btnPaddingY: number
  }
  editConfig: {
    show: boolean
    overlayColor: string
    pageColor: string
    pageId: string
    ammPageId: string
  }
  nsConfig: { detailUrl: string; parametriUrl: string; parametroCode: string; attrezzatureParametriUrl: string }
  sanzioneConfig: { parametriSanzioniUrl: string; regolamentoArticoliUrl: string; regolamentoRaccordiUrl: string }
  accessGate?: DirectPracticeAccessGate
  supportPreview?: boolean
}) {
  const { active, roleCode, buttonText, buttonColors, ui } = props
  const role = String(roleCode || 'DT').trim().toUpperCase()
  const supportPreview = props.supportPreview === true
  const writesBlocked = () => supportPreview || !!readGiiConsultationRole((window as any).__giiUserRole)
  const usesStateOnlyWorkflow = (r: string): boolean => ['IT', 'CS', 'RIT'].includes(String(r || '').trim().toUpperCase())
  const roleUsesStateOnlyWorkflow = usesStateOnlyWorkflow(role)
  // scorciatoie (usate spesso nel render)
  const titleFontSize = ui.titleFontSize
  const msgFontSize = ui.msgFontSize

  const dtPresaField = `dt_presa_in_carico_${role}`

  const statoField = `stato_${role}`
  const dtStatoField = `dt_stato_${role}`

  const esitoField = roleUsesStateOnlyWorkflow ? '' : `esito_${role}`
  const dtEsitoField = roleUsesStateOnlyWorkflow ? '' : `dt_esito_${role}`

  const noteField = `note_${role}`

  const statoDeterminaField = 'determinazione_stato'

  const [loading, setLoading] = React.useState(false)
  const [msg, setMsg] = React.useState<Msg | null>({ kind: 'info', text: 'Selezionare una riga.' })

  // lock procedura: solo quando parte un’azione (pending) o quando salvo (loading)
  const [pending, setPending] = React.useState<Pending>(null)
  // Quando si apre un'azione di trasmissione congeliamo il contesto corrente:
  // durante refresh/aggiornamenti asincroni il popup non deve cambiare natura
  // da "esito integrazione" a normale approvazione (o viceversa).
  const [pendingIntegrationResponseContext, setPendingIntegrationResponseContext] = React.useState<boolean | null>(null)
  const [pendingInviaIaContext, setPendingInviaIaContext] = React.useState<PendingInviaIaContext>(null)
  const [actionsMenuOpen, setActionsMenuOpen] = React.useState(false)
  const [workflowSubmitting, setWorkflowSubmitting] = React.useState(false)

  // validazioni “soft”: si attivano solo dopo tentativo di conferma
  const [confirmAttempted, setConfirmAttempted] = React.useState(false)

  // Nel popup di workflow l'esito della verifica viene scelto prima;
  // l'azione procedurale viene derivata o scelta solo dopo, quando serve.
  const [workflowEsitoChoice, setWorkflowEsitoChoice] = React.useState<WorkflowEsitoChoice>('')
  const [workflowRimandoChoice, setWorkflowRimandoChoice] = React.useState<string>('')

  // note / motivazione
  const [noteDraft, setNoteDraft] = React.useState('')
  const [rejectReason, setRejectReason] = React.useState('')
  const [integrationReason, setIntegrationReason] = React.useState('')
  const [integrationTargets, setIntegrationTargets] = React.useState<string[]>([])
  const [integrationOtherText, setIntegrationOtherText] = React.useState('')

  const resetStructuredReasons = React.useCallback(() => {
    setRejectReason('')
    setIntegrationReason('')
    setIntegrationTargets([])
    setIntegrationOtherText('')
  }, [])

  // Assegna IT (solo CS)
  type TiOpt = { username: string; fullName: string }
  const [tiOptions, setTiOptions] = React.useState<TiOpt[]>([])
  const [tiSelected, setTiSelected] = React.useState<string>('')
  const [tiLoading, setTiLoading] = React.useState(false)
  const [tiLoadErr, setTiLoadErr] = React.useState<string>('')

  // Assegna IA (solo RIA)
  const [iaOptions, setIaOptions] = React.useState<TiOpt[]>([])
  const [iaSelected, setIaSelected] = React.useState<string>('')
  const [iaLoading, setIaLoading] = React.useState(false)
  const iaLoadingRef = React.useRef(false)
  const [iaLoadErr, setIaLoadErr] = React.useState<string>('')

  // Riapertura amministrativa: evita che lo stesso numero di riapertura
  // possa avviare più volte un nuovo ciclo IA.
  const [riaperturaWorkflowStarted, setRiaperturaWorkflowStarted] = React.useState(false)
  const [riaperturaWorkflowCheckLoading, setRiaperturaWorkflowCheckLoading] = React.useState(false)

  // Evento che ha consegnato la pratica al ruolo corrente. Per il CS serve a
  // distinguere la nuova rilevazione dall'istruttoria già assegnata e dai
  // rientri successivi da integrazione, senza dedurlo dal numero del rapporto.
  const [incomingWorkflowForUi, setIncomingWorkflowForUi] = React.useState<{ evento: string; ruolo: string; dt: number | null; note?: string; settoreIndicato?: string } | null>(null)
  // Trasferimento di Settore: Settore scelto dall'IT nel popup "Settore non competente".
  const [settoreIndicatoDraft, setSettoreIndicatoDraft] = React.useState('')
  // Settori che il Survey ha proposto al TR, ricalcolati sul punto del TR con le stesse regole.
  const [settoriPropostiTr, setSettoriPropostiTr] = React.useState<{ key: string, loading: boolean, codici: string[] } | null>(null)
  // Settore di destinazione da usare per l'instradamento durante il trasferimento
  // (la pratica letta in memoria ha ancora il Settore di partenza).
  const settoreRoutingOverrideRef = React.useRef<string>('')
  const incomingWorkflowRequestRef = React.useRef(0)

  // Popup di diniego (validazione pre-trasmissione)
  const [denyPopupMessages, setDenyPopupMessages] = React.useState<string[]>([])
  const [zeroNotaSpeseWarning, setZeroNotaSpeseWarning] = React.useState<string[]>([])
  const [incompleteNotaSpeseWarning, setIncompleteNotaSpeseWarning] = React.useState<string[]>([])
  const [hasAdministrativeGenericAttachments, setHasAdministrativeGenericAttachments] = React.useState(false)

  // ── Cache GII_utenti (per risolvere utente_destinatario) ──
  React.useEffect(() => {
    void ensureUtentiCache()
  }, [])

  const noteOrigRef = React.useRef<string>('')
  const noteRef = React.useRef<HTMLTextAreaElement | null>(null)
  // Durante una conferma il record viene aggiornato prima che il popup venga chiuso.
  // Congeliamo la descrizione dell'azione avviata, così il testo non viene
  // ricalcolato sul nuovo stato del workflow mentre il salvataggio è in corso.
  const workflowSubmittingDescRef = React.useRef<string>('')

  // textarea annotazioni: ridimensionabile verticalmente tramite trascinamento
  const NOTE_MIN_H = 74
  const autoResizeNote = React.useCallback((el: HTMLTextAreaElement | null) => {
    if (!el) return
    try {
      el.style.overflowY = 'auto'
    } catch {}
  }, [])

  const selectionKey = active?.state?.oid != null ? `${active.key}:${active.state.oid}` : null
  const selectionKeyRef = React.useRef<string | null>(selectionKey)
  React.useEffect(() => { selectionKeyRef.current = selectionKey }, [selectionKey])

  const ds = active?.state?.ds

  // ── Field existence helpers (schema-aware) ────────────────────────────────
  // La fonte primaria della presa in carico è stato_*; dt_presa_in_carico_* registra la data.
  // La presa in carico è rappresentata da stato_* e dt_presa_in_carico_* per tutti i ruoli.
  const schemaFieldsCI = React.useMemo(() => {
    try {
      const fields: Record<string, any> = (ds as any)?.getSchema?.()?.fields || {}
      const ci: Record<string, string> = {}
      Object.keys(fields || {}).forEach(k => { ci[String(k).toLowerCase()] = k })
      return ci
    } catch {
      return {} as Record<string, string>
    }
  }, [ds])

  const hasField = React.useCallback((name: string) => {
    if (!name) return false
    const key = String(name).toLowerCase()
    return !!(schemaFieldsCI && (schemaFieldsCI as any)[key])
  }, [schemaFieldsCI])

  const realFieldName = React.useCallback((name: string) => {
    if (!name) return name
    const key = String(name).toLowerCase()
    return (schemaFieldsCI as any)?.[key] || name
  }, [schemaFieldsCI])
  // Patch ottimistico: dopo applyEdits aggiorniamo subito i valori usati dai pulsanti,
  // senza dover aspettare refresh DS / cambio selezione.
  const baseData = active?.state?.data || null
  const [localData, setLocalData] = React.useState<any | null>(null)
  React.useEffect(() => { setLocalData(null) }, [selectionKey])
  const data = localData || baseData
  const oid = active?.state?.oid ?? null
  const idFieldNameFromSel = active?.state?.idFieldName || 'OBJECTID'
  const hasSel = oid != null && Number.isFinite(oid)

  // Il rimando RIA -> IA può proporre "Allegati" solo quando esistono davvero
  // allegati amministrativi generici lavorabili dall'IA. Proposta, Determinazione,
  // Atto e documenti tecnici sono esclusi dalla relativa sezione del fascicolo.
  React.useEffect(() => {
    let cancelled = false
    setHasAdministrativeGenericAttachments(false)
    if (role !== 'RIA' || oid == null || !Number.isFinite(Number(oid))) return () => { cancelled = true }

    void (async () => {
      try {
        const resolved = await resolveLayer(ds)
        let layer: any = resolved?.layer || null
        if (!layer?.queryAttachments) {
          const FeatureLayer = await loadEsriModule<any>('esri/layers/FeatureLayer')
          const w: any = window as any
          const layerUrl = String(
            active?.state?.ds?.getDataSourceJson?.()?.url ||
            active?.state?.ds?.dataSourceJson?.url ||
            active?.state?.ds?.layer?.url ||
            w.__giiSelection?.layerUrl ||
            sessionStorage.getItem('GII_SELECTED_LAYER_URL') ||
            active?.key ||
            ''
          ).trim()
          if (layerUrl) layer = new FeatureLayer({ url: layerUrl, outFields: ['*'] })
        }
        if (!layer?.queryAttachments) return
        if (typeof layer.load === 'function') { try { await layer.load() } catch {} }
        const oidField = String(layer.objectIdField || idFieldNameFromSel || 'OBJECTID')
        let raw: any = null
        try {
          raw = await layer.queryAttachments({ attributes: { [oidField]: Number(oid) } }, { returnMetadata: true, returnUrl: true })
        } catch {
          raw = await layer.queryAttachments({ objectIds: [Number(oid)], returnMetadata: true, returnUrl: true })
        }
        const pullInfos = (obj: any): any[] => {
          if (!obj) return []
          if (Array.isArray(obj)) return obj
          if (Array.isArray(obj.attachmentInfos)) return obj.attachmentInfos
          if (Array.isArray(obj.attachments)) return obj.attachments
          return []
        }
        let infos: any[] = []
        if (Array.isArray(raw)) {
          const group = raw.find((g: any) => Number(g?.parentObjectId ?? g?.objectId) === Number(oid))
          infos = pullInfos(group)
        } else if (raw && typeof raw === 'object') {
          if (Array.isArray(raw.attachmentGroups)) {
            const group = raw.attachmentGroups.find((g: any) => Number(g?.parentObjectId ?? g?.objectId) === Number(oid))
            infos = pullInfos(group)
          } else {
            infos = pullInfos(raw[Number(oid)] || raw[String(oid)] || raw)
          }
        }
        if (!cancelled) {
          setHasAdministrativeGenericAttachments(filterGiiAttachmentsForAdministrativeGenericSection(infos).length > 0)
        }
      } catch (e) {
        if (!cancelled) setHasAdministrativeGenericAttachments(false)
        console.warn('[GII-Azioni] Verifica allegati amministrativi generici non disponibile:', e)
      }
    })()

    return () => { cancelled = true }
  }, [role, ds, oid, idFieldNameFromSel, selectionKey, data])

  const praticaCode = buildPracticeCodeFromData(data || {}, oid)

  const praticaLabel = (() => {
    const ufficiale = getOfficialRapportoTecnicoNumber(data || {})
    return ufficiale ? 'Rapporto tecnico' : 'Rilevazione'
  })()

  const pickAttrCI = (obj: any, keys: string[]): any => {
    if (!obj) return undefined
    const map: Record<string, string> = {}
    try {
      Object.keys(obj).forEach(k => { map[String(k).toLowerCase()] = k })
    } catch {}
    for (const k of keys) {
      const direct = (obj as any)[k]
      if (direct !== undefined && direct !== null && direct !== '') return direct
      const kk = map[String(k).toLowerCase()]
      if (kk) {
        const v = (obj as any)[kk]
        if (v !== undefined && v !== null && v !== '') return v
      }
    }
    return undefined
  }

  const sessionIdRef = React.useRef<string>(`sess-${Date.now()}-${Math.random().toString(16).slice(2)}`)

  const normalizeTipoAttoAmmCode = (raw: any): string => {
    const value = String(raw || '').trim().toUpperCase().replace(/[\s-]+/g, '_')
    if (value === 'VERBALE_MISTO') return 'VERBALE_RISARCIMENTO'
    if (value.includes('VERBALE') && (value.includes('MIST') || value.includes('RISARC') || value.includes('RIMBORS'))) return 'VERBALE_RISARCIMENTO'
    if (value.includes('VERBALE')) return 'VERBALE'
    return value
  }

  const logCycleLayerRef = React.useRef<any | null>(null)

  const normalizeAreaLabel = (v: any): string => {
    const s = String(v ?? '').trim().toUpperCase()
    if (!s) return ''
    return normalizeAreaCod(s)
  }

  const normalizeSettoreLabel = (area: string, v: any): string => {
    return normalizeSettoreCod(v)
  }

  const getCycleLogLayer = async () => {
    if (logCycleLayerRef.current) return logCycleLayerRef.current
    const FeatureLayer = await loadEsriModule<any>('esri/layers/FeatureLayer')
    const fl = new FeatureLayer({ url: giiLogReadUrl(GII_LOG_EVENTI_CICLI_URL), outFields: ['*'] })
    if (typeof fl.load === 'function') {
      try { await fl.load() } catch {}
    }
    logCycleLayerRef.current = fl
    return fl
  }

  const riaperturaAmmFlag = toNumOrNull(pickAttrCI(data, ['riapertura_amm', 'RIAPERTURA_AMM'])) === 1
  const riaperturaAmmNumero = toNumOrNull(pickAttrCI(data, ['riapertura_amm_numero', 'RIAPERTURA_AMM_NUMERO']))
  const riaperturaAmmCausale = String(pickAttrCI(data, ['riapertura_amm_causale', 'RIAPERTURA_AMM_CAUSALE']) || '').trim()
  const riaperturaAmmDispostaIl = pickAttrCI(data, ['riapertura_amm_disposta_il', 'RIAPERTURA_AMM_DISPOSTA_IL'])
  const riaperturaAmmDispostaDa = String(pickAttrCI(data, ['riapertura_amm_disposta_da', 'RIAPERTURA_AMM_DISPOSTA_DA']) || '').trim()
  const riaperturaAmmAutorizzazione = String(pickAttrCI(data, ['riapertura_amm_autorizzazione', 'RIAPERTURA_AMM_AUTORIZZAZIONE']) || '').trim()
  const riaperturaAmmMotivo = String(pickAttrCI(data, ['riapertura_amm_motivo', 'RIAPERTURA_AMM_MOTIVO']) || '').trim()
  const riaperturaAmmCompleta = Boolean(
    riaperturaAmmFlag &&
    riaperturaAmmNumero != null && riaperturaAmmNumero > 0 &&
    riaperturaAmmCausale &&
    riaperturaAmmDispostaIl &&
    riaperturaAmmDispostaDa &&
    riaperturaAmmAutorizzazione &&
    riaperturaAmmMotivo
  )


  const sqlQuote = (v: any): string => `'${String(v ?? '').replace(/'/g, "''")}'`

  const globalIdVariants = (raw: any): string[] => {
    const s = String(raw ?? '').trim()
    if (!s) return []
    const clean = s.replace(/[{}]/g, '').trim()
    const variants = [s]
    if (clean) {
      variants.push(clean)
      variants.push(`{${clean}}`)
    }
    return Array.from(new Set(variants.filter(Boolean)))
  }

  const parentGlobalIdWhere = (fieldName: string, raw: any): string => {
    const variants = globalIdVariants(raw)
    return variants.length
      ? variants.map(g => `${fieldName} = ${sqlQuote(g)}`).join(' OR ')
      : '1=0'
  }

  React.useEffect(() => {
    let cancelled = false
    setRiaperturaWorkflowStarted(false)
    if (role !== 'RIA' || !riaperturaAmmCompleta || !riaperturaAmmNumero || !data) {
      setRiaperturaWorkflowCheckLoading(false)
      return () => { cancelled = true }
    }

    const parentGlobalId = String(pickAttrCI(data, ['globalid', 'GlobalID', 'GLOBALID', 'parent_globalid']) || '').trim()
    if (!parentGlobalId) {
      setRiaperturaWorkflowCheckLoading(false)
      return () => { cancelled = true }
    }

    setRiaperturaWorkflowCheckLoading(true)
    ;(async () => {
      try {
        const logLayer = await getCycleLogLayer()
        if (!logLayer?.queryFeatures) return
        const q = logLayer.createQuery ? logLayer.createQuery() : {}
        // La riapertura non viene riconosciuta leggendo una frase tecnica dalle Note.
        // Un'assegnazione RIA -> IA successiva alla data in cui la riapertura corrente
        // e' stata disposta costituisce il marker strutturato di avvio del nuovo ciclo.
        q.where = `(${parentGlobalIdWhere('parent_globalid', parentGlobalId)}) AND ruolo_competente = 'RIA' AND evento_chiusura = 'ISTRUTTORIA_AMMINISTRATIVA_ASSEGNATA' AND ruolo_destinatario = 'IA'`
        q.outFields = [String(logLayer.objectIdField || 'OBJECTID'), 'dt_chiusura']
        q.returnGeometry = false
        q.orderByFields = ['dt_chiusura DESC']
        q.num = 20
        const res = await logLayer.queryFeatures(q)
        const reopenRaw = riaperturaAmmDispostaIl
        const reopenNum = Number(reopenRaw)
        const reopenDate = Number.isFinite(reopenNum) && reopenNum > 0
          ? reopenNum
          : new Date(String(reopenRaw || '')).getTime()
        const started = Number.isFinite(reopenDate) && reopenDate > 0
          ? (res?.features || []).some((f: any) => {
              const dt = Number(f?.attributes?.dt_chiusura)
              return Number.isFinite(dt) && dt >= reopenDate
            })
          : false
        if (!cancelled) setRiaperturaWorkflowStarted(started)
      } catch (e) {
        console.warn('[GII-Azioni] Verifica workflow di riapertura non disponibile:', e)
      } finally {
        if (!cancelled) setRiaperturaWorkflowCheckLoading(false)
      }
    })()

    return () => { cancelled = true }
  }, [data, role, riaperturaAmmCompleta, riaperturaAmmNumero, riaperturaAmmDispostaIl, selectionKey])

  const getObjectIdValue = (attrs: any, layer?: any): any => {
    const oidField = String(layer?.objectIdField || 'OBJECTID')
    return pickAttrCI(attrs, [oidField, 'OBJECTID', 'ObjectID', 'ObjectId', 'objectId', 'objectid'])
  }

  const queryCurrentRecordAttrs = async (): Promise<Record<string, any> | null> => {
    if (oid == null || !Number.isFinite(Number(oid))) return null
    try {
      let layer: any = null
      try {
        const resolved = await resolveLayer(ds)
        layer = resolved?.layer || null
      } catch {}

      if (!layer?.queryFeatures) {
        const FeatureLayer = await loadEsriModule<any>('esri/layers/FeatureLayer')
        const w: any = window as any
        const layerUrl = String(
          active?.state?.ds?.getDataSourceJson?.()?.url ||
          active?.state?.ds?.dataSourceJson?.url ||
          active?.state?.ds?.layer?.url ||
          w.__giiSelection?.layerUrl ||
          sessionStorage.getItem('GII_SELECTED_LAYER_URL') ||
          active?.key ||
          ''
        ).trim()
        if (layerUrl) layer = new FeatureLayer({ url: layerUrl, outFields: ['*'] })
      }

      if (!layer?.queryFeatures) return null
      if (typeof layer.load === 'function') { try { await layer.load() } catch {} }
      const idField = String(layer.objectIdField || idFieldNameFromSel || 'OBJECTID')
      const q = layer.createQuery ? layer.createQuery() : {}
      q.where = `${idField} = ${Number(oid)}`
      q.outFields = ['*']
      q.returnGeometry = false
      q.num = 1
      const res = await layer.queryFeatures(q)
      return res?.features?.[0]?.attributes || null
    } catch (e) {
      console.warn('[GII_LOG_EVENTI_CICLI] Impossibile rileggere il record corrente per il contesto ciclo:', e)
      return null
    }
  }


  const numeroAttoForYearRegex = (prefix: string, anno: number, allowLegacyWithoutPrefix = false): RegExp => {
    const p = String(prefix || '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const pref = allowLegacyWithoutPrefix ? `(?:${p}\\s*-\\s*)?` : `${p}\\s*-\\s*`
    return new RegExp(`^\\s*${pref}(\\d+)\\s*/\\s*${anno}\\s*$`, 'i')
  }

  const parseNumeroAttoProgressivo = (value: any, prefix: string, anno: number, allowLegacyWithoutPrefix = false): number | null => {
    const s = String(value ?? '').trim()
    if (!s) return null
    const m = s.match(numeroAttoForYearRegex(prefix, anno, allowLegacyWithoutPrefix))
    if (!m) return null
    const n = Number(m[1])
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : null
  }

  const formatNumeroAtto = (prefix: string, progressivo: number, anno: number): string => `${String(prefix || '').trim().toUpperCase()}-${Math.max(1, Math.floor(progressivo))}/${anno}`

  const queryLayerForOfficialNumber = async (): Promise<any> => {
    let layer: any = null
    try {
      const resolved = await resolveLayer(ds)
      layer = resolved?.layer || null
    } catch {}

    if (!layer?.queryFeatures) {
      const FeatureLayer = await loadEsriModule<any>('esri/layers/FeatureLayer')
      const w: any = window as any
      const layerUrl = String(
        active?.state?.ds?.getDataSourceJson?.()?.url ||
        active?.state?.ds?.dataSourceJson?.url ||
        active?.state?.ds?.layer?.url ||
        w.__giiSelection?.layerUrl ||
        sessionStorage.getItem('GII_SELECTED_LAYER_URL') ||
        active?.key ||
        ''
      ).trim()
      if (layerUrl) layer = new FeatureLayer({ url: layerUrl, outFields: ['*'] })
    }

    if (!layer?.queryFeatures) throw new Error('Impossibile determinare il numero ufficiale: layer non disponibile per la query.')
    if (typeof layer.load === 'function') { try { await layer.load() } catch {} }
    return layer
  }

  const queryNextNumeroAtto = async (prefix: 'R' | 'V', anno: number, numeroFieldName: string, allowLegacyWithoutPrefix = false): Promise<string> => {
    const layer = await queryLayerForOfficialNumber()
    const idField = String(layer.objectIdField || idFieldNameFromSel || 'OBJECTID')
    const outFields = Array.from(new Set([idField, numeroFieldName].filter(Boolean)))

    let maxProgressivo = 0
    let start = 0
    const pageSize = 2000

    while (true) {
      const q = layer.createQuery ? layer.createQuery() : {}
      q.where = `${numeroFieldName} IS NOT NULL`
      q.outFields = outFields
      q.returnGeometry = false
      q.start = start
      q.num = pageSize
      const res = await layer.queryFeatures(q)
      const features = Array.isArray(res?.features) ? res.features : []
      features.forEach((f: any) => {
        const attrs = f?.attributes || {}
        const n = parseNumeroAttoProgressivo(pickAttrCI(attrs, [numeroFieldName]), prefix, anno, allowLegacyWithoutPrefix)
        if (n != null && n > maxProgressivo) maxProgressivo = n
      })
      if (features.length < pageSize) break
      start += features.length
      if (start > 100000) break
    }

    return formatNumeroAtto(prefix, maxProgressivo + 1, anno)
  }

  type NotaSpeseCasisticaCheck = { codice: string; art: number; label: string }
  const NOTE_SPESE_CASISTICHE_CHECK: NotaSpeseCasisticaCheck[] = [
    { codice: 'C100_REPERIBILITA', art: 8, label: 'Art. 8 - Violazione servizio di reperibilità' },
    { codice: 'C101_SPRECO_ACQUA', art: 27, label: 'Art. 27 - Spreco d’acqua/uso negligente della risorsa idrica' },
    { codice: 'C104_ATTREZZATURE_DANNEGGIATE', art: 30, label: 'Art. 30 - Danneggiamento e/o perdita attrezzature' },
    { codice: 'C113_DANNI_STRUTTURE_IRRIGUE', art: 39, label: 'Art. 39 - Danni alle strutture irrigue' }
  ]

  const isFlagSelectedLocal = (v: any): boolean => {
    if (v === true) return true
    const s = String(v ?? '').trim().toLowerCase()
    return s === '1' || s === 'true' || s === 'si' || s === 'sì' || s === 'x'
  }

  const hasArtSelectedForNotaSpeseCheck = (attrs: any, art: number): boolean => {
    const code = `Art${art}`
    const norma = String(pickAttrCI(attrs, ['norma_violata3', 'NORMA_VIOLATA3']) || '')
    const multi = new Set(norma.split(/\s+/).filter(Boolean))
    return multi.has(code) || isFlagSelectedLocal(pickAttrCI(attrs, [`v_art${String(art).padStart(2, '0')}`, `V_ART${String(art).padStart(2, '0')}`, `v_art${art}`, `V_ART${art}`]))
  }

  type Art30SelectionCounts = { recuperabili: number; nonRecuperabili: number }

  const getArt30SelectionCountsForNotaSpeseCheck = (attrs: any): Art30SelectionCounts => {
    const raw = String(pickAttrCI(attrs, ['attrezzature_risarcimento_dettaglio']) || '')
    let recuperabili = 0
    let nonRecuperabili = 0
    for (const line of raw.split(/\r?\n/)) {
      const text = line.trim()
      if (!text || !/Stato:/i.test(text)) continue
      if (/Stato:\s*Non recuperabile\b/i.test(text)) nonRecuperabili += 1
      else if (/Stato:\s*Recuperabile\b/i.test(text)) recuperabili += 1
    }
    return { recuperabili, nonRecuperabili }
  }

  const isValidTesseraMatricolaForNotaSpeseCheck = (value: any): boolean => /^\d{5}$/.test(String(value || '').trim())
  const NS_RECUPERABLE_TESSERA_META_CODE_CHECK = '__GII_TESSERA_RECUPERABILE__'
  const isRecuperableTesseraMetaForNotaSpeseCheck = (attrs: any): boolean => {
    return String(attrs?.codice_voce_snapshot || '').trim() === NS_RECUPERABLE_TESSERA_META_CODE_CHECK &&
      String(attrs?.codice_casistica || '').trim() === 'C104_ATTREZZATURE_DANNEGGIATE' &&
      !!String(attrs?.riferimento_attrezzatura_id || '').trim()
  }

  const isTesseraElettronicaForNotaSpeseCheck = (categoria: any, descrizione: any): boolean => {
    if (String(categoria || '').trim().toUpperCase() !== 'RA') return false
    const key = String(descrizione ?? '')
      .trim()
      .toLocaleUpperCase('it-IT')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Z0-9]+/g, '_')
    return key.includes('TESSERA')
  }

  const getSelectedNotaSpeseCasisticheCheck = (attrs: any): NotaSpeseCasisticaCheck[] => {
    return NOTE_SPESE_CASISTICHE_CHECK.filter(opt => hasArtSelectedForNotaSpeseCheck(attrs, opt.art)).sort((a, b) => a.art - b.art)
  }

  type NotaSpeseCasisticaStatus = { total: number; ordinaryTotal: number; raTotal: number; rows: number; incompleteRows: number }
  type NotaSpeseCheckQueryResult = { statuses: Record<string, NotaSpeseCasisticaStatus>; duplicateMatricole: string[] }

  const queryNotaSpeseStatusByCasistica = async (parentGlobalId: string): Promise<NotaSpeseCheckQueryResult> => {
    const detailUrl = String(props.nsConfig?.detailUrl || '').trim()
    const gid = String(parentGlobalId || '').trim()
    if (!detailUrl || !gid) return { statuses: {}, duplicateMatricole: [] }
    const FeatureLayer = await loadEsriModule<any>('esri/layers/FeatureLayer')
    const fl = new FeatureLayer({ url: detailUrl, outFields: ['*'] })
    if (typeof fl.load === 'function') { try { await fl.load() } catch {} }
    const q = fl.createQuery ? fl.createQuery() : {}
    q.where = `parent_globalid = ${sqlQuote(gid)}`
    q.outFields = ['*']
    q.returnGeometry = false
    const res = await fl.queryFeatures(q)
    const statuses: Record<string, NotaSpeseCasisticaStatus> = {}
    const matricolaCounts = new Map<string, number>()
    ;(res?.features || []).forEach((f: any) => {
      const a = f?.attributes || {}
      const code = String(a.codice_casistica || '').trim()
      if (!code) return
      const value = Number(a.importo_riga)
      const qty = Number(a.quantita)
      const ref = String(a.riferimento_attrezzatura_id || '').trim()
      const isMeta = isRecuperableTesseraMetaForNotaSpeseCheck(a)
      const isTessera = isMeta || isTesseraElettronicaForNotaSpeseCheck(a.categoria_costo, a.descrizione_snapshot)
      const matricola = String(a.matricola_snapshot || '').trim()
      const tesseraMatricolaInvalida = isTessera && !isValidTesseraMatricolaForNotaSpeseCheck(matricola)
      if (isTessera && matricola) matricolaCounts.set(matricola, (matricolaCounts.get(matricola) || 0) + 1)

      // La riga tecnica della tessera recuperabile può avere importo 0 (cauzione non decurtata)
      // o negativo (cauzione decurtata): in quel caso l'unico requisito strutturale è la
      // matricola valida. Le righe di costo reali restano invece obbligatoriamente positive.
      const rowIncomplete = isMeta
        ? tesseraMatricolaInvalida
        : (!Number.isFinite(qty) || qty <= 0 || !Number.isFinite(value) || value <= 0 || tesseraMatricolaInvalida)
      const keys = ref ? [code, `${code}::${ref}`] : [code]
      keys.forEach(key => {
        const cur = statuses[key] || { total: 0, ordinaryTotal: 0, raTotal: 0, rows: 0, incompleteRows: 0 }
        const safeValue = Number.isFinite(value) ? value : 0
        cur.total += safeValue
        if (String(a.categoria_costo || '').trim().toUpperCase() === 'RA') cur.raTotal += safeValue
        else cur.ordinaryTotal += safeValue
        cur.rows += 1
        if (rowIncomplete) cur.incompleteRows += 1
        statuses[key] = cur
      })
    })
    const duplicateMatricole = Array.from(matricolaCounts.entries()).filter(([, count]) => count > 1).map(([value]) => value).sort()
    return { statuses, duplicateMatricole }
  }

  const notaSpeseStatusNetTotal = (status: NotaSpeseCasisticaStatus | undefined, percentualeSpeseGenerali: number): number => {
    const st = status || { total: 0, ordinaryTotal: 0, raTotal: 0, rows: 0, incompleteRows: 0 }
    const ordinary = Number(st.ordinaryTotal || 0)
    const pct = Number.isFinite(percentualeSpeseGenerali) ? percentualeSpeseGenerali : 0
    return ordinary + (ordinary * pct / 100) + Number(st.raTotal || 0)
  }

  // Attrezzature recuperabili di Art.30 con il relativo riferimento_attrezzatura_id reale
  // (letto dalle righe nota spese effettive, non dal vecchio campo di testo libero) e
  // un'etichetta leggibile risolta tramite il catalogo — usate per verificare, una per una,
  // che ciascuna abbia la propria nota spese compilata (rapporto 1 a 1).
  const getRecuperabiliAttrezzatureRefs = async (parentGlobalId: string): Promise<Array<{ id: string, label: string }>> => {
    const detailUrl = String(props.nsConfig?.detailUrl || '').trim()
    const gid = String(parentGlobalId || '').trim()
    if (!detailUrl || !gid) return []
    const FeatureLayer = await loadEsriModule<any>('esri/layers/FeatureLayer')
    const fl = new FeatureLayer({ url: detailUrl, outFields: ['*'] })
    if (typeof fl.load === 'function') { try { await fl.load() } catch {} }
    const q = fl.createQuery ? fl.createQuery() : {}
    q.where = `parent_globalid = ${sqlQuote(gid)}`
    q.outFields = ['codice_casistica', 'riferimento_attrezzatura_id', 'codice_voce_snapshot', 'matricola_snapshot']
    q.returnGeometry = false
    const res = await fl.queryFeatures(q)
    const seen = new Set<string>()
    const ids: string[] = []
    const matricolaById = new Map<string, string>()
    ;(res?.features || []).forEach((f: any) => {
      const a = f?.attributes || {}
      if (String(a.codice_casistica || '').trim() !== 'C104_ATTREZZATURE_DANNEGGIATE') return
      const id = String(a.riferimento_attrezzatura_id || '').trim()
      if (!id) return
      if (String(a.codice_voce_snapshot || '').trim() === NS_RECUPERABLE_TESSERA_META_CODE_CHECK) {
        const matricola = String(a.matricola_snapshot || '').trim()
        if (matricola) matricolaById.set(id, matricola)
      }
      if (seen.has(id)) return
      seen.add(id)
      ids.push(id)
    })
    if (ids.length === 0) return []
    const catalog = await loadAttrezzatureCatalogPdf(String(props.nsConfig?.attrezzatureParametriUrl || '').trim())
    const items = ids.map(id => ({ id, descrizione: catalog.get(attrezzaturaInstanceTipoCodePdf(id)) || id, matricola: matricolaById.get(id) || '' }))
    const totalsByDescrizione: Record<string, number> = {}
    items.forEach(item => { totalsByDescrizione[item.descrizione] = (totalsByDescrizione[item.descrizione] || 0) + 1 })
    const counters: Record<string, number> = {}
    return items.map(item => {
      let label: string
      if (item.matricola) {
        label = `${item.descrizione} - matricola ${item.matricola}`
      } else if (totalsByDescrizione[item.descrizione] > 1) {
        counters[item.descrizione] = (counters[item.descrizione] || 0) + 1
        label = `${item.descrizione} (${counters[item.descrizione]})`
      } else {
        label = item.descrizione
      }
      return { id: item.id, label }
    })
  }

  const findNotaSpeseWarnings = async (): Promise<{ blocking: string[]; confirmable: string[] }> => {
    // Controllo ad ogni inoltro della fase tecnica: IT → CS, CS → RIT, RIT → DT e DT → RIA.
    // Artt. 8 e 27: nota spese facoltativa (assenza/zero = avviso confermabile).
    // Artt. 30 e 39: quantificazione del rimborso/risarcimento obbligatoria (assenza/zero = blocco).
    if (!(role === 'IT' || role === 'CS' || role === 'RIT' || role === 'DT')) return { blocking: [], confirmable: [] }
    const selected = getSelectedNotaSpeseCasisticheCheck(data)
    if (selected.length === 0) return { blocking: [], confirmable: [] }
    const parentGlobalId = String(pickAttrCI(data, ['GlobalID', 'globalid', 'GLOBALID']) || '').trim()
    const checkData = await queryNotaSpeseStatusByCasistica(parentGlobalId)
    const statuses = checkData.statuses
    const blocking: string[] = []
    const confirmable: string[] = []
    const nsPercent = Number(pickAttrCI(data, ['ns_spese_generali_perc']))

    if (checkData.duplicateMatricole.length > 0) {
      blocking.push(`Matricole tessere duplicate nella stessa pratica: ${checkData.duplicateMatricole.join(', ')}.`)
    }

    for (const opt of selected) {
      const st = statuses[opt.codice] || { total: 0, ordinaryTotal: 0, raTotal: 0, rows: 0, incompleteRows: 0 }

      // Una nota spese iniziata ma strutturalmente incompleta non può essere inoltrata,
      // anche quando la nota spese sarebbe facoltativa: va completata oppure eliminata.
      if (st.incompleteRows > 0) {
        blocking.push(`${opt.label}: ${st.incompleteRows} ${st.incompleteRows === 1 ? 'riga incompleta' : 'righe incomplete'} (quantità/importo non validi o matricola assente)`)
      }

      if (opt.art === 30) {
        const counts = getArt30SelectionCountsForNotaSpeseCheck(data)
        const refs = await getRecuperabiliAttrezzatureRefs(parentGlobalId)

        if (counts.recuperabili > 0) {
          if (refs.length < counts.recuperabili) {
            const mancanti = counts.recuperabili - refs.length
            blocking.push(`${opt.label}: manca la quantificazione della nota spese per ${mancanti} ${mancanti === 1 ? 'attrezzatura recuperabile' : 'attrezzature recuperabili'}.`)
          }
          refs.forEach(ref => {
            const refStatus = statuses[`${opt.codice}::${ref.id}`] || { total: 0, ordinaryTotal: 0, raTotal: 0, rows: 0, incompleteRows: 0 }
            const netTotal = notaSpeseStatusNetTotal(refStatus, nsPercent)

            // La quantificazione del ripristino resta obbligatoria per la singola attrezzatura
            // recuperabile: il controllo va fatto sulle voci economiche reali, senza lasciare che
            // l'eventuale decurtazione della cauzione trasformi una nota non compilata in un caso
            // ambiguo. Il totale netto, invece, può essere pari a zero ma non può essere negativo.
            if (Number(refStatus.ordinaryTotal || 0) <= 0) {
              blocking.push(`${opt.label} — ${ref.label}: rimborso/ripristino non quantificato.`)
            }
            if (netTotal < 0) {
              blocking.push(`${opt.label} — ${ref.label}: totale della nota spese negativo dopo la decurtazione della cauzione.`)
            }
          })
        }

        if (counts.nonRecuperabili > 0) {
          const rimborso = Number(pickAttrCI(data, ['attrezzature_risarcimento_importo']))
          if (!Number.isFinite(rimborso) || rimborso <= 0) {
            blocking.push(`${opt.label}: risarcimento delle attrezzature non recuperabili non quantificato.`)
          }
        }

        // Copre anche dati legacy o Art.30 selezionato senza dettaglio attrezzature: deve comunque
        // esistere una quantificazione positiva del rimborso/risarcimento prima dell'inoltro.
        if (counts.recuperabili === 0 && counts.nonRecuperabili === 0) {
          const rimborso = Number(pickAttrCI(data, ['attrezzature_risarcimento_importo']))
          if (notaSpeseStatusNetTotal(st, nsPercent) <= 0 && (!Number.isFinite(rimborso) || rimborso <= 0)) {
            blocking.push(`${opt.label}: rimborso/risarcimento non quantificato.`)
          }
        }
        continue
      }

      if (opt.art === 39) {
        if (Number(st.total || 0) <= 0) {
          blocking.push(`${opt.label}: risarcimento danni non quantificato.`)
        }
        continue
      }

      // Art. 8 e Art. 27: la Nota spese è facoltativa SOLO se non è stata predisposta.
      // Nessuna riga = avviso confermabile. Se invece esiste almeno una riga, la Nota spese
      // è stata predisposta e deve essere completa: eventuali righe a quantità/importo zero
      // sono già intercettate sopra come bloccanti.
      if (st.rows === 0) confirmable.push(`${opt.label}: nota spese non predisposta`)
      else if (Number(st.total || 0) <= 0) blocking.push(`${opt.label}: nota spese predisposta ma priva di importo.`)
    }

    return { blocking: Array.from(new Set(blocking)), confirmable: Array.from(new Set(confirmable)) }
  }

  type CycleContext = { parentGlobalId: string, area: string, settore: string, username: string }

  const isAreaScopedCycleRole = (r: string): boolean => {
    const rr = String(r || '').trim().toUpperCase()
    return rr === 'RIT' || rr === 'DT' || rr === 'IA' || rr === 'RIA' || rr === 'DA'
  }

  const getCurrentCycleContext = (): CycleContext => {
    const giiRole: any = (window as any).__giiUserRole || {}
    const parentGlobalId = String(pickAttrCI(data, ['globalid', 'global_id', 'GlobalID', 'GLOBALID', 'parent_globalid']) || '')
    // Per una pratica già inizializzata, area e settore del ciclo/routing provengono
    // esclusivamente dai campi strutturati della pratica.
    const area = normalizeAreaLabel(pickAttrCI(data, ['area_cod', 'area', 'cod_area']))
    const practiceSettore = normalizeSettoreLabel(area, pickAttrCI(data, ['settore_cod', 'settore', 'cod_settore']))
    const settore = isAreaScopedCycleRole(role) ? '' : practiceSettore
    const username = String(giiRole.username || (window as any).__giiUser?.username || '').trim()
    return { parentGlobalId, area, settore, username }
  }

  const getCurrentCycleContextAsync = async (): Promise<CycleContext> => {
    const base = getCurrentCycleContext()
    const needsSettore = !isAreaScopedCycleRole(role)
    if (base.parentGlobalId && base.area && (!needsSettore || base.settore)) return base

    const attrs = await queryCurrentRecordAttrs()
    if (!attrs) return base

    const parentGlobalId = String(pickAttrCI(attrs, ['globalid', 'global_id', 'GlobalID', 'GLOBALID', 'parent_globalid']) || base.parentGlobalId || '')
    const attrsArea = normalizeAreaLabel(pickAttrCI(attrs, ['area_cod', 'area', 'cod_area']))
    const area = attrsArea || base.area
    const attrsSettore = normalizeSettoreLabel(area, pickAttrCI(attrs, ['settore_cod', 'settore', 'cod_settore']))
    const settore = isAreaScopedCycleRole(role) ? '' : (attrsSettore || base.settore)
    return { ...base, parentGlobalId, area, settore }
  }

  /**
   * Risolve lo username del destinatario dato il codice ruolo.
   * IT → it_assegnato_username, IA → ia_assegnato_username.
   * Altri ruoli → lookup in GII_utenti per ruolo+area+settore.
   */
  const resolveDestUser = (destRole: string): string => {
    if (!destRole) return ''
    const r = destRole.toUpperCase()
    if (r === 'IT') {
      return String(pickAttrCI(data, ['it_assegnato_username']) || '').trim()
    }
    if (r === 'IA') {
      return String(pickAttrCI(data, ['ia_assegnato_username']) || '').trim()
    }

    // Il Capo Settore destinatario dipende sempre dall'area/settore della pratica,
    // non dal profilo legacy o dal contesto generale dell'utente corrente.
    if (r === 'CS') {
      const areaPratica = getPracticeAreaForRouting()
      const settorePratica = getPracticeSettoreForRouting()
      return findDestUsername(_utentiCache, destRole, areaPratica, settorePratica)
    }

    // Caso speciale: RIA che chiede integrazione tecnica.
    // Il destinatario non è il Responsabile dell’istruttoria amministrativa, ma il RIT
    // dell'area tecnica di provenienza della pratica (AGR o TEC).
    if (role === 'RIA' && r === 'RIT') {
      const areaPratica = normalizeAreaLabel(pickAttrCI(data, ['area_cod', 'area', 'cod_area']))
      const settorePratica = normalizeSettoreLabel(areaPratica, pickAttrCI(data, ['settore_cod', 'settore', 'cod_settore']))
      return findDestUsername(_utentiCache, destRole, areaPratica, settorePratica)
    }

    const { area, settore } = getCurrentCycleContext()
    return findDestUsername(_utentiCache, destRole, area, settore)
  }

  const resolveDestUserAsync = async (destRole: string): Promise<string> => {
    await ensureUtentiCache()
    return resolveDestUser(destRole)
  }




  const buildCycleSummary = (eventoApertura: string, eventoChiusura: string, numCampi: number): string => {
    const parts = [String(eventoApertura || 'PRESA_IN_CARICO').trim()]
    if ((numCampi || 0) > 0) parts.push('AGGIORNAMENTO')
    if (eventoChiusura) parts.push(String(eventoChiusura).trim())
    const suffix = (numCampi || 0) > 0
      ? `${numCampi} campi del rapporto aggiornati`
      : 'nessun campo aggiornato'
    return `${parts.filter(Boolean).join(' + ')}: ${suffix}`
  }

  const queryOpenCycle = async (parentGlobalId: string, ruoloCompetente: string) => {
    const targetParts: string[] = []
    if (parentGlobalId) targetParts.push(`(${parentGlobalIdWhere('parent_globalid', parentGlobalId)})`)
    if (oid != null && Number.isFinite(Number(oid))) targetParts.push(`parent_objectid = ${Number(oid)}`)
    if (!targetParts.length) return null
    const logLayer = await getCycleLogLayer()
    if (!logLayer?.queryFeatures) return null
    const q = logLayer.createQuery ? logLayer.createQuery() : {}
    q.where = `(${targetParts.join(' OR ')}) AND ruolo_competente = ${sqlQuote(ruoloCompetente)} AND stato_record = 'APERTO'`
    q.outFields = ['*']
    q.returnGeometry = false
    q.num = 1
    const oidField = String(logLayer.objectIdField || 'OBJECTID')
    q.orderByFields = ['numero_ciclo_ruolo DESC', `${oidField} DESC`]
    const res = await logLayer.queryFeatures(q)
    return res?.features?.[0] || null
  }

  const queryLatestIncomingClosure = async (parentGlobalId: string, ruoloDestinatario: string): Promise<{ evento: string, ruolo: string, dt: number | null, note?: string, settoreIndicato?: string } | null> => {
    if (!parentGlobalId || !ruoloDestinatario) return null
    try {
      const logLayer = await getCycleLogLayer()
      if (!logLayer?.queryFeatures) return null
      const q = logLayer.createQuery ? logLayer.createQuery() : {}
      q.where = `(${parentGlobalIdWhere('parent_globalid', parentGlobalId)}) AND ruolo_destinatario = ${sqlQuote(ruoloDestinatario)} AND stato_record = 'CHIUSO'`
      const hasSettoreIndicato = Array.isArray(logLayer?.fields) && logLayer.fields.some((f: any) => String(f?.name || '').toLowerCase() === 'settore_indicato')
      q.outFields = ['evento_chiusura', 'ruolo_competente', 'dt_chiusura', 'note_chiusura', ...(hasSettoreIndicato ? ['settore_indicato'] : [])]
      q.returnGeometry = false
      q.num = 1
      const oidField = String(logLayer.objectIdField || 'OBJECTID')
      q.orderByFields = ['dt_chiusura DESC', `${oidField} DESC`]
      const res = await logLayer.queryFeatures(q)
      const a = res?.features?.[0]?.attributes || null
      if (!a) return null
      return {
        evento: String(a.evento_chiusura || '').trim().toUpperCase(),
        ruolo: String(a.ruolo_competente || '').trim().toUpperCase(),
        dt: Number.isFinite(Number(a.dt_chiusura)) ? Number(a.dt_chiusura) : null,
        note: String(a.note_chiusura || '').trim(),
        settoreIndicato: normalizeSettoreCod(a.settore_indicato)
      }
    } catch {
      return null
    }
  }

  React.useEffect(() => {
    const requestId = ++incomingWorkflowRequestRef.current
    // L'ultimo evento in ingresso descrive l'oggetto reale che il ruolo sta ricevendo
    // (nuova rilevazione, istruttoria, richiesta/esito integrazione, fascicolo o atto).
    // Viene quindi usato anche per rendere coerente il testo della presa in carico
    // senza dedurlo dalla sola presenza del numero di rapporto tecnico.
    if (!['IT', 'CS', 'RIT', 'DT', 'RIA', 'IA'].includes(role) || !selectionKey || !hasSel) {
      setIncomingWorkflowForUi(null)
      return
    }

    void (async () => {
      try {
        const ctx = await getCurrentCycleContextAsync()
        const incoming = await queryLatestIncomingClosure(String(ctx?.parentGlobalId || ''), role)
        if (incomingWorkflowRequestRef.current !== requestId || selectionKeyRef.current !== selectionKey) return
        setIncomingWorkflowForUi(incoming)
      } catch {
        if (incomingWorkflowRequestRef.current === requestId && selectionKeyRef.current === selectionKey) {
          setIncomingWorkflowForUi(null)
        }
      }
    })()
  }, [selectionKey, role, hasSel])

  // Settori proposti al TR dal Survey: ricalcolati dalle cartografie sul punto del TR
  // (il primo valore del punto nel registro dei cicli, se l'IT lo ha spostato; altrimenti
  // il punto attuale). Servono all'azione "Settore non competente" dell'IT.
  const calcolaSettoriPropostiTr = async (): Promise<string[]> => {
    const area = getPracticeAreaForRouting()
    if (area === 'TEC') return ['DS']
    const ctx = await getCurrentCycleContextAsync()
    const parentGlobalId = String(ctx?.parentGlobalId || '').trim()

    let lon: number | null = null
    let lat: number | null = null
    if (parentGlobalId) {
      const logLayer = await getCycleLogLayer()
      if (logLayer?.queryFeatures) {
        const logOid = String(logLayer.objectIdField || 'OBJECTID')
        const ql: any = logLayer.createQuery ? logLayer.createQuery() : {}
        ql.where = `(${parentGlobalIdWhere('parent_globalid', parentGlobalId)}) AND valori_prima_json LIKE '%coordinate_punto_mappa%'`
        ql.outFields = ['valori_prima_json', 'dt_apertura', logOid]
        ql.returnGeometry = false
        ql.orderByFields = ['dt_apertura ASC', `${logOid} ASC`]
        ql.num = 1
        const r = await logLayer.queryFeatures(ql)
        const prima = parseCycleAuditJson(r?.features?.[0]?.attributes?.valori_prima_json)
        const m = String(prima.coordinate_punto_mappa ?? '').match(/Lon\s+(-?\d+(?:\.\d+)?)\s*-\s*Lat\s+(-?\d+(?:\.\d+)?)/i)
        if (m) { lon = Number(m[1]); lat = Number(m[2]) }
      }
    }
    if (lon == null || lat == null) {
      const { layer } = await resolveLayer(active?.state?.ds)
      if (!layer?.queryFeatures) return []
      const q: any = layer.createQuery ? layer.createQuery() : {}
      q.objectIds = [Number(oid)]
      q.outFields = [String(layer.objectIdField || idFieldNameFromSel || 'OBJECTID')]
      q.returnGeometry = true
      q.outSpatialReference = { wkid: 4326 }
      const res = await layer.queryFeatures(q)
      const g = res?.features?.[0]?.geometry
      const x = Number(g?.longitude ?? g?.x)
      const y = Number(g?.latitude ?? g?.y)
      if (!Number.isFinite(x) || !Number.isFinite(y) || (x === 0 && y === 0)) return []
      lon = x
      lat = y
    }

    const [FeatureLayer, Point] = await Promise.all([
      loadEsriModule<any>('esri/layers/FeatureLayer'),
      loadEsriModule<any>('esri/geometry/Point')
    ])
    const punto = new Point({ longitude: lon, latitude: lat, spatialReference: { wkid: 4326 } })
    const settoriNelPunto = async (url: string, where: string, distanza: number | null): Promise<string[]> => {
      const fl = new FeatureLayer({ url })
      if (typeof fl.load === 'function') await fl.load()
      const q: any = fl.createQuery ? fl.createQuery() : {}
      q.where = where
      q.geometry = punto
      q.spatialRelationship = 'intersects'
      if (distanza != null) { q.distance = distanza; q.units = 'meters' }
      q.outFields = ['Codice_set']
      q.returnGeometry = false
      const res = await fl.queryFeatures(q)
      return (Array.isArray(res?.features) ? res.features : [])
        .map((f: any) => String(pickAttrCI(f?.attributes || {}, ['Codice_set']) ?? '').trim().toUpperCase())
        .filter((c: string) => /^[A-Z0-9_]{1,10}$/.test(c))
    }
    const gruppi = await Promise.all([
      settoriNelPunto(GII_DISTRETTI_LORDI_URL, '1=1', null),
      settoriNelPunto(GII_RETE_IRRIGUA_URL, "Stato = 'Attivo'", GII_DATI_TECNICI_BUFFER_M),
      settoriNelPunto(GII_MANUFATTI_URL, '1=1', GII_DATI_TECNICI_BUFFER_M)
    ])
    const out: string[] = []
    gruppi.flat().forEach(c => { if (!out.includes(c)) out.push(c) })
    return out
  }

  React.useEffect(() => {
    const key = selectionKey ? `${selectionKey}|${role}` : ''
    const origine = toNumOrNull(pickAttrCI(data, ['origine_pratica', 'Origine_pratica', 'ORIGINE_PRATICA']))
    if (role !== 'IT' || !hasSel || !key || (origine != null && origine !== 1)) {
      setSettoriPropostiTr(null)
      return
    }
    let cancelled = false
    setSettoriPropostiTr({ key, loading: true, codici: [] })
    void (async () => {
      try {
        const codici = await calcolaSettoriPropostiTr()
        if (!cancelled) setSettoriPropostiTr({ key, loading: false, codici })
      } catch (e) {
        console.warn('[GII-Azioni] Settori proposti al TR non calcolabili:', e)
        if (!cancelled) setSettoriPropostiTr({ key, loading: false, codici: [] })
      }
    })()
    return () => { cancelled = true }
  }, [selectionKey, role, hasSel])

  const getNextCycleNumber = async (parentGlobalId: string, ruoloCompetente: string): Promise<number> => {
    if (!parentGlobalId) return 1
    const logLayer = await getCycleLogLayer()
    if (!logLayer?.queryFeatures) return 1
    const q = logLayer.createQuery ? logLayer.createQuery() : {}
    q.where = `(${parentGlobalIdWhere('parent_globalid', parentGlobalId)}) AND ruolo_competente = ${sqlQuote(ruoloCompetente)}`
    q.outFields = ['numero_ciclo_ruolo']
    q.returnGeometry = false
    q.num = 1
    const oidField = String(logLayer.objectIdField || 'OBJECTID')
    q.orderByFields = ['numero_ciclo_ruolo DESC', `${oidField} DESC`]
    try {
      const res = await logLayer.queryFeatures(q)
      const lastNum = Number(res?.features?.[0]?.attributes?.numero_ciclo_ruolo || 0)
      return Number.isFinite(lastNum) && lastNum > 0 ? lastNum + 1 : 1
    } catch {
      return 1
    }
  }

  const openCycleLog = async (opts: { eventoApertura?: string, fase?: string, context?: Partial<CycleContext>, forceNew?: boolean }) => {
    if (writesBlocked()) return
    try {
      if (oid == null) return
      const fallbackCtx = opts.context?.parentGlobalId ? null : await getCurrentCycleContextAsync()
      const parentGlobalId = String(opts.context?.parentGlobalId || fallbackCtx?.parentGlobalId || '').trim()
      const area = String(opts.context?.area || fallbackCtx?.area || '').trim()
      const settore = String(opts.context?.settore || fallbackCtx?.settore || '').trim()
      const username = String(opts.context?.username || fallbackCtx?.username || '').trim()
      if (!parentGlobalId) {
        console.warn('[GII_LOG_EVENTI_CICLI] Apertura ciclo saltata: parent_globalid non disponibile.', { oid, role })
        return
      }
      const logLayer = await getCycleLogLayer()
      if (!logLayer?.applyEdits) return
      if (!opts.forceNew) {
        const existing = await queryOpenCycle(parentGlobalId, role)
        if (existing) return
      }
      const nextNum = await getNextCycleNumber(parentGlobalId, role)
      const attrsRaw: Record<string, any> = {
        parent_globalid: parentGlobalId,
        parent_objectid: oid,
        numero_ciclo_ruolo: nextNum,
        ruolo_competente: role,
        utente_operatore: username,
        stato_record: 'APERTO',
        evento_apertura: opts.eventoApertura || 'PRESA_IN_CARICO',
        dt_apertura: Date.now(),
        area,
        settore,
        fase: opts.fase || role,
        session_id: sessionIdRef.current,
        num_campi_modificati: 0,
        campi_modificati: '',
        valori_prima_json: '',
        valori_dopo_json: '',
        riepilogo_ciclo: ''
      }
      const attrs = filterAttrsForLayer(attrsRaw, logLayer)
      const addRes = await logLayer.applyEdits({ addFeatures: [{ attributes: attrs }] })
      const add = addRes?.addFeatureResults?.[0] || addRes?.addResults?.[0] || null
      if (add?.error) throw new Error(add.error.message || JSON.stringify(add.error))
      notifyWorkflowLogChanged()
    } catch (e) {
      console.warn('[GII_LOG_EVENTI_CICLI] Errore apertura ciclo:', e)
    }
  }

  const notifyWorkflowLogChanged = () => {
    // Mantenuta solo come compatibilità interna: il refresh operativo viene
    // eseguito una sola volta dai chiamanti, dopo applyEdits sul record e dopo
    // scrittura del LOG eventi/cicli.
    try { window.dispatchEvent(new CustomEvent('gii-log-eventi-cicli-changed', { detail: { source: 'gii-azioni', oid, role, ts: Date.now() } })) } catch {}
  }

  const parseCycleAuditJson = (v: any): Record<string, any> => {
    if (!v) return {}
    if (typeof v === 'object' && !Array.isArray(v)) return { ...(v as any) }
    try {
      const parsed = JSON.parse(String(v))
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
    } catch {
      return {}
    }
  }

  const CYCLE_AUDIT_ATTACHMENTS_KEY = 'gii_allegati_modificati'

  const normalizeCycleAuditComparable = (fieldName: string, v: any): string => {
    const k = String(fieldName || '').trim().toLowerCase()
    if (v == null) return ''
    if (v instanceof Date) return Number.isNaN(v.getTime()) ? '' : String(v.getTime())
    if (typeof v === 'number') return Number.isFinite(v) ? String(v) : ''
    if (typeof v === 'boolean') return v ? '1' : '0'
    const raw = String(v).trim()
    if ((k.includes('data') || k.startsWith('dt_')) && /^\d{12,}$/.test(raw)) {
      const n = Number(raw)
      return Number.isFinite(n) ? String(n) : raw
    }
    return raw
  }

  const formatCycleAuditDateTime = (v: any): string => {
    if (v == null || v === '') return ''
    try {
      const n = Number(v)
      const d = Number.isFinite(n) && n > 0 ? new Date(n) : new Date(String(v))
      if (Number.isNaN(d.getTime())) return ''
      const dd = String(d.getDate()).padStart(2, '0')
      const mm = String(d.getMonth() + 1).padStart(2, '0')
      const yy = String(d.getFullYear())
      const hh = String(d.getHours()).padStart(2, '0')
      const mi = String(d.getMinutes()).padStart(2, '0')
      return `${dd}/${mm}/${yy} ${hh}:${mi}`
    } catch {
      return ''
    }
  }

  const toCycleAuditStoredValue = (fieldName: string, v: any): any => {
    const k = String(fieldName || '').trim().toLowerCase()
    if (v == null) return ''
    if (v instanceof Date) return Number.isNaN(v.getTime()) ? '' : formatCycleAuditDateTime(v.getTime())
    if (typeof v === 'number') {
      if (k.includes('data') || k.startsWith('dt_')) return formatCycleAuditDateTime(v) || v
      return Number.isFinite(v) ? v : ''
    }
    if (typeof v === 'boolean') return v ? 1 : 0
    return String(v).trim()
  }

  const isWorkflowAuditField = (fieldName: string): boolean => {
    const k = String(fieldName || '').trim().toLowerCase()
    if (!k) return false
    if (k === 'objectid' || k === 'globalid') return false
    if (k === 'creationdate' || k === 'creator' || k === 'editdate' || k === 'editor') return false
    if (k === 'origine_pratica' || k === 'utente_loggato' || k === 'area_cod' || k === 'settore_cod' || k === 'req_point') return false
    if (k === 'start' || k === 'end') return false
    if (k.startsWith('gii_')) return false
    if (k.startsWith('stato_') || k.startsWith('dt_stato_')) return false
    if (k.startsWith('presa_in_carico_') || k.startsWith('dt_presa_in_carico_')) return false
    if (k.startsWith('esito_') || k.startsWith('dt_esito_')) return false
    if (k.startsWith('it_assegnato_') || k.startsWith('ri_assegnato_')) return false
    if (k.startsWith('dt_assegnazione_')) return false
    if (k.startsWith('note_')) return false
    if (k.startsWith('ns_')) return false
    if (k.startsWith('dt_')) return false
    return true
  }

  const buildWorkflowActionAuditDelta = (attributesIn: Record<string, any>) => {
    const oldMap: Record<string, any> = {}
    const newMap: Record<string, any> = {}
    const before = data || {}
    for (const field of Object.keys(attributesIn || {})) {
      if (!isWorkflowAuditField(field)) continue
      const prevVal = pickAttrCI(before, [field])
      const nextVal = attributesIn[field]
      if (normalizeCycleAuditComparable(field, prevVal) === normalizeCycleAuditComparable(field, nextVal)) continue
      oldMap[field] = toCycleAuditStoredValue(field, prevVal)
      newMap[field] = toCycleAuditStoredValue(field, nextVal)
    }
    return { oldMap, newMap }
  }

  const mergeWorkflowActionAuditMaps = (baseOld: Record<string, any>, baseNew: Record<string, any>, deltaOld: Record<string, any>, deltaNew: Record<string, any>) => {
    const oldMap: Record<string, any> = { ...(baseOld || {}) }
    const newMap: Record<string, any> = { ...(baseNew || {}) }
    const changedKeys = Array.from(new Set([...Object.keys(deltaOld || {}), ...Object.keys(deltaNew || {})]))
    for (const field of changedKeys) {
      if (!(field in oldMap)) oldMap[field] = deltaOld[field]
      newMap[field] = deltaNew[field]
      if (normalizeCycleAuditComparable(field, oldMap[field]) === normalizeCycleAuditComparable(field, newMap[field])) {
        delete oldMap[field]
        delete newMap[field]
      }
    }
    // I metadati delle modifiche agli allegati viaggiano nello stesso JSON del ciclo
    // per non richiedere campi aggiuntivi nel layer, ma non sono campi della feature madre.
    const fields = Object.keys(newMap)
      .filter(field => String(field || '').trim().toLowerCase() !== CYCLE_AUDIT_ATTACHMENTS_KEY)
      .sort((a, b) => a.localeCompare(b))
    return { oldMap, newMap, fields }
  }

  const closeCycleLog = async (opts: { eventoChiusura: string, ruoloDestinatario?: string, utenteDestinatario?: string, noteChiusura?: string, fase?: string, settoreIndicato?: string, auditOldMap?: Record<string, any>, auditNewMap?: Record<string, any> }) => {
    if (writesBlocked()) return
    try {
      if (oid == null) return
      const { parentGlobalId, area, settore, username } = await getCurrentCycleContextAsync()
      if (!parentGlobalId && (oid == null || !Number.isFinite(Number(oid)))) {
        console.warn('[GII_LOG_EVENTI_CICLI] Chiusura ciclo saltata: riferimenti pratica non disponibili.', { oid, role })
        return
      }
      const logLayer = await getCycleLogLayer()
      if (!logLayer?.applyEdits) return
      const feature = await queryOpenCycle(parentGlobalId, role)

      if (!feature?.attributes) {
        if (!parentGlobalId) {
          console.warn('[GII_LOG_EVENTI_CICLI] Nessun ciclo aperto trovato e parent_globalid non disponibile: creazione record chiuso saltata.', { oid, role })
          return
        }
        // Nessun ciclo APERTO trovato (es. IT origine=2 che non passa dalla presa in carico).
        // Creo un record completo direttamente come CHIUSO (apertura + chiusura in un colpo).
        const nextNum = await getNextCycleNumber(parentGlobalId, role)
        const now = Date.now()
        let itOpenRaw: any = role === 'IT'
          ? pickAttrCI(data, ['dt_presa_in_carico_IT', 'DT_PRESA_IN_CARICO_IT', 'dt_stato_IT', 'DT_STATO_IT'])
          : null
        if (role === 'IT' && (itOpenRaw == null || itOpenRaw === '')) {
          const currentAttrs = await queryCurrentRecordAttrs()
          itOpenRaw = pickAttrCI(currentAttrs || {}, ['dt_presa_in_carico_IT', 'DT_PRESA_IN_CARICO_IT', 'dt_stato_IT', 'DT_STATO_IT'])
        }
        const itOpenNum = itOpenRaw != null && itOpenRaw !== '' ? Number(itOpenRaw) : NaN
        const syntheticOpenTs = role === 'IT' && Number.isFinite(itOpenNum) && itOpenNum > 0 ? itOpenNum : now
        const auditDelta = mergeWorkflowActionAuditMaps({}, {}, opts.auditOldMap || {}, opts.auditNewMap || {})
        const numCampi = auditDelta.fields.length
        const summary = buildCycleSummary('CREAZIONE', opts.eventoChiusura, numCampi)
        const newRaw: Record<string, any> = {
          parent_globalid: parentGlobalId,
          parent_objectid: oid,
          numero_ciclo_ruolo: nextNum,
          ruolo_competente: role,
          utente_operatore: username,
          stato_record: 'CHIUSO',
          evento_apertura: 'CREAZIONE',
          dt_apertura: syntheticOpenTs,
          evento_chiusura: opts.eventoChiusura,
          dt_chiusura: now,
          ruolo_destinatario: opts.ruoloDestinatario || '',
          utente_destinatario: opts.utenteDestinatario || '',
          note_chiusura: opts.noteChiusura || '',
          settore_indicato: opts.settoreIndicato || null,
          area,
          settore,
          fase: opts.fase || role,
          session_id: sessionIdRef.current,
          num_campi_modificati: numCampi,
          campi_modificati: auditDelta.fields.join(', '),
          valori_prima_json: Object.keys(auditDelta.oldMap).length > 0 ? JSON.stringify(auditDelta.oldMap) : '',
          valori_dopo_json: Object.keys(auditDelta.newMap).length > 0 ? JSON.stringify(auditDelta.newMap) : '',
          riepilogo_ciclo: summary
        }
        const newAttrs = filterAttrsForLayer(newRaw, logLayer)
        const addRes = await logLayer.applyEdits({ addFeatures: [{ attributes: newAttrs }] })
        const add = addRes?.addFeatureResults?.[0] || addRes?.addResults?.[0] || null
        if (add?.error) throw new Error(add.error.message || JSON.stringify(add.error))
        notifyWorkflowLogChanged()
        return
      }

      const attrs = feature.attributes || {}
      const auditDelta = mergeWorkflowActionAuditMaps(
        parseCycleAuditJson(attrs.valori_prima_json),
        parseCycleAuditJson(attrs.valori_dopo_json),
        opts.auditOldMap || {},
        opts.auditNewMap || {}
      )
      const numCampi = auditDelta.fields.length
      const summary = buildCycleSummary(String(attrs.evento_apertura || 'PRESA_IN_CARICO'), opts.eventoChiusura, numCampi)
      const updRaw: Record<string, any> = {
        [String(logLayer.objectIdField || 'OBJECTID')]: getObjectIdValue(attrs, logLayer),
        utente_operatore: username || attrs.utente_operatore || '',
        evento_chiusura: opts.eventoChiusura,
        dt_chiusura: Date.now(),
        ruolo_destinatario: opts.ruoloDestinatario || '',
        utente_destinatario: opts.utenteDestinatario || '',
        note_chiusura: opts.noteChiusura || '',
        settore_indicato: opts.settoreIndicato || null,
        area: area || attrs.area || '',
        settore: settore || attrs.settore || '',
        fase: opts.fase || attrs.fase || role,
        session_id: sessionIdRef.current,
        num_campi_modificati: numCampi,
        campi_modificati: auditDelta.fields.join(', '),
        valori_prima_json: Object.keys(auditDelta.oldMap).length > 0 ? JSON.stringify(auditDelta.oldMap) : '',
        valori_dopo_json: Object.keys(auditDelta.newMap).length > 0 ? JSON.stringify(auditDelta.newMap) : '',
        riepilogo_ciclo: summary,
        stato_record: 'CHIUSO'
      }
      const upd = filterAttrsForLayer(updRaw, logLayer)
      const updRes = await logLayer.applyEdits({ updateFeatures: [{ attributes: upd }] })
      const updResult = updRes?.updateFeatureResults?.[0] || updRes?.updateResults?.[0] || null
      if (updResult?.error) throw new Error(updResult.error.message || JSON.stringify(updResult.error))
      notifyWorkflowLogChanged()
    } catch (e) {
      console.warn('[GII_LOG_EVENTI_CICLI] Errore chiusura ciclo:', e)
    }
  }

  const getSchemaFieldNameCI = (schemaFields: Record<string, any>, name: string): string | null => {
    const ci: Record<string, string> = {}
    Object.keys(schemaFields || {}).forEach(k => { ci[String(k).toLowerCase()] = k })
    return ci[String(name).toLowerCase()] || null
  }

  const getPracticeAreaForRouting = (): string => {
    return normalizeAreaLabel(pickAttrCI(data, ['area_cod', 'area', 'cod_area']))
  }

  const getPracticeSettoreForRouting = (): string => {
    if (settoreRoutingOverrideRef.current) return settoreRoutingOverrideRef.current
    const areaPratica = getPracticeAreaForRouting()
    return normalizeSettoreLabel(areaPratica, pickAttrCI(data, ['settore_cod', 'settore', 'cod_settore']))
  }

  const makeGiiRoleTag = (r: string, opts?: { area?: string, settore?: string }): string => {
    const rr = String(r || '').trim().toUpperCase()
    const area = normalizeAreaLabel(opts?.area || '')
    const settore = normalizeSettoreCod(opts?.settore || '')

    if (rr === 'RIA') return 'RIA'
    if (rr === 'IA') return 'IA-AMM'
    if (rr === 'DT') return area ? `DIR-${area}` : 'DIR'
    if (rr === 'RIT') return area ? `RIT-${area}` : 'RIT'
    if (rr === 'CS') return settore ? `CS-${settore}` : 'CS'
    if (rr === 'IT') return settore ? `IT-${settore}` : 'IT'
    if (rr === 'TR') return settore ? `TR-${settore}` : 'TR'
    return rr
  }

  const makeGiiActorLabel = (r: string, _username: string, opts?: { area?: string, settore?: string }): string => {
    // GII_da/GII_a contengono solo il tag strutturato di routing.
    // L'identità dell'utente resta nei campi di assegnazione e nel log eventi.
    return makeGiiRoleTag(r, opts)
  }

  const makeGiiSenderRoleLabel = (r: string): string => {
    const rr = String(r || '').trim().toUpperCase()
    if (rr === 'TR') return 'Tecnico rilevatore'
    if (rr === 'IT') return 'Istruttore tecnico'
    if (rr === 'CS') return 'Capo Settore'
    if (rr === 'RIT') return 'Responsabile dell’istruttoria tecnica'
    if (rr === 'DT') return 'Direttore d’Area'
    if (rr === 'IA') return 'Istruttore amministrativo'
    if (rr === 'RIA') return 'Responsabile dell’istruttoria amministrativa'
    if (rr === 'DA') return 'Direttore Area AA. GG. e P.F.'
    return rr || '—'
  }

  const getRoutingMetaForRole = (r: string, opts?: { technicalIntegration?: boolean }) => {
    const rr = String(r || '').trim().toUpperCase()
    const areaPratica = getPracticeAreaForRouting()
    const settorePratica = getPracticeSettoreForRouting()

    if (rr === 'RIA' || rr === 'IA' || rr === 'DA') {
      return { area: 'AMM', settore: '' }
    }

    // Caso importante: integrazione tecnica chiesta da RIA.
    // Il destinatario è il RIT dell'area tecnica di provenienza della pratica,
    // non il Responsabile dell’istruttoria amministrativa.
    if (opts?.technicalIntegration && rr === 'RIT') {
      return { area: areaPratica, settore: '' }
    }

    if (rr === 'RIT' || rr === 'DT') {
      return { area: areaPratica, settore: '' }
    }

    // Per i destinatari settoriali (CS/IT/TR) va usato il settore della pratica,
    // non il settore del ruolo che sta eseguendo l'azione. Altrimenti, ad esempio,
    // un rimando RIT -> CS finisce sul settore del RIT e non sul distretto CS corretto.
    return { area: areaPratica, settore: settorePratica }
  }

  const addGiiRoutingFields = (
    upd: Record<string, any>,
    ruoloDest: string,
    mode: 'TRASMISSIONE' | 'INTEGRAZIONE',
    opts?: { technicalIntegration?: boolean, destUsername?: string, externalDestLabel?: string }
  ) => {
    try {
      const schemaFields: Record<string, any> = (ds as any)?.getSchema?.()?.fields || {}
      const fDa = getSchemaFieldNameCI(schemaFields, 'GII_da') || realFieldName('GII_da') || 'GII_da'
      const fA = getSchemaFieldNameCI(schemaFields, 'GII_a') || realFieldName('GII_a') || 'GII_a'
      const fDt = getSchemaFieldNameCI(schemaFields, 'GII_dt') || realFieldName('GII_dt') || 'GII_dt'
      const fTrasm = getSchemaFieldNameCI(schemaFields, 'GII_trasm') || realFieldName('GII_trasm') || 'GII_trasm'
      const fRim = getSchemaFieldNameCI(schemaFields, 'GII_rim') || realFieldName('GII_rim') || 'GII_rim'
      const fArch = getSchemaFieldNameCI(schemaFields, 'GII_arch') || realFieldName('GII_arch') || 'GII_arch'

      const ctx = getCurrentCycleContext()
      const destMeta = getRoutingMetaForRole(ruoloDest, opts)
      const mittente = makeGiiActorLabel(role, ctx.username, { area: ctx.area, settore: ctx.settore })
      const destinatario = String(opts?.externalDestLabel || '').trim() || makeGiiActorLabel(ruoloDest, opts?.destUsername || resolveDestUser(ruoloDest), destMeta)

      upd[fDa] = mittente
      upd[fA] = destinatario
      upd[fDt] = Date.now()
      upd[fTrasm] = mode === 'TRASMISSIONE' ? 1 : 0
      upd[fRim] = mode === 'INTEGRAZIONE' ? 1 : 0
      upd[fArch] = 0
    } catch {}
  }

  const attivitaLayerRef = React.useRef<any>(null)

  const getAttivitaLayer = async (): Promise<any> => {
    if (writesBlocked()) throw new Error('Modalità di sola consultazione.')
    if (attivitaLayerRef.current?.applyEdits) return attivitaLayerRef.current
    await ensureAttivitaCorrentiJsonOnlyQueryFormat()
    const FeatureLayer = await loadEsriModule<any>('esri/layers/FeatureLayer')
    const fl = new FeatureLayer({ url: GII_ATTIVITA_CORRENTI_URL, outFields: ['*'] })
    if (typeof fl?.load === 'function') await fl.load()
    attivitaLayerRef.current = fl
    return fl
  }

  const shortReportNumberForActivity = (overrideAttrs?: Record<string, any>): string => {
    const merged = { ...(data || {}), ...(overrideAttrs || {}) }
    return buildPracticeCodeFromData(merged, oid)
  }

  const getActivityParentGlobalId = async (): Promise<string> => {
    const fromData = String(pickAttrCI(data, ['globalid', 'GlobalID', 'GLOBALID', 'global_id', 'parent_globalid']) || '').trim()
    if (fromData) return fromData
    const fresh = await queryCurrentRecordAttrs()
    return String(pickAttrCI(fresh || {}, ['globalid', 'GlobalID', 'GLOBALID', 'global_id', 'parent_globalid']) || '').trim()
  }

  const activitySubTypeFromEvent = (evento: string, ruoloMittente: string, ruoloDest: string, opts?: { technicalIntegration?: boolean }): string => {
    const ev = String(evento || '').trim().toUpperCase()
    const src = String(ruoloMittente || '').trim().toUpperCase()
    if (ev === 'RESPINTA') {
      const csHasAssignedIt = String(pickAttrCI(data, ['it_assegnato_username', 'IT_ASSEGNATO_USERNAME', 'it_assegnato_da', 'IT_ASSEGNATO_DA']) || '').trim() !== '' ||
        !isEmptyValue(pickAttrCI(data, ['dt_assegnazione_it', 'DT_ASSEGNAZIONE_IT']))
      return src === 'CS' && !csHasAssignedIt ? 'RILEVAZIONE_RESPINTA' : 'ISTRUTTORIA_TECNICA_RESPINTA'
    }
    return ev || 'ISTRUTTORIA_ASSEGNATA'
  }

  const activityTitleForSubtype = (subtipo: string): string => {
    const st = String(subtipo || '').trim().toUpperCase()
    const labels: Record<string, string> = {
      NUOVO_RAPPORTO: 'Nuova rilevazione',
      NUOVA_RILEVAZIONE_TRASMESSA: 'Nuova rilevazione trasmessa',
      ISTRUTTORIA_ASSEGNATA: 'Istruttoria assegnata',
      ISTRUTTORIA_TRASMESSA_VERIFICA: 'Istruttoria trasmessa per verifica',
      INTEGRAZIONE_TRASMESSA_VERIFICA: 'Esito integrazione trasmesso',
      ISTRUTTORIA_VERIFICATA: 'Istruttoria verificata',
      ISTRUTTORIA_TECNICA_VALIDATA: 'Istruttoria validata',
      INTEGRAZIONE_TECNICA_TRASMESSA_VERIFICA: 'Esito integrazione trasmesso',
      ISTRUTTORIA_TECNICA_APPROVATA: 'Istruttoria approvata',
      ISTRUTTORIA_AMMINISTRATIVA_ASSEGNATA: 'Istruttoria assegnata',
      FASCICOLO_TRASMESSO_VERIFICA: 'Fascicolo trasmesso per verifica',
      ISTRUTTORIA_AMMINISTRATIVA_VALIDATA: 'Istruttoria validata',
      ISTRUTTORIA_RIMANDATA_INTEGRAZIONE: 'Istruttoria rimandata per integrazione',
      FASCICOLO_RIMANDATO_INTEGRAZIONE: 'Fascicolo rimandato per integrazione',
      ESITO_INTEGRAZIONE_TRASMESSO: 'Esito integrazione trasmesso',
      ESITO_INTEGRAZIONE_TECNICA_TRASMESSO: 'Esito integrazione trasmesso',
      ATTO_ACCERTAMENTO_TRASMESSO_VERIFICA: 'Atto di accertamento trasmesso per verifica',
      ATTO_ACCERTAMENTO_RIMANDATO_INTEGRAZIONE: 'Atto di accertamento rimandato per integrazione',
      ATTO_ACCERTAMENTO_APPROVATO: 'Atto di accertamento approvato',
      RILEVAZIONE_RESPINTA: 'Rilevazione respinta',
      ISTRUTTORIA_TECNICA_RESPINTA: 'Istruttoria respinta'
    }
    return labels[st] || 'Attività da prendere in carico'
  }

  const activityMessageForSubtype = (subtipo: string, numeroRapporto: string): string => {
    const st = String(subtipo || '').trim().toUpperCase()
    const n = String(numeroRapporto || '').trim() || '—'
    if (st === 'NUOVO_RAPPORTO' || st === 'NUOVA_RILEVAZIONE_TRASMESSA') return `Rilevazione n. ${n} da prendere in carico.`
    if (st === 'ISTRUTTORIA_ASSEGNATA' || st === 'ISTRUTTORIA_AMMINISTRATIVA_ASSEGNATA') return `Pratica n. ${n} assegnata e da prendere in carico.`
    if (st === 'ISTRUTTORIA_RIMANDATA_INTEGRAZIONE') return `Istruttoria n. ${n} rimandata per integrazione e da prendere in carico.`
    if (st === 'FASCICOLO_RIMANDATO_INTEGRAZIONE') return `Fascicolo della pratica n. ${n} rimandato per integrazione e da prendere in carico.`
    if (st === 'ATTO_ACCERTAMENTO_RIMANDATO_INTEGRAZIONE') return `Atto di accertamento della pratica n. ${n} rimandato per integrazione e da prendere in carico.`
    if (st === 'RILEVAZIONE_RESPINTA') return `Rilevazione respinta sulla pratica n. ${n}.`
    if (st === 'ISTRUTTORIA_TECNICA_RESPINTA') return `Istruttoria respinta sulla pratica n. ${n}.`
    return `Pratica n. ${n} da prendere in carico.`
  }

  const hasPendingIntegrationRequestForRole = (targetRoleRaw: string): boolean => {
    const targetRole = String(targetRoleRaw || '').trim().toUpperCase()
    if (!targetRole || !data) return false

    // Dal nuovo modello IA l'esito_IA descrive esclusivamente il giudizio
    // sull'istruttoria (Conforme / Non conforme). Non e' piu' un marker di
    // richiesta di integrazione. I cicli di integrazione amministrativa che
    // coinvolgono IA vengono riconosciuti dagli eventi strutturati del log e
    // dal routing corrente, non dal valore di esito_IA.
    if (targetRole === 'IA') return false

    const stateOnly = usesStateOnlyWorkflow(targetRole)
    const value = toNumOrNull(pickAttrCI(
      data,
      stateOnly
        ? [`stato_${targetRole}`, `STATO_${targetRole}`]
        : [`esito_${targetRole}`, `ESITO_${targetRole}`]
    ))
    return value === (stateOnly ? STATO_INTEGRAZIONE : ESITO_INTEGRAZIONE)
  }

  // Durante la risalita di un'integrazione l'allarme resta "Esito integrazione ricevuto"
  // anche per i ruoli intermedi. Il ciclo termina quando raggiunge il ruolo che aveva
  // richiesto l'integrazione; dal passaggio successivo si torna al percorso ordinario.
  const hasPendingIntegrationRequesterAtOrAboveDest = (ruoloDestRaw: string): boolean => {
    const dest = normalizeActivityDestRole(ruoloDestRaw)
    const requestersByDest: Record<string, string[]> = {
      CS: ['CS', 'RIT', 'DT', 'RIA'],
      RIT: ['RIT', 'DT', 'RIA'],
      DT: ['DT', 'RIA'],
      RIA: ['RIA'],
      IA: ['IA']
    }
    return (requestersByDest[dest] || []).some(hasPendingIntegrationRequestForRole)
  }

  const isIntegrationRequestEvent = (ev: string): boolean => [
    'ISTRUTTORIA_RIMANDATA_INTEGRAZIONE',
    'FASCICOLO_RIMANDATO_INTEGRAZIONE',
    'ATTO_ACCERTAMENTO_RIMANDATO_INTEGRAZIONE'
  ].includes(ev)

  const isExplicitIntegrationReturnEvent = (ev: string): boolean =>
    ev === 'ESITO_INTEGRAZIONE_TRASMESSO'

  const isOrdinaryInstructionEvent = (ev: string): boolean => [
    'ISTRUTTORIA_ASSEGNATA',
    'ISTRUTTORIA_AMMINISTRATIVA_ASSEGNATA',
    'ISTRUTTORIA_TRASMESSA_VERIFICA',
    'ISTRUTTORIA_VERIFICATA',
    'ISTRUTTORIA_TECNICA_VALIDATA',
    'ISTRUTTORIA_TECNICA_APPROVATA'
  ].includes(ev)

  // Gli allarmi non descrivono il ruolo né suggeriscono l'azione da compiere.
  // Distinguono soltanto il tipo di ingresso della pratica:
  // nuova rilevazione, nuova istruttoria, richiesta di integrazione, esito integrazione.
  const activityTitleForEvent = (subtipo: string, evento: string, ruoloMittente: string, ruoloDestRaw: string): string => {
    const ev = String(evento || subtipo || '').trim().toUpperCase()
    const dest = normalizeActivityDestRole(ruoloDestRaw)

    if (ev === 'NUOVA_RILEVAZIONE_TRASMESSA' && dest === 'CS') return 'Nuova rilevazione ricevuta'
    if (ev === EVENTO_TRASFERIMENTO_SETTORE && dest === 'CS') return 'Nuova rilevazione ricevuta'
    if (ev === EVENTO_SETTORE_NON_COMPETENTE && dest === 'CS') return 'Istruttoria trasmessa – Settore non competente'
    if (isIntegrationRequestEvent(ev)) return 'Richiesta integrazione ricevuta'
    if (isExplicitIntegrationReturnEvent(ev)) return 'Esito integrazione ricevuto'
    if (isOrdinaryInstructionEvent(ev)) return 'Nuova istruttoria ricevuta'

    // Passaggi documentali amministrativi non riconducibili a una nuova istruttoria.
    if (ev === 'FASCICOLO_TRASMESSO_VERIFICA' && dest === 'RIA') return 'Nuovo fascicolo ricevuto'
    if (ev === 'FASCICOLO_TRASMESSO_VERIFICA' && dest === 'IA') return 'Fascicolo ricevuto'
    if (ev === 'ISTRUTTORIA_AMMINISTRATIVA_VALIDATA' && dest === 'IA') return 'Fascicolo ricevuto'
    if (ev === 'ATTO_ACCERTAMENTO_TRASMESSO_VERIFICA' && dest === 'RIA') return 'Atto di accertamento ricevuto'
    if (ev === 'ATTO_ACCERTAMENTO_APPROVATO' && dest === 'IA') return 'Atto di accertamento ricevuto'

    return activityTitleForSubtype(subtipo || evento)
  }

  const activityMessageForEvent = (subtipo: string, evento: string, ruoloMittente: string, ruoloDestRaw: string, numeroRapporto: string): string => {
    const ev = String(evento || subtipo || '').trim().toUpperCase()
    const dest = normalizeActivityDestRole(ruoloDestRaw)
    const n = String(numeroRapporto || '').trim() || '—'

    if (ev === 'NUOVA_RILEVAZIONE_TRASMESSA' && dest === 'CS') return `Rilevazione n. ${n} ricevuta.`
    if (ev === EVENTO_TRASFERIMENTO_SETTORE && dest === 'CS') return `Rilevazione n. ${n} ricevuta.`
    if (ev === EVENTO_SETTORE_NON_COMPETENTE && dest === 'CS') return `Istruttoria della pratica n. ${n} ricevuta.`
    if (isIntegrationRequestEvent(ev)) return `Richiesta di integrazione per la pratica n. ${n} ricevuta.`
    if (isExplicitIntegrationReturnEvent(ev)) return `Esito dell’integrazione della pratica n. ${n} ricevuto.`
    if (isOrdinaryInstructionEvent(ev)) return `Istruttoria della pratica n. ${n} ricevuta.`

    if (ev === 'FASCICOLO_TRASMESSO_VERIFICA' && (dest === 'RIA' || dest === 'IA')) return `Fascicolo della pratica n. ${n} ricevuto.`
    if (ev === 'ISTRUTTORIA_AMMINISTRATIVA_VALIDATA' && dest === 'IA') return `Fascicolo della pratica n. ${n} ricevuto.`
    if (ev === 'ATTO_ACCERTAMENTO_TRASMESSO_VERIFICA' && dest === 'RIA') return `Atto di accertamento della pratica n. ${n} ricevuto.`
    if (ev === 'ATTO_ACCERTAMENTO_APPROVATO' && dest === 'IA') return `Atto di accertamento della pratica n. ${n} ricevuto.`

    return activityMessageForSubtype(subtipo || evento, numeroRapporto)
  }

  const normalizeActivityDestRole = (r: string): string => {
    const rr = String(r || '').trim().toUpperCase()
    if (rr === 'IA' || rr === 'RIA' || rr === 'DA') return rr
    if (rr.startsWith('DT')) return 'DT'
    if (rr.startsWith('RIT') && rr !== 'RIA') return 'RIT'
    if (rr.startsWith('CS')) return 'CS'
    if (rr.startsWith('IT') && rr !== 'IA') return 'IT'
    return rr
  }

  type DeletedCurrentActivity = {
    alertKey: string
    parentGlobalId: string
    parentObjectId: number | null
  }

  type DeleteCurrentActivitiesResult = {
    deletedActivities: DeletedCurrentActivity[]
    confirmed: boolean
  }

  const deleteCurrentActivitiesForDestRole = async (
    ruoloDestRaw: string,
    excludeKey?: string
  ): Promise<DeleteCurrentActivitiesResult> => {
    if (writesBlocked()) return { deletedActivities: [], confirmed: false }
    const ruoloDest = normalizeActivityDestRole(String(ruoloDestRaw || ''))
    if (!ruoloDest || !hasSel || oid == null) return { deletedActivities: [], confirmed: false }
    try {
      const layer = await getAttivitaLayer()
      const parentGlobalId = await getActivityParentGlobalId()
      const targetParts: string[] = []
      if (parentGlobalId) targetParts.push(`(${parentGlobalIdWhere('parent_globalid', parentGlobalId)})`)
      if (oid != null && Number.isFinite(Number(oid))) targetParts.push(`parent_objectid = ${Number(oid)}`)
      if (!targetParts.length) return { deletedActivities: [], confirmed: false }

      const parts: string[] = [
        `tipo_attivita = 'PRESA_IN_CARICO'`,
        `destinatario_ruolo = ${sqlQuote(ruoloDest)}`,
        `(${targetParts.join(' OR ')})`
      ]
      const key = String(excludeKey || '').trim()
      if (key) parts.push(`chiave_attivita <> ${sqlQuote(key)}`)

      const q = layer.createQuery ? layer.createQuery() : {}
      q.where = parts.join(' AND ')
      q.outFields = ['OBJECTID', 'chiave_attivita', 'parent_globalid', 'parent_objectid']
      q.returnGeometry = false
      const res = await layer.queryFeatures(q)
      const features = Array.isArray(res?.features) ? res.features : []
      const deletableRows = features
        .map((feature: any) => ({
          objectId: feature?.attributes?.OBJECTID,
          attributes: feature?.attributes || {}
        }))
        .filter((row: any) => row.objectId != null)

      const deletes = deletableRows.map((row: any) => ({ objectId: row.objectId }))

      const deletedActivities: DeletedCurrentActivity[] = deletableRows.map((row: any) => {
        const attrs = row.attributes || {}
        const parentObjectIdNum = Number(attrs.parent_objectid)
        return {
          alertKey: String(attrs.chiave_attivita || '').trim(),
          parentGlobalId: String(attrs.parent_globalid || parentGlobalId || '').trim(),
          parentObjectId: Number.isFinite(parentObjectIdNum)
            ? parentObjectIdNum
            : (oid != null && Number.isFinite(Number(oid)) ? Number(oid) : null)
        }
      })

      if (!deletes.length) return { deletedActivities: [], confirmed: true }

      const editResult = await layer.applyEdits({ deleteFeatures: deletes })
      const deleteResults = Array.isArray(editResult?.deleteFeatureResults)
        ? editResult.deleteFeatureResults
        : []

      if (!deleteResults.length) {
        return { deletedActivities, confirmed: true }
      }

      const successfulActivities = deletedActivities.filter((_, index) => {
        const result = deleteResults[index]
        return !result?.error && result?.success !== false
      })
      const confirmed = successfulActivities.length === deletedActivities.length

      if (!confirmed) {
        console.warn('[GII_ATTIVITA_CORRENTI] Alcune attività correnti non sono state eliminate.', {
          ruoloDest,
          oid,
          deleteResults
        })
      }

      return { deletedActivities: successfulActivities, confirmed }
    } catch (e) {
      console.warn('[GII_ATTIVITA_CORRENTI] Errore eliminazione attività corrente per ruolo:', e)
      return { deletedActivities: [], confirmed: false }
    }
  }

  const upsertCurrentActivityForDest = async (
    logOpts: { eventoChiusura: string, ruoloDestinatario?: string, utenteDestinatario?: string, noteChiusura?: string, fase?: string },
    overrideAttrs?: Record<string, any>
  ) => {
    if (writesBlocked()) return
    const ruoloDest = normalizeActivityDestRole(String(logOpts?.ruoloDestinatario || ''))
    if (!ruoloDest) return
    const parentGlobalId = await getActivityParentGlobalId()
    if (!parentGlobalId) {
      console.warn('[GII_ATTIVITA_CORRENTI] Creazione attività saltata: GlobalID pratica non disponibile.', { oid, ruoloDest, evento: logOpts?.eventoChiusura })
      return
    }

    try {
      const layer = await getAttivitaLayer()
      const numeroRapporto = shortReportNumberForActivity(overrideAttrs)
      const destMeta = getRoutingMetaForRole(ruoloDest, { technicalIntegration: logOpts?.eventoChiusura === 'ISTRUTTORIA_RIMANDATA_INTEGRAZIONE' && ruoloDest === 'RIT' && role === 'RIA' })
      const areaDest = normalizeAreaLabel(destMeta.area || (ruoloDest === 'DA' || ruoloDest === 'RIA' || ruoloDest === 'IA' ? 'AMM' : ''))
      // Manteniamo il settore di provenienza nel record dell'attività corrente.
      // La visibilità area-level per RIT/DT viene gestita dalla query degli allarmi,
      // non svuotando il dato sul record.
      const settoreDest = normalizeSettoreCod(destMeta.settore || '')
      const subtipo = activitySubTypeFromEvent(logOpts?.eventoChiusura, role, ruoloDest)
      const titolo = activityTitleForEvent(subtipo, logOpts?.eventoChiusura, role, ruoloDest)
      const messaggioBase = activityMessageForEvent(subtipo, logOpts?.eventoChiusura, role, ruoloDest, numeroRapporto)
      const mittenteAllarme = makeGiiSenderRoleLabel(role)
      const messaggio = mittenteAllarme ? `${messaggioBase}\nDa: ${mittenteAllarme}` : messaggioBase
      const destUsername = String(logOpts?.utenteDestinatario || resolveDestUser(ruoloDest) || '').trim()
      const key = `${parentGlobalId}|PRESA_IN_CARICO|${subtipo}|${ruoloDest}|${areaDest}|${settoreDest}|${destUsername}`
      const now = Date.now()

      const attrs: Record<string, any> = {
        chiave_attivita: key,
        parent_globalid: parentGlobalId,
        parent_objectid: oid != null && Number.isFinite(Number(oid)) ? Number(oid) : null,
        numero_rapporto: numeroRapporto,
        tipo_attivita: 'PRESA_IN_CARICO',
        sottotipo_attivita: subtipo,
        titolo,
        messaggio,
        destinatario_ruolo: ruoloDest,
        destinatario_area: areaDest || null,
        destinatario_settore: settoreDest || null,
        destinatario_username: destUsername || null,
        origine_evento: String(logOpts?.eventoChiusura || '').trim().toUpperCase(),
        priorita: 'INFO',
        data_attivazione: now,
        creato_il: now,
        creato_da: String((window as any).__giiUserRole?.username || ''),
        aggiornato_il: now,
        aggiornato_da: String((window as any).__giiUserRole?.username || '')
      }

      // Evita attività correnti residue per lo stesso ruolo sulla stessa pratica.
      // Può accadere nei rimandi/ritrasmissioni, quando cambia il sottotipo e quindi cambia la chiave.
      await deleteCurrentActivitiesForDestRole(ruoloDest, key)

      const q = layer.createQuery ? layer.createQuery() : {}
      q.where = `chiave_attivita = ${sqlQuote(key)}`
      q.outFields = ['OBJECTID']
      q.returnGeometry = false
      q.num = 1
      const found = await layer.queryFeatures(q)
      const existing = found?.features?.[0]?.attributes || null
      if (existing?.OBJECTID != null) {
        await layer.applyEdits({ updateFeatures: [{ attributes: { OBJECTID: existing.OBJECTID, ...attrs } }] })
      } else {
        await layer.applyEdits({ addFeatures: [{ attributes: attrs }] })
      }
      try { window.dispatchEvent(new CustomEvent('gii-alerts-refresh', { detail: { source: 'gii-azioni-upsert-attivita', key, oid, ts: now } })) } catch {}
    } catch (e) {
      console.warn('[GII_ATTIVITA_CORRENTI] Errore creazione/aggiornamento attività corrente:', e)
    }
  }



  const deleteCurrentActivityForCurrentRole = async () => {
    if (writesBlocked()) return
    if (!hasSel || oid == null) return
    const currentRole = normalizeActivityDestRole(role)
    if (!currentRole) return
    const deletion = await deleteCurrentActivitiesForDestRole(currentRole)
    const deletedActivities = deletion.deletedActivities
    const parentGlobalId = String(
      deletedActivities.find(item => item.parentGlobalId)?.parentGlobalId ||
      await getActivityParentGlobalId() ||
      ''
    ).trim()
    try {
      window.dispatchEvent(new CustomEvent('gii-alerts-refresh', {
        detail: {
          source: 'gii-azioni-delete-attivita',
          oid,
          parentGlobalId,
          deletedActivities,
          deletionConfirmed: deletion.confirmed,
          ts: Date.now()
        }
      }))
    } catch {}
  }


  const dtRiOnlyIntegrationTargets = ['Occorrenza', 'Grado di gravità']
  // Valori esclusivamente interni: identificano quale sezione del popup RIA
  // ha determinato il routing, senza introdurre motivazioni tecniche visibili.
  const RIA_ADMIN_NON_CONFORMITY_REASON = '__RIA_ADMIN_NON_CONFORMITY__'
  const RIA_TECH_NON_CONFORMITY_REASON = '__RIA_TECH_NON_CONFORMITY__'

  const isDtIntegrationOnlyRiCompetence = (): boolean => {
    if (role !== 'DT') return false
    if (String(integrationReason || '').trim() !== 'Necessità di integrazione o rettifica') return false
    const selected = (integrationTargets || []).map(v => String(v || '').trim()).filter(Boolean)
    return selected.length > 0 && selected.every(v => dtRiOnlyIntegrationTargets.includes(v))
  }

  const getRiaAutomaticIntegrationDestination = (): string => {
    if (role !== 'RIA') return ''
    const reason = String(integrationReason || '').trim()
    const selected = (integrationTargets || []).map(v => String(v || '').trim()).filter(Boolean)
    if (selected.length === 0) return ''

    // Il popup RIA non chiede più di scegliere il destinatario né una motivazione
    // preliminare: la sezione in cui viene selezionato l'aspetto determina il routing.
    if (reason === RIA_ADMIN_NON_CONFORMITY_REASON) return 'IA'
    // Durante la verifica dell’Atto la Determinazione è già adottata: una
    // non conformità può riaprire esclusivamente il ciclo amministrativo IA↔RIA.
    if (reason === RIA_TECH_NON_CONFORMITY_REASON) return riaAttoContestazioneDaVerificare ? '' : 'RIT'
    return ''
  }

  const getPrevRoleForIntegration = (target?: 'IA' | 'TECNICA'): string => {
    if (role === 'CS')     return 'IT'
    if (role === 'RIT')     return 'IT'
    if (role === 'DT')     return isDtIntegrationOnlyRiCompetence() ? 'RIT' : 'IT'
    if (role === 'RIA') {
      // Le vecchie chiavi restano gestite per compatibilità, ma il percorso
      // ordinario usa un solo esito "Non conforme" e instrada automaticamente.
      if (target === 'IA') return 'IA'
      if (target === 'TECNICA') return 'RIT'
      return getRiaAutomaticIntegrationDestination()
    }
    // IA: sia il visto positivo sia il rimando/non conformità rientrano al RIA.
    // Il IA non gestisce più un invio separato dalla maschera amministrativa.
    if (role === 'IA') return 'RIA'
    return ''
  }

  const getNextRoleForForward = (): string => {
    if (role === 'IT')     return 'CS'
    if (role === 'CS')     return 'RIT'
    if (role === 'RIT')     return 'DT'
    if (role === 'DT')     return 'RIA'   // DT approva e trasmette direttamente a RIA (fase sanzionatoria)
    if (role === 'RIA') {
      const detStato = String(pickAttrCI(data, ['determinazione_stato', 'DETERMINAZIONE_STATO']) || '').trim().toUpperCase()
      // RIA interviene solo dopo la trasmissione interna della bozza determinazione.
      // Il solo visto di conformità IA NON apre un nodo operativo RIA.
      if (detStato === 'TRASMESSA_RIA' || detStato === 'BOZZA_TRASMESSA_RIA') return 'IA'
      // Fallback per viste che non espongono determinazione_stato: la trasmissione
      // della bozza apre comunque il nodo RIA con stato 1 o 2.
      const statoRia = toNumOrNull(pickAttrCI(data, ['stato_RIA', 'STATO_RIA']))
      const statoIa = toNumOrNull(pickAttrCI(data, ['stato_IA', 'STATO_IA']))
      const esitoIa = toNumOrNull(pickAttrCI(data, ['esito_IA', 'ESITO_IA']))
      const riaOpen = statoRia === STATO_DA_PRENDERE || statoRia === STATO_PRESA_IN_CARICO
      if (riaOpen && esitoIa === ESITO_APPROVATA && statoIa === STATO_APPROVATA) return 'IA'
      return ''
    }
    if (role === 'IA') {
      const detStato = String(pickAttrCI(data, ['determinazione_stato', 'DETERMINAZIONE_STATO']) || '').trim().toUpperCase()
      return (detStato === 'TRASMESSA_RIA' || detStato === 'BOZZA_TRASMESSA_RIA') ? 'RIA' : ''
    }
    return ''
  }

  /**
   * Se il ruolo corrente sta rispondendo a una richiesta di integrazione,
   * deve ritrasmettere direttamente al ruolo che l'ha richiesta, non al normale
   * destinatario della catena ordinaria.
   * Esempi:
   * - RIA chiede integrazione a RIT → RIT risponde nel percorso tecnico
   * - DT chiede integrazione a RIT → RIT risponde direttamente a DT
   * - RIT chiede integrazione a IT → IT integra, ma ritrasmette comunque al CS
   */
  const getIntegrationRequesterForCurrentRole = (): string => {
    if (!data) return ''
    const requesterByResponder: Record<string, string[]> = {
      // Il IT ritrasmette sempre al CS, anche quando l'integrazione è stata richiesta dal RIT:
      // il workflow tecnico non prevede il bypass IT → RIT.
      IT: ['CS'],
      // Caso speciale: RIA -> RIT è integrazione tecnica.
      // Il RIT, dopo l'integrazione, NON deve tornare direttamente a RIA:
      // deve ritrasmettere a DT, che poi approverà e rimanderà a RIA.
      // Per questo qui il requester diretto del RIT resta solo DT.
      RIT: ['DT']
    }
    const candidates = requesterByResponder[role] || []
    for (const requester of candidates) {
      const requesterUsesStateOnlyWorkflow = usesStateOnlyWorkflow(requester)
      const requesterOutcome = toNumOrNull(pickAttrCI(
        data,
        requesterUsesStateOnlyWorkflow
          ? [`stato_${requester}`, `STATO_${requester}`]
          : [`esito_${requester}`, `ESITO_${requester}`]
      ))
      if (requesterOutcome === (requesterUsesStateOnlyWorkflow ? STATO_INTEGRAZIONE : ESITO_INTEGRAZIONE)) return requester
    }
    return ''
  }


  // --- Apertura scheda pratica (tecnica/amministrativa) ---
  // Regola generale:
  // - se la pratica è da prendere in carico dal ruolo corrente, prima va presa in carico;
  // - se è nella disponibilità del ruolo corrente, si apre in gestione;
  // - in tutti gli altri casi si apre in sola consultazione.
  const ec = props.editConfig
  const isTechEditRole = role === 'IT' || role === 'CS' || role === 'RIT' || role === 'DT'
  const isAmmEditRole = role === 'IA' || role === 'RIA' || role === 'DA'
  const canShowEdit = ec.show && (isTechEditRole || isAmmEditRole)
  const roleStatoField = `stato_${role}`
  const roleEsitoField = roleUsesStateOnlyWorkflow ? '' : `esito_${role}`

  const statoRoleVal = data ? pickAttrCI(data, [roleStatoField, roleStatoField.toUpperCase()]) : null
  const statoRoleNum = toNumOrNull(statoRoleVal)
  const presaRoleNum = statoRoleNum
  const currentGiiUser: any = (window as any).__giiUserRole || (window as any).__giiUser || {}
  const currentTiUsername = String(currentGiiUser?.username || '').trim().toLowerCase()
  const assignedTiUsername = role === 'IT'
    ? String(pickAttrCI(data, ['it_assegnato_username']) || '').trim().toLowerCase()
    : ''
  const isOwnedByCurrentRole = role === 'IA'
    ? (supportPreview ? hasIaAssignment(data) : isPracticeAssignedToCurrentIa(data, currentGiiUser))
    : role === 'IT'
      ? (supportPreview ? !!assignedTiUsername : (!!currentTiUsername && !!assignedTiUsername && currentTiUsername === assignedTiUsername))
      : (role === 'CS' || role === 'RIT' || role === 'DT' || role === 'RIA' || role === 'DA')

  const iaGateStatus = props.accessGate?.status || 'idle'
  const iaAccessDenied = role === 'IA' && iaGateStatus === 'denied'
  // Se la verifica live conferma che la pratica non è più assegnata all'IA corrente,
  // la selezione resta consultabile ma non può mai diventare operativa/editabile.
  const iaForcedConsultation = role === 'IA' && iaGateStatus === 'consultation'

  const isMeaningfulAudit = (v: any): boolean => !(v === null || v === undefined || v === '' || v === 0 || v === '0')
  const roleEsitoValue = data && roleEsitoField ? pickAttrCI(data, [roleEsitoField, roleEsitoField.toUpperCase()]) : null
  const roleEsitoNum = toNumOrNull(roleEsitoValue)
  const determinazioneStatoCorrente = String(pickAttrCI(data, ['determinazione_stato', 'DETERMINAZIONE_STATO']) || '').trim().toUpperCase()
  const determinazioneRegistrataCorrente =
    !isEmptyValue(pickAttrCI(data, ['determinazione_numero', 'DETERMINAZIONE_NUMERO'])) &&
    !isEmptyValue(pickAttrCI(data, ['determinazione_data', 'DETERMINAZIONE_DATA']))
  const determinazioneAdottataCorrente = determinazioneStatoCorrente === 'ADOTTATA' || determinazioneRegistrataCorrente

  const parseIaRetakeMs = (v: any): number | null => {
    if (v == null || v === '') return null
    if (typeof v === 'number' && Number.isFinite(v)) return v
    const n = Number(v)
    if (Number.isFinite(n) && n > 0) return n
    const t = Date.parse(String(v))
    return Number.isFinite(t) ? t : null
  }

  const determinazioneRegistrataIlMs = parseIaRetakeMs(pickAttrCI(data, ['determinazione_registrata_il', 'DETERMINAZIONE_REGISTRATA_IL']))
  const riaWorkflowTimes = [
    parseIaRetakeMs(pickAttrCI(data, ['dt_esito_RIA', 'DT_ESITO_RIA'])),
    parseIaRetakeMs(pickAttrCI(data, ['dt_stato_RIA', 'DT_STATO_RIA']))
  ].filter((v): v is number => v !== null)
  const riaLatestWorkflowMs = riaWorkflowTimes.length ? Math.max(...riaWorkflowTimes) : null
  const giiAttoDest = String(pickAttrCI(data, ['GII_a', 'gii_a']) || '').trim().toUpperCase().replace(/_/g, '-').replace(/\s+/g, '')
  const giiAttoFrom = String(pickAttrCI(data, ['GII_da', 'gii_da']) || '').trim().toUpperCase().replace(/_/g, '-').replace(/\s+/g, '')
  const giiAttoTrasm = toNumOrNull(pickAttrCI(data, ['GII_trasm', 'gii_trasm']))
  const attoRouteFallback = determinazioneRegistrataIlMs === null && giiAttoTrasm === 1 &&
    (giiAttoDest === 'RIA' || (giiAttoFrom === 'RIA' && giiAttoDest === 'IA'))
  const attoContestazioneWorkflowAttivo = determinazioneRegistrataCorrente &&
    !isEmptyValue(pickAttrCI(data, ['accertamento_numero', 'ACCERTAMENTO_NUMERO'])) &&
    (
      (determinazioneRegistrataIlMs !== null && riaLatestWorkflowMs !== null && riaLatestWorkflowMs > determinazioneRegistrataIlMs) ||
      attoRouteFallback
    )

  const iaLastPresaMs = parseIaRetakeMs(pickAttrCI(data, ['dt_presa_in_carico_IA', 'DT_PRESA_IN_CARICO_IA']))
  const iaRiaReturnEsito = toNumOrNull(pickAttrCI(data, ['esito_RIA', 'ESITO_RIA']))
  const iaRiaReturnStato = toNumOrNull(pickAttrCI(data, ['stato_RIA', 'STATO_RIA']))
  // Per stabilire se IA debba riprendere in carico, la data di riferimento deve
  // essere quella del vero passaggio RIA -> IA, non l'ultimo aggiornamento del nodo RIA.
  // dt_stato_RIA viene aggiornato anche in fasi documentali successive (es. predisposizione
  // dell'Atto) e non rappresenta una nuova restituzione della pratica.
  const iaIncomingFromRiaForRetake = role === 'IA' &&
    String(incomingWorkflowForUi?.ruolo || '').trim().toUpperCase() === 'RIA'
  const iaLastRiaReturnMs = iaIncomingFromRiaForRetake
    ? parseIaRetakeMs(incomingWorkflowForUi?.dt)
    : (iaRiaReturnEsito === ESITO_APPROVATA
        ? parseIaRetakeMs(pickAttrCI(data, ['dt_esito_RIA', 'DT_ESITO_RIA']))
        : null)

  // Un timestamp/stato recente del RIA non significa automaticamente "rientro a IA".
  // Il rientro esiste solo se il routing corrente è effettivamente RIA -> IA.
  // È essenziale per i rimandi amministrativi verso la catena tecnica (es. RIA -> RIT):
  // in quel caso IA deve poter consultare la pratica, non risultare "da riprendere in carico".
  const iaRoutingFromToken = String(pickAttrCI(data, ['GII_da', 'gii_da']) || '')
    .trim().toUpperCase().replace(/[\s_-]+/g, '')
  const iaRoutingToToken = String(pickAttrCI(data, ['GII_a', 'gii_a']) || '')
    .trim().toUpperCase().replace(/[\s_-]+/g, '')
  const iaCurrentRouteIsRiaToIa =
    iaRoutingFromToken.startsWith('RIA') && iaRoutingToToken.startsWith('IA')
  const iaExplicitlyRoutedElsewhere =
    role === 'IA' && !!iaRoutingToToken && !iaRoutingToToken.startsWith('IA')

  const iaHasReturnFromRia = role === 'IA' &&
    iaCurrentRouteIsRiaToIa &&
    (!determinazioneAdottataCorrente || attoContestazioneWorkflowAttivo) &&
    iaLastRiaReturnMs !== null &&
    (
      iaIncomingFromRiaForRetake ||
      iaRiaReturnEsito === ESITO_APPROVATA ||
      iaRiaReturnEsito === ESITO_INTEGRAZIONE ||
      iaRiaReturnStato === STATO_APPROVATA ||
      iaRiaReturnStato === STATO_INTEGRAZIONE
    )
  const iaAwaitingRetakeFromRia = iaHasReturnFromRia &&
    (iaLastPresaMs === null || iaLastPresaMs < iaLastRiaReturnMs!)
  const iaAvailableAfterRiaReturn = iaHasReturnFromRia && !iaAwaitingRetakeFromRia

  const inChargeByRole =
    !iaAwaitingRetakeFromRia &&
    (
      presaRoleNum === PRESA_IN_CARICO ||
      statoRoleNum === STATO_PRESA_IN_CARICO
    )
  const statoIaForBozza = toNumOrNull(pickAttrCI(data, ['stato_IA', 'STATO_IA']))
  const esitoIaForBozza = toNumOrNull(pickAttrCI(data, ['esito_IA', 'ESITO_IA']))
  const riaOperationalNodeForBozza = role === 'RIA' && (
    statoRoleNum === STATO_DA_PRENDERE ||
    statoRoleNum === STATO_PRESA_IN_CARICO ||
    presaRoleNum === PRESA_DA_PRENDERE ||
    presaRoleNum === PRESA_IN_CARICO
  )
  // Un rientro tecnico esplicito DT/DIR -> RIA prevale sul contesto documentale
  // eventualmente ancora presente (es. bozza determinazione TRASMESSA_RIA).
  // La bozza resta nel fascicolo, ma non descrive l'azione procedurale corrente.
  const riaIncomingTechnicalIntegrationOutcomeForContext =
    role === 'RIA' &&
    String(incomingWorkflowForUi?.evento || '').trim().toUpperCase() === 'ESITO_INTEGRAZIONE_TRASMESSO' &&
    ['DT', 'DIR'].includes(String(incomingWorkflowForUi?.ruolo || '').trim().toUpperCase())

  const riaBozzaDeterminazioneDaVerificare = role === 'RIA' &&
    !riaIncomingTechnicalIntegrationOutcomeForContext &&
    !determinazioneAdottataCorrente &&
    roleEsitoNum !== ESITO_APPROVATA &&
    (
      determinazioneStatoCorrente === 'TRASMESSA_RIA' ||
      determinazioneStatoCorrente === 'BOZZA_TRASMESSA_RIA' ||
      (riaOperationalNodeForBozza && esitoIaForBozza === ESITO_APPROVATA)
    )
  const riaAttoContestazioneDaVerificare = role === 'RIA' &&
    determinazioneRegistrataCorrente &&
    attoContestazioneWorkflowAttivo &&
    riaOperationalNodeForBozza &&
    roleEsitoNum !== ESITO_APPROVATA
  const iaAttestazioneOperativa = role === 'IA' && roleEsitoNum === ESITO_APPROVATA && (
    !determinazioneStatoCorrente ||
    determinazioneStatoCorrente === 'BOZZA'
  )

  const roleClosedOrForwarded =
    (isMeaningfulAudit(roleEsitoValue) && !iaAttestazioneOperativa && !iaAvailableAfterRiaReturn) ||
    (statoRoleNum === STATO_APPROVATA && !iaAttestazioneOperativa && !iaAvailableAfterRiaReturn) ||
    (statoRoleNum === STATO_RESPINTA) ||
    (statoRoleNum != null && statoRoleNum > STATO_PRESA_IN_CARICO && !iaAttestazioneOperativa && !iaAvailableAfterRiaReturn)

  const riaHasOperationalNode = role === 'RIA' && (
    statoRoleNum === STATO_DA_PRENDERE ||
    statoRoleNum === STATO_PRESA_IN_CARICO ||
    presaRoleNum === PRESA_DA_PRENDERE ||
    presaRoleNum === PRESA_IN_CARICO
  )
  const riaBlockedByIaVistoOnly = role === 'RIA' && !riaBozzaDeterminazioneDaVerificare && !riaAttoContestazioneDaVerificare && !riaHasOperationalNode &&
    toNumOrNull(pickAttrCI(data, ['esito_IA', 'ESITO_IA'])) === ESITO_APPROVATA

  const canEdit =
    role !== 'DA' &&
    hasSel &&
    !loading &&
    pending === null &&
    canShowEdit &&
    !iaForcedConsultation &&
    !!isOwnedByCurrentRole &&
    inChargeByRole &&
    !roleClosedOrForwarded &&
    !riaBlockedByIaVistoOnly &&
    !(role === 'RIA' && determinazioneAdottataCorrente && !riaAttoContestazioneDaVerificare)

  const roleToBeTakenInCharge =
    role !== 'DA' &&
    isOwnedByCurrentRole &&
    !iaForcedConsultation &&
    !iaExplicitlyRoutedElsewhere &&
    !riaBlockedByIaVistoOnly &&
    (
      statoRoleNum === STATO_DA_PRENDERE ||
      presaRoleNum === PRESA_DA_PRENDERE ||
      ((riaBozzaDeterminazioneDaVerificare || riaAttoContestazioneDaVerificare) && !inChargeByRole && roleEsitoNum == null) ||
      iaAwaitingRetakeFromRia
    )

  // Tutti i ruoli abilitati alla scheda possono aprire la pratica anche quando non è
  // nella propria disponibilità: in quel caso l'apertura è sempre in sola consultazione.
  // Unica eccezione: se la pratica è da prendere in carico dal ruolo corrente, la presa
  // in carico è obbligatoria prima di qualsiasi apertura, anche in sola lettura.
  const canOpenReadOnly =
    hasSel &&
    !loading &&
    pending === null &&
    canShowEdit &&
    !canEdit &&
    !roleToBeTakenInCharge

  const canOpenEditPage = supportPreview ? hasSel && !loading && pending === null && canShowEdit && isGiiSupLayerUrl(active?.key) : canEdit || canOpenReadOnly
  const openInReadOnly = supportPreview || canOpenReadOnly

  const editButtonTitle = supportPreview ? 'Apri la gestione della pratica in simulazione' : canEdit
    ? (isAmmEditRole ? 'Apri la gestione amministrativa della pratica' : 'Apri la gestione tecnica della pratica')
    : (openInReadOnly
      ? (isAmmEditRole
        ? 'Apri la gestione amministrativa in sola consultazione: la pratica non è attualmente nella disponibilità del ruolo corrente.'
        : 'Apri la gestione tecnica in sola consultazione: la pratica non è attualmente nella disponibilità del ruolo corrente.')
      : (roleToBeTakenInCharge
        ? 'La pratica deve essere presa in carico prima di poter essere aperta.'
        : 'Apertura gestione pratica non disponibile: selezionare una pratica.'))

  const openEditPage = (requestedSection?: 'violazione') => {
    if (!canOpenEditPage) return
    const mode = readGiiSupportMode((window as any).__giiUserRole)
    if (supportPreview && (!mode || !isGiiSupLayerUrl(active?.key))) return
    if (!supportPreview && writesBlocked()) return
    try {
      const payload = stampGiiPracticePayload({
        oid,
        data: { ...data },
        idFieldName: active?.state?.idFieldName || 'OBJECTID',
        dsId: supportPreview ? null : active?.state?.ds?.id ?? null,
        layerUrl: supportPreview ? GII_SUP_LAYER_URL : active?.state?.ds?.getDataSourceJson?.()?.url ?? active?.state?.ds?.dataSourceJson?.url ?? null,
        readOnly: openInReadOnly,
        readOnlyMessage: supportPreview ? 'Supporto — simulazione locale, nessuna modifica sarà registrata.' : openInReadOnly
          ? 'Pratica aperta in consultazione. Le modifiche sono consentite solo nei casi previsti dal ruolo e dallo stato istruttorio.'
          : '',
        operationalRole: supportPreview ? 'SUP' : roleCode,
        ts: Date.now()
      })
      ;(window as any).__giiEdit = payload
      try { sessionStorage.setItem('GII_EDIT_INTENT', JSON.stringify(payload)) } catch {}
      try { window.dispatchEvent(new CustomEvent('gii-edit-intent-changed')) } catch {}
      if (requestedSection) {
        try { sessionStorage.setItem('GII_EDIT_TAB', requestedSection) } catch {}
        try { sessionStorage.setItem('GII_NAV_SECTION', requestedSection) } catch {}
        try { sessionStorage.setItem('GII_REQUESTED_EDIT_SECTION', requestedSection) } catch {}
        try { window.dispatchEvent(new CustomEvent('gii:edit-section-change', { detail: { section: requestedSection } })) } catch {}
      } else if (!isAmmEditRole) {
        try { sessionStorage.removeItem('GII_NAV_SECTION') } catch {}
        try { sessionStorage.removeItem('GII_REQUESTED_EDIT_SECTION') } catch {}
        try { sessionStorage.setItem('GII_EDIT_TAB', 'trasgressore') } catch {}
        try { window.dispatchEvent(new CustomEvent('gii:edit-section-change', { detail: { section: 'trasgressore' } })) } catch {}
      } else {
        try { sessionStorage.removeItem('GII_NAV_SECTION') } catch {}
        try { sessionStorage.removeItem('GII_REQUESTED_EDIT_SECTION') } catch {}
        try { sessionStorage.removeItem('GII_EDIT_TAB') } catch {}
      }
    } catch { }
    const resolveConfiguredPageId = (pageTokenRaw: string): string | null => {
      const tok0 = String(pageTokenRaw || '').trim()
      if (!tok0) return null
      let tok = tok0.replace(/^#+\/?/, '').replace(/^\/+/, '')
      if (tok.startsWith('page/')) tok = tok.slice(5)
      try {
        const state: any = getAppStore?.()?.getState?.()
        const appConfig: any = state?.appConfig
        const rawPages: any = appConfig?.pages ?? {}
        const pagesMap: any = rawPages?.asMutable ? rawPages.asMutable({ deep: true }) : (rawPages?.toJS ? rawPages.toJS() : rawPages)
        if (pagesMap && pagesMap[tok]) return tok
      } catch {}
      return null
    }

    const pageToken = String(supportPreview && mode ? supportPageForMode(mode) : isAmmEditRole ? (ec.ammPageId || 'page_48') : (ec.pageId || 'page_45')).trim()
    const pageId = resolveConfiguredPageId(pageToken)
    if (!pageId) {
      const expected = isAmmEditRole ? 'page_48' : 'page_45'
      setMsg({ kind: 'err', text: `Pagina di modifica non trovata: ${pageToken || '(vuota)'}. Correggere il setting del widget: valore atteso ${expected}.` })
      return
    }
    try {
      UrlManager.getInstance().changePage(pageId)
    } catch (e: any) {
      setMsg({ kind: 'err', text: `Errore apertura pagina di modifica: ${e?.message || String(e)}` })
    }
  }

  const handleEditPage = () => {
    openEditPage()
  }

  const openViolationFromDenyPopup = () => {
    if (!canOpenEditPage) return
    setDenyPopupMessages([])
    setActionsMenuOpen(false)
    setWorkflowSubmitting(false)
    setPending(null)
    setPendingIntegrationResponseContext(null)
    setPendingInviaIaContext(null)
    setLoading(false)
    setMsg(null)
    setConfirmAttempted(false)
    setWorkflowEsitoChoice('')
    setWorkflowRimandoChoice('')
    resetStructuredReasons()
    openEditPage('violazione')
  }

  // stato_* è il campo portante del workflow; dt_presa_in_carico_* registra
  // il momento della presa in carico senza duplicare lo stato.
  const dtPresaFieldExists = hasField(dtPresaField)
  const statoFieldExists = hasField(statoField)

  const statoVal = (data && statoFieldExists) ? data[realFieldName(statoField)] : (data ? data[statoField] : null)
  const statoNum = toNumOrNull(statoVal)
  const presaNum = statoNum
  const origineVal = data ? data['origine_pratica'] : null
  // origine_pratica può arrivare come codice numerico (1/2) oppure come label ("TR"/"IT").
  let origineNum: number | null = null
  if (origineVal != null && String(origineVal) !== '') {
    const n = Number(origineVal)
    if (Number.isFinite(n)) origineNum = n
    else {
      const s = String(origineVal).trim().toUpperCase()
      if (s === 'TR') origineNum = 1
      else if (s === 'IT') origineNum = 2
    }
  }

  const parseMsAny = (v: any): number | null => {
    if (v === null || v === undefined || v === '') return null
    if (typeof v === 'number' && Number.isFinite(v)) return v
    const n = Number(v)
    if (Number.isFinite(n) && n > 0) return n
    const t = Date.parse(String(v))
    return Number.isFinite(t) ? t : null
  }

  const getRoleLastTouchMs = (d: any, r: string): number | null => {
    if (!d) return null
    const rr = String(r || '').trim().toUpperCase()
    const vals = [
      parseMsAny(pickAttrCI(d, [`dt_presa_in_carico_${r}`, `DT_PRESA_IN_CARICO_${r}`])),
      parseMsAny(pickAttrCI(d, [`dt_stato_${r}`, `DT_STATO_${r}`])),
      ...(['IT', 'CS', 'RIT'].includes(rr) ? [] : [parseMsAny(pickAttrCI(d, [`dt_esito_${r}`, `DT_ESITO_${r}`]))])
    ].filter((v): v is number => v !== null)
    return vals.length ? Math.max(...vals) : null
  }

  const computeAwaitingRetakeByCS = (d: any): boolean => {
    if (!d) return false
    const opVal = pickAttrCI(d, ['origine_pratica', 'ORIGINE_PRATICA'])
    let opNum: number | null = null
    if (opVal != null && String(opVal) !== '') {
      const n = Number(opVal)
      if (Number.isFinite(n)) opNum = n
      else {
        const s = String(opVal).trim().toUpperCase()
        if (s === 'TR') opNum = 1
        else if (s === 'IT') opNum = 2
      }
    }
    if (!(opNum == null || opNum === 1)) return false

    const tiUserRaw = pickAttrCI(d, ['it_assegnato_username'])
    const tiNameRaw = pickAttrCI(d, ['it_assegnato_nome', 'IT_ASSEGNATO_NOME'])
    const dtAssegnaRaw = pickAttrCI(d, ['dt_assegnazione_it', 'DT_ASSEGNAZIONE_IT'])
    const hasTiAssignedLocal = !isEmptyValue(tiUserRaw) || !isEmptyValue(tiNameRaw) || !isEmptyValue(dtAssegnaRaw)
    if (!hasTiAssignedLocal) return false

    const higherTouchedLocal =
      (toNumOrNull(pickAttrCI(d, ['dt_presa_in_carico_RIT'])) != null) ||
      (toNumOrNull(pickAttrCI(d, ['stato_RIT'])) != null) ||
      (toNumOrNull(pickAttrCI(d, ['stato_DT', 'STATO_DT'])) != null) ||
      (toNumOrNull(pickAttrCI(d, ['esito_DT', 'ESITO_DT'])) != null)
    if (higherTouchedLocal) return false

    const statoTiLocal = toNumOrNull(pickAttrCI(d, ['stato_IT', 'STATO_IT']))
    const tiReturnedLocal = (statoTiLocal === STATO_APPROVATA) || (statoTiLocal === STATO_RESPINTA)
    if (!tiReturnedLocal) return false

    const tiLast = getRoleLastTouchMs(d, 'IT')
    const csLast = getRoleLastTouchMs(d, 'CS')
    return tiLast != null && (csLast == null || csLast <= tiLast)
  }

  const awaitingRetakeByCs = data ? computeAwaitingRetakeByCS(data) : false
  const forceCurrentRoleRetake = (awaitingRetakeByCs && role === 'CS') || iaAwaitingRetakeFromRia
  const effectiveStatoNum = forceCurrentRoleRetake ? STATO_DA_PRENDERE : statoNum
  const effectivePresaNum = forceCurrentRoleRetake ? PRESA_DA_PRENDERE : presaNum

  // Matrice_DT: DT trasmette al RIA. Nessun lock basato sul nodo DA.
  const lockedByTransmit = false

  // quando cambio selezione: torno libero (nessuna memoria)
  React.useEffect(() => {
    if (!selectionKey) {
      setMsg({ kind: 'info', text: 'Selezionare una riga.' })
      setPending(null)
      setActionsMenuOpen(false)
      setWorkflowSubmitting(false)
      setLoading(false)
      setConfirmAttempted(false)
      noteOrigRef.current = ''
      setNoteDraft('')
      resetStructuredReasons()
      setTiSelected('')
      setTiLoadErr('')
      return
    }

    setMsg(null)
    setPending(null)
    setPendingIntegrationResponseContext(null)
    setPendingInviaIaContext(null)
    setActionsMenuOpen(false)
    setWorkflowSubmitting(false)
    setLoading(false)
    setConfirmAttempted(false)

    const v = (data && data[noteField] != null) ? String(data[noteField]) : ''
    noteOrigRef.current = v
    setNoteDraft(v)
    resetStructuredReasons()
    setTiSelected('')
    setTiLoadErr('')

    window.setTimeout(() => autoResizeNote(noteRef.current), 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectionKey])

  React.useEffect(() => {
    const t = window.setTimeout(() => autoResizeNote(noteRef.current), 0)
    return () => window.clearTimeout(t)
  }, [noteDraft, autoResizeNote])

  // Carica elenco IT da GII_utenti tramite ruolo_cod. Filtra per area/settore se disponibili.
  // Guardia in un ref e dati della pratica letti da ref: la funzione resta stabile, così
  // l'effetto che la richiama all'apertura del popup non riparte a ogni cambio di tiLoading.
  const tiLoadingRef = React.useRef(false)
  const tiDataRef = React.useRef<any>(data)
  tiDataRef.current = data
  const loadTiOptions = React.useCallback(async () => {
    if (tiLoadingRef.current) return
    tiLoadingRef.current = true
    const data = tiDataRef.current
    setTiLoading(true)
    setTiLoadErr('')
    try {
      const FeatureLayer = await loadEsriModule<any>('esri/layers/FeatureLayer')
      const fl = new FeatureLayer({ url: GII_UTENTI_URL })
      if (typeof fl?.load === 'function') {
        try { await fl.load() } catch {}
      }

      // Per l'assegnazione CS → IT il contesto è esclusivamente quello della pratica.
      const practiceAreaRaw = pickAttrCI(data, ['area_cod', 'area', 'cod_area'])
      const areaCod = normalizeAreaLabel(practiceAreaRaw)
      const practiceSettoreRaw = pickAttrCI(data, ['settore_cod', 'settore', 'cod_settore'])
      const settoreCod = normalizeSettoreLabel(areaCod, practiceSettoreRaw)
      if (!areaCod || !settoreCod) {
        throw new Error('Dati organizzativi della pratica incompleti: Area e Settore sono obbligatori per assegnare l’Istruttore tecnico.')
      }
      const area = areaCod ? AREA_NUM[areaCod] : null
      const settore = settoreCod ? SETTORE_NUM[settoreCod] : null

      const codNumWhere = (codField: string, cod: string, numField: string, num: number | null | undefined): string => {
        const parts: string[] = []
        if (cod) {
          parts.push(`${codField} = ${sqlQuote(cod)}`)
        }
        if (num != null) parts.push(`${numField} = ${num}`)
        return parts.length ? `(${parts.join(' OR ')})` : '1=1'
      }
      const tiRoleWhere = `ruolo_cod = ${sqlQuote('IT')}`
      const areaWhere = codNumWhere('area_cod', areaCod, 'area', area)
      const settoreWhere = codNumWhere('settore_cod', settoreCod, 'settore', settore)

      const runQuery = async (where: string): Promise<TiOpt[]> => {
        const q: any = (typeof fl.createQuery === 'function') ? fl.createQuery() : {}
        q.where = where
        q.outFields = ['username', 'full_name', 'area', 'settore', 'ruolo_cod', 'area_cod', 'settore_cod']
        q.returnGeometry = false
        q.num = 2000
        const res: any = await fl.queryFeatures(q)
        const feats: any[] = res?.features || []
        const byUsername = new Map<string, TiOpt>()
        for (const f of feats) {
          const a: any = f?.attributes || {}
          const username = String(a.username || '').trim()
          if (!username) continue
          const fullName = String(a.full_name || a.fullName || a.nome || '').trim()
          const key = username.toLowerCase()
          if (!byUsername.has(key)) byUsername.set(key, { username, fullName: (fullName || username) })
        }
        const opts = Array.from(byUsername.values())
        opts.sort((a, b) => (a.fullName || a.username).localeCompare((b.fullName || b.username), 'it', { sensitivity: 'base' }))
        return opts
      }

      const opts = await runQuery(`${tiRoleWhere} AND ${areaWhere} AND ${settoreWhere}`).catch((): TiOpt[] => [])
      setTiOptions(opts)
    } catch (e: any) {
      setTiLoadErr(e?.message ? String(e.message) : String(e))
    } finally {
      tiLoadingRef.current = false
      setTiLoading(false)
    }
  }, [])

  React.useEffect(() => {
    if (pending !== 'ASSEGNA_IT') return
    if (role !== 'CS') return
    void loadTiOptions()
  }, [pending, role, loadTiOptions])

  // ── Carica opzioni IA (per RIA) ──
  const loadIaOptions = React.useCallback(async () => {
    if (iaLoadingRef.current) return
    iaLoadingRef.current = true
    setIaLoading(true)
    setIaLoadErr('')
    try {
      const FeatureLayer = await loadEsriModule<any>('esri/layers/FeatureLayer')
      const fl = new FeatureLayer({ url: GII_UTENTI_URL })
      if (typeof fl?.load === 'function') { try { await fl.load() } catch {} }
      const q: any = (typeof fl.createQuery === 'function') ? fl.createQuery() : {}
      q.where = `ruolo_cod = ${sqlQuote('IA')} AND (area_cod = ${sqlQuote('AMM')} OR area = ${AREA_NUM.AMM})`
      q.outFields = ['username', 'full_name', 'area', 'settore', 'ruolo_cod', 'area_cod', 'settore_cod']
      q.returnGeometry = false
      q.num = 2000
      const res: any = await fl.queryFeatures(q)
      const feats: any[] = res?.features || []
      const opts: TiOpt[] = feats.map((f: any) => {
        const a: any = f?.attributes || {}
        const username = String(a.username || '').trim()
        const fullName = String(a.full_name || a.fullName || a.nome || '').trim()
        return { username, fullName: (fullName || username) }
      }).filter(o => !!o.username)
      opts.sort((a, b) => (a.fullName || a.username).localeCompare((b.fullName || b.username), 'it', { sensitivity: 'base' }))
      setIaOptions(opts)
    } catch (e: any) {
      setIaLoadErr(e?.message ? String(e.message) : String(e))
    } finally {
      iaLoadingRef.current = false
      setIaLoading(false)
    }
  }, [])

  React.useEffect(() => {
    if (pending !== 'ASSEGNA_IA') return
    if (role !== 'RIA') return
    void loadIaOptions()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending, role])


  const isLocked = pending != null || loading
  const showOverlay = loading && pending === null && hasSel

  // ── computeNodoAttivo: determina quale ruolo deve agire ora sulla pratica ───
  // Replica la logica di computeSintetico del widget Elenco.
  // Scansiona i ruoli operativi dal più avanzato (IA) al meno avanzato (TR) e
  // restituisce il primo con dati valorizzati → quello è il nodo corrente.
  // Se nessuno ha dati, usa origine_pratica: 1→'CS', 2→'IT'.
    const computeNodoAttivo = (d: any): string => {
    if (!d) return ''

    // Helpers: function declarations (hoisted) to avoid TDZ issues.
    function isMeaningful (v: any): boolean {
      return v !== null && v !== undefined && v !== '' && v !== 0 && v !== '0'
    }

    function toNum (v: any): number | null {
      return toNumOrNull(v)
    }

    if (computeAwaitingRetakeByCS(d)) return 'CS'

    // Caso speciale: assegnazione CS → IT.
    // Finché IT non "restituisce" la pratica (stato_IT finale),
    // consideriamo IT come nodo attivo (così IT può prendere in carico/lavorare).
    // NB: su alcune Data View possono mancare i campi username; usiamo fallback su nome/data assegnazione.
    const tiUserRaw = pickAttrCI(d, ['it_assegnato_username'])
    const tiNameRaw = pickAttrCI(d, ['it_assegnato_nome', 'IT_ASSEGNATO_NOME'])
    const dtAssegnaRaw = pickAttrCI(d, ['dt_assegnazione_it', 'DT_ASSEGNAZIONE_IT'])
    const tiAssigned = isMeaningful(tiUserRaw) || isMeaningful(tiNameRaw) || isMeaningful(dtAssegnaRaw)
    if (tiAssigned) {
      const higherTouched = ['DA', 'DT', 'RIT'].some(r => {
        const rr = String(r || '').trim().toUpperCase()
        const st = d[`stato_${r}`]
        if (['IT', 'CS', 'RIT'].includes(rr)) return isMeaningful(st)
        const e = d[`esito_${r}`]
        return isMeaningful(st) || isMeaningful(e)
      })
      const statoTi = toNum(pickAttrCI(d, ['stato_IT', 'STATO_IT']))
      const tiReturnedLocal = (statoTi === STATO_APPROVATA) || (statoTi === STATO_RESPINTA)
      if (!higherTouched && !tiReturnedLocal) return 'IT'
    }

    const scanOrder = ['IA', 'RIA', 'DT', 'RIT', 'CS', 'IT', 'TR']

    const hasData = (r: string) => {
      const rr = String(r || '').trim().toUpperCase()
      const st = d[`stato_${r}`]
      if (['IT', 'CS', 'RIT'].includes(rr)) return isMeaningful(st)
      const e = d[`esito_${r}`]
      return isMeaningful(st) || isMeaningful(e)
    }

    // fwdDest dinamico: DT→RIA diretto; RIA non apre più un nodo DA interno.
    const getFwdDestLocal = (r: string): string => {
      switch (r) {
        case 'IT':     return 'CS'
        case 'CS':     return 'RIT'
        case 'RIT':     return 'DT'
        case 'DT':     return 'RIA'
        case 'RIA': {
          const detStato = String(pickAttrCI(d, ['determinazione_stato', 'DETERMINAZIONE_STATO']) || '').trim().toUpperCase()
          if (detStato === 'TRASMESSA_RIA' || detStato === 'BOZZA_TRASMESSA_RIA') return 'IA'
          const statoRia = toNum(pickAttrCI(d, ['stato_RIA', 'STATO_RIA']))
          const statoIa = toNum(pickAttrCI(d, ['stato_IA', 'STATO_IA']))
          const esitoIa = toNum(pickAttrCI(d, ['esito_IA', 'ESITO_IA']))
          const riaOpen = statoRia === STATO_DA_PRENDERE || statoRia === STATO_PRESA_IN_CARICO
          if (riaOpen && esitoIa === ESITO_APPROVATA && statoIa === STATO_APPROVATA) return 'IA'
          return ''
        }
        case 'IA': {
          const detStato = String(pickAttrCI(d, ['determinazione_stato', 'DETERMINAZIONE_STATO']) || '').trim().toUpperCase()
          return (detStato === 'TRASMESSA_RIA' || detStato === 'BOZZA_TRASMESSA_RIA') ? 'RIA' : ''
        }
        default:       return ''
      }
    }

    // integDest: destinatario richiesta integrazioni
    const getIntegDestLocal = (r: string): string => {
      switch (r) {
        case 'CS':     return 'IT'
        case 'RIT':     return 'IT'
        case 'DT':     return 'RIT'
        case 'RIA': return 'RIT'
        case 'IA': return 'RIA'
        default:       return ''
      }
    }

    for (const r of scanOrder) {
      if (!hasData(r)) continue

      const statoNum = toNum(d[`stato_${r}`])
      const esitoNum = usesStateOnlyWorkflow(r) ? null : toNum(d[`esito_${r}`])

      if (esitoNum != null) {
        if (esitoNum === ESITO_APPROVATA) {
          const dest = getFwdDestLocal(r)
          if (dest) {
            if (hasData(dest)) continue
            return dest
          }
        }
        if (esitoNum === ESITO_INTEGRAZIONE) {
          const dest = getIntegDestLocal(r)
          if (dest) {
            const destEsito = usesStateOnlyWorkflow(dest) ? null : toNum(d[`esito_${dest}`])
            if (destEsito == null) return dest
            continue
          }
        }
        return r
      }

      if (statoNum != null) return r

      return r
    }

    // Nessun dato: pratica nuova
    const op = d['origine_pratica']
    let opNum: number | null = null
    if (op !== null && op !== undefined && String(op) !== '') {
      opNum = toNumOrNull(op)
      if (opNum == null) {
        const s = String(op).trim().toUpperCase()
        if (s === 'TR') opNum = 1
        else if (s === 'IT') opNum = 2
      }
    }

    return opNum === 2 ? 'IT' : 'CS'
  }

  // Il ruolo che deve agire ORA sulla pratica selezionata.
  // Usato solo per display (computeSintetico nell'elenco). NON usato come guardiano dei pulsanti:
  // la vista dell'utente può non esporre i campi degli altri ruoli, rendendo isMyTurn inaffidabile.
  const nodoAttivo = data ? computeNodoAttivo(data) : ''
  const isMyTurn = nodoAttivo === role

  const parseWorkflowRoleFromRoutingText = (value: any): string => {
    const s = String(value || '').trim().toUpperCase().replace(/[\s-]+/g, '_')
    if (!s) return ''
    if (s.startsWith('RIA')) return 'RIA'
    if (s.startsWith('IA')) return 'IA'
    // Il Direttore dell'Area amministrativa è fuori dal workflow interno: eventuali
    // vecchi instradamenti DIR_AMM/DA non devono più bloccare le azioni dei nodi operativi.
    if (s.startsWith('DIR_AMM') || s.startsWith('DA')) return ''
    if (s.startsWith('DIR') || s.startsWith('DT')) return 'DT'
    if (s.startsWith('RIT')) return 'RIT'
    if (s.startsWith('CS')) return 'CS'
    if (s.startsWith('IT')) return 'IT'
    if (s.startsWith('TR')) return 'TR'
    return ''
  }
  const giiRoutingDestRole = parseWorkflowRoleFromRoutingText(pickAttrCI(data, ['GII_a', 'gii_a']))
  const isExplicitlyRoutedToAnotherRole = !!giiRoutingDestRole && giiRoutingDestRole !== role

  // IT non deve poter "prendere in carico" una pratica nata da gestionale (origine=2)
  // se non ha ancora workflow: quella pratica è già sua.
  const isTiOwningOrigin2 = role === 'IT' && origineNum === 2 && presaNum == null

  // ── Guardiani pulsanti: basati SOLO su stato_[myRole] ───────────────────────
  // La fonte di verità è il valore del campo stato del ruolo corrente nel record.
  // isMyTurn NON è usato: la vista può non esporre i campi degli altri ruoli.

  const myStatoIsDaPrendere =
    (effectiveStatoNum === STATO_DA_PRENDERE) ||
    (effectivePresaNum === PRESA_DA_PRENDERE && (effectiveStatoNum == null || effectiveStatoNum === STATO_DA_PRENDERE))

  const myStatoIsPresaInCarico =
    (effectiveStatoNum === STATO_PRESA_IN_CARICO) ||
    (effectivePresaNum === PRESA_IN_CARICO && (effectiveStatoNum == null || effectiveStatoNum === STATO_PRESA_IN_CARICO))

  // Quando il popup "Gestisci istruttoria" è aperto, `pending` rappresenta
  // l'azione selezionata nella combo. Non deve quindi disabilitare la lista
  // delle azioni disponibili. Fuori dal popup, invece, pending deve bloccare
  // l'avvio di nuove azioni parallele.
  const canChooseWorkflowAction = pending === null || actionsMenuOpen

  const canStartTakeInCharge =
    role !== 'DA' &&
    hasSel &&
    !loading &&
    !lockedByTransmit &&
    canChooseWorkflowAction &&
    !isExplicitlyRoutedToAnotherRole &&
    (myStatoIsDaPrendere || (effectivePresaNum == null && effectiveStatoNum == null && !isTiOwningOrigin2 && isMyTurn)) &&
    !isTiOwningOrigin2 &&
    (effectivePresaNum == null || effectivePresaNum === PRESA_DA_PRENDERE) &&
    (effectiveStatoNum == null || effectiveStatoNum === STATO_DA_PRENDERE)


  // IT assignment (CS → IT): se la pratica è assegnata a IT e IT non l'ha ancora "restituita",
  // CS non deve poter esprimere esito/integrazione/approvazione/respinta.
  // Su alcune Data View i campi di assegnazione possono mancare: quindi consideriamo anche
  // l'eventuale workflow IT già presente sulla pratica.
  const tiUserRaw = pickAttrCI(data, ['it_assegnato_username'])
  const tiNameRaw = pickAttrCI(data, ['it_assegnato_nome', 'IT_ASSEGNATO_NOME'])
  const dtAssegnaRaw = pickAttrCI(data, ['dt_assegnazione_it', 'DT_ASSEGNAZIONE_IT'])
  const hasTiAssigned = !isEmptyValue(tiUserRaw) || !isEmptyValue(tiNameRaw) || !isEmptyValue(dtAssegnaRaw)
  const statoTiNum = toNumOrNull(pickAttrCI(data, ['stato_IT', 'STATO_IT']))
  const dtPresaTiMs = parseMsAny(pickAttrCI(data, ['dt_presa_in_carico_IT', 'DT_PRESA_IN_CARICO_IT']))
  const hasTiWorkflowTouched = (dtPresaTiMs != null) || (statoTiNum != null)
  const hasHigherWorkflowTouched =
    (toNumOrNull(pickAttrCI(data, ['dt_presa_in_carico_RIT'])) != null) ||
    (toNumOrNull(pickAttrCI(data, ['stato_RIT'])) != null) ||
    (toNumOrNull(pickAttrCI(data, ['stato_DT', 'STATO_DT'])) != null) ||
    (toNumOrNull(pickAttrCI(data, ['esito_DT', 'ESITO_DT'])) != null)
  const hasTiAnyEvidence = hasTiAssigned || hasTiWorkflowTouched
  const tiReturned = (statoTiNum === STATO_APPROVATA) || (statoTiNum === STATO_RESPINTA) || hasHigherWorkflowTouched
  const lockCSBecauseAssignedToTi = role === 'CS' && (origineNum == null || origineNum === 1) && hasTiAnyEvidence && !tiReturned && !awaitingRetakeByCs
  const numeroRapportoTecnicoCorrente = String(pickAttrCI(data, ['numero_rapporto_tecnico', 'NUMERO_RAPPORTO_TECNICO']) || '').trim()
  const csCanRejectOnlyFirstEvaluation = role !== 'CS' || !numeroRapportoTecnicoCorrente

  // IA già assegnato?
  const iaUserRaw = pickAttrCI(data, ['ia_assegnato_username'])
  const hasIaAssigned = hasIaAssignment(data)

  // Nodo IA: distinguere assegnazione STORICA da assegnazione APERTA.
  // Dopo una richiesta integrazione RIA→RIT→DT→RIA può rimanere valorizzato
  // ia_assegnato_username dal ciclo precedente; se stato_IA è 0/null non deve
  // bloccare RIA né impedire una nuova assegnazione.
  const esitoIaNum = toNumOrNull(pickAttrCI(data, ['esito_IA', 'ESITO_IA']))
  const statoIaNum = toNumOrNull(pickAttrCI(data, ['stato_IA', 'STATO_IA']))
  const riaStaApprovandoPropostaContestazione = role === 'RIA' && riaBozzaDeterminazioneDaVerificare && esitoIaNum === ESITO_APPROVATA
  const iaAssignmentOpen = hasIaAssigned && (
    statoIaNum === STATO_DA_PRENDERE ||
    statoIaNum === STATO_PRESA_IN_CARICO ||
    statoIaNum === STATO_INTEGRAZIONE
  )
  const iaReturned = (esitoIaNum != null) || (statoIaNum === STATO_APPROVATA) || (statoIaNum === STATO_RESPINTA)

  const riaperturaWorkflowCandidate =
    role === 'RIA' &&
    riaperturaAmmFlag &&
    !riaperturaWorkflowStarted &&
    !iaAssignmentOpen

  const riaperturaWorkflowDaAvviare =
    riaperturaWorkflowCandidate &&
    riaperturaAmmCompleta &&
    !riaperturaWorkflowCheckLoading

  const riaperturaWorkflowDaCompletare =
    riaperturaWorkflowCandidate &&
    !riaperturaAmmCompleta

  // Caso specifico RIA: rientro da integrazione tecnica.
  // Dopo il giro RIA → RIT_AGR/RIT_TEC → DT_AGR/DT_TEC → RIA, l'esito
  // dell'integrazione è tornato al ruolo che l'aveva richiesta. Il sottociclo
  // tecnico è quindi chiuso e il RIA riprende la propria verifica ordinaria:
  // può validare l'istruttoria oppure rimandarla di nuovo per integrazione.
  // Il tag strutturato GII_da serve soltanto a riconoscere la provenienza tecnica.
  const giiDaRaw = String(pickAttrCI(data, ['GII_da', 'gii_da', 'Da', 'DA']) || '').trim()
  const giiDaNorm = giiDaRaw.toUpperCase().replace(/_/g, '-').replace(/\s+/g, '')
  const riaSenderIsTecnico = role === 'RIA' && ['DIR-AGR', 'DIR-TEC', 'DT-AGR', 'DT-TEC'].includes(giiDaNorm)

  const statoRiaNum = toNumOrNull(pickAttrCI(data, ['stato_RIA', 'STATO_RIA']))
  const esitoRiaNum = toNumOrNull(pickAttrCI(data, ['esito_RIA', 'ESITO_RIA']))

  // RIA: un rientro da DT/DIR tecnico non significa automaticamente
  // “restituisci all’IA”. È un rientro tecnico solo se RIA aveva
  // effettivamente aperto un rimando tecnico nel ciclo amministrativo.
  const riaHaChiestoIntegrazioneTecnica =
    role === 'RIA' && (esitoRiaNum === ESITO_INTEGRAZIONE || statoRiaNum === STATO_INTEGRAZIONE)

  const riaIncomingTechnicalIntegrationOutcome =
    riaIncomingTechnicalIntegrationOutcomeForContext

  // IA -> RIA dopo una NON CONFORMITA': il RIA non sta ricevendo una nuova
  // istruttoria ordinaria, ma una richiesta di integrazione da gestire. Se il RIA
  // risolve direttamente la criticita', il ritorno allo stesso IA assegnato e'
  // una trasmissione dell'esito dell'integrazione, non un nuovo rimando all'IA.
  const riaIncomingIaIntegrationRequest =
    role === 'RIA' &&
    String(incomingWorkflowForUi?.evento || '').trim().toUpperCase() === 'ISTRUTTORIA_RIMANDATA_INTEGRAZIONE' &&
    String(incomingWorkflowForUi?.ruolo || '').trim().toUpperCase() === 'IA'

  const isRientroTecnicoDaDt =
    role === 'RIA' &&
    hasIaAssigned &&
    riaSenderIsTecnico &&
    (riaHaChiestoIntegrazioneTecnica || riaIncomingTechnicalIntegrationOutcome)

  // Se RIA riceve per la prima volta da DT/DIR tecnico, o riceve il
  // rientro da una propria integrazione tecnica, non va bloccato solo perché
  // esiste uno storico IA. Quello storico non è la causa procedurale attuale.
  const lockRiaBecauseAssignedToIa =
    role === 'RIA' &&
    iaAssignmentOpen &&
    !iaReturned &&
    !riaSenderIsTecnico

  const currentIntegrationRequester = getIntegrationRequesterForCurrentRole()

  // Il rimando generico IA → RIA appartiene al ciclo istruttorio della determina.
  // Dopo la predisposizione dell'e-mail al Direttore quel ciclo è chiuso e non deve
  // più essere riaperto con un rimando generico. La fonte stabile è il milestone
  // `determinazione_trasmessa_firma_*`, che viene registrato dalla stessa azione che
  // prepara l'e-mail. I fallback coprono le pratiche già avanzate con versioni precedenti.
  const determinazioneTrasmessaFirmaCorrente =
    !isEmptyValue(pickAttrCI(data, ['determinazione_trasmessa_firma_il', 'DETERMINAZIONE_TRASMESSA_FIRMA_IL']))
  const determinazioneHaSuperatoInvioDirettore =
    determinazioneTrasmessaFirmaCorrente ||
    determinazioneAdottataCorrente ||
    determinazioneStatoCorrente === 'TRASMESSA_FIRMA_DA'
  const iaRimandoRiaInibitoDopoEmailDirettore =
    role === 'IA' && determinazioneHaSuperatoInvioDirettore

  // Per IA il rimando e' conseguenza di una NON CONFORMITA' espressa nel ciclo
  // corrente. Un vecchio esito negativo resta visibile nei badge, ma non abilita
  // un nuovo rimando dopo la presa in carico di un esito di integrazione.
  const iaEsitoAtMs = parseIaRetakeMs(pickAttrCI(data, ['dt_esito_IA', 'DT_ESITO_IA']))
  const iaPresaAtMs = parseIaRetakeMs(pickAttrCI(data, ['dt_presa_in_carico_IA', 'DT_PRESA_IN_CARICO_IA']))
  const iaHaNonConformitaCorrente = role !== 'IA' || (
    esitoIaNum === ESITO_INTEGRAZIONE &&
    iaEsitoAtMs !== null &&
    (iaPresaAtMs === null || iaEsitoAtMs >= iaPresaAtMs)
  )

  const canStartEsito =
    role !== 'DA' &&
    hasSel &&
    !loading &&
    !lockedByTransmit &&
    canChooseWorkflowAction &&
    !isExplicitlyRoutedToAnotherRole &&
    myStatoIsPresaInCarico &&
    !lockCSBecauseAssignedToTi &&
    !lockRiaBecauseAssignedToIa &&
    !(role === 'RIA' && determinazioneAdottataCorrente && !riaAttoContestazioneDaVerificare) &&
    effectivePresaNum === PRESA_IN_CARICO &&
    effectiveStatoNum === STATO_PRESA_IN_CARICO

  // Regola CS: prima di assegnare a IT, può solo "Assegna IT" oppure "Respingi".
  const canStartIntegrazioneStandard =
    canStartEsito &&
    iaHaNonConformitaCorrente &&
    !iaRimandoRiaInibitoDopoEmailDirettore &&
    role !== 'RIA' &&
    !(role === 'CS' && (origineNum == null || origineNum === 1) && !hasTiAnyEvidence) &&
    role !== 'IT'

  // RIA → IA: distinguere il normale esito della verifica del RIA
  // da una vera risposta a una richiesta di integrazione proveniente dall'IA.
  // Quando l'esito dell'integrazione tecnica RIA → RIT → DT → RIA rientra al
  // richiedente (RIA), il sottociclo di integrazione è concluso: il RIA riprende
  // la propria verifica ordinaria e può validare oppure rimandare nuovamente.
  // Non esiste quindi un inoltro automatico del "fascicolo integrato" all'IA.
  const riaShouldAssignIa =
    role === 'RIA' &&
    (
      riaperturaWorkflowDaAvviare ||
      !hasIaAssigned ||
      (riaSenderIsTecnico && !riaHaChiestoIntegrazioneTecnica && !riaIncomingTechnicalIntegrationOutcome)
    )

  const canStartInviaIa =
    canStartEsito &&
    role === 'RIA' &&
    hasIaAssigned &&
    riaIncomingIaIntegrationRequest

  // Compatibilità interna: il vecchio pending RESTITUISCI_IA non viene più
  // proposto all'utente, ma resta gestito per evitare rotture se qualche stato
  // precedente lo avesse ancora in memoria durante hot reload.
  const canStartRestituisciIa = canStartInviaIa

  const canStartIntegrazioneIa =
    canStartEsito &&
    role === 'RIA' &&
    (!determinazioneAdottataCorrente || riaAttoContestazioneDaVerificare) &&
    hasIaAssigned &&
    (!riaSenderIsTecnico || isRientroTecnicoDaDt) &&
    !riaIncomingIaIntegrationRequest &&
    currentIntegrationRequester !== 'IA'

  const canStartIntegrazioneTecnica =
    canStartEsito &&
    role === 'RIA' &&
    !riaAttoContestazioneDaVerificare &&
    !determinazioneAdottataCorrente

  // RIA: l'utente non sceglie più il destinatario del rimando.
  // Espone un solo esito negativo ("Non conforme"); il sistema determina
  // automaticamente IA oppure RIT dalle motivazioni/oggetti selezionati.
  // Manteniamo i due guardiani specifici per non allargare le possibilità
  // rispetto al workflow già consolidato nei diversi stadi documentali.
  const canStartIntegrazioneRiaAuto =
    role === 'RIA' &&
    !riaIncomingIaIntegrationRequest &&
    (canStartIntegrazioneIa || canStartIntegrazioneTecnica)

  const canStartIntegrazione = role === 'RIA'
    ? canStartIntegrazioneRiaAuto
    : canStartIntegrazioneStandard

  const iaConformitaGiaApposta = role === 'IA' && esitoIaNum === ESITO_APPROVATA
  const riaHaRimandatoAIaDopoVisto = role === 'IA' && iaConformitaGiaApposta && (
    esitoRiaNum === ESITO_INTEGRAZIONE ||
    statoRiaNum === STATO_INTEGRAZIONE
  )
  const iaPuoApporreAttestazione = role !== 'IA' || !iaConformitaGiaApposta || riaHaRimandatoAIaDopoVisto

  // ── Trasferimento di Settore (solo rilevazioni del TR, prima del rapporto tecnico) ──
  // L'IT può segnalare "Settore non competente" indicando un altro Settore della stessa Area.
  // Il CS che riceve la segnalazione può solo trasferire a quel Settore o rimandare all'IT:
  // "Approva" e "Respingi" non sono disponibili. Il CS che riceve una rilevazione trasferita
  // non può respingerla.
  const incomingEventoTrasferimento = String(incomingWorkflowForUi?.evento || '').trim().toUpperCase()
  const isRilevazioneDaTr = origineNum == null || origineNum === 1
  const settoriAltriDellArea = (SETTORI_PER_AREA[getPracticeAreaForRouting()] || []).filter(c => c !== getPracticeSettoreForRouting())
  const csRicevutaSettoreNonCompetente = role === 'CS' && incomingEventoTrasferimento === EVENTO_SETTORE_NON_COMPETENTE
  const settoreIndicatoDaIt = csRicevutaSettoreNonCompetente ? normalizeSettoreCod(incomingWorkflowForUi?.settoreIndicato) : ''
  const csRicevutaPerTrasferimento = role === 'CS' && incomingEventoTrasferimento === EVENTO_TRASFERIMENTO_SETTORE
  // Per l'IT: i Settori tra cui il TR ha dovuto scegliere, escluso quello della pratica.
  // Se il TR non ha avuto scelta (un solo Settore nel punto) l'azione non compare.
  const settoriPropostiAltri = (settoriPropostiTr && !settoriPropostiTr.loading ? settoriPropostiTr.codici : [])
    .filter(c => c !== getPracticeSettoreForRouting() && settoriAltriDellArea.includes(c))
  const canStartSettoreNonCompetente =
    role === 'IT' &&
    canStartEsito &&
    isRilevazioneDaTr &&
    !String(pickAttrCI(data, ['numero_rapporto_tecnico', 'NUMERO_RAPPORTO_TECNICO']) || '').trim() &&
    settoriPropostiAltri.length > 0
  const canStartTrasferisciSettore =
    csRicevutaSettoreNonCompetente &&
    canStartEsito &&
    !!settoreIndicatoDaIt &&
    settoriAltriDellArea.includes(settoreIndicatoDaIt)

  const canStartApprova =
    !csRicevutaSettoreNonCompetente &&
    canStartEsito &&
    role !== 'IA' &&
    iaPuoApporreAttestazione &&
    !(role === 'CS' && (origineNum == null || origineNum === 1) && !hasTiAnyEvidence) &&
    !(role === 'RIA' && !currentIntegrationRequester && !riaBozzaDeterminazioneDaVerificare && !riaAttoContestazioneDaVerificare && !isRientroTecnicoDaDt)

  const canStartRespingi =
    !csRicevutaSettoreNonCompetente &&
    !csRicevutaPerTrasferimento &&
    canStartEsito &&
    role !== 'IT' &&
    role !== 'RIT' &&
    role !== 'IA' &&  // IA non può respingere
    role !== 'RIA' &&  // il RIA rimanda o trasmette, non respinge
    role !== 'DA' &&      // DA è consultivo: nessuna azione di workflow interno
    csCanRejectOnlyFirstEvaluation

  // Label dinamiche (inoltro vs approva)
  // Destinazione forward risolta (usata anche per le label)
  const fwdDest = getNextRoleForForward()

  const areaNameForRoleLabel = (areaCode: string): string => {
    const code = normalizeAreaLabel(areaCode)
    if (code === 'AGR') return 'Agraria'
    if (code === 'TEC') return 'Tecnica'
    if (code === 'AMM') return 'Affari Generali e P.F.'
    return ''
  }

  const getRoleLabelForMenu = (destRole: string, opts?: { technicalIntegration?: boolean }): string => {
    const dest = String(destRole || '').trim().toUpperCase()
    if (!dest) return ''
    if (dest === 'RIA') return 'Responsabile dell’istruttoria amministrativa'
    if (dest === 'IA') return 'Istruttore amministrativo'
    if (dest === 'DA') return 'Direttore Area AA. GG. e P.F.'

    const meta = getRoutingMetaForRole(dest, opts)
    const areaCode = normalizeAreaLabel(meta.area || getPracticeAreaForRouting())
    const areaName = areaNameForRoleLabel(areaCode)

    if (dest === 'RIT') return 'Responsabile dell’istruttoria tecnica'
    if (dest === 'IT') return 'Istruttore tecnico'
    if (dest === 'DT') return areaName ? `Direttore dell’Area ${areaName}` : 'Direttore dell’Area Tecnica'
    if (dest === 'CS') return 'Capo Settore'
    return dest.replace(/_/g, ' ')
  }

  const getRoleLabelForForward = (destRole: string): string => {
    const dest = String(destRole || '').trim().toUpperCase()
    if (dest === 'DT') return 'Direttore d’Area'
    if (dest === 'DA') return 'Direttore Area AA. GG. e P.F.'
    return getRoleLabelForMenu(dest)
  }

  const getRoleRecipientPhrase = (destRole: string, opts?: { technicalIntegration?: boolean, forward?: boolean }): string => {
    const label = opts?.forward ? getRoleLabelForForward(destRole) : getRoleLabelForMenu(destRole, opts)
    if (!label) return ''
    return /^Istruttore\b/i.test(label) ? `all’${label}` : `al ${label}`
  }

  const fwdDestLabel = getRoleLabelForForward(fwdDest)
  const currentIntegrationRequesterLabel = currentIntegrationRequester
    ? getRoleLabelForForward(currentIntegrationRequester)
    : ''

  // In creazione diretta da IT, gii-editing-tec valorizza intenzionalmente anche
  // it_assegnato_*, dt_assegnazione_it e it_assegnato_da con lo stesso IT creatore.
  // Questi campi NON significano quindi, da soli, che il CS abbia assegnato la pratica.
  // Una vera assegnazione CS -> IT e' riconoscibile perche' l'assegnante e' diverso
  // dall'IT assegnatario (oppure, per pratiche non originate da IT, dai dati di assegnazione).
  const itAssigneeForUi = String(pickAttrCI(data, ['it_assegnato_username', 'IT_ASSEGNATO_USERNAME']) || '').trim().toLowerCase()
  const itAssignerForUi = String(pickAttrCI(data, ['it_assegnato_da', 'IT_ASSEGNATO_DA']) || '').trim().toLowerCase()
  const itSelfAssignmentFromCreationForUi = origineNum === 2 && !!itAssigneeForUi && !!itAssignerForUi && itAssigneeForUi === itAssignerForUi
  const itAssignedByCsForUi = !itSelfAssignmentFromCreationForUi && (
    !!itAssignerForUi || !isEmptyValue(pickAttrCI(data, ['dt_assegnazione_it', 'DT_ASSEGNAZIONE_IT']))
  )
  const isInitialItTransmissionForUi = role === 'IT' && origineNum === 2 && !itAssignedByCsForUi && !numeroRapportoTecnicoCorrente
  const incomingWorkflowEventForUi = String(incomingWorkflowForUi?.evento || '').trim().toUpperCase()
  const isRiaIaIntegrationResponseForUi = role === 'RIA' && riaIncomingIaIntegrationRequest
  // Il rientro tecnico DT → RIA chiude il sottociclo di integrazione al
  // richiedente. Da quel momento il RIA torna alla verifica ordinaria: l'azione
  // successiva non è una "trasmissione esito integrazione".
  const isIntegrationResponseForUi = isRiaIaIntegrationResponseForUi || Boolean(currentIntegrationRequesterLabel) || (
    !!fwdDest &&
    hasPendingIntegrationRequesterAtOrAboveDest(fwdDest)
  )
  const isIntegrationResponseForWorkflowUi =
    (pending === 'APPROVA' || pending === 'INVIA_IA') && pendingIntegrationResponseContext != null
      ? pendingIntegrationResponseContext
      : isIntegrationResponseForUi
  // Per INVIA_IA congela il contesto della vera risposta a una richiesta
  // di integrazione proveniente dall'IA; i refresh asincroni non devono cambiare
  // la natura del popup mentre è aperto.
  const pendingInviaIaOutcomeForUi =
    pending === 'INVIA_IA' && pendingInviaIaContext === 'IA_INTEGRATION_OUTCOME'
  const isCsInitialRilevazioneForUi = role === 'CS' && (
    incomingWorkflowEventForUi === 'NUOVA_RILEVAZIONE_TRASMESSA' ||
    incomingWorkflowEventForUi === EVENTO_TRASFERIMENTO_SETTORE ||
    (!incomingWorkflowEventForUi && !hasTiAnyEvidence)
  )

  const takeInChargeDescForIncomingEvent = (): string => {
    const ev = incomingWorkflowEventForUi

    // Un esito di integrazione esplicito descrive sempre il movimento corrente
    // e deve prevalere su eventuali documenti amministrativi già presenti nel fascicolo.
    if (isExplicitIntegrationReturnEvent(ev)) {
      return 'L’esito dell’integrazione verrà preso in carico.'
    }

    // Le verifiche documentali amministrative hanno un contesto più specifico
    // solo quando non è in corso il rientro di un'integrazione.
    if (riaAttoContestazioneDaVerificare) {
      return 'L’istruttoria verrà presa in carico.'
    }
    if (riaBozzaDeterminazioneDaVerificare) {
      return 'L’istruttoria verrà presa in carico.'
    }

    if (ev === 'NUOVA_RILEVAZIONE_TRASMESSA' || ev === EVENTO_TRASFERIMENTO_SETTORE) {
      return 'La nuova rilevazione verrà presa in carico.'
    }
    if (ev === EVENTO_SETTORE_NON_COMPETENTE) {
      return 'L’istruttoria verrà presa in carico.'
    }
    if (isIntegrationRequestEvent(ev)) {
      return 'La richiesta di integrazione verrà presa in carico.'
    }

    if (ev === 'FASCICOLO_TRASMESSO_VERIFICA' || ev === 'ISTRUTTORIA_AMMINISTRATIVA_VALIDATA') {
      return 'Il fascicolo verrà preso in carico.'
    }
    if (ev === 'ATTO_ACCERTAMENTO_TRASMESSO_VERIFICA' || ev === 'ATTO_ACCERTAMENTO_APPROVATO') {
      return 'L’Atto di accertamento verrà preso in carico.'
    }

    if (isOrdinaryInstructionEvent(ev)) {
      return 'L’istruttoria verrà presa in carico.'
    }

    // Fallback per pratiche pregresse prive di un log di ingresso utilizzabile.
    if (role === 'CS' && isCsInitialRilevazioneForUi) return 'La nuova rilevazione verrà presa in carico.'
    if (role === 'RIA' || role === 'IA') return 'L’istruttoria verrà presa in carico.'
    return praticaLabel === 'Rapporto tecnico'
      ? 'L’istruttoria verrà presa in carico.'
      : 'La rilevazione verrà presa in carico.'
  }
  const contextualPositiveActionLabel = isIntegrationResponseForWorkflowUi
    ? 'Trasmetti esito integrazione'
    : role === 'IT'
      ? (isInitialItTransmissionForUi ? 'Trasmetti nuova rilevazione' : 'Trasmetti istruttoria')
      : role === 'CS'
        ? 'Conforme'
        : role === 'RIT'
          ? 'Conforme'
          : role === 'DT'
            ? 'Conforme'
            : role === 'RIA' && riaAttoContestazioneDaVerificare
              ? 'Conforme'
              : role === 'RIA'
                ? 'Conforme'
                : role === 'IA'
                  ? 'Conforme'
                  : 'Approva'

  const approvaBtnLabel = contextualPositiveActionLabel

  const approvaDoneLabel = isIntegrationResponseForWorkflowUi
    ? 'Esito integrazione trasmesso'
    : role === 'IT'
      ? (isInitialItTransmissionForUi ? 'Nuova rilevazione trasmessa' : 'Istruttoria trasmessa per verifica')
      : role === 'CS'
        ? 'Istruttoria verificata'
        : role === 'RIT'
          ? 'Istruttoria tecnica validata'
          : role === 'DT'
            ? 'Istruttoria tecnica approvata'
            : role === 'RIA' && riaAttoContestazioneDaVerificare
              ? 'Atto di accertamento approvato'
              : role === 'RIA'
                ? 'Istruttoria amministrativa validata'
                : role === 'IA'
                  ? 'Istruttoria conforme'
                  : 'Operazione completata'

  const approvaConfirmLabel = contextualPositiveActionLabel


  const getRiTecnicoTargetLabel = (): string => {
    const areaPratica = normalizeAreaLabel(pickAttrCI(data, ['area_cod', 'area', 'cod_area']))
    const areaName = areaNameForRoleLabel(areaPratica)
    if ((areaPratica === 'AGR' || areaPratica === 'TEC') && areaName) return `Responsabile dell’istruttoria tecnica dell’Area ${areaName}`
    return 'Responsabile dell’istruttoria tecnica'
  }

  const formatRimandoRoleLabel = (destRole: string): string => {
    const dest = String(destRole || '').trim().toUpperCase()
    if (!dest) return ''
    if (role === 'RIA' && dest === 'RIT') return getRiTecnicoTargetLabel()
    return getRoleLabelForMenu(dest)
  }

  const rimandoGenericDest = getPrevRoleForIntegration()
  // Il DT non ha un destinatario fisso per il rimando: viene determinato
  // dalla motivazione e, per "Necessità di integrazione o rettifica",
  // dai dati selezionati. Finché queste informazioni non sono sufficienti
  // non anticipiamo graficamente IT come destinatario di default.
  const dtRimandoRouteReady = role !== 'DT' || (() => {
    const reason = String(integrationReason || '').trim()
    if (!reason) return false
    if (reason !== 'Necessità di integrazione o rettifica') return true
    return (integrationTargets || []).some(v => String(v || '').trim())
  })()
  const rimandoGenericTargetLabel = role === 'DT' && !dtRimandoRouteReady
    ? ''
    : formatRimandoRoleLabel(rimandoGenericDest)
  const rimandoGenericButtonLabel = role === 'RIA'
    ? 'Non conforme'
    : role === 'DT'
      ? 'Rimanda per integrazione'
      : (rimandoGenericDest ? `Rimanda ${getRoleRecipientPhrase(rimandoGenericDest)}` : 'Rimanda')
  const rimandoIaButtonLabel = `Rimanda ${getRoleRecipientPhrase('IA')}`
  const rimandoTecnicaTargetLabel = getRiTecnicoTargetLabel()
  const rimandoTecnicaButtonLabel = `Rimanda al ${rimandoTecnicaTargetLabel}`
  const riaAutomaticIntegrationDestination = role === 'RIA' && pending === 'INTEGRAZIONE'
    ? getRiaAutomaticIntegrationDestination()
    : ''
  const pendingRimandoTargetLabel = role === 'RIA' && pending === 'INTEGRAZIONE_IA'
    ? getRoleLabelForMenu('IA')
    : role === 'RIA' && pending === 'INTEGRAZIONE_TECNICA'
      ? rimandoTecnicaTargetLabel
      : role === 'RIA' && pending === 'INTEGRAZIONE'
        ? (riaAutomaticIntegrationDestination ? formatRimandoRoleLabel(riaAutomaticIntegrationDestination) : '')
        : pending === 'INTEGRAZIONE'
          ? rimandoGenericTargetLabel
          : ''

  // IT: eliminazione consentita solo per pratiche originate da sé (origine=IT) e mai inoltrate a CS.
  const currentUsername = String((window as any).__giiUserRole?.username || (window as any).__giiUser?.username || '').trim()
  const creatorUsername = String(pickAttrCI(data, ['creator', 'Creator', 'created_user', 'created_by', 'CreatedUser', 'CREATOR', 'utente_ins', 'utente']) || '').trim()
  // Se il campo creator non è esposto dalla vista, assumiamo ownership:
  // isRecordVisibleForCurrentUser ha già filtrato i record di IT garantendo visibilità solo sui propri.
  const isOwner = supportPreview && role === 'IT' ? (!creatorUsername || !assignedTiUsername || assignedTiUsername === creatorUsername.toLowerCase()) : (!creatorUsername || (!!currentUsername && currentUsername.toLowerCase() === creatorUsername.toLowerCase()))

  const hasRoleTouched = (r: string): boolean => {
    const stateOnly = usesStateOnlyWorkflow(r)
    const s = toNumOrNull(pickAttrCI(data, [`stato_${r}`, `STATO_${r}`]))
    const e = stateOnly ? null : toNumOrNull(pickAttrCI(data, [`esito_${r}`, `ESITO_${r}`]))
    return (s != null) || (e != null)
  }

  const canStartElimina =
    role === 'IT' &&
    hasSel &&
    !loading &&
    !lockedByTransmit &&
    canChooseWorkflowAction &&
    isMyTurn &&
    origineNum === 2 &&
    !hasRoleTouched('CS') &&
    !hasRoleTouched('RIT') &&
    !hasRoleTouched('DT') &&
    !hasRoleTouched('DA') &&
    isOwner


  // Nota: Matrice_DT non prevede "Trasmetti a DA". Il pulsante è stato rimosso.

  // Assegna IT: solo CS, dopo presa in carico, pratiche da TR.
  // NOTA: non dipendiamo da computeNodoAttivo perché su alcune Output DS ExB
  // può arrivare un subset di campi che falsano `isMyTurn` dopo un reselect.
  const canStartAssegnaTi =
    role === 'CS' &&
    hasSel &&
    !loading &&
    !lockedByTransmit &&
    canChooseWorkflowAction &&
    (origineNum == null || origineNum === 1) &&
    !hasTiAnyEvidence &&
    effectivePresaNum === PRESA_IN_CARICO &&
    effectiveStatoNum === STATO_PRESA_IN_CARICO

  // Assegna l’Istruttore amministrativo: solo RIA, dopo presa in carico.
  // Non dipende più dalla sola presenza storica di ia_assegnato_username:
  // se la pratica arriva ora da DT/DIR tecnico per la prima fase amministrativa,
  // RIA deve poter assegnare anche se nel record esiste uno storico IA.
  const canStartAssegnaIaStandard =
    role === 'RIA' &&
    hasSel &&
    !loading &&
    !lockedByTransmit &&
    canChooseWorkflowAction &&
    riaShouldAssignIa &&
    effectivePresaNum === PRESA_IN_CARICO &&
    effectiveStatoNum === STATO_PRESA_IN_CARICO

  const canStartAssegnaIaRiapertura =
    role === 'RIA' &&
    hasSel &&
    !loading &&
    !lockedByTransmit &&
    canChooseWorkflowAction &&
    riaperturaWorkflowDaAvviare

  const canStartAssegnaIa = canStartAssegnaIaStandard || canStartAssegnaIaRiapertura

  type WorkflowMenuItem = {
    key: Exclude<Pending, null | 'TAKE'>
    label: string
    desc: string
    enabled: boolean
    visible: boolean
    color: string
    textColor: string
  }

  type WorkflowMenuSection = {
    title: string
    items: WorkflowMenuItem[]
  }

  const approvaMenuLabel = contextualPositiveActionLabel

  const approvaMenuDesc = isIntegrationResponseForWorkflowUi
    ? (role === 'RIA' && (fwdDest === 'IA' || currentIntegrationRequester === 'IA')
        ? 'Trasmette all’Istruttore amministrativo l’esito dell’integrazione.'
        : fwdDest
          ? `Trasmette l’esito dell’integrazione ${getRoleRecipientPhrase(fwdDest, { forward: true })} per le valutazioni di competenza.`
          : currentIntegrationRequester
            ? `Trasmette l’esito dell’integrazione ${getRoleRecipientPhrase(currentIntegrationRequester, { forward: true })} per le valutazioni di competenza.`
            : 'Trasmette l’esito dell’integrazione al passaggio successivo.')
    : role === 'IT'
      ? (isInitialItTransmissionForUi
          ? `Trasmette la nuova rilevazione ${getRoleRecipientPhrase('CS')}.`
          : `Trasmette l’istruttoria ${getRoleRecipientPhrase('CS')} per le valutazioni di competenza.`)
      : role === 'CS'
        ? 'Verifica l’istruttoria e la trasmette al Responsabile dell’istruttoria tecnica per le valutazioni di competenza.'
        : role === 'RIT'
          ? 'Valida l’istruttoria e la trasmette al Direttore d’Area per le valutazioni di competenza.'
          : role === 'DT'
            ? 'Approva l’istruttoria e la trasmette al Responsabile dell’istruttoria amministrativa per l’avvio della fase amministrativa.'
            : role === 'RIA' && riaAttoContestazioneDaVerificare
              ? 'Registra l’Atto di accertamento come conforme e restituisce la pratica all’Istruttore amministrativo.'
              : role === 'RIA'
                ? 'Valida l’istruttoria e la trasmette all’Istruttore amministrativo assegnato.'
                : role === 'IA'
                  ? 'Registra l’istruttoria come conforme. L’istruttoria resta all’Istruttore amministrativo per la predisposizione degli elaborati successivi.'
                  : fwdDestLabel
                    ? `Invia l’istruttoria ${getRoleRecipientPhrase(fwdDest, { forward: true })}.`
                    : 'Avanza l’istruttoria al passaggio successivo.'


  const rimandoTecnicaMenuDesc = 'Rimando all’istruttoria tecnica.'

  // RIA esprime sempre un esito della verifica quando il nodo è operativo.
  // La scelta positiva deve quindi restare visibile come "Conforme"; eventuali
  // risposte speciali a una richiesta IA sono già governate da INVIA_IA.
  const hideRiaForwardToIa = false

  const workflowMenuSections: WorkflowMenuSection[] = hasSel && role !== 'DA' ? ([
    {
      title: 'Avanzamento',
      items: [
        {
          key: 'ASSEGNA_IT',
          label: `Assegna ${getRoleRecipientPhrase('IT')}`,
          desc: 'Assegna la rilevazione all’Istruttore tecnico.',
          enabled: canStartAssegnaTi,
          visible: role === 'CS',
          color: buttonColors.take,
          textColor: buttonColors.takeText
        },
        {
          key: 'ASSEGNA_IA',
          label: riaperturaWorkflowCandidate
            ? 'Avvia nuova istruttoria amministrativa'
            : `Assegna ${getRoleRecipientPhrase('IA')}`,
          desc: riaperturaWorkflowDaCompletare
            ? 'Completare e salvare tutti i dati della scheda Riapertura prima di avviare il nuovo ciclo.'
            : riaperturaWorkflowCheckLoading
              ? 'Verifica del ciclo di riapertura in corso.'
              : riaperturaWorkflowDaAvviare
                ? `Apre il nuovo ciclo di riapertura n. ${riaperturaAmmNumero} e assegna l’istruttoria all’Istruttore amministrativo.`
                : 'Assegna l’istruttoria all’Istruttore amministrativo.',
          enabled: canStartAssegnaIa,
          visible: role === 'RIA' && (riaShouldAssignIa || riaperturaWorkflowCandidate),
          color: buttonColors.approva,
          textColor: buttonColors.approvaText
        },
        {
          key: 'INVIA_IA',
          label: 'Trasmetti esito integrazione',
          desc: 'Trasmette all’Istruttore amministrativo l’esito dell’integrazione.',
          enabled: canStartInviaIa,
          visible: role === 'RIA' && riaIncomingIaIntegrationRequest,
          color: buttonColors.approva,
          textColor: buttonColors.approvaText
        },
        {
          key: 'APPROVA',
          label: approvaMenuLabel,
          desc: approvaMenuDesc,
          enabled: canStartApprova,
          visible: !hideRiaForwardToIa && role !== 'IA' && !(role === 'RIA' && riaIncomingIaIntegrationRequest),
          color: role === 'DT' ? buttonColors.approvaRapporto : buttonColors.approva,
          textColor: role === 'DT' ? buttonColors.approvaRapportoText : buttonColors.approvaText
        },
        {
          key: 'SETTORE_NON_COMPETENTE',
          label: `${settoreNomeCompleto(getPracticeSettoreForRouting()) || 'Settore'} non competente`,
          desc: 'Trasmette la rilevazione al Capo Settore segnalando che è di competenza di un altro Settore.',
          enabled: canStartSettoreNonCompetente,
          visible: role === 'IT' && isRilevazioneDaTr,
          color: buttonColors.integrazione,
          textColor: buttonColors.integrazioneText
        },
        {
          key: 'TRASFERISCI_SETTORE',
          label: settoreIndicatoDaIt ? `Trasferisci al ${settoreNomeCompleto(settoreIndicatoDaIt)}` : 'Trasferisci ad altro Settore',
          desc: 'Trasferisce la rilevazione al Capo Settore indicato dall’Istruttore tecnico.',
          enabled: canStartTrasferisciSettore,
          visible: csRicevutaSettoreNonCompetente,
          color: buttonColors.approva,
          textColor: buttonColors.approvaText
        }
      ].filter(i => i.visible)
    },
    {
      title: 'Rimandi',
      items: [
        {
          key: 'INTEGRAZIONE_IA',
          label: rimandoIaButtonLabel,
          desc: 'Rimando all’istruttoria amministrativa.',
          enabled: canStartIntegrazioneIa,
          visible: false,
          color: buttonColors.integrazione,
          textColor: buttonColors.integrazioneText
        },
        {
          key: 'INTEGRAZIONE_TECNICA',
          label: rimandoTecnicaButtonLabel,
          desc: rimandoTecnicaMenuDesc,
          enabled: canStartIntegrazioneTecnica,
          visible: false,
          color: buttonColors.integrazione,
          textColor: buttonColors.integrazioneText
        },
        {
          key: 'INTEGRAZIONE',
          label: rimandoGenericButtonLabel,
          desc: role === 'RIA'
            ? 'Registra l’esito non conforme; il destinatario viene determinato automaticamente in base alla motivazione indicata.'
            : role === 'DT'
              ? 'Rimanda l’istruttoria per integrazione; il destinatario viene determinato in base al tipo di richiesta.'
              : (rimandoGenericDest === 'IT'
                  ? 'L’istruttoria verrà rimandata all’Istruttore tecnico assegnato.'
                  : (rimandoGenericDest ? `L’istruttoria verrà rimandata ${getRoleRecipientPhrase(rimandoGenericDest)} per integrazione.` : 'Rimando per integrazione.')),
          enabled: canStartIntegrazione,
          visible: role !== 'IT' && !iaRimandoRiaInibitoDopoEmailDirettore && (role !== 'RIA' || canStartIntegrazioneRiaAuto),
          color: buttonColors.integrazione,
          textColor: buttonColors.integrazioneText
        }
      ].filter(i => i.visible)
    },
    {
      title: 'Esito negativo',
      items: [
        {
          key: 'ELIMINA',
          label: 'Elimina',
          desc: 'Archivia la rilevazione.',
          enabled: canStartElimina,
          visible: role === 'IT',
          color: buttonColors.respingi,
          textColor: buttonColors.respingiText
        },
        {
          key: 'RESPINGI',
          label: role === 'CS'
            ? (isCsInitialRilevazioneForUi ? 'Respingi rilevazione' : 'Respingi istruttoria')
            : 'Respingi istruttoria tecnica',
          desc: role === 'CS'
            ? (isCsInitialRilevazioneForUi ? 'Respinge la rilevazione.' : 'Respinge l’istruttoria.')
            : 'Respinge l’istruttoria tecnica.',
          enabled: canStartRespingi,
          visible: role === 'CS' || role === 'DT',
          color: buttonColors.respingi,
          textColor: buttonColors.respingiText
        }
      ].filter(i => i.visible)
    }
  ] as WorkflowMenuSection[]).filter(s => s.items.length > 0) : []

  const workflowMenuEnabledSections: WorkflowMenuSection[] = workflowMenuSections
    .map(section => ({ ...section, items: section.items.filter(item => item.enabled) }))
    .filter(section => section.items.length > 0)
  const workflowMenuEnabledItems = workflowMenuEnabledSections.flatMap(section => section.items)
  const hasVisibleWorkflowMenuActions = workflowMenuSections.some(section => section.items.length > 0)
  const hasEnabledWorkflowMenuActions = workflowMenuEnabledItems.length > 0
  const showTakeDirect = canStartTakeInCharge

  const DEFAULT_INTEGRATION_REASON = 'Necessità di integrazione o rettifica'
  const integrationReasonOptions = [
    DEFAULT_INTEGRATION_REASON
  ]
  // Il popup RIA -> IA mostra soltanto oggetti realmente lavorabili dall'IA
  // nel momento corrente. Gli elementi tecnici (Contestazioni, Dati del trasgressore)
  // appartengono al rimando RIA -> RIT e non devono essere proposti qui.
  // Proposta, Determinazione e Atto restano documenti di procedimento distinti dagli
  // allegati generici; "Allegati" compare solo se ne esiste almeno uno amministrativo.
  const hasBozzaDeterminazioneRicevutaDaRia =
    determinazioneStatoCorrente === 'TRASMESSA_RIA' ||
    determinazioneStatoCorrente === 'BOZZA_TRASMESSA_RIA'
  const administrativeReturnTargetOptions: string[] = [
    ...(riaAttoContestazioneDaVerificare ? ['Modalità di pagamento'] : []),
    ...(!riaAttoContestazioneDaVerificare && hasBozzaDeterminazioneRicevutaDaRia ? ['Bozza di determinazione'] : []),
    ...(hasAdministrativeGenericAttachments ? ['Allegati'] : []),
    // Nella verifica dell'Atto il RIA può segnalare anche una causa amministrativa
    // diversa dalle voci tipizzate. La motivazione testuale resta comunque obbligatoria.
    ...(riaAttoContestazioneDaVerificare ? ['Altro'] : [])
  ]

  const integrationTargetOptionsBase = [
    'Trasgressore',
    'Violazione',
    'Descrizione dettagliata della violazione',
    'Altre circostanze rilevanti',
    'Luoghi e dati tecnici',
    'Nota spese',
    'Allegati',
    'Altro'
  ]

  // RIA - esito "Non conforme": il popup è composto direttamente dalle due
  // sezioni "Aspetti amministrativi" e "Aspetti tecnici". Non esiste più una
  // scelta preliminare della motivazione o del destinatario: la sezione selezionata
  // determina automaticamente il routing verso IA oppure RIT.
  const riaAdministrativeNonConformityTargetOptions: string[] = canStartIntegrazioneIa
    ? administrativeReturnTargetOptions
    : []
  const riaTechnicalNonConformityTargetOptions: string[] = canStartIntegrazioneTecnica
    ? integrationTargetOptionsBase
    : []
  const isRiaAutomaticNonConformity = role === 'RIA' && pending === 'INTEGRAZIONE'
  const isRiaAdministrativeNonConformity =
    isRiaAutomaticNonConformity && String(integrationReason || '').trim() === RIA_ADMIN_NON_CONFORMITY_REASON
  const isRiaTechnicalNonConformity =
    isRiaAutomaticNonConformity && String(integrationReason || '').trim() === RIA_TECH_NON_CONFORMITY_REASON
  const isAdministrativeRiaReturn = role === 'RIA' && pending === 'INTEGRAZIONE_IA'
  const activeIntegrationReasonOptions = integrationReasonOptions
  // Se la lista delle motivazioni contiene una sola voce, non ha senso
  // costringere l'utente a selezionarla: resta un valore tecnico interno,
  // mentre il popup mostra direttamente i dati da integrare/rettificare.
  const hasSingleIntegrationReason =
    !isRiaAutomaticNonConformity &&
    !isAdministrativeRiaReturn &&
    activeIntegrationReasonOptions.length === 1
  const singleIntegrationReason = hasSingleIntegrationReason
    ? String(activeIntegrationReasonOptions[0] || '').trim()
    : ''
  const integrationTargetOptions = role === 'DT'
    ? ['Occorrenza', 'Grado di gravità', ...integrationTargetOptionsBase]
    : integrationTargetOptionsBase

  // Rimando DT — "Necessità di integrazione o rettifica": soltanto Occorrenza,
  // Grado di gravità e Nota spese dipendono dalle violazioni effettivamente presenti.
  // Tutte le altre voci (Luoghi e dati tecnici, Allegati, ecc.) restano sempre richiedibili.
  const dtGradeApplicableArticles = [12, 27, 28, 31, 32, 33, 34, 35, 36, 37]
  const dtOccurrenceApplicable = (() => {
    const tipoAbuso = String(pickAttrCI(data, ['tipo_abuso', 'TIPO_ABUSO']) || '').trim().toLowerCase()
    if (tipoAbuso === 'parziale' || tipoAbuso === 'totale') return true
    const art15Fields = [
      'norma15_parziale', 'NORMA15_PARZIALE',
      'norma15_totale', 'NORMA15_TOTALE',
      'occorrenza', 'OCCORRENZA',
      'sup_dichiarata_art15', 'SUP_DICHIARATA_ART15',
      'sup_irrigata_art15', 'SUP_IRRIGATA_ART15'
    ]
    return art15Fields.some(field => {
      const value = pickAttrCI(data, [field])
      return value != null && String(value).trim() !== '' && String(value).trim() !== '0'
    })
  })()
  const dtGradeApplicable = dtGradeApplicableArticles.some(art => hasArtSelectedForNotaSpeseCheck(data, art))
  const dtNotaSpeseApplicable = getSelectedNotaSpeseCasisticheCheck(data).length > 0

  const isDtConditionalIntegrationTargetDisabled = (target: string): boolean => {
    if (role !== 'DT') return false
    if (String(integrationReason || '').trim() !== 'Necessità di integrazione o rettifica') return false
    if (target === 'Occorrenza') return !dtOccurrenceApplicable
    if (target === 'Grado di gravità') return !dtGradeApplicable
    if (target === 'Nota spese') return !dtNotaSpeseApplicable
    return false
  }

  const technicalRejectReasonOptions = [
    'Insussistenza dei presupposti della violazione',
    'Accertamento non procedibile',
    'Pratica duplicata',
    'Altro'
  ]

  const toggleIntegrationTarget = (target: string) => {
    if (isDtConditionalIntegrationTargetDisabled(target)) return
    setIntegrationTargets(prev => prev.includes(target) ? prev.filter(x => x !== target) : [...prev, target])
    if (confirmAttempted) setConfirmAttempted(false)
  }

  const toggleRiaAdministrativeNonConformityTarget = (target: string) => {
    const current = String(integrationReason || '').trim() === RIA_ADMIN_NON_CONFORMITY_REASON
      ? integrationTargets
      : []
    const next = current.includes(target) ? current.filter(x => x !== target) : [...current, target]
    setIntegrationReason(next.length > 0 ? RIA_ADMIN_NON_CONFORMITY_REASON : '')
    setIntegrationTargets(next)
    setIntegrationOtherText('')
    if (confirmAttempted) setConfirmAttempted(false)
  }

  const renderRiaAdministrativeNonConformityCheckbox = (opt: string) => {
    const activeAdminBranch = String(integrationReason || '').trim() === RIA_ADMIN_NON_CONFORMITY_REASON
    const checkboxDisabled = loading || !hasSel || lockedByTransmit
    return (
      <label
        key={`ria-admin-${opt}`}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '3px 4px',
          border: 'none',
          borderRadius: 4,
          background: 'transparent',
          fontSize: Math.max(14, Number(ui.statusFontSize) || 14),
          cursor: checkboxDisabled ? 'not-allowed' : 'pointer',
          minWidth: 0
        }}
      >
        <input
          type='checkbox'
          checked={activeAdminBranch && integrationTargets.includes(opt)}
          onChange={() => toggleRiaAdministrativeNonConformityTarget(opt)}
          disabled={checkboxDisabled}
          style={{ margin: 0, flex: '0 0 auto' }}
        />
        <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{opt}</span>
      </label>
    )
  }

  const toggleRiaTechnicalNonConformityTarget = (target: string) => {
    const current = String(integrationReason || '').trim() === RIA_TECH_NON_CONFORMITY_REASON
      ? integrationTargets
      : []
    const next = current.includes(target) ? current.filter(x => x !== target) : [...current, target]
    setIntegrationReason(next.length > 0 ? RIA_TECH_NON_CONFORMITY_REASON : '')
    setIntegrationTargets(next)
    setIntegrationOtherText('')
    if (confirmAttempted) setConfirmAttempted(false)
  }

  const renderRiaTechnicalNonConformityCheckbox = (opt: string) => {
    const activeTechBranch = String(integrationReason || '').trim() === RIA_TECH_NON_CONFORMITY_REASON
    const checkboxDisabled = loading || !hasSel || lockedByTransmit
    return (
      <label
        key={`ria-tech-${opt}`}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '3px 4px',
          border: 'none',
          borderRadius: 4,
          background: 'transparent',
          fontSize: Math.max(14, Number(ui.statusFontSize) || 14),
          cursor: checkboxDisabled ? 'not-allowed' : 'pointer',
          minWidth: 0
        }}
      >
        <input
          type='checkbox'
          checked={activeTechBranch && integrationTargets.includes(opt)}
          onChange={() => toggleRiaTechnicalNonConformityTarget(opt)}
          disabled={checkboxDisabled}
          style={{ margin: 0, flex: '0 0 auto' }}
        />
        <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{opt}</span>
      </label>
    )
  }

  const renderIntegrationTargetCheckbox = (opt: string, displayLabel?: string) => {
    const disabledByViolation = isDtConditionalIntegrationTargetDisabled(opt)
    const checkboxDisabled = loading || !hasSel || lockedByTransmit || disabledByViolation
    return (
      <label
        key={opt}
        title={disabledByViolation ? 'Non previsto dalle violazioni rilevate nella pratica.' : undefined}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '3px 4px',
          border: 'none',
          borderRadius: 4,
          background: 'transparent',
          fontSize: Math.max(14, Number(ui.statusFontSize) || 14),
          cursor: checkboxDisabled ? 'not-allowed' : 'pointer',
          minWidth: 0,
          opacity: disabledByViolation ? 0.5 : 1
        }}
      >
        <input
          type='checkbox'
          checked={!disabledByViolation && integrationTargets.includes(opt)}
          onChange={() => toggleIntegrationTarget(opt)}
          disabled={checkboxDisabled}
          style={{ margin: 0, flex: '0 0 auto' }}
        />
        <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{displayLabel || opt}</span>
      </label>
    )
  }

  // NOTE: compare per esito conforme/non conforme, respinta e — Matrice_TI caso 1/b — anche per eliminazione (obbligatoria)
  const showNote = pending === 'APPROVA' || pending === 'INVIA_IA' || pending === 'INTEGRAZIONE' || pending === 'INTEGRAZIONE_IA' || pending === 'INTEGRAZIONE_TECNICA' || pending === 'RESPINGI' || pending === 'ELIMINA' || pending === 'SETTORE_NON_COMPETENTE' || pending === 'TRASFERISCI_SETTORE'
  const noteEnabled = showNote && hasSel && !loading && !lockedByTransmit

  const noteDraftTrim = String(noteDraft ?? '').trim()
  const reasonTrim = String(rejectReason ?? '').trim()
  const integrationReasonTrim = String(integrationReason ?? '').trim()
  const integrationOtherTextTrim = String(integrationOtherText ?? '').trim()
  const isWorkflowRimandoPendingForValidation = pending === 'INTEGRAZIONE' || pending === 'INTEGRAZIONE_IA' || pending === 'INTEGRAZIONE_TECNICA'
  const effectiveIntegrationReasonTrim = hasSingleIntegrationReason && singleIntegrationReason
    ? singleIntegrationReason
    : integrationReasonTrim
  const isIntegrationNeedsDetail = !isAdministrativeRiaReturn && !isRiaAutomaticNonConformity && effectiveIntegrationReasonTrim === DEFAULT_INTEGRATION_REASON
  const riaAutomaticNonConformityDestination = isRiaAutomaticNonConformity
    ? getRiaAutomaticIntegrationDestination()
    : ''
  const riaAutomaticRouteInvalid = isRiaAutomaticNonConformity && integrationTargets.length > 0 && !riaAutomaticNonConformityDestination
  const integrationOtherSelected = integrationTargets.includes('Altro')
  const isAltro = /\baltro\b/i.test(reasonTrim)
  const hasOtherMotivation = (pending === 'RESPINGI' && isAltro) || (isRiaTechnicalNonConformity && integrationOtherSelected) || (!isAdministrativeRiaReturn && !isRiaAutomaticNonConformity && isWorkflowRimandoPendingForValidation && isIntegrationNeedsDetail && integrationOtherSelected)
  const freeNotePrefix = pending === 'SETTORE_NON_COMPETENTE'
    ? 'Motivazione'
    : hasOtherMotivation
      ? (isRiaAutomaticNonConformity ? 'Specificazione della non conformità e ulteriori annotazioni' : 'Altre motivazioni e ulteriori annotazioni')
      : 'Ulteriori annotazioni'
  const integrationReasonBlock = isAdministrativeRiaReturn
    ? (integrationTargets.length > 0 ? `Oggetto del rimando: ${integrationTargets.join(', ')}` : '')
    : isRiaAdministrativeNonConformity
      ? (integrationTargets.length > 0 ? `Aspetti amministrativi: ${integrationTargets.join(', ')}` : '')
      : isRiaTechnicalNonConformity
        ? (integrationTargets.length > 0 ? `Aspetti tecnici: ${integrationTargets.join(', ')}` : '')
        : (isWorkflowRimandoPendingForValidation && effectiveIntegrationReasonTrim
            ? [
                // La motivazione unica resta implicita: nello storico e nelle note
                // è sufficiente registrare direttamente gli elementi richiesti.
                !hasSingleIntegrationReason ? `Motivazione del rimando: ${effectiveIntegrationReasonTrim}` : '',
                isIntegrationNeedsDetail && integrationTargets.length > 0 ? `Dati da integrare o rettificare: ${integrationTargets.join(', ')}` : ''
              ].filter(Boolean).join('\n')
            : '')
  // NOTE WORKFLOW: il campo Note contiene solo informazioni espresse dall'utente.
  // Le frasi narrative automatiche del workflow sono già rappresentate da evento,
  // mittente, destinatario e data nel log e non devono essere salvate come note.
  const noteTrim = (isAdministrativeRiaReturn || isRiaAdministrativeNonConformity)
    ? buildAdministrativeRimandoNote(integrationTargets, noteDraftTrim)
    : [
        integrationReasonBlock,
        noteDraftTrim ? `${freeNotePrefix}: ${noteDraftTrim}` : ''
      ].filter(Boolean).join('\n\n')

  // obblighi:
  // Per ogni esito "Non conforme" espresso dal RIA (verifica fascicolo oppure
  // verifica dell'Atto di accertamento) servono sempre entrambi gli elementi:
  // almeno un aspetto selezionato e una motivazione testuale del rimando.
  // Il routing resta automatico: aspetti amministrativi -> IA, aspetti tecnici -> RIT;
  // nella verifica dell'Atto sono disponibili soltanto gli aspetti amministrativi.
  const isRiaAttoNonConformity = isRiaAutomaticNonConformity && riaAttoContestazioneDaVerificare

  const noteIsRequired =
    hasOtherMotivation ||
    isAdministrativeRiaReturn ||
    isRiaAutomaticNonConformity ||
    (pending === 'SETTORE_NON_COMPETENTE') ||  // la motivazione della segnalazione è obbligatoria
    (pending === 'ELIMINA')  // Matrice_TI caso 1/b: note obbligatoria per eliminazione

  const reasonIsRequired = pending === 'RESPINGI'
  const integrationReasonIsRequired = isWorkflowRimandoPendingForValidation && !isAdministrativeRiaReturn && !isRiaAutomaticNonConformity
  const integrationTargetsIsRequired =
    (isAdministrativeRiaReturn && administrativeReturnTargetOptions.length > 0) ||
    isRiaAutomaticNonConformity ||
    (isWorkflowRimandoPendingForValidation && isIntegrationNeedsDetail)
  const integrationOtherTextIsRequired = false

  const reasonInvalid = reasonIsRequired && !reasonTrim
  const integrationReasonInvalid = integrationReasonIsRequired && !effectiveIntegrationReasonTrim
  const integrationTargetsInvalid = (integrationTargetsIsRequired && integrationTargets.length === 0) || riaAutomaticRouteInvalid
  const integrationOtherTextInvalid = integrationOtherTextIsRequired && !integrationOtherTextTrim
  const noteInvalid = noteIsRequired && !noteDraftTrim

  const reasonReqErr = confirmAttempted && reasonInvalid
  const integrationReasonReqErr = confirmAttempted && integrationReasonInvalid
  const integrationTargetsReqErr = confirmAttempted && integrationTargetsInvalid
  const integrationOtherTextReqErr = confirmAttempted && integrationOtherTextInvalid
  const noteReqErr = confirmAttempted && noteInvalid

  const tiReqErr = confirmAttempted && pending === 'ASSEGNA_IT' && !tiSelected
  const iaReqErr = confirmAttempted && pending === 'ASSEGNA_IA' && !iaSelected

  const onAnnulla = () => {
    if (loading) return
    setPending(null)
    setPendingIntegrationResponseContext(null)
    setPendingInviaIaContext(null)
    setActionsMenuOpen(false)
    setWorkflowSubmitting(false)
    setLoading(false)
    setMsg(null)
    setConfirmAttempted(false)
    setWorkflowEsitoChoice('')
    setWorkflowRimandoChoice('')
    setNoteDraft(noteOrigRef.current)
    resetStructuredReasons()
    setTiSelected('')
    setTiLoadErr('')
    setSettoreIndicatoDraft('')
  }

  // Particelle catastali distinte nel punto della pratica (0 se il punto non è impostato).
  // Lancia un errore se l'interrogazione non riesce.
  const countParticelleNelPunto = async (): Promise<number> => {
    const { layer } = await resolveLayer(active?.state?.ds)
    if (!layer?.queryFeatures) throw new Error('Layer della pratica non disponibile.')
    const q: any = layer.createQuery ? layer.createQuery() : {}
    q.objectIds = [Number(oid)]
    q.outFields = [String(layer.objectIdField || idFieldNameFromSel || 'OBJECTID')]
    q.returnGeometry = true
    const res = await layer.queryFeatures(q)
    const geom = res?.features?.[0]?.geometry
    if (!geom || (Number(geom.x) === 0 && Number(geom.y) === 0)) return 0
    const FeatureLayer = await loadEsriModule<any>('esri/layers/FeatureLayer')
    const pl = new FeatureLayer({ url: GII_PARTICELLE_CATASTO_URL })
    if (typeof pl.load === 'function') await pl.load()
    const pq: any = pl.createQuery ? pl.createQuery() : {}
    pq.where = '1=1'
    pq.geometry = geom
    pq.spatialRelationship = 'intersects'
    pq.outFields = ['nome_comun', 'sezione', 'foglio', 'mappale']
    pq.returnGeometry = false
    const pres = await pl.queryFeatures(pq)
    const distinte = new Set<string>()
    ;(Array.isArray(pres?.features) ? pres.features : []).forEach((f: any) => {
      const a = f?.attributes || {}
      distinte.add(['nome_comun', 'sezione', 'foglio', 'mappale'].map(n => String(pickAttrCI(a, [n]) ?? '').trim().toUpperCase()).join('|'))
    })
    return distinte.size
  }

  const startAction = (p: Pending, opts?: { keepActionsMenuOpen?: boolean, particellaVerificata?: boolean }) => {
    if (!hasSel) return
    if (lockedByTransmit) return
    if (p === 'TAKE' && !canStartTakeInCharge) return
    if (p === 'ASSEGNA_IT' && !canStartAssegnaTi) return
    if (p === 'ASSEGNA_IA' && !canStartAssegnaIa) return
    if (p === 'INVIA_IA' && !canStartInviaIa) return
    if (p === 'RESTITUISCI_IA' && !canStartRestituisciIa) return
    if (p === 'INTEGRAZIONE' && !canStartIntegrazione) return
    if (p === 'INTEGRAZIONE_IA' && !canStartIntegrazioneIa) return
    if (p === 'INTEGRAZIONE_TECNICA' && !canStartIntegrazioneTecnica) return
    if (p === 'APPROVA' && !canStartApprova) return
    if (p === 'RESPINGI' && !canStartRespingi) return
    if (p === 'ELIMINA' && !canStartElimina) return
    if (p === 'SETTORE_NON_COMPETENTE' && !canStartSettoreNonCompetente) return
    if (p === 'TRASFERISCI_SETTORE' && !canStartTrasferisciSettore) return
    // Un solo Settore alternativo: già impostato.
    if (p === 'SETTORE_NON_COMPETENTE') setSettoreIndicatoDraft(settoriPropostiAltri.length === 1 ? settoriPropostiAltri[0] : '')

    // Validazione RIT → DT: grado obbligatorio per ciascun articolo interessato, occorrenza obbligatoria solo per Art. 15
    if (p === 'APPROVA' && role === 'RIT') {
      const missingItems: Array<{ art: number; message: string }> = []
      const artGradoMap: Array<[string, string]> = [
        ['12', 'v_art12'], ['27', 'v_art27'], ['28', 'v_art28'], ['31', 'v_art31'], ['32', 'v_art32'],
        ['33', 'v_art33'], ['34', 'v_art34'], ['35', 'v_art35'], ['36', 'v_art36'], ['37', 'v_art37']
      ]
      const gradi = parseGradiViolazioniForRapporto(pickAttrCI(data, ['gradi_violazioni', 'GRADI_VIOLAZIONI']))
      const norma3Selected = new Set(String(pickAttrCI(data, ['norma_violata3', 'NORMA_VIOLATA3']) || '').split(/\s+/).filter(Boolean))
      for (const [art, field] of artGradoMap) {
        const v = pickAttrCI(data, [field, field.toUpperCase()])
        const selected = v === 1 || v === '1' || v === true || norma3Selected.has(`Art${art}`)
        if (selected && !/^[1-4]$/.test(String(gradi[art] || ''))) {
          missingItems.push({
            art: Number(art),
            message: `Impossibile trasmettere: per l'Art. ${art} è obbligatorio specificare il grado di gravità. Accedere alla scheda Violazione e impostare il valore.`
          })
        }
      }
      const tipoAbuso = String(pickAttrCI(data, ['tipo_abuso', 'TIPO_ABUSO']) || '').toLowerCase()
      if (tipoAbuso === 'parziale' || tipoAbuso === 'totale') {
        const occ = pickAttrCI(data, ['occorrenza', 'OCCORRENZA'])
        if (String(occ ?? '').trim() !== '1' && String(occ ?? '').trim() !== '2') {
          missingItems.push({
            art: 15,
            message: "Impossibile trasmettere: per l'Art. 15 è obbligatorio specificare l'occorrenza. Accedere alla scheda Violazione e impostare il valore."
          })
        }
      }
      const msgs = missingItems
        .sort((a, b) => a.art - b.art)
        .map(item => item.message)
      if (msgs.length > 0) {
        setDenyPopupMessages(msgs)
        return
      }
    }

    // Validazione IT → CS: "Il trasgressore era presente?" obbligatorio se è selezionata
    // almeno una violazione — stessa regola già applicata in salvataggio da gii-editing-tec,
    // qui rinforzata anche in fase di inoltro.
    if (p === 'APPROVA' && role === 'IT') {
      const norma3Selected = parseNorma3Codes(pickAttrCI(data, ['norma_violata3', 'NORMA_VIOLATA3']))
      const hasArt15 = !!String(pickAttrCI(data, ['norma15_parziale', 'NORMA15_PACSIALE']) || '').trim() ||
        !!String(pickAttrCI(data, ['norma15_totale', 'NORMA15_TOTALE']) || '').trim()
      const hasArt1617 = !!String(pickAttrCI(data, ['norma16_17', 'NORMA16_17']) || '').trim()
      const selectedViolazioniCount = norma3Selected.length + (hasArt15 ? 1 : 0) + (hasArt1617 ? 1 : 0)
      const presenzaTrasgressore = String(pickAttrCI(data, ['presenza_trasgressore', 'PRESENZA_TRASGRESSORE']) || '').trim()
      if (selectedViolazioniCount > 0 && !presenzaTrasgressore) {
        setDenyPopupMessages([
          "Impossibile trasmettere: è obbligatorio specificare se il trasgressore era presente al momento del rilevamento. Accedere alla scheda Violazione e impostare il valore."
        ])
        return
      }

      // Dati catastali vuoti con punto su più particelle: la scelta della particella
      // in Modifica pratica è obbligatoria anche per l'inoltro (gii-header li lascia vuoti).
      const reqPointValue = String(pickAttrCI(data, ['req_point', 'REQ_POINT']) ?? '').trim()
      const catastoVuoto = ['nome_comun', 'foglio', 'mappale'].every(n => !String(pickAttrCI(data, [n, n.toUpperCase()]) ?? '').trim())
      if (!opts?.particellaVerificata && reqPointValue !== '0' && catastoVuoto) {
        void (async () => {
          try {
            const n = await countParticelleNelPunto()
            if (n > 1) {
              setDenyPopupMessages([
                "Impossibile trasmettere: il punto ricade su più particelle catastali. Accedere a Modifica pratica e scegliere la particella interessata dall'infrazione."
              ])
              return
            }
          } catch (e) {
            console.warn('[GII azioni] Verifica delle particelle non riuscita:', e)
            setDenyPopupMessages([
              'Impossibile trasmettere: non è stato possibile verificare la particella catastale del punto. Riprovare.'
            ])
            return
          }
          startAction(p, { ...(opts || {}), particellaVerificata: true })
        })()
        return
      }
    }

    if (!opts?.keepActionsMenuOpen) setActionsMenuOpen(false)
    setPendingIntegrationResponseContext(
      (p === 'APPROVA' || p === 'INVIA_IA') ? isIntegrationResponseForUi : null
    )
    setPendingInviaIaContext(
      p === 'INVIA_IA' && isRiaIaIntegrationResponseForUi
        ? 'IA_INTEGRATION_OUTCOME'
        : null
    )
    setPending(p)
    setMsg(null)
    setConfirmAttempted(false)
    resetStructuredReasons()
    // Nei rimandi ordinari non-RIA la motivazione disponibile e' ormai una sola.
    // La valorizziamo automaticamente come dato interno, evitando un dropdown
    // ridondante nel popup. Il RIA usa invece il nuovo routing per sezioni.
    if (p === 'INTEGRAZIONE' && role !== 'RIA') {
      setIntegrationReason('Necessità di integrazione o rettifica')
    }
    setTiLoadErr('')

    if (p === 'ASSEGNA_IT') {
      // La scelta del IT deve essere esplicita: non preselezioniamo l'eventuale
      // valore storico già presente sul record.
      setTiSelected('')
      // Elenco svuotato e caricamento segnato subito: niente elenco della pratica precedente
      // e niente "Nessun Istruttore tecnico trovato" prima che arrivi la risposta.
      setTiOptions([])
      setTiLoading(true)
      window.setTimeout(() => { void loadTiOptions() }, 0)
    } else {
      setTiSelected('')
    }

    if (p === 'ASSEGNA_IA') {
      // La scelta dell’Istruttore amministrativo deve essere esplicita: non preselezioniamo l'eventuale
      // valore storico già presente sul record.
      setIaSelected('')
      setIaLoadErr('')
      window.setTimeout(() => { void loadIaOptions() }, 0)
    } else {
      setIaSelected('')
    }

    if (p === 'INTEGRAZIONE' || p === 'INTEGRAZIONE_IA' || p === 'INTEGRAZIONE_TECNICA' || p === 'RESPINGI') {
      setNoteDraft('')  // Pulisci note/motivazioni per una nuova azione distinta
      window.setTimeout(() => {
        try { noteRef.current?.focus?.() } catch {}
        autoResizeNote(noteRef.current)
      }, 0)
    }
  }

  const getRootDs = (maybeDs: any) => {
    return getRootDsObj(maybeDs) || maybeDs
  }

  const resolveLayer = async (maybeDs: any) => {
    const root = getRootDs(maybeDs)
    const raw =
      root?.getLayer?.() ||
      root?.getJSAPILayer?.() ||
      root?.layer ||
      root?.createJSAPILayerByDataSource?.() ||
      maybeDs?.getLayer?.() ||
      maybeDs?.getJSAPILayer?.() ||
      maybeDs?.layer ||
      maybeDs?.createJSAPILayerByDataSource?.() ||
      null
    const resolved = await Promise.resolve(raw as any)
    const layer = unwrapJsapiLayer(resolved)
    return { root, layer }
  }


  type RunApplyEditsOptions = {
    deferRefresh?: boolean
    keepLoading?: boolean
    operationContextStamp?: GiiPracticeContextStamp
  }

  const markRestoreSelectionAfterAction = React.useCallback((source = 'azioni') => {
    try {
      if (!hasSel || oid == null || !Number.isFinite(Number(oid))) return
      const w: any = window as any
      const layerUrl = String(
        active?.state?.ds?.getDataSourceJson?.()?.url ||
        active?.state?.ds?.dataSourceJson?.url ||
        active?.state?.ds?.layer?.url ||
        w.__giiSelection?.layerUrl ||
        sessionStorage.getItem('GII_SELECTED_LAYER_URL') ||
        active?.key ||
        ''
      ).trim()
      if (!layerUrl) return
      const idFieldName = String(
        idFieldNameFromSel ||
        w.__giiSelection?.idFieldName ||
        sessionStorage.getItem('GII_SELECTED_IDFIELD') ||
        'OBJECTID'
      ).trim() || 'OBJECTID'
      sessionStorage.setItem('GII_RESTORE_SELECTION_AFTER_EDIT', JSON.stringify(stampGiiPracticePayload({
        oid: Number(oid),
        layerUrl,
        idFieldName,
        source,
        ts: Date.now()
      })))
    } catch {}
  }, [active, hasSel, idFieldNameFromSel, oid])

  const markAfterWorkflowListNavigation = React.useCallback((source = 'workflow') => {
    try {
      if (!hasSel || oid == null || !Number.isFinite(Number(oid))) return
      sessionStorage.setItem('GII_AFTER_WORKFLOW_NAV', JSON.stringify(stampGiiPracticePayload({
        oid: Number(oid),
        source,
        targetRoleTab: 'attesa_altri',
        ts: Date.now()
      })))
    } catch {}
  }, [hasSel, oid])

  const clearAfterWorkflowListNavigation = React.useCallback(() => {
    try { sessionStorage.removeItem('GII_AFTER_WORKFLOW_NAV') } catch {}
  }, [])

  const refreshAfterWorkflowSave = async (reason = 'azioni-post-applyedits') => {
    const root = getRootDs(ds)
    await refreshRootAndDerived(root)
    await refreshRootAndDerived(ds)

    try { delete (window as any).__giiRuntimeDsProxyCache } catch {}

    try {
      window.dispatchEvent(new CustomEvent('gii-force-refresh-selection', {
        detail: { source: reason, oid, ts: Date.now() }
      }))
    } catch {}

    const reasonText = String(reason || '')
    // La presa in carico resta nella scheda corrente; le trasmissioni/rimandi
    // con LOG possono spostare la pratica in un'altra scheda. In entrambi i casi
    // NON va emesso un clear della selezione runtime: l'elenco deve poter
    // riagganciare lo stesso OBJECTID e ripubblicarlo al dettaglio.
    const keepRuntimeSelection =
      reasonText.startsWith('azioni-presa-in-carico') ||
      reasonText === 'azioni-post-log'
    if (!keepRuntimeSelection) {
      clearRuntimeSelection(reason)
    }
    // Dopo trasmissione/rimando il pannello azioni può svuotarsi, ma senza
    // cancellare la selezione runtime condivisa con elenco/dettaglio.
    if (!reasonText.startsWith('azioni-presa-in-carico')) {
      setLocalData(null)
    }
  }


  const saveWithWorkflowLog = async (
    attributesIn: Record<string, any>,
    okText: string,
    logOpts: { eventoChiusura: string, ruoloDestinatario?: string, utenteDestinatario?: string, noteChiusura?: string, fase?: string, settoreIndicato?: string, skipCurrentActivity?: boolean }
  ) => {
    if (writesBlocked()) return
    const operationContextStamp = getGiiPracticeContextStamp()
    const operationContextIsCurrent = () => isGiiPracticeContextStampCurrent(operationContextStamp)
    const resolvedLogOpts = { ...logOpts }
    if (resolvedLogOpts.ruoloDestinatario && !String(resolvedLogOpts.utenteDestinatario || '').trim()) {
      resolvedLogOpts.utenteDestinatario = await resolveDestUserAsync(resolvedLogOpts.ruoloDestinatario)
    }
    if (!operationContextIsCurrent()) return

    // Le azioni di workflow possono lasciare il rapporto visibile nella scheda corrente
    // (es. tab "Tutte le pratiche") oppure farlo uscire dalla coda corrente
    // (es. tab "In attesa mia" dopo una trasmissione).
    // Registriamo solo l'intenzione di ripristino: sarà l'elenco a ripristinare
    // la selezione esclusivamente se il record è ancora visibile nella scheda attiva.
    markRestoreSelectionAfterAction(String(resolvedLogOpts?.eventoChiusura || 'workflow'))
    if (resolvedLogOpts?.ruoloDestinatario) {
      // Dopo una trasmissione/rimando/assegnazione l'oggetto esce normalmente
      // da "In attesa mia". L'elenco, se l'utente era in quella scheda,
      // passerà a "In attesa di altri" e manterrà la selezione sullo stesso record.
      markAfterWorkflowListNavigation(String(resolvedLogOpts?.eventoChiusura || 'workflow'))
    }
    const auditDelta = buildWorkflowActionAuditDelta(attributesIn)
    try {
      const committed = await runApplyEdits(attributesIn, okText, { deferRefresh: true, keepLoading: true, operationContextStamp })
      if (!committed) return
      await closeCycleLog({ ...resolvedLogOpts, auditOldMap: auditDelta.oldMap, auditNewMap: auditDelta.newMap })
      await deleteCurrentActivityForCurrentRole()
      if (resolvedLogOpts?.ruoloDestinatario && !resolvedLogOpts.skipCurrentActivity) await upsertCurrentActivityForDest(resolvedLogOpts, attributesIn)
      if (operationContextIsCurrent()) await refreshAfterWorkflowSave('azioni-post-log')
    } finally {
      if (operationContextIsCurrent()) setLoading(false)
    }
  }

  const runApplyEdits = async (attributesIn: Record<string, any>, okText: string, options?: RunApplyEditsOptions) => {
    if (writesBlocked()) return false
    if (!ds) throw new Error('DataSource non disponibile.')
    if (!hasSel || oid == null) throw new Error('Selezione non valida.')

    const startKey = selectionKeyRef.current
    const operationContextStamp = options?.operationContextStamp || getGiiPracticeContextStamp()
    const operationContextIsCurrent = () => isGiiPracticeContextStampCurrent(operationContextStamp)
    if (!operationContextIsCurrent()) return false
    setLoading(true)
    setMsg({ kind: 'info', text: 'Aggiorno…' })

    try {
      const root = getRootDs(ds)

      // ── JS API layer (viste con editing abilitato) ─────────────────────────
      const { layer } = await resolveLayer(ds)

      if (!layer?.applyEdits) {
        throw new Error('Layer non disponibile (applyEdits).')
      }
      if (typeof layer.load === 'function') {
        try { await layer.load() } catch {}
      }

      const idFieldName =
        (getRootDs(ds)?.getIdField ? getRootDs(ds).getIdField() : null) ||
        (ds?.getIdField ? ds.getIdField() : null) ||
        layer.objectIdField ||
        idFieldNameFromSel ||
        'OBJECTID'

      const fullAttrsBeforeSanzione: Record<string, any> = { [idFieldName]: oid, ...attributesIn }
      const isRiaPresaInCarico = Number(fullAttrsBeforeSanzione.stato_RIA) === 2

      let sanzioneExtra: Record<string, any> = {}
      if (isRiaPresaInCarico) {
        try {
          const profileForSanzione = {
            username: String((window as any).__giiUserRole?.username || ''),
            fullName: String((window as any).__giiUserRole?.fullName || (window as any).__giiUserRole?.full_name || '')
          }
          const schemaFieldsForSanzione: Record<string, any> = (ds as any)?.getSchema?.()?.fields || {}
          const fieldsForSanzione = Object.keys(schemaFieldsForSanzione).map(name => ({
            name,
            type: String(schemaFieldsForSanzione[name]?.type || ''),
            alias: schemaFieldsForSanzione[name]?.alias,
            domain: schemaFieldsForSanzione[name]?.domain || null
          }))
          sanzioneExtra = await computeSanzioneAutomatica(
            props.sanzioneConfig,
            { ...(data || {}), ...attributesIn },
            fieldsForSanzione as any,
            profileForSanzione,
            data || {}
          )
        } catch (e: any) {
          console.warn('[GII_SANZIONE] calcolo automatico fallito, salvataggio prosegue senza sanzione ricalcolata', e?.message || e)
        }
      }

      const fullAttrs = { [idFieldName]: oid, ...attributesIn, ...sanzioneExtra }
      const attrs = filterAttrsToLayerFields(fullAttrs, layer)

      if (!operationContextIsCurrent()) return false
      const res = await layer.applyEdits({ updateFeatures: [{ attributes: attrs }] })

      const upd = res?.updateFeatureResults?.[0] || res?.updateResults?.[0] || null
      const err = upd?.error
      const ok =
        !err &&
        (upd?.success === true || upd?.objectId != null || upd?.globalId != null || upd?.success == null)

      if (!ok) {
        const detail = err
          ? `code=${err.code ?? ''} name=${err.name ?? ''} message=${err.message ?? ''}`
          : JSON.stringify(res || upd)
        throw new Error(detail)
      }

      // La scrittura può essere già stata accettata dal servizio mentre l'account
      // cambia. In tal caso non applichiamo alcun effetto locale al nuovo contesto.
      if (!operationContextIsCurrent()) return true

      // se la selezione è cambiata nel frattempo: niente messaggi “appesi”
      if (selectionKeyRef.current !== startKey) {
        setMsg(null)
        setLoading(false)
        return
      }

      setMsg({ kind: 'ok', text: okText })

      // Aggiorna subito la UI e la cache globale della selezione con i valori appena salvati.
      // Senza questa propagazione il refresh può rileggere per qualche istante il record vecchio
      // e lasciare visibile un pulsante ormai superato, es. "Prendi in carico" dopo la presa.
      let optimisticData: any = null
      try {
        const cur = (baseData && typeof baseData === 'object') ? baseData : {}
        optimisticData = { ...cur, ...attributesIn, ...attrs }
        setLocalData(optimisticData)
      } catch {}

      try {
        const layerUrlForCache = String(
          active?.state?.ds?.getDataSourceJson?.()?.url ||
          active?.state?.ds?.dataSourceJson?.url ||
          active?.state?.ds?.layer?.url ||
          layer?.url ||
          active?.key ||
          ''
        ).trim()
        if (layerUrlForCache && optimisticData) {
          writeSelectedFeatureCache(layerUrlForCache, oid, idFieldName, optimisticData, 'edit')
          const w: any = window as any
          if (w.__giiSelection && Number(w.__giiSelection.oid) === Number(oid)) {
            const selUrl = String(w.__giiSelection.layerUrl || '').trim()
            if (!selUrl || selUrl === layerUrlForCache) {
              w.__giiSelection = { ...w.__giiSelection, data: optimisticData }
            }
          }
        }
      } catch {}

      if (!options?.deferRefresh) {
        // L'azione modifica lo stato procedimentale del record: se il rapporto esce
        // dall'elenco corrente, il cw azioni non deve restare appeso alla vecchia
        // selezione. Per le azioni che scrivono anche il LOG eventi/cicli, questo
        // refresh viene differito e fatto una sola volta dopo la scrittura del LOG.
        await refreshAfterWorkflowSave('azioni-post-applyedits')
      }

      window.setTimeout(() => {
        if (selectionKeyRef.current === startKey) setMsg(null)
      }, 4500)

      if (!options?.keepLoading) setLoading(false)
      return true
    } catch (e) {
      if (operationContextIsCurrent()) setLoading(false)
      throw e
    }
  }

  const onConfirmTakeInCharge = async () => {
    if (supportPreview) { finishSupportWorkflow(); return }
    if (writesBlocked()) return
    setConfirmAttempted(true)
    setLoading(true)
    setMsg(null)

    try {
      // Costruisci l'update SOLO con i campi che esistono nello schema.
      // Questo evita patch ottimistici su campi inesistenti che poi "spariscono" al reselect.
      const upd: Record<string, any> = {}
      if (dtPresaFieldExists) upd[realFieldName(dtPresaField)] = Date.now()

      // stato_* è il campo realmente "portante" nel workflow: aggiorniamolo sempre.
      // Se lo schema non è disponibile, realFieldName() torna il nome originale.
      upd[realFieldName(statoField)] = STATO_PRESA_IN_CARICO
      upd[realFieldName(dtStatoField)] = Date.now()

      // La presa in carico non e' una trasmissione/rimando: non deve attivare
      // la navigazione post-workflow dell'elenco verso "In attesa di altri" o "Tutte".
      // Puliamo anche eventuali marker rimasti da azioni precedenti sulla stessa sessione.
      clearAfterWorkflowListNavigation()
      markRestoreSelectionAfterAction('presa-in-carico')
      const cycleContextBeforeSave = await getCurrentCycleContextAsync()
      await runApplyEdits(upd, riaBozzaDeterminazioneDaVerificare ? 'Presa in carico della pratica salvata.' : 'Presa in carico salvata.', { deferRefresh: true, keepLoading: true })
      await openCycleLog({ eventoApertura: 'PRESA_IN_CARICO', fase: role, context: cycleContextBeforeSave })
      await deleteCurrentActivityForCurrentRole()
      await refreshAfterWorkflowSave('azioni-presa-in-carico-post-log')
      clearAfterWorkflowListNavigation()
      setLoading(false)

      setPending(null)
      setConfirmAttempted(false)
    } catch (e: any) {
      setLoading(false)
      const txt = e?.message ? String(e.message) : String(e)
      setMsg({ kind: 'err', text: `Errore salvataggio: ${txt}` })
    }
  }


  const onConfirmAssegnaTi = async () => {
    if (supportPreview) { if (!tiSelected) return; finishSupportWorkflow(); return }
    if (writesBlocked()) return
    setConfirmAttempted(true)
    if (!tiSelected) return
    setLoading(true)
    setMsg(null)

    try {
      const u: any = (window as any).__giiUserRole || {}
      const csUser = String(u?.username || '').trim()
      const ti = tiOptions.find(o => o.username === tiSelected) || null
      const tiName = String(ti?.fullName || tiSelected).trim()

      const upd: Record<string, any> = {
        it_assegnato_username: tiSelected,
        it_assegnato_nome: tiName,
        dt_assegnazione_it: Date.now(),
        it_assegnato_da: csUser
      }

      // opzionale: inizializza la "coda IT" se i campi esistono nel layer
      try {
        const schemaFields: Record<string, any> = (ds as any)?.getSchema?.()?.fields || {}
        const keys = Object.keys(schemaFields || {})
        const ci: Record<string, string> = {}
        keys.forEach(k => { ci[String(k).toLowerCase()] = k })
        const pick = (name: string) => ci[String(name).toLowerCase()] || null

        const fStatoIT = pick('stato_IT')
        const fDtStatoIT = pick('dt_stato_IT')
        const fDtPresaIT = pick('dt_presa_in_carico_IT')

        if (fStatoIT) upd[fStatoIT] = STATO_DA_PRENDERE
        if (fDtStatoIT) upd[fDtStatoIT] = Date.now()
        if (fDtPresaIT) upd[fDtPresaIT] = null
      } catch {}


      addGiiRoutingFields(upd, 'IT', 'TRASMISSIONE', { destUsername: tiSelected })

      await saveWithWorkflowLog(upd, `Istruttore tecnico assegnato: ${tiName}.`, { eventoChiusura: 'ISTRUTTORIA_ASSEGNATA', ruoloDestinatario: 'IT', utenteDestinatario: tiSelected, noteChiusura: '', fase: role })

      setPending(null)
      setConfirmAttempted(false)
    } catch (e: any) {
      setLoading(false)
      const txt = e?.message ? String(e.message) : String(e)
      setMsg({ kind: 'err', text: `Errore salvataggio: ${txt}` })
    }
  }

  const onConfirmAssegnaIa = async () => {
    if (supportPreview) { if (!iaSelected) return; finishSupportWorkflow(); return }
    if (writesBlocked()) return
    setConfirmAttempted(true)
    if (!iaSelected) return
    setLoading(true)
    setMsg(null)

    try {
      const u: any = (window as any).__giiUserRole || {}
      const riaUser = String(u?.username || '').trim()
      const ia = iaOptions.find(o => o.username === iaSelected) || null
      const iaName = String(ia?.fullName || iaSelected).trim()
      const isRiaperturaAssignment = riaperturaWorkflowDaAvviare

      const upd: Record<string, any> = {
        ia_assegnato_username: iaSelected,
        ia_assegnato_nome: iaName,
        ia_assegnato_da: riaUser
      }

      // Inizializza nodo IA
      try {
        const schemaFields: Record<string, any> = (ds as any)?.getSchema?.()?.fields || {}
        const keys = Object.keys(schemaFields || {})
        const ci: Record<string, string> = {}
        keys.forEach(k => { ci[String(k).toLowerCase()] = k })
        const pick = (name: string) => ci[String(name).toLowerCase()] || null

        const now = Date.now()

        const fStato = pick('stato_IA')
        const fDtStato = pick('dt_stato_IA')
        const fDtPresa = pick('dt_presa_in_carico_IA')
        const fEsito = pick('esito_IA')
        const fDtEsito = pick('dt_esito_IA')

        if (fStato) upd[fStato] = STATO_DA_PRENDERE
        if (fDtStato) upd[fDtStato] = now
        if (fDtPresa) upd[fDtPresa] = null
        if (fEsito) upd[fEsito] = null
        if (fDtEsito) upd[fDtEsito] = null

        // Chiusura pulita del nodo RIA dopo assegnazione all’IA.
        // Se RIA proveniva da un precedente giro di integrazione tecnica,
        // può avere ancora esito_RIA = 1; lasciarlo valorizzato fa comparire
        // l'elenco come "Integrazione richiesta" anche dopo una normale assegnazione.
        const fStatoRia = pick('stato_RIA')
        const fDtStatoRia = pick('dt_stato_RIA')
        const fEsitoRia = pick('esito_RIA')
        const fDtEsitoRia = pick('dt_esito_RIA')
        if (fStatoRia) upd[fStatoRia] = STATO_APPROVATA // dominio stato: 4 = Trasmesso
        if (fDtStatoRia) upd[fDtStatoRia] = now
        if (fEsitoRia) upd[fEsitoRia] = null
        if (fDtEsitoRia) upd[fDtEsitoRia] = null

        if (isRiaperturaAssignment) {
          // La nuova istruttoria riparte dall’IA e dovrà essere nuovamente
          // verificata da RIA. I dati sostanziali del ricorso/CdA restano
          // storicizzati nel record e nel log.
          const fChiusuraIl = pick('istruttoria_amm_chiusa_il')
          const fChiusuraDa = pick('istruttoria_amm_chiusa_da')
          const fDeterminaStato = pick('determinazione_stato')
          const fDeterminaNumero = pick('determinazione_numero')
          const fDeterminaData = pick('determinazione_data')
          const fDeterminaTrasIl = pick('determinazione_trasmessa_firma_il')
          const fDeterminaTrasDa = pick('determinazione_trasmessa_firma_da')
          const fDeterminaRegIl = pick('determinazione_registrata_il')
          const fDeterminaRegDa = pick('determinazione_registrata_da')
          const fDefEsito = pick('definizione_pratica_esito')
          const fDefData = pick('definizione_pratica_data')
          const fDefDa = pick('definizione_pratica_da')
          const fDefNote = pick('definizione_pratica_note')

          if (fChiusuraIl) upd[fChiusuraIl] = null
          if (fChiusuraDa) upd[fChiusuraDa] = null
          if (fDeterminaStato) upd[fDeterminaStato] = null
          if (fDeterminaNumero) upd[fDeterminaNumero] = null
          if (fDeterminaData) upd[fDeterminaData] = null
          if (fDeterminaTrasIl) upd[fDeterminaTrasIl] = null
          if (fDeterminaTrasDa) upd[fDeterminaTrasDa] = null
          if (fDeterminaRegIl) upd[fDeterminaRegIl] = null
          if (fDeterminaRegDa) upd[fDeterminaRegDa] = null
          if (fDefEsito) upd[fDefEsito] = null
          if (fDefData) upd[fDefData] = null
          if (fDefDa) upd[fDefDa] = null
          if (fDefNote) upd[fDefNote] = null
        }
      } catch {}

      addGiiRoutingFields(upd, 'IA', 'TRASMISSIONE', { destUsername: iaSelected })

      const successMessage = isRiaperturaAssignment
        ? `Nuova istruttoria amministrativa avviata e assegnata a ${iaName}.`
        : `Istruttore amministrativo assegnato: ${iaName}.`
      await saveWithWorkflowLog(upd, successMessage, { eventoChiusura: 'ISTRUTTORIA_AMMINISTRATIVA_ASSEGNATA', ruoloDestinatario: 'IA', utenteDestinatario: iaSelected, noteChiusura: '', fase: role })
      if (isRiaperturaAssignment) setRiaperturaWorkflowStarted(true)

      setPending(null)
      setConfirmAttempted(false)
    } catch (e: any) {
      setLoading(false)
      const txt = e?.message ? String(e.message) : String(e)
      setMsg({ kind: 'err', text: `Errore salvataggio: ${txt}` })
    }
  }

  const onConfirmRestituisciIa = async () => {
    if (supportPreview) { finishSupportWorkflow(); return }
    if (writesBlocked()) return
    setConfirmAttempted(true)
    setLoading(true)
    setMsg(null)

    try {
      const now = Date.now()
      const upd: Record<string, any> = {}
      const schemaFields: Record<string, any> = (ds as any)?.getSchema?.()?.fields || {}

      // Chiude il ciclo RIA come trasmissione/restituzione, non come integrazione.
      const fStatoRia = getSchemaFieldNameCI(schemaFields, 'stato_RIA')
      const fDtStatoRia = getSchemaFieldNameCI(schemaFields, 'dt_stato_RIA')
      const fEsitoRia = getSchemaFieldNameCI(schemaFields, 'esito_RIA')
      const fDtEsitoRia = getSchemaFieldNameCI(schemaFields, 'dt_esito_RIA')
      if (fStatoRia) upd[fStatoRia] = STATO_APPROVATA
      if (fDtStatoRia) upd[fDtStatoRia] = now
      if (fEsitoRia) upd[fEsitoRia] = null
      if (fDtEsitoRia) upd[fDtEsitoRia] = null

      // Riapre il IA originario come destinatario operativo. L'ultimo esito IA
      // resta storicizzato sul record finche' l'Istruttore non esprime il nuovo
      // giudizio: stato_IA/dt_stato_IA e la successiva presa in carico identificano
      // il nuovo ciclo senza cancellare prematuramente la valutazione precedente.
      const fStatoIa = getSchemaFieldNameCI(schemaFields, 'stato_IA')
      const fDtStatoIa = getSchemaFieldNameCI(schemaFields, 'dt_stato_IA')
      const fDtPresaIa = getSchemaFieldNameCI(schemaFields, 'dt_presa_in_carico_IA')
      if (fStatoIa) upd[fStatoIa] = STATO_DA_PRENDERE
      if (fDtStatoIa) upd[fDtStatoIa] = now
      if (fDtPresaIa) upd[fDtPresaIa] = null

      addGiiRoutingFields(upd, 'IA', 'TRASMISSIONE', { destUsername: String(iaUserRaw || '') })

      const restituzioneEvento = 'ESITO_INTEGRAZIONE_TRASMESSO'
      const restituzioneMessaggio = 'Esito integrazione trasmesso all’Istruttore amministrativo.'
      await saveWithWorkflowLog(upd, restituzioneMessaggio, { eventoChiusura: restituzioneEvento, ruoloDestinatario: 'IA', utenteDestinatario: String(iaUserRaw || resolveDestUser('IA')), noteChiusura: noteTrim, fase: role })
      setPending(null)
      setConfirmAttempted(false)
    } catch (e: any) {
      setLoading(false)
      const txt = e?.message ? String(e.message) : String(e)
      setMsg({ kind: 'err', text: `Errore salvataggio: ${txt}` })
    }
  }

  const onConfirmIntegrazione = async () => {
    if (supportPreview) { if (integrationTargetsInvalid || noteInvalid || integrationReasonInvalid) return; finishSupportWorkflow(); return }
    if (writesBlocked()) return
    setConfirmAttempted(true)
    if (integrationReasonInvalid || integrationTargetsInvalid || noteInvalid || (hasOtherMotivation && !noteDraftTrim)) return
    setLoading(true)
    setMsg(null)

    try {
      const stato = mapEsitoToStato(ESITO_INTEGRAZIONE) // => 3
      const upd: Record<string, any> = {
        ...(roleUsesStateOnlyWorkflow ? {} : { [esitoField]: ESITO_INTEGRAZIONE, [dtEsitoField]: Date.now() }),
        [statoField]: stato ?? STATO_INTEGRAZIONE,
        [dtStatoField]: Date.now(),
        [noteField]: noteTrim
      }

      const ruoloDest = getPrevRoleForIntegration(
        pending === 'INTEGRAZIONE_IA' ? 'IA' :
        pending === 'INTEGRAZIONE_TECNICA' ? 'TECNICA' :
        undefined
      )
      if (ruoloDest) {
        try {
          const schemaFields: Record<string, any> = (ds as any)?.getSchema?.()?.fields || {}
          const fStato = getSchemaFieldNameCI(schemaFields, `stato_${ruoloDest}`)
          const fDtStato = getSchemaFieldNameCI(schemaFields, `dt_stato_${ruoloDest}`)
          const fDtPresa = getSchemaFieldNameCI(schemaFields, `dt_presa_in_carico_${ruoloDest}`)
          const fEsito = usesStateOnlyWorkflow(ruoloDest) ? null : getSchemaFieldNameCI(schemaFields, `esito_${ruoloDest}`)
          const fDtEsito = usesStateOnlyWorkflow(ruoloDest) ? null : getSchemaFieldNameCI(schemaFields, `dt_esito_${ruoloDest}`)
          if (fStato) upd[fStato] = STATO_DA_PRENDERE
          if (fDtStato) upd[fDtStato] = Date.now()
            if (fDtPresa) upd[fDtPresa] = null
          // RIA -> IA dopo il visto dell’Istruttore amministrativo:
          // il nuovo nodo IA viene riaperto, ma non va cancellato l'esito
          // precedente dell’IA. Quel visto resta parte della verifica istruttoria
          // e deve rimanere visibile insieme all'esito del Responsabile
          // dell'istruttoria amministrativa, anche quando quest'ultimo richiede
          // integrazioni o rettifiche. Il nuovo visto dell’IA sovrascriverà
          // questi campi quando la pratica verrà nuovamente attestata.
          const preserveIaEsitoAfterRiaRimando =
            role === 'RIA' &&
            ruoloDest === 'IA' &&
            (pending === 'INTEGRAZIONE_IA' || pending === 'INTEGRAZIONE')
          if (fEsito && !preserveIaEsitoAfterRiaRimando) upd[fEsito] = null
          if (fDtEsito && !preserveIaEsitoAfterRiaRimando) upd[fDtEsito] = null

          // Rimando RIA -> IA dopo trasmissione della bozza determinazione.
          // Il rientro apre una fase di rettifica: la vecchia verifica RIA resta
          // tracciata nello storico, ma non può sbloccare protocollazione o firma.
          // Oggetto e motivazione del rimando sono registrati nelle note RIA; il IA
          // predisporrà e caricherà una nuova bozza PDF prima della nuova trasmissione.
          // Il valore del campo resta BOZZA perché determinazione_stato ha un dominio
          // codificato e non consente stati intermedi non previsti dallo schema.
          if ((pending === 'INTEGRAZIONE_IA' || pending === 'INTEGRAZIONE') && ruoloDest === 'IA') {
            const fDeterminaStato = getSchemaFieldNameCI(schemaFields, 'determinazione_stato')
            if (fDeterminaStato) {
              // Il rimando dell'Atto riapre il solo ciclo IA↔RIA dell'Atto:
              // la Determinazione già adottata non torna mai in BOZZA.
              upd[fDeterminaStato] = riaAttoContestazioneDaVerificare ? 'ADOTTATA' : 'BOZZA'
            }
          }
        } catch {}
      }

      if (ruoloDest) {
        const isRiaAutomaticTechnicalIntegration = role === 'RIA' && pending === 'INTEGRAZIONE' && ruoloDest === 'RIT'
        addGiiRoutingFields(upd, ruoloDest, 'INTEGRAZIONE', {
          technicalIntegration: pending === 'INTEGRAZIONE_TECNICA' || isRiaAutomaticTechnicalIntegration
        })
      }

      if (ruoloDest) {
        const successMsg = role === 'RIA' && pending === 'INTEGRAZIONE'
          ? (riaAttoContestazioneDaVerificare
              ? 'Atto di accertamento non conforme. Rimandato all’Istruttore amministrativo per correzione.'
              : 'Istruttoria dichiarata non conforme e inoltrata per integrazione.')
          : pending === 'INTEGRAZIONE'
            ? 'Pratica rimandata per integrazione.'
            : 'Integrazione richiesta salvata.'
        const eventoRimando = role === 'RIA' && ruoloDest === 'IA'
          ? (riaAttoContestazioneDaVerificare
              ? 'ATTO_ACCERTAMENTO_RIMANDATO_INTEGRAZIONE'
              : (riaBozzaDeterminazioneDaVerificare
                  ? 'FASCICOLO_RIMANDATO_INTEGRAZIONE'
                  : 'ISTRUTTORIA_RIMANDATA_INTEGRAZIONE'))
          : 'ISTRUTTORIA_RIMANDATA_INTEGRAZIONE'
        await saveWithWorkflowLog(upd, successMsg, { eventoChiusura: eventoRimando, ruoloDestinatario: ruoloDest, utenteDestinatario: resolveDestUser(ruoloDest), noteChiusura: noteTrim, fase: role })
      } else {
        const successMsg = role === 'RIA' && pending === 'INTEGRAZIONE'
          ? (riaAttoContestazioneDaVerificare ? 'Atto di accertamento dichiarato non conforme.' : 'Istruttoria dichiarata non conforme.')
          : pending === 'INTEGRAZIONE'
            ? 'Pratica rimandata per integrazione.'
            : 'Integrazione richiesta salvata.'
        await runApplyEdits(upd, successMsg)
      }
      // Nel popup unificato il reset di pending viene eseguito insieme alla
      // chiusura in confirmWorkflowAction(). Evitiamo un render intermedio del
      // popup con un testo/stato diverso subito dopo la conferma.
      if (!actionsMenuOpen) setPending(null)
      setConfirmAttempted(false)
    } catch (e: any) {
      setLoading(false)
      const txt = e?.message ? String(e.message) : String(e)
      setMsg({ kind: 'err', text: `Errore salvataggio: ${txt}` })
    }
  }

  const onConfirmEsito = async (esito: number, label: string, esitoOpts?: { eventoOverride?: string, settoreIndicato?: string }) => {
    if (supportPreview) { finishSupportWorkflow(); return }
    if (writesBlocked()) return
    setLoading(true)
    setMsg(null)

    try {
      const now = Date.now()
      const stato = mapEsitoToStato(esito)
      const upd: Record<string, any> = roleUsesStateOnlyWorkflow
        ? {}
        : { [esitoField]: esito, [dtEsitoField]: now }
      let riaApprovedProposalSync: { layer: any, layerUrl: string, file: File } | null = null
      let iaAttestationProposalSync: { layer: any, layerUrl: string, file: File } | null = null
      if (esito === ESITO_APPROVATA && noteTrim) {
        upd[noteField] = noteTrim
      }
      const isIaAttestazioneConformita = role === 'IA' && esito === ESITO_APPROVATA
      if (isIaAttestazioneConformita) {
        const schemaFields: Record<string, any> = (ds as any)?.getSchema?.()?.fields || {}
        const setIfPresent = (logicalName: string, value: any) => {
          const real = getSchemaFieldNameCI(schemaFields, logicalName)
          if (real) upd[real] = value
        }

        // note_IA e' riservato alla motivazione della non conformita'.
        // Un esito conforme non genera note automatiche e non deve contaminare
        // il campo note_atto_amm, che resta una nota amministrativa distinta.
        upd[noteField] = null

        setIfPresent('determinazione_stato', 'BOZZA')
        setIfPresent('stato_RIA', 4)
        setIfPresent('dt_stato_RIA', null)
        setIfPresent('dt_presa_in_carico_RIA', null)
        setIfPresent('esito_RIA', null)
        setIfPresent('dt_esito_RIA', null)
        setIfPresent('note_RIA', null)
        setIfPresent('protocollo_fascicolo_numero', null)
        setIfPresent('protocollo_fascicolo_data', null)
        setIfPresent('dt_bozza_determinazione', null)
        setIfPresent('bozza_determinazione_da', null)

        // Stesso builder e stessa funzione di sostituzione usati da editing-amm:
        // il visto genera la Proposta DRAFT, ma la pratica resta all’IA finché
        // non viene usato "Trasmetti fascicolo al Responsabile".
        const { layer } = await resolveLayer(ds)
        if (!layer) throw new Error('Layer non disponibile per generare la Proposta di contestazione.')
        if (typeof layer.load === 'function') { try { await layer.load() } catch {} }
        const layerUrl = String(
          layer?.url ||
          active?.state?.ds?.getDataSourceJson?.()?.url ||
          active?.state?.ds?.dataSourceJson?.url ||
          active?.state?.ds?.layer?.url ||
          active?.key ||
          ''
        ).trim().replace(/\/+$/, '')
        if (!layerUrl) throw new Error('URL del FeatureLayer non disponibile per generare la Proposta di contestazione.')
        const proposalFields = Array.isArray(layer?.fields) && layer.fields.length
          ? layer.fields.map((f: any) => ({ name: String(f.name), type: String(f.type || ''), alias: String(f.alias || f.name), domain: f.domain || null, editable: f.editable !== false }))
          : Object.keys(schemaFields).map(name => ({ name, type: String(schemaFields[name]?.type || ''), alias: String(schemaFields[name]?.alias || name), domain: schemaFields[name]?.domain || null, editable: schemaFields[name]?.editable !== false }))
        const currentProfile: any = (window as any).__giiUserRole || {}
        let liveProposalAttrs: Record<string, any> | null = null
        try {
          liveProposalAttrs = await queryCurrentRecordAttrs()
        } catch {}
        const proposalProfile = {
          username: String(currentProfile?.username || ''),
          fullName: String(currentProfile?.fullName || currentProfile?.full_name || currentProfile?.username || '')
        }
        let proposalSource: Record<string, any> = { ...(liveProposalAttrs || data || {}), ...upd }
        try {
          const freshSanzione = await computeSanzioneAutomatica(
            props.sanzioneConfig,
            proposalSource,
            proposalFields as any,
            proposalProfile,
            proposalSource
          )
          proposalSource = { ...proposalSource, ...freshSanzione }
        } catch (e: any) {
          console.warn('[GII_SANZIONE] Impossibile aggiornare il dettaglio normativo della Proposta:', e?.message || e)
        }
        const propostaBlob = await buildVerbalePdfBlob(
          proposalSource,
          proposalFields as any,
          proposalProfile
        )
        iaAttestationProposalSync = {
          layer,
          layerUrl,
          file: new File([propostaBlob.blob], propostaBlob.fileName, { type: 'application/pdf', lastModified: now })
        }
      }
      if (stato != null) {
        upd[realFieldName(statoField)] = stato
        upd[realFieldName(dtStatoField)] = now
      }

      if (role === 'CS' && esito === ESITO_APPROVATA) {
        const schemaFields: Record<string, any> = (ds as any)?.getSchema?.()?.fields || {}
        const fNumeroRapportoTecnico = getSchemaFieldNameCI(schemaFields, 'numero_rapporto_tecnico')
        const fDataRapportoTecnico = getSchemaFieldNameCI(schemaFields, 'data_rapporto_tecnico')
        if (!fNumeroRapportoTecnico || !fDataRapportoTecnico) {
          throw new Error('Impossibile approvare la rilevazione: campi numero_rapporto_tecnico/data_rapporto_tecnico non presenti nella fonte dati.')
        }

        const liveAttrs = await queryCurrentRecordAttrs()
        const currentNumeroRapportoTecnico = String(pickAttrCI(liveAttrs || data, ['numero_rapporto_tecnico', fNumeroRapportoTecnico]) || '').trim()
        const currentDataRapportoTecnico = pickAttrCI(liveAttrs || data, ['data_rapporto_tecnico', fDataRapportoTecnico])
        const annoRapportoTecnico = new Date(now).getFullYear()

        if (currentNumeroRapportoTecnico) {
          const parsedProgressivo = parseNumeroAttoProgressivo(currentNumeroRapportoTecnico, 'R', annoRapportoTecnico)
          if (parsedProgressivo == null) {
            throw new Error(`Numero rapporto tecnico già presente ma non conforme al formato R-progressivo/anno: ${currentNumeroRapportoTecnico}`)
          }
        } else {
          upd[fNumeroRapportoTecnico] = await queryNextNumeroAtto('R', annoRapportoTecnico, fNumeroRapportoTecnico)
        }
        if (currentDataRapportoTecnico == null || currentDataRapportoTecnico === '') {
          upd[fDataRapportoTecnico] = now
        }
      }



      if (role === 'RIA' && esito === ESITO_APPROVATA && riaAttoContestazioneDaVerificare) {
        const schemaFields: Record<string, any> = (ds as any)?.getSchema?.()?.fields || {}
        const fDetStato = getSchemaFieldNameCI(schemaFields, 'determinazione_stato')
        // L'approvazione riguarda l'Atto di accertamento, non riapre né modifica
        // il ciclo ormai concluso della Determinazione.
        if (fDetStato) upd[fDetStato] = 'ADOTTATA'
      }

      if (role === 'RIA' && esito === ESITO_APPROVATA && riaBozzaDeterminazioneDaVerificare) {
        const schemaFields: Record<string, any> = (ds as any)?.getSchema?.()?.fields || {}
        const fDetStato = getSchemaFieldNameCI(schemaFields, 'determinazione_stato')
        const fProtocolloFascicoloNumero = getSchemaFieldNameCI(schemaFields, 'protocollo_fascicolo_numero')
        const fProtocolloFascicoloData = getSchemaFieldNameCI(schemaFields, 'protocollo_fascicolo_data')

        // Ogni approvazione RIA valida una nuova versione del fascicolo.
        // Un protocollo eventualmente registrato in un ciclo precedente non può
        // essere riutilizzato: viene invalidato e i campi resteranno bloccati
        // fino alla nuova trasmissione al protocollo da parte dell’IA.
        if (fDetStato) upd[fDetStato] = 'VALIDATA_RIA'
        if (fProtocolloFascicoloNumero) upd[fProtocolloFascicoloNumero] = null
        if (fProtocolloFascicoloData) upd[fProtocolloFascicoloData] = null
      }

      const integRequester = (esito === ESITO_APPROVATA && !isIaAttestazioneConformita) ? getIntegrationRequesterForCurrentRole() : ''
      // "Settore non competente": la rilevazione va sempre al Capo Settore.
      const ruoloDest = esitoOpts?.eventoOverride
        ? 'CS'
        : esito === ESITO_APPROVATA
          ? (isIaAttestazioneConformita ? '' : (integRequester || (role === 'RIA' ? 'IA' : getNextRoleForForward())))
          : ''
      if (ruoloDest) {
        try {
          // Non subordinare il passaggio al ruolo successivo allo schema della
          // Data View corrente: alcune viste espongono solo una parte dei campi,
          // mentre il FeatureLayer sottostante contiene regolarmente stato_RIT,
          // stato_DT, stato_RIA, ecc. Scriviamo sempre i nomi logici e lasciamo
          // a filterAttrsToLayerFields la risoluzione sul layer reale.
          const fStato = realFieldName(`stato_${ruoloDest}`) || `stato_${ruoloDest}`
          const fDtStato = realFieldName(`dt_stato_${ruoloDest}`) || `dt_stato_${ruoloDest}`
          const fDtPresa = realFieldName(`dt_presa_in_carico_${ruoloDest}`) || `dt_presa_in_carico_${ruoloDest}`
          const fEsito = usesStateOnlyWorkflow(ruoloDest) ? null : (realFieldName(`esito_${ruoloDest}`) || `esito_${ruoloDest}`)
          const fDtEsito = usesStateOnlyWorkflow(ruoloDest) ? null : (realFieldName(`dt_esito_${ruoloDest}`) || `dt_esito_${ruoloDest}`)
          upd[fStato] = STATO_DA_PRENDERE
          upd[fDtStato] = now
          upd[fDtPresa] = null
          const preserveDestEsito = role === 'RIA' && ruoloDest === 'IA' && esito === ESITO_APPROVATA
          if (fEsito && !preserveDestEsito) upd[fEsito] = null
          if (fDtEsito && !preserveDestEsito) upd[fDtEsito] = null

          // Se il DT restituisce a RIA l'esito dell'integrazione tecnica, chiudiamo
          // soltanto il nodo OPERATIVO IA. L'ultimo esito espresso dall'IA e la sua
          // data restano storico del ciclo amministrativo e non devono essere
          // cancellati: saranno sostituiti soltanto quando IA esprimerà un nuovo esito.
          if (role === 'DT' && ruoloDest === 'RIA') {
            const schemaFieldsForIaReset: Record<string, any> = (ds as any)?.getSchema?.()?.fields || {}
            const fStatoIa = getSchemaFieldNameCI(schemaFieldsForIaReset, 'stato_IA')
            const fDtStatoIa = getSchemaFieldNameCI(schemaFieldsForIaReset, 'dt_stato_IA')
            const fDtPresaIa = getSchemaFieldNameCI(schemaFieldsForIaReset, 'dt_presa_in_carico_IA')
            if (fStatoIa) upd[fStatoIa] = 0
            if (fDtStatoIa) upd[fDtStatoIa] = null
            if (fDtPresaIa) upd[fDtPresaIa] = null
          }
        } catch {}
      }

      if (ruoloDest) {
        addGiiRoutingFields(upd, ruoloDest, 'TRASMISSIONE')
      }

      // A ogni nuova approvazione RIA la Proposta corrente viene rigenerata dallo
      // stesso builder condiviso, usando già l'esito del ciclo che si sta chiudendo.
      // In questo modo il PDF approvato perde la filigrana BOZZA e sostituisce sempre
      // la versione provvisoria del ciclo precedente.
      if (role === 'RIA' && esito === ESITO_APPROVATA && riaBozzaDeterminazioneDaVerificare) {
        const { layer } = await resolveLayer(ds)
        if (!layer) throw new Error('Layer non disponibile per aggiornare la Proposta di contestazione approvata.')
        if (typeof layer.load === 'function') { try { await layer.load() } catch {} }
        const layerUrl = String(
          layer?.url ||
          active?.state?.ds?.getDataSourceJson?.()?.url ||
          active?.state?.ds?.dataSourceJson?.url ||
          active?.state?.ds?.layer?.url ||
          active?.key ||
          ''
        ).trim().replace(/\/+$/, '')
        if (!layerUrl) throw new Error('URL del FeatureLayer non disponibile per aggiornare la Proposta di contestazione approvata.')
        const schemaFields: Record<string, any> = (ds as any)?.getSchema?.()?.fields || {}
        const proposalFields = Array.isArray(layer?.fields) && layer.fields.length
          ? layer.fields.map((f: any) => ({ name: String(f.name), type: String(f.type || ''), alias: String(f.alias || f.name), domain: f.domain || null, editable: f.editable !== false }))
          : Object.keys(schemaFields).map(name => ({ name, type: String(schemaFields[name]?.type || ''), alias: String(schemaFields[name]?.alias || name), domain: schemaFields[name]?.domain || null, editable: schemaFields[name]?.editable !== false }))
        const currentProfile: any = (window as any).__giiUserRole || {}
        let liveProposalAttrs: Record<string, any> | null = null
        try {
          liveProposalAttrs = await queryCurrentRecordAttrs()
        } catch {}
        const proposalProfile = {
          username: String(currentProfile?.username || ''),
          fullName: String(currentProfile?.fullName || currentProfile?.full_name || currentProfile?.username || '')
        }
        let proposalSource: Record<string, any> = { ...(liveProposalAttrs || data || {}), ...upd }
        try {
          const freshSanzione = await computeSanzioneAutomatica(
            props.sanzioneConfig,
            proposalSource,
            proposalFields as any,
            proposalProfile,
            proposalSource
          )
          proposalSource = { ...proposalSource, ...freshSanzione }
        } catch (e: any) {
          console.warn('[GII_SANZIONE] Impossibile aggiornare il dettaglio normativo della Proposta:', e?.message || e)
        }
        const propostaBlob = await buildVerbalePdfBlob(
          proposalSource,
          proposalFields as any,
          proposalProfile
        )
        riaApprovedProposalSync = {
          layer,
          layerUrl,
          file: new File([propostaBlob.blob], propostaBlob.fileName, { type: 'application/pdf', lastModified: now })
        }
      }

      // Con tabelle di log pulite ogni chiusura registra direttamente
      // l'azione reale compiuta dal ruolo, senza codici generici da reinterpretare.
      // L'ultimo evento ricevuto distingue in modo esplicito il percorso ordinario
      // dal rientro di una pratica precedentemente rimandata per integrazione.
      let incomingEvento = ''
      try {
        const ctx = await getCurrentCycleContextAsync()
        const incoming = await queryLatestIncomingClosure(String(ctx?.parentGlobalId || ''), role)
        incomingEvento = String(incoming?.evento || '').trim().toUpperCase()
      } catch {}

      const itAssignee = String(pickAttrCI(data, ['it_assegnato_username', 'IT_ASSEGNATO_USERNAME']) || '').trim().toLowerCase()
      const itAssigner = String(pickAttrCI(data, ['it_assegnato_da', 'IT_ASSEGNATO_DA']) || '').trim().toLowerCase()
      const itSelfAssignmentFromCreation = origineNum === 2 && !!itAssignee && !!itAssigner && itAssignee === itAssigner
      const itAssignedByCs = !itSelfAssignmentFromCreation && (
        !!itAssigner || !isEmptyValue(pickAttrCI(data, ['dt_assegnazione_it', 'DT_ASSEGNAZIONE_IT']))
      )
      const isItIntegrationReturn = role === 'IT' && incomingEvento === 'ISTRUTTORIA_RIMANDATA_INTEGRAZIONE'
      // Un IT puo' essere autore originario della rilevazione. In create mode i campi
      // it_assegnato_* vengono inizializzati sullo stesso IT: non e' una assegnazione CS.
      // Il primo invio IT -> CS deve quindi restare NUOVA_RILEVAZIONE_TRASMESSA.
      // Un eventuale rientro per integrazione ha comunque precedenza.
      const isInitialItTransmission = role === 'IT' && origineNum === 2 && !isItIntegrationReturn && !itAssignedByCs && !numeroRapportoTecnicoCorrente
      // Regola unica per la risalita di un'integrazione: finché esiste un
      // richiedente di integrazione a valle del destinatario, ogni passaggio in
      // avanti registra ESITO_INTEGRAZIONE_TRASMESSO. Quando il richiedente
      // accetta l'esito e fa ripartire il flusso ordinario, si torna all'evento
      // positivo normale del suo livello.
      const isForwardingIntegrationOutcome = !!ruoloDest &&
        hasPendingIntegrationRequesterAtOrAboveDest(ruoloDest)

      const eventoOrdinarioPositivo = role === 'IT'
        ? (isInitialItTransmission ? 'NUOVA_RILEVAZIONE_TRASMESSA' : 'ISTRUTTORIA_TRASMESSA_VERIFICA')
        : role === 'CS'
          ? 'ISTRUTTORIA_VERIFICATA'
          : role === 'RIT'
            ? 'ISTRUTTORIA_TECNICA_VALIDATA'
            : role === 'DT'
              ? 'ISTRUTTORIA_TECNICA_APPROVATA'
              : role === 'RIA'
                ? (riaAttoContestazioneDaVerificare
                    ? 'ATTO_ACCERTAMENTO_APPROVATO'
                    : 'ISTRUTTORIA_AMMINISTRATIVA_VALIDATA')
                : ''

      const eventoPositivo = esitoOpts?.eventoOverride
        ? esitoOpts.eventoOverride
        : isForwardingIntegrationOutcome
          ? 'ESITO_INTEGRAZIONE_TRASMESSO'
          : eventoOrdinarioPositivo

      const logOpts = esito === ESITO_APPROVATA && !isIaAttestazioneConformita && eventoPositivo
        ? {
            eventoChiusura: eventoPositivo,
            ruoloDestinatario: ruoloDest,
            utenteDestinatario: resolveDestUser(ruoloDest),
            noteChiusura: noteTrim,
            fase: role,
            settoreIndicato: esitoOpts?.settoreIndicato || undefined
          }
        : null

      if (logOpts) {
        const successText = esitoOpts?.eventoOverride === EVENTO_SETTORE_NON_COMPETENTE
          ? `Rilevazione trasmessa al Capo Settore con l’indicazione del ${settoreNomeCompleto(esitoOpts?.settoreIndicato)}.`
          : isIaAttestazioneConformita
          ? 'Istruttoria conforme.'
          : riaAttoContestazioneDaVerificare
            ? 'Atto di accertamento approvato e restituito all’Istruttore amministrativo.'
            : isForwardingIntegrationOutcome
              ? 'Esito integrazione trasmesso.'
              : riaStaApprovandoPropostaContestazione
                ? 'Istruttoria amministrativa validata e restituita all’Istruttore amministrativo.'
                : `Esito salvato: ${label}.`
        await saveWithWorkflowLog(upd, successText, logOpts)
      } else {
        await runApplyEdits(upd, `Esito salvato: ${label}.`)
      }

      if (iaAttestationProposalSync) {
        try {
          await replacePropostaContestazionePdfAttachment(
            iaAttestationProposalSync.layer,
            Number(oid),
            iaAttestationProposalSync.file,
            iaAttestationProposalSync.layerUrl,
            'DRAFT'
          )
          // Un nuovo visto apre una nuova versione: eventuali PDF di determinazione
          // del ciclo precedente non devono rimanere insieme alla nuova Proposta.
          await deleteBozzaDeterminazionePdfAttachments(
            iaAttestationProposalSync.layer,
            Number(oid),
            iaAttestationProposalSync.layerUrl
          )
          // Il visto, da solo, non crea un'attività RIA. Eliminiamo anche eventuali
          // residui lasciati da versioni precedenti del workflow.
          await deleteCurrentActivitiesForDestRole('RIA')
          try { window.dispatchEvent(new CustomEvent('gii:record-updated', { detail: { oid: Number(oid), source: 'gii-azioni-ia-attestazione-conformita', ts: Date.now() } })) } catch {}
          try { window.dispatchEvent(new CustomEvent('gii-alerts-refresh', { detail: { oid: Number(oid), source: 'gii-azioni-ia-attestazione-conformita', ts: Date.now() } })) } catch {}
          setMsg({ kind: 'ok', text: 'Istruttoria conforme. La Proposta di contestazione è stata aggiunta al fascicolo; predisporre ora la bozza di determinazione e trasmettere successivamente il fascicolo al Responsabile.' })
        } catch (syncError: any) {
          try {
            console.error('[GII][IA][ATTESTAZIONE] Aggiornamento fascicolo non riuscito', {
              oid: Number(oid),
              message: syncError?.message || String(syncError),
              error: syncError
            })
          } catch {}
          setPending(null)
          setConfirmAttempted(false)
          setMsg({ kind: 'err', text: `Esito registrato, ma aggiornamento della Proposta PDF non riuscito: ${syncError?.message || String(syncError)}` })
          return
        }
      }

      if (riaApprovedProposalSync) {
        try {
          await replacePropostaContestazionePdfAttachment(
            riaApprovedProposalSync.layer,
            Number(oid),
            riaApprovedProposalSync.file,
            riaApprovedProposalSync.layerUrl,
            'APPROVED'
          )
          // La versione approvata della bozza è già conservata nel riferimento interno
          // creato al momento della trasmissione a RIA. Dopo l'approvazione il PDF
          // materiale di lavorazione non deve restare nel fascicolo: il IA caricherà
          // successivamente un solo PDF definitivo, verificato dopo la protocollazione.
          await deleteBozzaDeterminazionePdfAttachments(
            riaApprovedProposalSync.layer,
            Number(oid),
            riaApprovedProposalSync.layerUrl
          )
          try { window.dispatchEvent(new CustomEvent('gii:record-updated', { detail: { oid: Number(oid), source: 'gii-azioni-ria-proposta-approvata', ts: Date.now() } })) } catch {}
        } catch (syncError: any) {
          try {
            console.error('[GII][RIA][PROPOSTA_APPROVATA] Aggiornamento PDF non riuscito', {
              oid: Number(oid),
              message: syncError?.message || String(syncError),
              error: syncError
            })
          } catch {}
          setPending(null)
          setConfirmAttempted(false)
          setMsg({ kind: 'err', text: `Istruttoria amministrativa validata, ma aggiornamento della Proposta PDF non riuscito: ${syncError?.message || String(syncError)}` })
          return
        }
      }
      if (!actionsMenuOpen) {
        setPending(null)
        setPendingIntegrationResponseContext(null)
    setPendingInviaIaContext(null)
      }
      setConfirmAttempted(false)
    } catch (e: any) {
      setLoading(false)
      const txt = e?.message ? String(e.message) : String(e)
      setMsg({ kind: 'err', text: `Errore salvataggio: ${txt}` })
    }
  }

  // ── Trasferimento della rilevazione al Settore indicato dall'IT ──────────────
  // Ripristina i valori arrivati dal Tecnico rilevatore (il valore più vecchio registrato
  // per ogni campo nel registro dei cicli), elimina le righe della nota spese e gli allegati
  // aggiunti durante l'istruttoria, riporta il punto nella posizione di partenza e consegna
  // la rilevazione, da prendere in carico, al Capo Settore del Settore di destinazione.
  const onConfirmTrasferisciSettore = async () => {
    if (supportPreview) { finishSupportWorkflow(); return }
    if (writesBlocked()) return
    setLoading(true)
    setMsg(null)
    const dest = settoreIndicatoDaIt
    try {
      if (!dest || !settoriAltriDellArea.includes(dest)) throw new Error('Settore di destinazione non valido.')
      const ctx = await getCurrentCycleContextAsync()
      const parentGlobalId = String(ctx?.parentGlobalId || '').trim()
      if (!parentGlobalId) throw new Error('Riferimento della pratica (GlobalID) non disponibile.')

      const { layer } = await resolveLayer(ds)
      if (!layer?.applyEdits) throw new Error('Layer della pratica non disponibile.')
      if (typeof layer.load === 'function') { try { await layer.load() } catch {} }
      const layerFields: any[] = Array.isArray(layer.fields) ? layer.fields : []
      const fieldByLower = new Map<string, any>()
      layerFields.forEach((f: any) => { const n = String(f?.name || ''); if (n) fieldByLower.set(n.toLowerCase(), f) })
      const oidFieldName = String(layer.objectIdField || idFieldNameFromSel || 'OBJECTID')

      // 1. Valori di partenza e allegati aggiunti, dal registro dei cicli della pratica.
      const logLayer = await getCycleLogLayer()
      if (!logLayer?.queryFeatures) throw new Error('Registro dei cicli non disponibile.')
      const logOidField = String(logLayer.objectIdField || 'OBJECTID')
      const ql: any = logLayer.createQuery ? logLayer.createQuery() : {}
      ql.where = `(${parentGlobalIdWhere('parent_globalid', parentGlobalId)})`
      ql.outFields = ['dt_apertura', 'valori_prima_json', 'valori_dopo_json', logOidField]
      ql.returnGeometry = false
      ql.orderByFields = ['dt_apertura ASC', `${logOidField} ASC`]
      const logRes = await logLayer.queryFeatures(ql)
      const cicli: any[] = (Array.isArray(logRes?.features) ? logRes.features : []).map((f: any) => f?.attributes || {})
      const valoriPartenza: Record<string, any> = {}
      const allegatiAggiunti = new Set<number>()
      for (const c of cicli) {
        const prima = parseCycleAuditJson(c.valori_prima_json)
        for (const k of Object.keys(prima)) {
          const kl = String(k || '').trim().toLowerCase()
          if (kl && !(kl in valoriPartenza)) valoriPartenza[kl] = prima[k]
        }
        const dopo = parseCycleAuditJson(c.valori_dopo_json)
        let voci: any = dopo[CYCLE_AUDIT_ATTACHMENTS_KEY]
        if (typeof voci === 'string') { try { voci = JSON.parse(voci) } catch { voci = [] } }
        ;(Array.isArray(voci) ? voci : []).forEach((v: any) => {
          const id = Number(v?.attachmentId)
          if (String(v?.action || '').trim().toUpperCase() === 'AGGIUNTO' && Number.isFinite(id) && id > 0) allegatiAggiunti.add(id)
        })
      }

      // Campi di workflow, documenti e date di sistema non fanno parte dei dati del TR.
      const campoNonRipristinabile = (k: string): boolean => {
        if (!k) return true
        if (['objectid', 'globalid', 'settore_cod', 'area_cod', 'origine_pratica', 'data_rilevazione', 'data_firma', 'coordinate_punto_mappa', CYCLE_AUDIT_ATTACHMENTS_KEY].includes(k)) return true
        return /^(stato_|dt_|esito_|presa_in_carico_|it_assegnato_|ia_assegnato_|ri_assegnato_|note_|ns_|gii_|determinazione_|protocollo_|numero_rapporto|data_rapporto|accertamento_)/.test(k)
      }
      // Nel registro le date sono salvate come testo (gg/mm/aaaa [hh:mm:ss]) e i valori vuoti come ''.
      const dataDaTesto = (v: string): number | null => {
        const m = String(v || '').trim().match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2})(?::(\d{2}))?)?$/)
        if (!m) return null
        const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0))
        return Number.isNaN(d.getTime()) ? null : d.getTime()
      }
      const valorePerCampo = (f: any, v: any): { ok: boolean, value: any } => {
        if (v == null || v === '') return { ok: true, value: null }
        const t = String(f?.type || '').toLowerCase()
        if (t === 'date' || t === 'esrifieldtypedate') {
          if (typeof v === 'number' && Number.isFinite(v)) return { ok: true, value: v }
          const ms = dataDaTesto(String(v))
          return ms == null ? { ok: false, value: null } : { ok: true, value: ms }
        }
        if (/integer|double|single|long/.test(t)) {
          const n = Number(v)
          return Number.isFinite(n) ? { ok: true, value: n } : { ok: false, value: null }
        }
        return { ok: true, value: String(v) }
      }

      const upd: Record<string, any> = {}
      const campiNonRipristinati: string[] = []
      for (const k of Object.keys(valoriPartenza)) {
        if (campoNonRipristinabile(k)) continue
        const f = fieldByLower.get(k)
        if (!f || f.editable === false) continue
        const conv = valorePerCampo(f, valoriPartenza[k])
        if (!conv.ok) { campiNonRipristinati.push(String(f.alias || f.name)); continue }
        upd[String(f.name)] = conv.value
      }
      // Nota spese: il TR non la compila, quindi tutti i campi ns_* tornano vuoti.
      layerFields.forEach((f: any) => {
        const n = String(f?.name || '')
        if (/^ns_/i.test(n) && f.editable !== false) upd[n] = null
      })

      // Workflow: nessun Istruttore tecnico, rilevazione da prendere in carico dal CS di destinazione.
      const now = Date.now()
      ;[
        'it_assegnato_username', 'it_assegnato_nome', 'dt_assegnazione_it', 'it_assegnato_da',
        'stato_IT', 'dt_stato_IT', 'dt_presa_in_carico_IT', 'esito_IT', 'dt_esito_IT', 'note_IT',
        'dt_presa_in_carico_CS', 'esito_CS', 'dt_esito_CS', 'note_CS'
      ].forEach(n => { upd[n] = null })
      upd.stato_CS = STATO_DA_PRENDERE
      upd.dt_stato_CS = now
      const fSettore = fieldByLower.get('settore_cod')
      upd.settore_cod = fSettore && /integer|double|single|long/.test(String(fSettore.type || '').toLowerCase())
        ? SETTORE_NUM[dest]
        : dest

      // Posizione di partenza del punto (registrata come "Lon x - Lat y").
      let geometriaPartenza: any = null
      const mPunto = String(valoriPartenza['coordinate_punto_mappa'] ?? '').match(/Lon\s+(-?\d+(?:\.\d+)?)\s*-\s*Lat\s+(-?\d+(?:\.\d+)?)/i)
      if (mPunto) {
        const Point = await loadEsriModule<any>('esri/geometry/Point')
        const pt4326 = new Point({ longitude: Number(mPunto[1]), latitude: Number(mPunto[2]), spatialReference: { wkid: 4326 } })
        const wkid = Number(layer?.spatialReference?.wkid || 4326)
        if (wkid === 4326) {
          geometriaPartenza = pt4326
        } else if (wkid === 3857 || wkid === 102100) {
          const wmu = await loadEsriModule<any>('esri/geometry/support/webMercatorUtils')
          geometriaPartenza = wmu.geographicToWebMercator(pt4326)
        } else {
          const projection = await loadEsriModule<any>('esri/geometry/projection')
          if (projection?.load) await projection.load()
          geometriaPartenza = projection.project(pt4326, layer.spatialReference)
        }
      }

      // Allegati aggiunti durante l'istruttoria e ancora presenti.
      let allegatiDaEliminare: number[] = []
      if (allegatiAggiunti.size > 0 && typeof layer.queryAttachments === 'function') {
        const att = await layer.queryAttachments({ objectIds: [Number(oid)] })
        const presenti = new Set<number>(((att && att[Number(oid)]) || []).map((a: any) => Number(a?.id)))
        allegatiDaEliminare = Array.from(allegatiAggiunti).filter(id => presenti.has(id))
      }

      // 2. Righe della nota spese.
      const FeatureLayer = await loadEsriModule<any>('esri/layers/FeatureLayer')
      const nsLayer = new FeatureLayer({ url: GII_NOTA_SPESE_DETTAGLIO_URL })
      if (typeof nsLayer.load === 'function') await nsLayer.load()
      const qn: any = nsLayer.createQuery ? nsLayer.createQuery() : {}
      qn.where = `(${parentGlobalIdWhere('parent_globalid', parentGlobalId)})`
      const nsIds: number[] = (await nsLayer.queryObjectIds(qn)) || []
      if (nsIds.length > 0) {
        const nsRes = await nsLayer.applyEdits({ deleteFeatures: nsIds.map(id => ({ objectId: id })) })
        const nsErr = (nsRes?.deleteFeatureResults || []).find((r: any) => r?.error)
        if (nsErr) throw new Error(`Eliminazione della nota spese non riuscita: ${nsErr.error?.message || 'errore del servizio'}`)
      }

      // 3. Allegati aggiunti dall'IT.
      if (allegatiDaEliminare.length > 0) {
        const Graphic = await loadEsriModule<any>('esri/Graphic')
        const attRes = await layer.deleteAttachments(new Graphic({ attributes: { [oidFieldName]: Number(oid) } }), allegatiDaEliminare)
        const attErr = (Array.isArray(attRes) ? attRes : []).find((r: any) => r?.error)
        if (attErr) throw new Error(`Eliminazione degli allegati aggiunti non riuscita: ${attErr.error?.message || 'errore del servizio'}`)
      }

      // 4. Posizione del punto.
      if (geometriaPartenza) {
        const geoRes = await layer.applyEdits({ updateFeatures: [{ attributes: { [oidFieldName]: Number(oid) }, geometry: geometriaPartenza }] })
        const geoErr = (geoRes?.updateFeatureResults || [])[0]?.error
        if (geoErr) throw new Error(`Ripristino della posizione del punto non riuscito: ${geoErr.message || 'errore del servizio'}`)
      }

      // 5. Dati, workflow, registro e avviso al CS di destinazione.
      settoreRoutingOverrideRef.current = dest
      try {
        addGiiRoutingFields(upd, 'CS', 'TRASMISSIONE')
        const okText = campiNonRipristinati.length > 0
          ? `Rilevazione trasferita al ${settoreNomeCompleto(dest)}. Non è stato possibile ripristinare: ${campiNonRipristinati.join(', ')}.`
          : `Rilevazione trasferita al ${settoreNomeCompleto(dest)}.`
        await saveWithWorkflowLog(upd, okText, {
          eventoChiusura: EVENTO_TRASFERIMENTO_SETTORE,
          ruoloDestinatario: 'CS',
          noteChiusura: noteTrim,
          fase: role,
          settoreIndicato: dest
        })
      } finally {
        settoreRoutingOverrideRef.current = ''
      }
      setConfirmAttempted(false)
    } catch (e: any) {
      setLoading(false)
      const txt = e?.message ? String(e.message) : String(e)
      setMsg({ kind: 'err', text: `Trasferimento non riuscito: ${txt}` })
    }
  }

  const onConfirmRespinta = async () => {
    if (supportPreview) { if (!reasonTrim || (noteIsRequired && !noteDraftTrim)) return; finishSupportWorkflow(); return }
    if (writesBlocked()) return
    setConfirmAttempted(true)
    if (!reasonTrim) return
    if (noteIsRequired && !noteDraftTrim) return
    setLoading(true)
    setMsg(null)

    try {
      const stato = mapEsitoToStato(ESITO_RESPINTA)
      const finalNote = isAltro
        ? `Motivazione: ${reasonTrim}\n\n${noteTrim}`
        : `Motivazione: ${reasonTrim}` + (noteTrim ? `\n\n${noteTrim}` : '')

      const upd: Record<string, any> = roleUsesStateOnlyWorkflow
        ? {}
        : { [esitoField]: ESITO_RESPINTA, [dtEsitoField]: Date.now() }

      if (stato != null) {
        upd[statoField] = stato
        upd[dtStatoField] = Date.now()
      }

      await saveWithWorkflowLog(upd, 'Esito salvato: Respinta.', { eventoChiusura: 'RESPINTA', noteChiusura: finalNote, fase: role })
      setPending(null)
      setConfirmAttempted(false)
    } catch (e: any) {
      setLoading(false)
      const txt = e?.message ? String(e.message) : String(e)
      setMsg({ kind: 'err', text: `Errore salvataggio: ${txt}` })
    }
  }

  const onConfirmElimina = async () => {
    if (supportPreview) { if (!noteTrim) return; finishSupportWorkflow(); return }
    if (writesBlocked()) return
    setConfirmAttempted(true)
    if (!noteTrim) return  // nota obbligatoria (Matrice_TI caso 1/b)
    setLoading(true)
    setMsg(null)

    try {
      // Archiviazione logica: GII_arch = 1, nota nel campo note_IT.
      // Non si esegue delete fisico (le viste non lo supportano).
      // Il record viene escluso dagli elenchi ordinari tramite filtro su GII_arch.
      const upd: Record<string, any> = {
        GII_arch: 1,
        [noteField]: noteTrim
      }
      await saveWithWorkflowLog(upd, 'Pratica archiviata.', { eventoChiusura: 'ARCHIVIAZIONE', noteChiusura: noteTrim, fase: role })
      setPending(null)
      setConfirmAttempted(false)
    } catch (e: any) {
      setLoading(false)
      const txt = e?.message ? String(e.message) : String(e)
      setMsg({ kind: 'err', text: `Errore archiviazione: ${txt}` })
    }
  }

  const labelReqStyle = (isRequired: boolean, isError: boolean): React.CSSProperties => {
    if (!isRequired) return { display: 'none' }
    return { fontSize: Math.max(14, Number(ui.statusFontSize) || 14), color: isError ? '#b42318' : '#6b7280' }
  }


  const confirmBtnStyle: React.CSSProperties = {
    padding: '9px 16px',
    borderRadius: 8,
    border: '1px solid #15803d',
    background: '#16a34a',
    color: '#fff',
    fontWeight: 700,
    fontSize: 15,
    cursor: loading ? 'not-allowed' : 'pointer'
  }

  const cancelBtnStyle: React.CSSProperties = {
    padding: '9px 16px',
    borderRadius: 8,
    border: '1px solid #b42318',
    background: '#dc2626',
    color: '#fff',
    fontWeight: 700,
    fontSize: 15,
    cursor: loading ? 'not-allowed' : 'pointer'
  }

  // ── Colore/icona/testo per ogni tipo di azione ────────────────────────────
  type PendingTheme = { icon: string; color: string; bg: string; border: string; desc: string; buttonBg: string; buttonBorder: string }

  const subjectArticle = praticaLabel === 'Rapporto tecnico' ? 'Il' : 'La'
  const subjectNameLower = praticaLabel === 'Rapporto tecnico' ? 'rapporto tecnico' : 'rilevazione'
  const subjectNameWithArticle = praticaLabel === 'Rapporto tecnico' ? 'dell’istruttoria' : 'della rilevazione'
  const subjectVerbTrasmessa = praticaLabel === 'Rapporto tecnico' ? 'trasmesso' : 'trasmessa'
  const subjectVerbAssegnata = praticaLabel === 'Rapporto tecnico' ? 'assegnato' : 'assegnata'
  const subjectVerbRimandata = praticaLabel === 'Rapporto tecnico' ? 'rimandato' : 'rimandata'
  const subjectVerbRespinta = praticaLabel === 'Rapporto tecnico' ? 'respinto' : 'respinta'
  const subjectVerbArchiviata = praticaLabel === 'Rapporto tecnico' ? 'archiviato' : 'archiviata'

  const approvaPendingTitle = isIntegrationResponseForWorkflowUi
    ? 'Trasmissione esito integrazione'
    : role === 'IT'
      ? (isInitialItTransmissionForUi ? 'Trasmissione nuova rilevazione' : 'Trasmissione istruttoria per verifica')
      : role === 'CS'
        ? 'Esito della verifica'
        : role === 'RIT'
          ? 'Validazione istruttoria tecnica'
          : role === 'DT'
            ? 'Approvazione istruttoria tecnica'
            : role === 'RIA' && riaAttoContestazioneDaVerificare
              ? 'Esito verifica Atto di accertamento'
              : role === 'RIA'
                ? 'Validazione istruttoria amministrativa'
                : role === 'IA'
                  ? 'Istruttoria conforme'
                  : 'Avanzamento istruttoria'


  const pendingTitle = pending === 'TAKE'
    ? 'Presa in carico'
    : pending === 'ASSEGNA_IT'
      ? `Assegnazione ${getRoleRecipientPhrase('IT')}`
      : pending === 'ASSEGNA_IA'
        ? `Assegnazione ${getRoleRecipientPhrase('IA')}`
        : pendingInviaIaOutcomeForUi
            ? 'Trasmissione esito integrazione'
          : pending === 'RESTITUISCI_IA'
            ? `Restituzione ${getRoleRecipientPhrase('IA')}`
            : role === 'RIA' && pending === 'INTEGRAZIONE'
              ? (riaAttoContestazioneDaVerificare ? 'Atto di accertamento non conforme' : 'Istruttoria non conforme')
              : (pending === 'INTEGRAZIONE' || pending === 'INTEGRAZIONE_IA' || pending === 'INTEGRAZIONE_TECNICA')
                ? (pendingRimandoTargetLabel
                    ? (pendingRimandoTargetLabel.startsWith('Istruttore') ? `Rimando all’${pendingRimandoTargetLabel}` : `Rimando al ${pendingRimandoTargetLabel}`)
                    : (role === 'DT' && pending === 'INTEGRAZIONE' ? 'Rimando per integrazione' : 'Rimando'))
          : pending === 'APPROVA'
            ? approvaPendingTitle
            : pending === 'RESPINGI'
              ? (role === 'CS'
                  ? (isCsInitialRilevazioneForUi ? 'Rilevazione respinta' : 'Istruttoria respinta')
                  : 'Istruttoria tecnica respinta')
              : pending === 'ELIMINA'
                ? `Archiviazione ${subjectNameWithArticle}`
                : pending === 'SETTORE_NON_COMPETENTE'
                  ? 'Settore non competente'
                  : pending === 'TRASFERISCI_SETTORE'
                    ? 'Trasferimento ad altro Settore'
                    : 'Conferma azione'

  const approvaActionDesc = isIntegrationResponseForWorkflowUi
    ? (role === 'RIA' && (fwdDest === 'IA' || currentIntegrationRequester === 'IA')
        ? 'L’esito dell’integrazione verrà trasmesso all’Istruttore amministrativo assegnato.'
        : fwdDest
          ? `L’esito dell’integrazione verrà trasmesso ${getRoleRecipientPhrase(fwdDest, { forward: true })} per le valutazioni di competenza.`
          : currentIntegrationRequester
            ? `L’esito dell’integrazione verrà trasmesso ${getRoleRecipientPhrase(currentIntegrationRequester, { forward: true })} per le valutazioni di competenza.`
            : 'L’esito dell’integrazione verrà trasmesso al passaggio successivo.')
    : role === 'IT'
      ? (isInitialItTransmissionForUi
          ? `La nuova rilevazione verrà trasmessa ${getRoleRecipientPhrase('CS')}.`
          : `L’istruttoria verrà trasmessa ${getRoleRecipientPhrase('CS')} per le valutazioni di competenza.`)
      : role === 'CS'
        ? 'L’istruttoria verrà verificata e trasmessa al Responsabile dell’istruttoria tecnica per le valutazioni di competenza.'
        : role === 'RIT'
          ? 'L’istruttoria verrà validata e trasmessa al Direttore d’Area per le valutazioni di competenza.'
          : role === 'DT'
            ? 'L’istruttoria verrà approvata e trasmessa al Responsabile dell’istruttoria amministrativa per l’avvio della fase amministrativa.'
            : role === 'RIA' && riaAttoContestazioneDaVerificare
              ? 'L’Atto di accertamento verrà registrato come conforme e la pratica verrà restituita all’Istruttore amministrativo.'
              : role === 'RIA'
                ? 'L’istruttoria verrà validata e trasmessa all’Istruttore amministrativo assegnato.'
                : role === 'IA'
                  ? 'L’istruttoria verrà registrata come conforme. L’istruttoria resterà all’Istruttore amministrativo per predisporre gli elaborati successivi.'
                  : (praticaLabel === 'Rapporto tecnico' ? 'L’istruttoria verrà trasmessa al passaggio successivo.' : 'La rilevazione verrà trasmessa al passaggio successivo.')


  const integrazioneActionDesc = isRiaAutomaticNonConformity
    ? (riaAttoContestazioneDaVerificare
        ? 'L’Atto di accertamento verrà registrato come non conforme e la pratica sarà rimandata all’Istruttore amministrativo per le correzioni necessarie.'
        : pendingRimandoTargetLabel
          ? `La non conformità verrà registrata e l’istruttoria sarà inoltrata ${pendingRimandoTargetLabel.startsWith('Istruttore') ? `all’${pendingRimandoTargetLabel}` : `al ${pendingRimandoTargetLabel}`} per le integrazioni necessarie.`
          : 'La non conformità verrà registrata; il sistema determinerà il destinatario in base alla motivazione indicata.')
    : pendingRimandoTargetLabel
      ? (pendingRimandoTargetLabel === 'Istruttore tecnico'
          ? 'L’istruttoria verrà rimandata all’Istruttore tecnico assegnato.'
          : praticaLabel === 'Rapporto tecnico'
            ? `L’istruttoria verrà rimandata ${pendingRimandoTargetLabel.startsWith('Istruttore') ? `all’${pendingRimandoTargetLabel}` : `al ${pendingRimandoTargetLabel}`}.`
            : `L’istruttoria verrà rimandata ${pendingRimandoTargetLabel.startsWith('Istruttore') ? `all’${pendingRimandoTargetLabel}` : `al ${pendingRimandoTargetLabel}`}.`)
      : (praticaLabel === 'Rapporto tecnico'
          ? 'L’istruttoria verrà rimandata per integrazione.'
          : 'La rilevazione verrà rimandata per integrazione.')

  const pendingTheme: Record<string, PendingTheme> = {
    TAKE:           { icon: '✓', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', buttonBg: '#2563eb', buttonBorder: '#1d4ed8', desc: takeInChargeDescForIncomingEvent() },
    ASSEGNA_IT:     { icon: '✓', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', buttonBg: '#2563eb', buttonBorder: '#1d4ed8', desc: `${subjectArticle} ${subjectNameLower} verrà ${subjectVerbAssegnata} ${getRoleRecipientPhrase('IT')} selezionato.` },
    ASSEGNA_IA: { icon: '✓', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', buttonBg: '#2563eb', buttonBorder: '#1d4ed8', desc: riaperturaWorkflowDaAvviare
      ? `Verrà aperto il nuovo ciclo di riapertura n. ${riaperturaAmmNumero} e l’istruttoria sarà assegnata ${getRoleRecipientPhrase('IA')} selezionato.`
      : `L’istruttoria verrà assegnata ${getRoleRecipientPhrase('IA')} selezionato.` },
    INVIA_IA: { icon: '✓', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', buttonBg: '#2563eb', buttonBorder: '#1d4ed8', desc: 'L’esito dell’integrazione verrà trasmesso all’Istruttore amministrativo assegnato.' },
    RESTITUISCI_IA: { icon: '✓', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', buttonBg: '#2563eb', buttonBorder: '#1d4ed8', desc: `L’istruttoria verrà restituita ${getRoleRecipientPhrase('IA')} già assegnato.` },
    APPROVA:        { icon: '✓', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', buttonBg: '#2563eb', buttonBorder: '#1d4ed8', desc: approvaActionDesc },
    INTEGRAZIONE:   { icon: '↩', color: '#b45309', bg: '#fffbeb', border: '#fde68a', buttonBg: '#d97706', buttonBorder: '#b45309', desc: integrazioneActionDesc },
    INTEGRAZIONE_IA: { icon: '↩', color: '#b45309', bg: '#fffbeb', border: '#fde68a', buttonBg: '#d97706', buttonBorder: '#b45309', desc: `L’istruttoria verrà rimandata ${getRoleRecipientPhrase('IA')} assegnato.` },
    INTEGRAZIONE_TECNICA: { icon: '↩', color: '#b45309', bg: '#fffbeb', border: '#fde68a', buttonBg: '#d97706', buttonBorder: '#b45309', desc: `L’istruttoria verrà rimandata al ${rimandoTecnicaTargetLabel}.` },
    RESPINGI:       { icon: '✕', color: '#b42318', bg: '#fef2f2', border: '#fecaca', buttonBg: '#dc2626', buttonBorder: '#b42318', desc: role === 'CS' ? (isCsInitialRilevazioneForUi ? 'La rilevazione verrà respinta.' : 'L’istruttoria verrà respinta.') : 'L’istruttoria verrà respinta.' },
    ELIMINA:        { icon: '✕', color: '#b42318', bg: '#fef2f2', border: '#fecaca', buttonBg: '#dc2626', buttonBorder: '#b42318', desc: praticaLabel === 'Rapporto tecnico' ? 'L’istruttoria verrà archiviata e non sarà più visibile nell’elenco.' : 'La rilevazione verrà archiviata e non sarà più visibile nell’elenco.' },
    SETTORE_NON_COMPETENTE: { icon: '↪', color: '#b45309', bg: '#fffbeb', border: '#fde68a', buttonBg: '#d97706', buttonBorder: '#b45309', desc: settoreIndicatoDraft ? `La rilevazione verrà trasmessa al Capo Settore con l’indicazione del ${settoreNomeCompleto(settoreIndicatoDraft)}.` : 'La rilevazione verrà trasmessa al Capo Settore con l’indicazione del Settore ritenuto competente.' },
    TRASFERISCI_SETTORE: { icon: '↪', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', buttonBg: '#2563eb', buttonBorder: '#1d4ed8', desc: `La rilevazione verrà trasferita al Capo Settore del ${settoreNomeCompleto(settoreIndicatoDaIt)}.` },
  }
  const theme = pending ? (pendingTheme[pending] ?? { icon: '●', color: '#2f6fed', bg: '#eff6ff', border: '#bfdbfe', buttonBg: '#2563eb', buttonBorder: '#1d4ed8', desc: '' }) : pendingTheme.TAKE
  const pendingModalWidth = pending === 'TAKE' ? 'min(92vw, 520px)' : 'min(94vw, 780px)'
  const operationProgressBox = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'flex-end', marginTop: 4, color: '#374151', fontSize: 15, fontWeight: 700 }}>
      <span style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid #cbd5e1', borderTopColor: theme.color, display: 'inline-block', animation: 'gii-spin 0.8s linear infinite' }} />
      <span>Operazione in corso…</span>
    </div>
  )

  const isWorkflowEsitoPendingKey = (key: any): boolean =>
    key === 'APPROVA' || key === 'INVIA_IA' || key === 'INTEGRAZIONE' || key === 'INTEGRAZIONE_IA' || key === 'INTEGRAZIONE_TECNICA' || key === 'RESPINGI'

  const workflowConformeItem = workflowMenuEnabledItems.find(item => item.key === 'APPROVA' || item.key === 'INVIA_IA') || null
  const workflowIntegrationItems = workflowMenuEnabledItems.filter(item => item.key === 'INTEGRAZIONE' || item.key === 'INTEGRAZIONE_IA' || item.key === 'INTEGRAZIONE_TECNICA')
  const workflowRespintaItem = workflowMenuEnabledItems.find(item => item.key === 'RESPINGI') || null
  const workflowDirectActionItems = workflowMenuEnabledItems.filter(item => !isWorkflowEsitoPendingKey(item.key))
  const showEsitoDrivenWorkflow = Boolean(workflowConformeItem || workflowIntegrationItems.length > 0 || workflowRespintaItem)
  const useUnifiedWorkflowActionSelect = isIntegrationResponseForWorkflowUi || role === 'IT' || role === 'CS' || role === 'RIA' || role === 'IA'
  const unifiedWorkflowActionItems = useUnifiedWorkflowActionSelect ? workflowMenuEnabledItems : []

  // Le note automatiche di workflow non vengono più generate: il log strutturato
  // descrive già evento, mittente, destinatario e data. Le Note sono riservate
  // a motivazioni/annotazioni espresse dall'utente.


  const startDerivedWorkflowAction = (nextPending: Exclude<Pending, null | 'TAKE'>, opts?: { defaultNote?: boolean }) => {
    startAction(nextPending, { keepActionsMenuOpen: true })
    if (opts?.defaultNote !== false) {
      setNoteDraft('')
      window.setTimeout(() => {
        try { noteRef.current?.focus?.() } catch {}
        autoResizeNote(noteRef.current)
      }, 0)
    }
  }

  const applyWorkflowEsitoChoice = (choice: WorkflowEsitoChoice) => {
    setWorkflowEsitoChoice(choice)
    setWorkflowRimandoChoice('')
    setConfirmAttempted(false)
    resetStructuredReasons()

    if (!choice) {
      setPending(null)
      setMsg(null)
      setNoteDraft(noteOrigRef.current)
      return
    }

    if (choice === 'CONFORME') {
      if (workflowConformeItem) startDerivedWorkflowAction(workflowConformeItem.key)
      return
    }

    if (choice === 'DA_INTEGRARE') {
      if (workflowIntegrationItems.length === 1) {
        startDerivedWorkflowAction(workflowIntegrationItems[0].key)
      } else {
        setPending(null)
        setMsg(null)
        setNoteDraft(noteOrigRef.current)
      }
      return
    }

    if (choice === 'RESPINTA') {
      if (workflowRespintaItem) startDerivedWorkflowAction('RESPINGI')
    }
  }

  const applyWorkflowRimandoChoice = (key: string) => {
    setWorkflowRimandoChoice(key)
    setConfirmAttempted(false)
    if (!key) {
      setPending(null)
      setNoteDraft(noteOrigRef.current)
      return
    }
    const item = workflowIntegrationItems.find(i => i.key === key)
    if (item) startDerivedWorkflowAction(item.key)
  }

  const selectedWorkflowMenuItem = pending ? (workflowMenuEnabledItems.find(item => item.key === pending) || null) : null
  const actionMenuTheme = pending ? theme : pendingTheme.TAKE
  const hideWorkflowOperationalDesc = (
    role === 'DT' && pending === 'INTEGRAZIONE' && (
      !integrationReasonTrim ||
      (isIntegrationNeedsDetail && integrationTargets.length === 0)
    )
  ) || (
    isRiaAutomaticNonConformity && (
      integrationTargets.length === 0 ||
      !riaAutomaticNonConformityDestination
    )
  )
  const workflowOperationalDesc = hideWorkflowOperationalDesc ? '' : actionMenuTheme.desc
  const selectedWorkflowMenuKey = selectedWorkflowMenuItem?.key || ''
  const isWorkflowRimandoPending = pending === 'INTEGRAZIONE' || pending === 'INTEGRAZIONE_IA' || pending === 'INTEGRAZIONE_TECNICA'
  const isIntegrationOutcomeTransmissionPending = isIntegrationResponseForWorkflowUi && (pending === 'APPROVA' || pending === 'INVIA_IA')
  const isOrdinaryItTransmissionPending = role === 'IT' && pending === 'APPROVA' && !isIntegrationOutcomeTransmissionPending
  const isAttestazioneConformitaPending = (pending === 'APPROVA' || pending === 'INVIA_IA') && !isIntegrationOutcomeTransmissionPending && !isOrdinaryItTransmissionPending
  const workflowNoteLabel = pending === 'SETTORE_NON_COMPETENTE'
    ? 'Motivazione'
    : pending === 'TRASFERISCI_SETTORE'
      ? 'Ulteriori annotazioni'
      : isAdministrativeRiaReturn
    ? 'Esito della verifica'
    : isRiaAutomaticNonConformity
      ? 'Motivazione del rimando'
      : (isIntegrationOutcomeTransmissionPending
          ? 'Esito integrazione'
          : isOrdinaryItTransmissionPending
            ? 'Ulteriori annotazioni'
            : (isAttestazioneConformitaPending ? 'Esito dell’istruttoria' : (isWorkflowRimandoPending ? 'Integrazioni/rettifiche proposte' : 'Note')))
  const workflowFreeNoteLabel = isAdministrativeRiaReturn
    ? 'Motivazione del rimando'
    : workflowNoteLabel
  const workflowNoteTextAreaRequired = noteIsRequired
  const workflowNotePlaceholder = pending === 'SETTORE_NON_COMPETENTE'
    ? 'Indicare perché la rilevazione è di competenza del Settore indicato…'
    : pending === 'TRASFERISCI_SETTORE'
      ? 'Inserire eventuali annotazioni sul trasferimento…'
      : (isAdministrativeRiaReturn || isRiaAutomaticNonConformity)
    ? 'Indicare la motivazione del rimando…'
    : isIntegrationOutcomeTransmissionPending
      ? 'Inserire eventuali annotazioni sull’esito dell’integrazione…'
      : isOrdinaryItTransmissionPending
        ? 'Inserire eventuali annotazioni sulla trasmissione dell’istruttoria…'
        : isAttestazioneConformitaPending
          ? 'Inserire eventuali annotazioni sull’esito conforme…'
          : isRiaAutomaticNonConformity
            ? (hasOtherMotivation ? 'Specificare l’altro aspetto tecnico ed eventuali ulteriori annotazioni…' : 'Inserire eventuali ulteriori annotazioni…')
            : isWorkflowRimandoPending
              ? (hasOtherMotivation ? 'Inserire altre motivazioni ed eventuali ulteriori annotazioni…' : 'Inserire eventuali ulteriori annotazioni…')
              : (noteIsRequired ? 'Specifica il motivo…' : 'Nota facoltativa…')

  const integrationMotivationControls = isWorkflowRimandoPending ? (
    isRiaAutomaticNonConformity ? (
      <div style={{ display: 'grid', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <div style={{ fontSize: Math.max(15, Number(titleFontSize) || 15), fontWeight: 700 }}>Motivazione della non conformità</div>
          <div style={labelReqStyle(true, integrationReasonReqErr || integrationTargetsReqErr)}>(obbligatoria)</div>
        </div>

        {riaAdministrativeNonConformityTargetOptions.length > 0 && (
          <div style={{ border: `1px solid ${(integrationReasonReqErr || integrationTargetsReqErr) && isRiaAdministrativeNonConformity ? '#fecaca' : '#e5e7eb'}`, borderRadius: 8, padding: '7px 8px', background: '#fff' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#4b5563', marginBottom: 4 }}>Aspetti amministrativi</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', columnGap: 10, rowGap: 2 }}>
              {riaAdministrativeNonConformityTargetOptions.map(opt => renderRiaAdministrativeNonConformityCheckbox(opt))}
            </div>
          </div>
        )}

        {riaTechnicalNonConformityTargetOptions.length > 0 && (
          <div style={{ border: `1px solid ${integrationTargetsReqErr && isRiaTechnicalNonConformity ? '#fecaca' : '#e5e7eb'}`, borderRadius: 8, padding: '7px 8px', background: '#fff' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#4b5563', marginBottom: 4 }}>Aspetti tecnici</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', columnGap: 10, rowGap: 2 }}>
              {riaTechnicalNonConformityTargetOptions.map(opt => renderRiaTechnicalNonConformityCheckbox(opt))}
            </div>
          </div>
        )}

        {riaAutomaticNonConformityDestination && (
          <div style={{ fontSize: 13, lineHeight: 1.45, color: '#4b5563' }}>
            Instradamento automatico: <strong>{formatRimandoRoleLabel(riaAutomaticNonConformityDestination)}</strong>.
          </div>
        )}
      </div>
    ) : isAdministrativeRiaReturn ? (
      administrativeReturnTargetOptions.length > 0 ? (
        <div style={{ display: 'grid', gap: 7 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <div style={{ fontSize: Math.max(15, Number(titleFontSize) || 15), fontWeight: 700 }}>Oggetto del rimando</div>
            <div style={labelReqStyle(true, integrationTargetsReqErr)}>(obbligatorio)</div>
          </div>
          <div style={{ border: `1px solid ${integrationTargetsReqErr ? '#fecaca' : '#e5e7eb'}`, borderRadius: 8, padding: '6px 8px', background: '#fff' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', columnGap: 10, rowGap: 2 }}>
              {administrativeReturnTargetOptions.map(opt => renderIntegrationTargetCheckbox(opt))}
            </div>
          </div>
        </div>
      ) : null
    ) : (
      <div style={{ display: 'grid', gap: 8 }}>
        {!hasSingleIntegrationReason && (
          <div style={{ display: 'grid', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <div style={{ fontSize: Math.max(15, Number(titleFontSize) || 15), fontWeight: 700 }}>Motivazione del rimando</div>
              <div style={labelReqStyle(true, integrationReasonReqErr)}>(obbligatoria)</div>
            </div>
            <select
              value={integrationReason}
              onChange={(e) => {
                const v = String(e.target.value || '')
                setIntegrationReason(v)
                setIntegrationTargets([])
                setIntegrationOtherText('')
                if (confirmAttempted) setConfirmAttempted(false)
              }}
              disabled={loading || !hasSel || lockedByTransmit}
              style={{ width: '100%', padding: '9px 10px', borderRadius: 8, border: `1px solid ${integrationReasonReqErr ? '#dc2626' : 'rgba(0,0,0,0.18)'}`, outline: 'none', fontSize: Math.max(15, Number(ui.statusFontSize) || 15), background: '#fff' }}
            >
              <option value=''>— Seleziona —</option>
              {activeIntegrationReasonOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </div>
        )}

        {isIntegrationNeedsDetail && (
          <div style={{ display: 'grid', gap: 7 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <div style={{ fontSize: Math.max(15, Number(titleFontSize) || 15), fontWeight: 700 }}>Dati da integrare o rettificare</div>
              <div style={labelReqStyle(true, integrationTargetsReqErr)}>(obbligatoria)</div>
            </div>
            {role === 'DT' ? (
              <div style={{ border: `1px solid ${integrationTargetsReqErr ? '#fecaca' : '#e5e7eb'}`, borderRadius: 8, padding: '6px 8px', background: '#fff' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 10, rowGap: 2 }}>
                  {integrationTargetOptions.map(opt => renderIntegrationTargetCheckbox(opt))}
                </div>
              </div>
            ) : (
              <div style={{ border: `1px solid ${integrationTargetsReqErr ? '#fecaca' : '#e5e7eb'}`, borderRadius: 8, padding: '6px 8px', background: '#fff' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', columnGap: 10, rowGap: 2 }}>
                  {integrationTargetOptions.map(opt => renderIntegrationTargetCheckbox(opt))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    )
  ) : null

  const rejectReasonControls = pending === 'RESPINGI' ? (
    <div style={{ display: 'grid', gap: 6 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <div style={{ fontSize: Math.max(15, Number(titleFontSize) || 15), fontWeight: 700 }}>Motivazione del respingimento</div>
        <div style={labelReqStyle(true, reasonReqErr)}>(obbligatoria)</div>
      </div>
      <ZebraDropdown
        value={rejectReason}
        options={technicalRejectReasonOptions}
        placeholder='— seleziona —'
        disabled={loading || !hasSel || lockedByTransmit}
        onChange={(v) => { setRejectReason(String(v ?? '')); if (confirmAttempted) setConfirmAttempted(false) }}
        evenBg='#ffffff'
        oddBg='#ffffff'
        borderColor={ui.reasonsRowBorderColor}
        borderWidth={ui.reasonsRowBorderWidth}
        radius={ui.reasonsRowRadius}
        fontSize={Math.max(15, Number(ui.statusFontSize) || 15)}
        isError={reasonReqErr}
      />
    </div>
  ) : null

  const closeWorkflowMenu = () => {
    if (loading) return
    setActionsMenuOpen(false)
    setWorkflowSubmitting(false)
    workflowSubmittingDescRef.current = ''
    setPending(null)
    setLoading(false)
    setMsg(null)
    setConfirmAttempted(false)
    setWorkflowEsitoChoice('')
    setWorkflowRimandoChoice('')
    setNoteDraft(noteOrigRef.current)
    resetStructuredReasons()
    setTiSelected('')
    setIaSelected('')
    setTiLoadErr('')
    setIaLoadErr('')
    setZeroNotaSpeseWarning([])
    setIncompleteNotaSpeseWarning([])
    setSettoreIndicatoDraft('')
  }

  const openWorkflowMenu = () => {
    setActionsMenuOpen(true)
    setWorkflowSubmitting(false)
    workflowSubmittingDescRef.current = ''
    setPending(null)
    setPendingIntegrationResponseContext(null)
    setPendingInviaIaContext(null)
    setMsg(null)
    setConfirmAttempted(false)
    setWorkflowEsitoChoice('')
    setWorkflowRimandoChoice('')
    setNoteDraft(noteOrigRef.current)
    resetStructuredReasons()
    setTiSelected('')
    setIaSelected('')
    setTiLoadErr('')
    setIaLoadErr('')
    setZeroNotaSpeseWarning([])
    setIncompleteNotaSpeseWarning([])
  }

  function finishSupportWorkflow (): void {
    if (!supportPreview || readGiiConsultationRole((window as any).__giiUserRole) !== 'SUP') return
    setLoading(false)
    setActionsMenuOpen(false)
    setPending(null)
    setConfirmAttempted(false)
    setPendingIntegrationResponseContext(null)
    setPendingInviaIaContext(null)
    setZeroNotaSpeseWarning([])
    setIncompleteNotaSpeseWarning([])
    setMsg({ kind: 'ok', text: 'Simulazione completata. Nessuna modifica o trasmissione registrata.' })
  }

  const canConfirmWorkflowAction = (() => {
    if (!pending || loading || !selectedWorkflowMenuItem) return false
    if (pending === 'ASSEGNA_IT') return !!tiSelected
    if (pending === 'ASSEGNA_IA') return !!iaSelected
    if (pending === 'INTEGRAZIONE' || pending === 'INTEGRAZIONE_IA' || pending === 'INTEGRAZIONE_TECNICA') return !integrationReasonInvalid && !integrationTargetsInvalid && !noteInvalid && (!hasOtherMotivation || !!noteDraftTrim)
    // Le azioni positive non richiedono una nota: la Nota e' facoltativa, salvo
    // i casi esplicitamente governati da noteIsRequired (rimandi/Altro/eliminazione).
    if (pending === 'APPROVA' || pending === 'INVIA_IA') return true
    if (pending === 'RESPINGI') return !!reasonTrim && (!isAltro || !!noteDraftTrim)
    if (pending === 'ELIMINA') return !!noteTrim
    if (pending === 'SETTORE_NON_COMPETENTE') return !!settoreIndicatoDraft && !!noteDraftTrim
    if (pending === 'TRASFERISCI_SETTORE') return canStartTrasferisciSettore
    return true
  })()

  const confirmApprovaWithNotaSpeseWarning = async () => {
    if (supportPreview) { finishSupportWorkflow(); return }
    if (writesBlocked()) return
    setLoading(true)
    setMsg(null)

    if (role === 'IT' || role === 'CS' || role === 'RIT' || role === 'DT') {
      try {
        const warnings = await findNotaSpeseWarnings()
        if (warnings.blocking.length > 0) {
          setLoading(false)
          setIncompleteNotaSpeseWarning(warnings.blocking)
          return
        }
        if (warnings.confirmable.length > 0) {
          setLoading(false)
          setZeroNotaSpeseWarning(warnings.confirmable)
          return
        }
      } catch (e: any) {
        setLoading(false)
        setMsg({ kind: 'err', text: `Errore verifica note spese: ${e?.message || String(e)}` })
        return
      }
    }
    await onConfirmEsito(ESITO_APPROVATA, approvaDoneLabel)
  }

  const confirmWorkflowAction = async () => {
    if (!supportPreview && writesBlocked()) return
    setConfirmAttempted(true)
    if (!canConfirmWorkflowAction || !pending) return
    if (supportPreview) { finishSupportWorkflow(); return }

    // Snapshot del testo prima che applyEdits cambi lo stato della pratica.
    // Il popup deve descrivere una sola azione per tutta la durata del submit.
    workflowSubmittingDescRef.current = workflowOperationalDesc || actionMenuTheme.desc || ''
    setWorkflowSubmitting(true)
    setLoading(true)
    setMsg(null)

    try {
      if (pending === 'ASSEGNA_IT') await onConfirmAssegnaTi()
      else if (pending === 'ASSEGNA_IA') await onConfirmAssegnaIa()
      else if (pending === 'INVIA_IA' || pending === 'RESTITUISCI_IA') await onConfirmRestituisciIa()
      else if (pending === 'INTEGRAZIONE' || pending === 'INTEGRAZIONE_IA' || pending === 'INTEGRAZIONE_TECNICA') await onConfirmIntegrazione()
      else if (pending === 'APPROVA') await confirmApprovaWithNotaSpeseWarning()
      else if (pending === 'RESPINGI') await onConfirmRespinta()
      else if (pending === 'ELIMINA') await onConfirmElimina()
      else if (pending === 'SETTORE_NON_COMPETENTE') await onConfirmEsito(ESITO_APPROVATA, 'Settore non competente', { eventoOverride: EVENTO_SETTORE_NON_COMPETENTE, settoreIndicato: settoreIndicatoDraft })
      else if (pending === 'TRASFERISCI_SETTORE') await onConfirmTrasferisciSettore()
    } finally {
      // Chiudiamo il popup e azzeriamo l'azione nello stesso passaggio: evita
      // il render intermedio in cui il testo dell'esito integrazione veniva
      // sostituito per un istante da quello dell'azione ordinaria.
      setActionsMenuOpen(false)
      setPending(null)
      setPendingIntegrationResponseContext(null)
      setPendingInviaIaContext(null)
      setWorkflowSubmitting(false)
      workflowSubmittingDescRef.current = ''
    }
  }

  const actionMenuModal = actionsMenuOpen ? createPortal(
    <div
      data-gii-global-popup-root='1'
      style={{ position: 'fixed', inset: 0, zIndex: 2147483645, background: 'rgba(0,0,0,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, pointerEvents: 'auto' }}
      onClick={(e) => { e.preventDefault(); e.stopPropagation() }}
      onMouseDown={(e) => { e.preventDefault(); e.stopPropagation() }}
    >
      <div
        role='dialog'
        aria-modal='true'
        data-gii-global-popup-dialog='1'
        style={{ width: 'min(92vw, 560px)', maxHeight: 'calc(100vh - 48px)', overflowY: 'auto', background: '#fff', borderRadius: 14, boxShadow: '0 20px 60px rgba(0,0,0,0.28)', border: '1px solid rgba(0,0,0,0.08)', padding: 18, display: 'grid', gap: 14, position: 'relative', zIndex: 2147483646 }}
        onClick={(e) => { e.stopPropagation() }}
        onMouseDown={(e) => { e.stopPropagation() }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, background: actionMenuTheme.bg, border: `1px solid ${actionMenuTheme.border}`, borderRadius: 10, padding: '10px 12px' }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 18, color: actionMenuTheme.color, display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, overflow: 'hidden' }}>
              <span style={{ fontSize: 20, flex: '0 0 auto' }}>{pending ? actionMenuTheme.icon : '✓'}</span>
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0, flex: '1 1 auto' }}>Gestisci istruttoria</span>
            </div>
            {hasSel && oid != null && (
              <div style={{ marginTop: 5, fontSize: 15, color: '#4b5563' }}>
                {praticaLabel}: <span style={{ fontWeight: 700, fontFamily: 'monospace', color: actionMenuTheme.color }}>{praticaCode}</span>
              </div>
            )}
          </div>
          <button
            type='button'
            onClick={closeWorkflowMenu}
            disabled={loading || workflowSubmitting}
            style={{ border: `1px solid ${actionMenuTheme.border}`, background: '#fff', color: (loading || workflowSubmitting) ? '#9ca3af' : '#374151', borderRadius: 8, padding: '6px 10px', fontWeight: 700, cursor: (loading || workflowSubmitting) ? 'not-allowed' : 'pointer', opacity: (loading || workflowSubmitting) ? 0.65 : 1 }}
            aria-label='Chiudi'
          >
            ×
          </button>
        </div>

        {(loading || workflowSubmitting) ? (
          <React.Fragment>
            {pending && (workflowSubmitting ? workflowSubmittingDescRef.current : workflowOperationalDesc) && (
              <div style={{ fontSize: 15, color: '#374151', lineHeight: 1.6 }}>
                {workflowSubmitting ? workflowSubmittingDescRef.current : workflowOperationalDesc}
              </div>
            )}
            {operationProgressBox}
          </React.Fragment>
        ) : workflowMenuEnabledItems.length > 0 ? (
          <React.Fragment>
            {useUnifiedWorkflowActionSelect ? (
              <div style={{ display: 'grid', gap: 6 }}>
                <div style={{ fontSize: Math.max(15, Number(titleFontSize) || 15), fontWeight: 700 }}>Azione</div>
                <select
                  value={selectedWorkflowMenuKey}
                  onChange={(e) => {
                    const raw = String(e.target.value || '')
                    setWorkflowEsitoChoice('')
                    setWorkflowRimandoChoice('')
                    if (!raw) {
                      setPending(null)
                      setPendingIntegrationResponseContext(null)
                      setPendingInviaIaContext(null)
                      setMsg(null)
                      setConfirmAttempted(false)
                      setNoteDraft(noteOrigRef.current)
                      resetStructuredReasons()
                      setTiSelected('')
                      setIaSelected('')
                      setTiLoadErr('')
                      setIaLoadErr('')
                      return
                    }
                    const key = raw as Exclude<Pending, null | 'TAKE'>
                    const item = unifiedWorkflowActionItems.find(i => i.key === key)
                    if (!item) return
                    if (isWorkflowEsitoPendingKey(item.key)) {
                      startDerivedWorkflowAction(item.key)
                    } else {
                      startAction(item.key, { keepActionsMenuOpen: true })
                    }
                  }}
                  disabled={loading}
                  style={{ width: '100%', padding: '9px 10px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.18)', outline: 'none', fontSize: 15, background: '#fff' }}
                >
                  <option value=''>— Seleziona —</option>
                  {unifiedWorkflowActionItems.map(item => (
                    <option key={item.key} value={item.key}>{item.label}</option>
                  ))}
                </select>
              </div>
            ) : workflowDirectActionItems.length > 0 && (
              <div style={{ display: 'grid', gap: 6 }}>
                <div style={{ fontSize: Math.max(15, Number(titleFontSize) || 15), fontWeight: 700 }}>
                  {showEsitoDrivenWorkflow ? 'Azione preliminare' : 'Azione'}
                </div>
                <select
                  value={!isWorkflowEsitoPendingKey(selectedWorkflowMenuKey) ? selectedWorkflowMenuKey : ''}
                  onChange={(e) => {
                    const raw = String(e.target.value || '')
                    setWorkflowEsitoChoice('')
                    setWorkflowRimandoChoice('')
                    if (!raw) {
                      setPending(null)
                      setPendingIntegrationResponseContext(null)
                      setPendingInviaIaContext(null)
                      setMsg(null)
                      setConfirmAttempted(false)
                      setNoteDraft(noteOrigRef.current)
                      resetStructuredReasons()
                      setTiSelected('')
                      setIaSelected('')
                      setTiLoadErr('')
                      setIaLoadErr('')
                      return
                    }
                    const key = raw as Exclude<Pending, null | 'TAKE'>
                    const item = workflowDirectActionItems.find(i => i.key === key)
                    if (item) startAction(item.key, { keepActionsMenuOpen: true })
                  }}
                  disabled={loading}
                  style={{ width: '100%', padding: '9px 10px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.18)', outline: 'none', fontSize: 15, background: '#fff' }}
                >
                  <option value=''>— Seleziona —</option>
                  {workflowDirectActionItems.map(item => (
                    <option key={item.key} value={item.key}>{item.label}</option>
                  ))}
                </select>
              </div>
            )}

            {!useUnifiedWorkflowActionSelect && showEsitoDrivenWorkflow && (
              <div style={{ display: 'grid', gap: 6 }}>
                <div style={{ fontSize: Math.max(15, Number(titleFontSize) || 15), fontWeight: 700 }}>Esito verifica</div>
                <select
                  value={workflowEsitoChoice}
                  onChange={(e) => applyWorkflowEsitoChoice(String(e.target.value || '') as WorkflowEsitoChoice)}
                  disabled={loading}
                  style={{ width: '100%', padding: '9px 10px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.18)', outline: 'none', fontSize: 15, background: '#fff' }}
                >
                  <option value=''>— Seleziona —</option>
                  {workflowConformeItem && <option value='CONFORME'>Conforme</option>}
                  {workflowIntegrationItems.length > 0 && <option value='DA_INTEGRARE'>Da integrare/rettificare</option>}
                  {workflowRespintaItem && <option value='RESPINTA'>Non conforme / respinta</option>}
                </select>
              </div>
            )}

            {!useUnifiedWorkflowActionSelect && showEsitoDrivenWorkflow && workflowEsitoChoice === 'DA_INTEGRARE' && workflowIntegrationItems.length > 1 && (
              <div style={{ display: 'grid', gap: 6 }}>
                <div style={{ fontSize: Math.max(15, Number(titleFontSize) || 15), fontWeight: 700 }}>Destinazione del rimando</div>
                <select
                  value={workflowRimandoChoice}
                  onChange={(e) => applyWorkflowRimandoChoice(String(e.target.value || ''))}
                  disabled={loading}
                  style={{ width: '100%', padding: '9px 10px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.18)', outline: 'none', fontSize: 15, background: '#fff' }}
                >
                  <option value=''>— Seleziona —</option>
                  {workflowIntegrationItems.map(item => (
                    <option key={item.key} value={item.key}>{item.label}</option>
                  ))}
                </select>
              </div>
            )}

            {msg && msg.kind === 'err' && (
              <div style={{ fontWeight: 500, padding: 10, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 6, color: '#7f1d1d', fontSize: 15 }}>
                {msg.text}
              </div>
            )}

            {pending === 'ASSEGNA_IT' && role === 'CS' && (
              <div style={{ display: 'grid', gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                  <div style={{ fontSize: Math.max(15, Number(titleFontSize) || 15), fontWeight: 700 }}>Istruttore tecnico</div>
                  <div style={labelReqStyle(true, tiReqErr)}>Scelta obbligatoria</div>
                </div>
                <select
                  value={tiSelected}
                  onChange={(e) => { setTiSelected(e.target.value); if (confirmAttempted) setConfirmAttempted(false) }}
                  disabled={loading}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: `1px solid ${tiReqErr ? '#dc2626' : 'rgba(0,0,0,0.15)'}`, outline: 'none', fontSize: 15 }}
                >
                  <option value=''>— Seleziona Istruttore tecnico —</option>
                  {tiOptions.map(o => (
                    <option key={o.username} value={o.username}>{(o.fullName || o.username)} ({o.username})</option>
                  ))}
                </select>
                {!tiLoading && !tiLoadErr && tiOptions.length === 0 && <div style={{ fontSize: 14, opacity: 0.75 }}>Nessun Istruttore tecnico trovato.</div>}
                {!!tiLoadErr && <div style={{ fontSize: 14, color: '#dc2626' }}>Errore elenco Istruttori tecnici: {tiLoadErr}</div>}
              </div>
            )}

            {pending === 'ASSEGNA_IA' && role === 'RIA' && (
              <div style={{ display: 'grid', gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                  <div style={{ fontSize: Math.max(15, Number(titleFontSize) || 15), fontWeight: 700 }}>Istruttore amministrativo</div>
                  <div style={labelReqStyle(true, iaReqErr)}>Scelta obbligatoria</div>
                </div>
                <select
                  value={iaSelected}
                  onChange={(e) => { setIaSelected(e.target.value); if (confirmAttempted) setConfirmAttempted(false) }}
                  disabled={loading}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: `1px solid ${iaReqErr ? '#dc2626' : 'rgba(0,0,0,0.15)'}`, outline: 'none', fontSize: 15 }}
                >
                  <option value=''>— Seleziona Istruttore amministrativo —</option>
                  {iaOptions.map(o => (
                    <option key={o.username} value={o.username}>{(o.fullName || o.username)} ({o.username})</option>
                  ))}
                </select>
                {!iaLoading && !iaLoadErr && iaOptions.length === 0 && <div style={{ fontSize: 14, opacity: 0.75 }}>Nessun Istruttore amministrativo trovato.</div>}
                {!!iaLoadErr && <div style={{ fontSize: 14, color: '#dc2626' }}>Errore elenco Istruttori amministrativi: {iaLoadErr}</div>}
              </div>
            )}

            {csRicevutaSettoreNonCompetente && (
              <div style={{ display: 'grid', gap: 4, padding: 10, background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 8, fontSize: 15, color: '#78350f', lineHeight: 1.45 }}>
                <div><b>Settore non competente.</b> L’Istruttore tecnico indica come competente il {settoreNomeCompleto(settoreIndicatoDaIt) || 'Settore non specificato'}.</div>
                {!!incomingWorkflowForUi?.note && <div style={{ whiteSpace: 'pre-line' }}>{incomingWorkflowForUi.note}</div>}
              </div>
            )}

            {pending === 'SETTORE_NON_COMPETENTE' && role === 'IT' && (
              <div style={{ display: 'grid', gap: 8 }}>
                <div style={{ display: 'grid', gap: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <div style={{ fontSize: Math.max(15, Number(titleFontSize) || 15), fontWeight: 700 }}>Settore ritenuto competente</div>
                    <div style={labelReqStyle(true, confirmAttempted && !settoreIndicatoDraft)}>Scelta obbligatoria</div>
                  </div>
                  <select
                    value={settoreIndicatoDraft}
                    onChange={(e) => { setSettoreIndicatoDraft(String(e.target.value || '')); if (confirmAttempted) setConfirmAttempted(false) }}
                    disabled={loading}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: `1px solid ${confirmAttempted && !settoreIndicatoDraft ? '#dc2626' : 'rgba(0,0,0,0.15)'}`, outline: 'none', fontSize: 15 }}
                  >
                    <option value=''>— Seleziona Settore —</option>
                    {settoriPropostiAltri.map(c => (
                      <option key={c} value={c}>{settoreNomeCompleto(c)}</option>
                    ))}
                  </select>
                </div>
                <div style={{ padding: 10, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, fontSize: 14.5, color: '#7f1d1d', lineHeight: 1.45 }}>
                  Se il Capo Settore trasferirà la rilevazione, i dati inseriti nell’istruttoria andranno persi (modifiche ai dati, nota spese, allegati aggiunti, spostamento del punto) e saranno ripristinati i valori arrivati dal Tecnico rilevatore.
                </div>
              </div>
            )}

            {pending === 'TRASFERISCI_SETTORE' && role === 'CS' && (
              <div style={{ padding: 10, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, fontSize: 14.5, color: '#7f1d1d', lineHeight: 1.45 }}>
                Con il trasferimento i dati inseriti nell’istruttoria (modifiche ai dati, nota spese, allegati aggiunti, spostamento del punto) andranno persi e saranno ripristinati i valori arrivati dal Tecnico rilevatore. La rilevazione passerà, da prendere in carico, al Capo Settore del {settoreNomeCompleto(settoreIndicatoDaIt)}.
              </div>
            )}

            {showNote && (
              <div style={{ display: 'grid', gap: 8 }}>
                {integrationMotivationControls}
                {rejectReasonControls}

                <div style={{ display: 'grid', gap: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <div style={{ fontSize: Math.max(15, Number(titleFontSize) || 15), fontWeight: 700 }}>{workflowFreeNoteLabel}</div>
                    {workflowNoteTextAreaRequired && <div style={labelReqStyle(true, noteReqErr)}>(obbligatoria)</div>}
                  </div>
                  <textarea
                    ref={noteRef}
                    value={noteDraft}
                    onChange={(e) => { const v = String((e.target as HTMLTextAreaElement).value ?? ''); setNoteDraft(v); autoResizeNote(e.target as HTMLTextAreaElement); if (confirmAttempted) setConfirmAttempted(false) }}
                    placeholder={workflowNotePlaceholder}
                    style={{ width: '100%', minHeight: NOTE_MIN_H, overflowY: 'auto', resize: 'vertical', padding: '8px 10px', borderRadius: 8, border: noteReqErr ? '1px solid #dc2626' : '1px solid rgba(0,0,0,0.20)', fontSize: Math.max(15, Number(ui.statusFontSize) || 15), outline: 'none', boxSizing: 'border-box' }}
                    disabled={!noteEnabled}
                  />
                </div>
              </div>
            )}

            {(loading || workflowSubmitting) ? operationProgressBox : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'space-between', marginTop: 4 }}>
                <div
                  style={{ flex: '1 1 auto', minWidth: 0, minHeight: 20, textAlign: 'left', fontSize: 15, color: '#374151', lineHeight: 1.35, whiteSpace: 'normal', overflowWrap: 'break-word' }}
                  title={pending && workflowOperationalDesc ? workflowOperationalDesc : undefined}
                >
                  {pending && workflowOperationalDesc ? workflowOperationalDesc : ' '}
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flex: '0 0 auto' }}>
                  <button type='button' onClick={closeWorkflowMenu}
                    style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.18)', background: '#fff', color: '#374151', fontWeight: 600, fontSize: 15, cursor: 'pointer' }}>
                    Annulla
                  </button>
                  <button type='button' onClick={() => { void confirmWorkflowAction() }} disabled={!canConfirmWorkflowAction}
                    style={{ padding: '8px 18px', borderRadius: 8, border: `1px solid ${actionMenuTheme.buttonBorder}`, background: actionMenuTheme.buttonBg, color: '#fff', fontWeight: 700, fontSize: 15, cursor: canConfirmWorkflowAction ? 'pointer' : 'not-allowed', opacity: canConfirmWorkflowAction ? 1 : 0.6 }}>
                    Conferma
                  </button>
                </div>
              </div>
            )}
          </React.Fragment>
        ) : (
          <div style={{ fontSize: 15, color: '#6b7280', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 8, padding: 10 }}>
            Nessuna azione disponibile per lo stato corrente della pratica.
          </div>
        )}
      </div>
    </div>,
    document.body
  ) : null

  const pendingModal = pending !== null && !actionsMenuOpen ? createPortal(
    <div
      data-gii-global-popup-root='1'
      style={{ position: 'fixed', inset: 0, zIndex: 2147483646, background: 'rgba(0,0,0,0.52)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, pointerEvents: 'auto' }}
      onClick={(e) => { e.preventDefault(); e.stopPropagation() }}
      onMouseDown={(e) => { e.preventDefault(); e.stopPropagation() }}
    >
      <div
        role='dialog'
        aria-modal='true'
        data-gii-global-popup-dialog='1'
        style={{ width: pendingModalWidth, maxHeight: 'calc(100vh - 48px)', overflowY: 'auto', background: '#fff', borderRadius: 14, boxShadow: '0 20px 60px rgba(0,0,0,0.28)', border: '1px solid rgba(0,0,0,0.08)', padding: 18, display: 'grid', gap: 12, position: 'relative', zIndex: 2147483647 }}
        onClick={(e) => { e.stopPropagation() }}
        onMouseDown={(e) => { e.stopPropagation() }}
      >
        {/* Titolo colorato con icona + banda chiara */}
        <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 2, color: theme.color, display: 'flex', alignItems: 'flex-start', gap: 8, background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: 8, padding: '10px 12px' }}>
          <span style={{ fontSize: 20, flex: '0 0 auto' }}>{theme.icon}</span>
          <span style={{ minWidth: 0, whiteSpace: 'normal', overflowWrap: 'break-word', lineHeight: 1.25 }}>Gestisci istruttoria</span>
        </div>

        {/* Box numero rilevazione / rapporto tecnico */}
        {hasSel && oid != null && (
          <div style={{ fontWeight: 600, color: '#1f2937', padding: 10, background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: 6, fontSize: 15 }}>
            {(pending === 'TAKE' && riaBozzaDeterminazioneDaVerificare) ? 'Pratica: Rapporto tecnico n.' : `${praticaLabel}:`} <span style={{ color: theme.color, fontSize: 15, fontFamily: 'monospace' }}>{praticaCode}</span>
          </div>
        )}

        {/* Errore */}
        {msg && msg.kind === 'err' && (
          <div style={{ fontWeight: 500, padding: 10, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 6, color: '#7f1d1d', fontSize: 15 }}>
            {msg.text}
          </div>
        )}

        {/* Selezione IT */}
        {pending === 'ASSEGNA_IT' && role === 'CS' && (
          <div style={{ display: 'grid', gap: 6 }}>
            <div style={labelReqStyle(true, tiReqErr)}>Scelta obbligatoria</div>
            <select
              value={tiSelected}
              onChange={(e) => { setTiSelected(e.target.value); if (confirmAttempted) setConfirmAttempted(false) }}
              disabled={loading}
              style={{ width: 'auto', minWidth: 280, maxWidth: '100%', padding: '8px 10px', borderRadius: 8, border: `1px solid ${tiReqErr ? '#dc2626' : 'rgba(0,0,0,0.15)'}`, outline: 'none', fontSize: 15 }}
            >
              <option value=''>— Seleziona Istruttore tecnico —</option>
              {tiOptions.map(o => (
                <option key={o.username} value={o.username}>{(o.fullName || o.username)} ({o.username})</option>
              ))}
            </select>
            {!tiLoading && !tiLoadErr && tiOptions.length === 0 && <div style={{ fontSize: 14, opacity: 0.75 }}>Nessun Istruttore tecnico trovato.</div>}
            {!!tiLoadErr && <div style={{ fontSize: 14, color: '#dc2626' }}>Errore elenco Istruttori tecnici: {tiLoadErr}</div>}
          </div>
        )}

        {pending === 'ASSEGNA_IA' && role === 'RIA' && (
          <div style={{ display: 'grid', gap: 6 }}>
            <div style={labelReqStyle(true, iaReqErr)}>Scelta obbligatoria</div>
            <select
              value={iaSelected}
              onChange={(e) => { setIaSelected(e.target.value); if (confirmAttempted) setConfirmAttempted(false) }}
              disabled={loading}
              style={{ width: 'auto', minWidth: 280, maxWidth: '100%', padding: '8px 10px', borderRadius: 8, border: `1px solid ${iaReqErr ? '#dc2626' : 'rgba(0,0,0,0.15)'}`, outline: 'none', fontSize: 15 }}
            >
              <option value=''>— Seleziona Istruttore amministrativo —</option>
              {iaOptions.map(o => (
                <option key={o.username} value={o.username}>{(o.fullName || o.username)} ({o.username})</option>
              ))}
            </select>
            {!iaLoading && !iaLoadErr && iaOptions.length === 0 && <div style={{ fontSize: 14, opacity: 0.75 }}>Nessun Istruttore amministrativo trovato.</div>}
            {!!iaLoadErr && <div style={{ fontSize: 14, color: '#dc2626' }}>Errore elenco Istruttori amministrativi: {iaLoadErr}</div>}
          </div>
        )}

        {/* Textarea note */}
        {showNote && (
          <div style={{ display: 'grid', gap: 8 }}>
            {integrationMotivationControls}
            {rejectReasonControls}

            <div style={{ display: 'grid', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <div style={{ fontSize: Math.max(15, Number(titleFontSize) || 15), fontWeight: 700 }}>{workflowFreeNoteLabel}</div>
                {workflowNoteTextAreaRequired && (
                  <div style={labelReqStyle(true, noteReqErr)}>(obbligatoria)</div>
                )}
              </div>
              <textarea
                ref={noteRef}
                value={noteDraft}
                onChange={(e) => { const v = String((e.target as HTMLTextAreaElement).value ?? ''); setNoteDraft(v); autoResizeNote(e.target as HTMLTextAreaElement) }}
                placeholder={workflowNotePlaceholder}
                style={{ width: '100%', minHeight: NOTE_MIN_H, overflowY: 'auto', resize: 'vertical', padding: '8px 10px', borderRadius: 8, border: noteReqErr ? '1px solid #dc2626' : '1px solid rgba(0,0,0,0.20)', fontSize: Math.max(15, Number(ui.statusFontSize) || 15), outline: 'none', boxSizing: 'border-box' }}
                disabled={!noteEnabled}
              />
            </div>
          </div>
        )}

        {/* Descrizione azione */}
        {theme.desc && (
          <div style={{ fontSize: 15, color: '#374151', lineHeight: 1.6, whiteSpace: 'normal', overflowWrap: 'break-word' }}>{theme.desc}</div>
        )}

        {/* Bottoni */}
        {loading ? operationProgressBox : (
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
            <button type='button' onClick={onAnnulla}
              style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.18)', background: '#fff', color: '#374151', fontWeight: 600, fontSize: 15, cursor: 'pointer' }}>
              Annulla
            </button>
            {pending === 'TAKE' && <button type='button' onClick={onConfirmTakeInCharge} disabled={false} style={{ padding: '8px 18px', borderRadius: 8, border: `1px solid ${theme.buttonBorder}`, background: theme.buttonBg, color: '#fff', fontWeight: 700, fontSize: 15, cursor: 'pointer', opacity: 1 }}>Conferma</button>}
            {pending === 'ASSEGNA_IT' && <button type='button' onClick={onConfirmAssegnaTi} disabled={!tiSelected} style={{ padding: '8px 18px', borderRadius: 8, border: `1px solid ${theme.buttonBorder}`, background: theme.buttonBg, color: '#fff', fontWeight: 700, fontSize: 15, cursor: !tiSelected ? 'not-allowed' : 'pointer', opacity: !tiSelected ? 0.6 : 1 }}>Conferma</button>}
            {pending === 'ASSEGNA_IA' && <button type='button' onClick={onConfirmAssegnaIa} disabled={!iaSelected} style={{ padding: '8px 18px', borderRadius: 8, border: `1px solid ${theme.buttonBorder}`, background: theme.buttonBg, color: '#fff', fontWeight: 700, fontSize: 15, cursor: !iaSelected ? 'not-allowed' : 'pointer', opacity: !iaSelected ? 0.6 : 1 }}>Conferma</button>}
            {(pending === 'INVIA_IA' || pending === 'RESTITUISCI_IA') && <button type='button' onClick={onConfirmRestituisciIa} disabled={false} style={{ padding: '8px 18px', borderRadius: 8, border: `1px solid ${theme.buttonBorder}`, background: theme.buttonBg, color: '#fff', fontWeight: 700, fontSize: 15, cursor: 'pointer', opacity: 1 }}>Conferma</button>}
            {(pending === 'INTEGRAZIONE' || pending === 'INTEGRAZIONE_IA' || pending === 'INTEGRAZIONE_TECNICA') && <button type='button' onClick={onConfirmIntegrazione} disabled={(isRiaAutomaticNonConformity && (integrationTargetsInvalid || noteInvalid))} style={{ padding: '8px 18px', borderRadius: 8, border: `1px solid ${theme.buttonBorder}`, background: theme.buttonBg, color: '#fff', fontWeight: 700, fontSize: 15, cursor: (isRiaAutomaticNonConformity && (integrationTargetsInvalid || noteInvalid)) ? 'not-allowed' : 'pointer', opacity: (isRiaAutomaticNonConformity && (integrationTargetsInvalid || noteInvalid)) ? 0.6 : 1 }}>Conferma</button>}
            {pending === 'APPROVA' && <button type='button' onClick={() => { void confirmApprovaWithNotaSpeseWarning() }} disabled={false} style={{ padding: '8px 18px', borderRadius: 8, border: `1px solid ${theme.buttonBorder}`, background: theme.buttonBg, color: '#fff', fontWeight: 700, fontSize: 15, cursor: 'pointer', opacity: 1 }}>Conferma</button>}
            {pending === 'RESPINGI' && <button type='button' onClick={onConfirmRespinta} disabled={false} style={{ padding: '8px 18px', borderRadius: 8, border: `1px solid ${theme.buttonBorder}`, background: theme.buttonBg, color: '#fff', fontWeight: 700, fontSize: 15, cursor: 'pointer', opacity: 1 }}>Conferma</button>}
            {pending === 'ELIMINA' && <button type='button' onClick={onConfirmElimina} disabled={false} style={{ padding: '8px 18px', borderRadius: 8, border: `1px solid ${theme.buttonBorder}`, background: theme.buttonBg, color: '#fff', fontWeight: 700, fontSize: 15, cursor: 'pointer', opacity: 1 }}>Conferma</button>}
          </div>
        )}
      </div>
    </div>,
    document.body
  ) : null

  const incompleteNotaSpeseWarningModal = incompleteNotaSpeseWarning.length > 0 ? createPortal(
    <div
      data-gii-global-popup-root='1'
      style={{ position: 'fixed', inset: 0, zIndex: 2147483647, background: 'rgba(0,0,0,0.52)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, pointerEvents: 'auto' }}
      onClick={(e) => { e.preventDefault(); e.stopPropagation() }}
      onMouseDown={(e) => { e.preventDefault(); e.stopPropagation() }}
    >
      <div
        role='dialog'
        aria-modal='true'
        data-gii-global-popup-dialog='1'
        style={{ width: 'min(92vw, 560px)', maxHeight: 'calc(100vh - 48px)', overflowY: 'auto', background: '#fff', borderRadius: 14, boxShadow: '0 20px 60px rgba(0,0,0,0.30)', border: '1px solid #dc2626', padding: 18, display: 'grid', gap: 14 }}
        onClick={(e) => { e.stopPropagation() }}
        onMouseDown={(e) => { e.stopPropagation() }}
      >
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', borderRadius: 10, padding: '10px 12px' }}>
          <div style={{ fontWeight: 800, fontSize: 18, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Nota spese da completare</div>
          <div style={{ marginTop: 6, fontSize: 15, lineHeight: 1.45 }}>
            Non è possibile procedere con l’inoltro perché una nota spese è incompleta oppure manca una quantificazione obbligatoria del rimborso/risarcimento.
          </div>
        </div>
        <ul style={{ margin: 0, paddingLeft: 22, display: 'grid', gap: 5, fontSize: 15, color: '#374151' }}>
          {incompleteNotaSpeseWarning.map((m, i) => <li key={i}>{m}</li>)}
        </ul>
        <div style={{ fontSize: 15, color: '#4b5563' }}>Completare o correggere i dati indicati prima dell’inoltro. Per gli artt. 30 e 39 la quantificazione del rimborso/risarcimento è obbligatoria.</div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button
            type='button'
            onClick={() => setIncompleteNotaSpeseWarning([])}
            style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid #dc2626', background: '#dc2626', color: '#fff', fontWeight: 800, fontSize: 15, cursor: 'pointer' }}
          >Chiudi</button>
        </div>
      </div>
    </div>,
    document.body
  ) : null

  const zeroNotaSpeseWarningModal = zeroNotaSpeseWarning.length > 0 ? createPortal(
    <div
      data-gii-global-popup-root='1'
      style={{ position: 'fixed', inset: 0, zIndex: 2147483647, background: 'rgba(0,0,0,0.52)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, pointerEvents: 'auto' }}
      onClick={(e) => { e.preventDefault(); e.stopPropagation() }}
      onMouseDown={(e) => { e.preventDefault(); e.stopPropagation() }}
    >
      <div
        role='dialog'
        aria-modal='true'
        data-gii-global-popup-dialog='1'
        style={{ width: 'min(92vw, 560px)', maxHeight: 'calc(100vh - 48px)', overflowY: 'auto', background: '#fff', borderRadius: 14, boxShadow: '0 20px 60px rgba(0,0,0,0.30)', border: '1px solid #f59e0b', padding: 18, display: 'grid', gap: 14 }}
        onClick={(e) => { e.stopPropagation() }}
        onMouseDown={(e) => { e.stopPropagation() }}
      >
        <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', color: '#9a3412', borderRadius: 10, padding: '10px 12px' }}>
          <div style={{ fontWeight: 800, fontSize: 18, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Attenzione</div>
          <div style={{ marginTop: 6, fontSize: 15, lineHeight: 1.45 }}>
            Una o più violazioni selezionate prevedono la possibilità di nota spese, ma risultano prive di importo.
          </div>
        </div>
        <ul style={{ margin: 0, paddingLeft: 22, display: 'grid', gap: 5, fontSize: 15, color: '#374151' }}>
          {zeroNotaSpeseWarning.map((m, i) => <li key={i}>{m}</li>)}
        </ul>
        <div style={{ fontSize: 15, color: '#4b5563' }}>Confermare comunque la trasmissione?</div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button
            type='button'
            onClick={() => setZeroNotaSpeseWarning([])}
            style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.18)', background: '#fff', color: '#374151', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}
          >Annulla</button>
          <button
            type='button'
            onClick={async () => {
              if (writesBlocked()) return
              setZeroNotaSpeseWarning([])
              await onConfirmEsito(ESITO_APPROVATA, approvaDoneLabel)
              setActionsMenuOpen(false)
            }}
            disabled={supportPreview || loading}
            style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid #f97316', background: '#f97316', color: '#fff', fontWeight: 800, fontSize: 15, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.65 : 1 }}
          >Conferma trasmissione</button>
        </div>
      </div>
    </div>,
    document.body
  ) : null

  const panelStyle: React.CSSProperties = {
  position: 'relative',
  zIndex: 1001,
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  boxSizing: 'border-box',
  width: '100%',
  height: '100%',
  minHeight: 0
}

  if (role === 'IA' && hasSel && (iaGateStatus === 'idle' || iaGateStatus === 'checking')) {
    return (
      <div style={panelStyle}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ fontSize: titleFontSize, fontWeight: 700 }}>Azioni</div>
          <div style={{ ...msgStyle('info', msgFontSize), whiteSpace: 'nowrap' }}>Verifica accesso alla pratica…</div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <Button
            type='primary'
            disabled
            style={actionButtonStyle(buttonColors.approva, true, ui, buttonColors.approvaText)}
          >
            Gestisci istruttoria
          </Button>
        </div>
      </div>
    )
  }

  if (role === 'IA' && props.accessGate?.status === 'unavailable') {
    return (
      <div style={panelStyle}>
        <div style={{ fontSize: titleFontSize, fontWeight: 700 }}>Azioni</div>
        <div style={{
          flex: '1 1 auto',
          minHeight: 120,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: 16,
          boxSizing: 'border-box',
          color: '#7a1c1c',
          fontSize: 13,
          fontWeight: 700
        }}>
          Impossibile verificare l’accesso alla pratica.
        </div>
      </div>
    )
  }

  if (iaAccessDenied) {
    return (
      <div style={panelStyle}>
        <div style={{ fontSize: titleFontSize, fontWeight: 700 }}>Azioni</div>
        <div style={{
          flex: '1 1 auto',
          minHeight: 120,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: 16,
          boxSizing: 'border-box',
          color: '#7a1c1c',
          fontSize: 13,
          fontWeight: 700
        }}>
          Accesso alla pratica non consentito.
        </div>
      </div>
    )
  }

  return (
    <div>
      <style>{'@keyframes gii-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }'}</style>
      {showOverlay && (
        <div
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.10)',
            zIndex: 1000
          }}
        />
      )}

      <div style={panelStyle}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ fontSize: titleFontSize, fontWeight: 700 }}>Azioni</div>
          {msg && <div style={msgStyle(msg.kind, msgFontSize)} title={msg.text}>{msg.text}</div>}
        </div>
{/* BOTTONI AZIONE */}
        {pending === null && (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            {showTakeDirect ? (
              <Button
                type='primary'
                onClick={() => startAction('TAKE')}
                disabled={!canStartTakeInCharge}
                style={actionButtonStyle(buttonColors.take, !canStartTakeInCharge, ui, buttonColors.takeText)}
              >
                {buttonText}
              </Button>
            ) : (
              <Button
                type='primary'
                onClick={openWorkflowMenu}
                disabled={!hasEnabledWorkflowMenuActions}
                style={actionButtonStyle(buttonColors.approva, !hasEnabledWorkflowMenuActions, ui, buttonColors.approvaText)}
              >
                Gestisci istruttoria
              </Button>
            )}

            {/* Matrice_DT: il pulsante "Trasmetti a DA" è stato rimosso.
                DT approva e trasmette al Responsabile istruttoria amministrativa tramite il relativo comando. */}

            {/* Spacer per separare azioni (sx) da utilità (dx) */}
            <div style={{ flex: 1 }}/>

            {/* GRUPPO DESTRO — Apertura gestione pratica */}
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              {/* PULSANTE MODIFICA — rapporto tecnico o verbale amministrativo */}
              {canShowEdit && (
                <button
                  type='button'
                  disabled={!canOpenEditPage}
                  onClick={handleEditPage}
                  title={editButtonTitle}
                  style={{
                    width: ((ui?.btnPaddingY ?? 8) * 2) + (ui?.btnFontSize ?? 14) + 10,
                    height: ((ui?.btnPaddingY ?? 8) * 2) + (ui?.btnFontSize ?? 14) + 10,
                    padding: 0,
                    boxSizing: 'border-box',
                    borderRadius: 8,
                    border: `2px solid ${canOpenEditPage ? ec.pageColor : '#e5e7eb'}`,
                    background: '#fff',
                    color: canOpenEditPage ? ec.pageColor : '#9ca3af',
                    cursor: canOpenEditPage ? 'pointer' : 'not-allowed',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7'/><path d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z'/></svg>
                </button>
              )}


            </div>
          </div>
        )}

        {actionMenuModal}
        {pendingModal}
        {incompleteNotaSpeseWarningModal}
        {zeroNotaSpeseWarningModal}

        {denyPopupMessages.length > 0 && createPortal(
          <div
            data-gii-global-popup-root='1'
            style={{ position: 'fixed', inset: 0, zIndex: 2147483646, background: 'rgba(0,0,0,0.52)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, pointerEvents: 'auto' }}
            onClick={(e) => { e.preventDefault(); e.stopPropagation() }}
            onMouseDown={(e) => { e.preventDefault(); e.stopPropagation() }}
          >
            <div
              role='dialog'
              aria-modal='true'
              data-gii-global-popup-dialog='1'
              style={{ width: 'min(92vw, 560px)', maxHeight: 'calc(100vh - 48px)', overflowY: 'auto', background: '#fff', borderRadius: 14, boxShadow: '0 20px 60px rgba(0,0,0,0.28)', border: '1px solid rgba(0,0,0,0.08)', padding: 18, display: 'grid', gap: 12, position: 'relative', zIndex: 2147483647 }}
              onClick={(e) => { e.stopPropagation() }}
              onMouseDown={(e) => { e.stopPropagation() }}
            >
              <div style={{ fontWeight: 800, fontSize: 18, color: '#b42318', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 20 }}>⚠</span>
                <span>Validazione trasmissione</span>
              </div>
              {denyPopupMessages.map((m, i) => (
                <div key={i} style={{ fontSize: 15, color: '#374151', lineHeight: 1.6, padding: 10, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 6 }}>
                  {m}
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                <button type='button' onClick={() => setDenyPopupMessages([])} style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.18)', background: '#fff', color: '#374151', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>
                  Chiudi
                </button>
                <button
                  type='button'
                  onClick={openViolationFromDenyPopup}
                  disabled={!canOpenEditPage}
                  title={canOpenEditPage ? 'Apri la scheda Violazione della pratica selezionata' : 'Scheda di modifica non disponibile per la pratica selezionata'}
                  style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.18)', background: canOpenEditPage ? '#1d4ed8' : '#e5e7eb', color: canOpenEditPage ? '#fff' : '#9ca3af', fontWeight: 700, fontSize: 15, cursor: canOpenEditPage ? 'pointer' : 'not-allowed' }}
                >
                  Vai alla scheda Violazione
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

        {lockedByTransmit && hasSel && (
          <div style={{ ...msgStyle('info', msgFontSize), marginTop: 4 }}>
            Pratica già trasmessa al Direttore d’Area: azioni non disponibili.
          </div>
        )}
      </div>
    </div>
  )
}



// ── Supporto alla validazione dei gradi delle violazioni ────────────────────


function parseGradiViolazioniForRapporto (raw: any): Record<string, string> {
  const out: Record<string, string> = {}
  const text = String(raw ?? '').trim()
  if (!text) return out
  for (const part of text.split(';')) {
    const m = part.trim().match(/^Art?\.?\s*(\d{1,2})\s*[-:=]\s*([1-4])$/i) || part.trim().match(/^(\d{1,2})\s*[-:=]\s*([1-4])$/)
    if (!m) continue
    const art = String(m[1]).replace(/^0+/, '')
    out[art] = String(m[2])
  }
  return out
}







function OperationalActionsWidget (props: AllWidgetProps<IMConfig>) {
  const cfgMutable: any = (props.config && (props.config as any).asMutable)
    ? (props.config as any).asMutable({ deep: true })
    : (props.config as any || {})
  const cfg: any = { ...defaultConfig, ...cfgMutable }
  // ── Profilo utente: letto da window.__giiUserRole (scritto dal widget Header) ──
  // Conserviamo anche l'identità, non soltanto il ruolo: due IA diversi possono
  // avere lo stesso ruolo ma autorizzazioni differenti sulla selezione corrente.
  const [detectedRole, setDetectedRole] = React.useState<string>('')
  const [profileReady, setProfileReady] = React.useState(false)
  const [detectedUser, setDetectedUser] = React.useState<any>(() => {
    try { return { ...((window as any).__giiUserRole || {}) } } catch { return {} }
  })

  React.useEffect(() => {
    const readRole = () => {
      try {
        const info = { ...((window as any).__giiUserRole || {}) }
        const areaCod = normalizeAreaCod(info?.areaCod || info?.area_cod || info?.areaLabel || info?.area)
        const role = readGiiSupportRole(info) || canonicalWorkflowRole(info?.ruoloCod || info?.ruolo_cod, areaCod)
        const username = String(info?.username || '').trim()
        setDetectedUser(info)
        setDetectedRole(!role || role === 'ADMIN' ? '' : role)
        setProfileReady(!!username && !!role)
      } catch {
        setDetectedUser({})
        setDetectedRole('')
        setProfileReady(false)
      }
    }
    readRole()
    window.addEventListener('gii:userLoaded', readRole)
    return () => window.removeEventListener('gii:userLoaded', readRole)
  }, [])

  const [detectedOperationalRole, setDetectedOperationalRole] = React.useState<string>(() => {
    try { return canonicalWorkflowRole((window as any).__giiSelection?.operationalRole || '') } catch { return '' }
  })
  React.useEffect(() => {
    const syncOperationalRole = () => {
      try { setDetectedOperationalRole(canonicalWorkflowRole((window as any).__giiSelection?.operationalRole || '')) }
      catch { setDetectedOperationalRole('') }
    }
    syncOperationalRole()
    window.addEventListener('gii-selection-changed', syncOperationalRole as EventListener)
    window.addEventListener('gii-selection-cleared', syncOperationalRole as EventListener)
    return () => {
      window.removeEventListener('gii-selection-changed', syncOperationalRole as EventListener)
      window.removeEventListener('gii-selection-cleared', syncOperationalRole as EventListener)
    }
  }, [])

  const supportRole = readGiiSupportRole(detectedUser)
  const supportPreview = !!supportRole
  const roleCode = supportRole || detectedOperationalRole || detectedRole
  const detectedUserKey = [
    String(detectedUser?.username || '').trim().toLowerCase(),
    String(detectedUser?.fullName || detectedUser?.full_name || '').trim().toLowerCase(),
    roleCode,
    normalizeAreaCod(detectedUser?.areaCod || detectedUser?.area_cod || detectedUser?.areaLabel || detectedUser?.area)
  ].join('|')
  const buttonText = String(cfg.buttonText || 'Prendi in carico')

  const dc = defaultConfig as any
  const buttonColors: ButtonColors = {
    take: normalizeHexColor(cfg.takeColor, defaultConfig.takeColor),
    takeText: normalizeHexColor((cfg as any).takeTextColor, dc.takeTextColor),
    integrazione: normalizeHexColor(cfg.integrazioneColor, defaultConfig.integrazioneColor),
    integrazioneText: normalizeHexColor((cfg as any).integrazioneTextColor, dc.integrazioneTextColor),
    approva: normalizeHexColor(cfg.approvaColor, defaultConfig.approvaColor),
    approvaText: normalizeHexColor((cfg as any).approvaTextColor, dc.approvaTextColor),
    approvaRapporto: normalizeHexColor((cfg as any).approvaRapportoColor, dc.approvaRapportoColor),
    approvaRapportoText: normalizeHexColor((cfg as any).approvaRapportoTextColor, dc.approvaRapportoTextColor),
    respingi: normalizeHexColor(cfg.respingiColor, defaultConfig.respingiColor),
    respingiText: normalizeHexColor((cfg as any).respingiTextColor, dc.respingiTextColor)
  }

  const ui = {
    panelBg: String((cfg as any).maskBg ?? cfg.panelBg ?? (defaultConfig as any).maskBg ?? defaultConfig.panelBg),
    panelBorderColor: String((cfg as any).maskBorderColor ?? cfg.panelBorderColor ?? (defaultConfig as any).maskBorderColor ?? defaultConfig.panelBorderColor),
    panelBorderWidth: Number.isFinite(Number((cfg as any).maskBorderWidth ?? cfg.panelBorderWidth)) ? Number((cfg as any).maskBorderWidth ?? cfg.panelBorderWidth) : ((defaultConfig as any).maskBorderWidth ?? defaultConfig.panelBorderWidth),
    panelBorderRadius: Number.isFinite(Number((cfg as any).maskBorderRadius ?? cfg.panelBorderRadius)) ? Number((cfg as any).maskBorderRadius ?? cfg.panelBorderRadius) : ((defaultConfig as any).maskBorderRadius ?? defaultConfig.panelBorderRadius),
    panelPadding: Number.isFinite(Number((cfg as any).maskInnerPadding ?? cfg.panelPadding)) ? Number((cfg as any).maskInnerPadding ?? cfg.panelPadding) : ((defaultConfig as any).maskInnerPadding ?? defaultConfig.panelPadding),
    dividerColor: String(cfg.dividerColor ?? defaultConfig.dividerColor),

    titleFontSize: Number.isFinite(Number(cfg.titleFontSize)) ? Number(cfg.titleFontSize) : defaultConfig.titleFontSize,
    statusFontSize: Number.isFinite(Number(cfg.statusFontSize)) ? Number(cfg.statusFontSize) : defaultConfig.statusFontSize,
    msgFontSize: Number.isFinite(Number(cfg.msgFontSize)) ? Number(cfg.msgFontSize) : defaultConfig.msgFontSize,

    rejectReasons: Array.isArray(cfg.rejectReasons) ? cfg.rejectReasons.map((x: any) => String(x)) : defaultConfig.rejectReasons,
    reasonsZebraOddBg: String(cfg.reasonsZebraOddBg ?? defaultConfig.reasonsZebraOddBg),
    reasonsZebraEvenBg: String(cfg.reasonsZebraEvenBg ?? defaultConfig.reasonsZebraEvenBg),
    reasonsRowBorderColor: String(cfg.reasonsRowBorderColor ?? defaultConfig.reasonsRowBorderColor),
    reasonsRowBorderWidth: Number.isFinite(Number(cfg.reasonsRowBorderWidth)) ? Number(cfg.reasonsRowBorderWidth) : defaultConfig.reasonsRowBorderWidth,
    reasonsRowRadius: Number.isFinite(Number(cfg.reasonsRowRadius)) ? Number(cfg.reasonsRowRadius) : defaultConfig.reasonsRowRadius,

    detailTitlePrefix: String(cfg.detailTitlePrefix ?? defaultConfig.detailTitlePrefix),
    detailTitleHeight: Number.isFinite(Number(cfg.detailTitleHeight)) ? Number(cfg.detailTitleHeight) : defaultConfig.detailTitleHeight,
    detailTitlePaddingBottom: Number.isFinite(Number(cfg.detailTitlePaddingBottom)) ? Number(cfg.detailTitlePaddingBottom) : defaultConfig.detailTitlePaddingBottom,
    detailTitlePaddingLeft: Number.isFinite(Number(cfg.detailTitlePaddingLeft)) ? Number(cfg.detailTitlePaddingLeft) : defaultConfig.detailTitlePaddingLeft,
    detailTitleFontSize: Number.isFinite(Number(cfg.detailTitleFontSize)) ? Number(cfg.detailTitleFontSize) : defaultConfig.detailTitleFontSize,
    detailTitleFontWeight: Number.isFinite(Number(cfg.detailTitleFontWeight)) ? Number(cfg.detailTitleFontWeight) : defaultConfig.detailTitleFontWeight,
    detailTitleColor: String(cfg.detailTitleColor ?? defaultConfig.detailTitleColor),
    detailTitleBg: String((cfg as any).detailTitleBg ?? 'transparent'),

    btnBorderRadius: Number.isFinite(Number((cfg as any).btnBorderRadius)) ? Number((cfg as any).btnBorderRadius) : 8,
    btnFontSize: Number.isFinite(Number((cfg as any).btnFontSize)) ? Number((cfg as any).btnFontSize) : 13,
    btnFontWeight: Number.isFinite(Number((cfg as any).btnFontWeight)) ? Number((cfg as any).btnFontWeight) : 600,
    btnPaddingX: Number.isFinite(Number((cfg as any).btnPaddingX)) ? Number((cfg as any).btnPaddingX) : 16,
    btnPaddingY: Number.isFinite(Number((cfg as any).btnPaddingY)) ? Number((cfg as any).btnPaddingY) : 8
  }

  // --- Editing IT config
  const editConfig = {
    show: cfg.showEditButtons !== false,
    overlayColor: normalizeHexColor(cfg.editOverlayColor, '#7c3aed'),
    pageColor: normalizeHexColor(cfg.editPageColor, '#0d3b66'),
    pageId: String(cfg.editPageId || 'page_45'),
    ammPageId: String((cfg as any).editAmmPageId || 'page_48')
  }


  // Datasource risolta dinamicamente dal widget Elenco: una sola vista effettiva per sessione.
  // Nessun DataSourceComponent / multi-view dichiarata qui.
  // Campi minimi necessari per:
  // - gating dei pulsanti (presa/stato/esito per ruolo)
  // - computeNodoAttivo (serve vedere quali nodi hanno già dati)
  // - assegnazione IT (it_assegnato_*)
  const watchFields = [
    'origine_pratica',
    'it_assegnato_username', 'it_assegnato_nome', 'dt_assegnazione_it', 'it_assegnato_da',

    'presa_in_carico_TR', 'dt_presa_in_carico_TR',
    'stato_TR', 'dt_stato_TR',
    'esito_TR', 'dt_esito_TR',
    'note_TR',

    'dt_presa_in_carico_IT',
    'stato_IT', 'dt_stato_IT',
    'note_IT',

    'GII_arch',

    'dt_presa_in_carico_CS',
    'stato_CS', 'dt_stato_CS',
    'note_CS',

    'dt_presa_in_carico_RIT',
    'stato_RIT', 'dt_stato_RIT',
    'note_RIT',

    'dt_presa_in_carico_DT',
    'stato_DT', 'dt_stato_DT',
    'esito_DT', 'dt_esito_DT',
    'note_DT',

    'determinazione_stato', 'determinazione_numero', 'determinazione_data',
    'determinazione_trasmessa_firma_il', 'determinazione_trasmessa_firma_da',
    'determinazione_registrata_il', 'determinazione_registrata_da',
    'determinazione_mancata_firma_protocollo', 'determinazione_mancata_firma_data', 'determinazione_mancata_firma_motivo',

    'dt_presa_in_carico_RIA',
    'stato_RIA', 'dt_stato_RIA',
    'esito_RIA', 'dt_esito_RIA',
    'note_RIA',

    'dt_presa_in_carico_IA',
    'stato_IA', 'dt_stato_IA',
    'esito_IA', 'dt_esito_IA',
    'note_IA'
  ]

const queryFields = React.useMemo(() => ['*'], [])

  const [selection, setSelection] = React.useState<RuntimeSelection | null>(() => readRuntimeSelectionForActions())
  React.useEffect(() => {
    const handler = (evt?: any) => {
      const cur = readRuntimeSelection()
      const detail = evt?.detail
      const explicitListSelection = !!detail && detail.oid != null && !!String(detail.layerUrl || '').trim()

      // Se la selezione residua proviene dal salvataggio del cw editing, non è più
      // una selezione valida per il pannello azioni. La riabilitiamo solo dopo un
      // nuovo clic esplicito su una riga dell'elenco, che arriva con detail completo.
      if (!explicitListSelection && isRuntimeSelectionFromEditSave(cur)) {
        clearRuntimeSelection('azioni-edit-save-stale-selection')
        setSelection(null)
        return
      }

      setSelection(cur)
    }
    handler()
    window.addEventListener('gii-selection-changed', handler as any)
    return () => window.removeEventListener('gii-selection-changed', handler as any)
  }, [])

  const [selRefreshNonce, setSelRefreshNonce] = React.useState<number>(0)
  React.useEffect(() => {
    const h = (evt?: any) => {
      const cur = readRuntimeSelection()
      const source = String(evt?.detail?.source || '').trim()
      if (!source && isRuntimeSelectionFromEditSave(cur)) {
        clearRuntimeSelection('azioni-edit-save-stale-selection')
        setSelection(null)
        return
      }

      const detailLayerUrl = String(evt?.detail?.layerUrl || cur?.layerUrl || '').trim()
      invalidateRuntimeProxyCache(detailLayerUrl)
      try { delete runtimeDsProxyPromises[detailLayerUrl] } catch {}
      setSelRefreshNonce(n => n + 1)
    }
    window.addEventListener('gii-force-refresh-selection', h as any)
    return () => window.removeEventListener('gii-force-refresh-selection', h as any)
  }, [])

  const [forcedActive, setForcedActive] = React.useState<{ key: string; state: SelState } | null>(null)
  const [directAccessGate, setDirectAccessGate] = React.useState<DirectPracticeAccessGate>({ status: 'idle' })
  const forcedReqRef = React.useRef(0)
  const forcedContextRef = React.useRef('')

  React.useEffect(() => {
    const req = ++forcedReqRef.current
    const isIaSelection = roleCode === 'IA'

    if (!profileReady) {
      forcedContextRef.current = ''
      setForcedActive(null)
      setDirectAccessGate({ status: 'idle' })
      return
    }

    if (!selection?.layerUrl || selection.oid == null || (supportPreview && !isGiiSupLayerUrl(selection.layerUrl))) {
      forcedContextRef.current = ''
      setForcedActive(null)
      setDirectAccessGate({ status: 'idle' })
      return
    }

    const contextKey = [
      selection.layerUrl,
      selection.oid,
      roleCode,
      isIaSelection ? detectedUserKey : ''
    ].join('|')
    const contextChanged = forcedContextRef.current !== contextKey
    forcedContextRef.current = contextKey

    // Non mantenere visibile la pratica precedente quando cambia selezione o
    // account. Per il IA la pratica resta nascosta durante ogni nuova
    // verifica autorizzativa; per gli altri ruoli un refresh della stessa
    // selezione non provoca lampeggi inutili.
    if (contextChanged || isIaSelection) setForcedActive(null)

    setDirectAccessGate({ status: isIaSelection ? 'checking' : 'idle' })

    ;(async () => {
      try {
        if (isIaSelection && contextChanged) {
          // Il proxy può essere stato creato nella sessione di un altro account.
          // Al cambio di selezione o identità la verifica autorizzativa ricostruisce
          // il proxy nel contesto corrente; i refresh successivi possono riusarlo.
          invalidateRuntimeProxyCache(selection.layerUrl)
          try { delete runtimeDsProxyPromises[selection.layerUrl] } catch {}
        }

        const dsTry = await createRuntimeDsProxyFromLayerUrl(selection.layerUrl, selection.viewName)
        if (req !== forcedReqRef.current) return

        const idFieldName = String(selection.idFieldName || dsTry.getIdField?.() || 'OBJECTID')
        const stateKey = `${selection.layerUrl}:${selection.oid}`
        const cacheEntry = readSelectedFeatureCache(selection.layerUrl, selection.oid)
        const baseData = cacheEntry?.data && typeof cacheEntry.data === 'object' ? cacheEntry.data : null
        const baseOid = baseData ? Number(baseData[idFieldName] ?? baseData.OBJECTID ?? selection.oid) : NaN

        if (!supportPreview && !isIaSelection && baseData && Number.isFinite(baseOid) && baseOid === selection.oid) {
          const quickState: SelState = { ds: dsTry, oid: selection.oid, idFieldName, data: baseData, sig: stateKey }
          setForcedActive({ key: selection.layerUrl, state: quickState })
        }

        const wantsAll = queryFields.includes('*')
        const needsQuery = isIaSelection || !baseData || wantsAll || queryFields.some(f => f && f !== '*' && !Object.prototype.hasOwnProperty.call(baseData, f)) || selRefreshNonce > 0
        if (!needsQuery) return

        const where = `${idFieldName}=${selection.oid}`
        const res: any = await dsTry.query({ where, outFields: queryFields, returnGeometry: true } as any)
        if (req !== forcedReqRef.current) return

        const recs: any[] = res?.records || []
        if (!recs.length) {
          setForcedActive(null)
          setDirectAccessGate({ status: isIaSelection ? 'unavailable' : 'idle' })
          return
        }

        const r0 = recs[0]
        const fetched = r0?.getData?.() || {}

        // La selezione proviene dall'Elenco pratiche, che ha già applicato la visibilità IA.
        // L'assegnazione live decide quindi la disponibilità OPERATIVA, non il diritto di
        // consultare una pratica già visibile. Se non coincide più, la pratica resta
        // caricata ma viene forzata in sola consultazione.
        const iaAssignedLive = !isIaSelection || (supportPreview ? hasIaAssignment(fetched) : isPracticeAssignedToCurrentIa(fetched, detectedUser))

        const cached = readSelectedFeatureCache(selection.layerUrl, selection.oid)
        const freshEdit = cached && cached.source === 'edit' && (Date.now() - Number(cached.ts || 0) < 15000)
        const d0: any = freshEdit
          ? { ...(fetched || {}), ...((cached?.data || {}) as any) }
          : { ...((baseData || {}) as any), ...(fetched || {}) }

        if (isIaSelection) {
          // Le informazioni di assegnazione usate dal pannello restano quelle
          // appena verificate sul servizio, anche quando si recuperano altri
          // campi da una cache recente dell'editing.
          const assignment = getIaAssignment(fetched)
          const assignmentAliases = new Set(['ia_assegnato_username', 'ia_assegnato_nome'])
          Object.keys(d0).forEach(key => {
            if (assignmentAliases.has(String(key).toLowerCase())) delete d0[key]
          })
          d0.ia_assegnato_username = assignment.username
          d0.ia_assegnato_nome = assignment.name
        }

        const oid0 = Number(d0[idFieldName] ?? d0.OBJECTID ?? selection.oid)
        if (!Number.isFinite(oid0) || oid0 !== selection.oid) {
          setForcedActive(null)
          setDirectAccessGate({ status: isIaSelection ? 'unavailable' : 'idle' })
          return
        }

        writeSelectedFeatureCache(selection.layerUrl, selection.oid, idFieldName, d0, 'azioni')
        const st: SelState = { ds: dsTry, oid: selection.oid, idFieldName, data: d0, sig: stateKey }
        setForcedActive({ key: selection.layerUrl, state: st })
        setDirectAccessGate({ status: isIaSelection ? (iaAssignedLive ? 'allowed' : 'consultation') : 'idle' })
      } catch {
        if (req !== forcedReqRef.current) return
        setForcedActive(null)
        setDirectAccessGate({ status: isIaSelection ? 'unavailable' : 'idle' })
      }
    })()
  }, [selection?.layerUrl, selection?.oid, selection?.idFieldName, selection?.viewName, queryFields.join('|'), selRefreshNonce, roleCode, detectedUserKey, profileReady, supportPreview])


  const activeGate = supportPreview && (!selection || !isGiiSupLayerUrl(selection.layerUrl) || !isGiiSupLayerUrl(forcedActive?.key) || forcedActive?.state.oid !== selection.oid) ? null : forcedActive


  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0, boxSizing: 'border-box', padding: Number.isFinite(Number((cfg as any).maskOuterOffset ?? 0)) ? Number((cfg as any).maskOuterOffset) : 0 }}>
      <ActionsPanel
          active={activeGate}
          roleCode={roleCode}
          buttonText={buttonText}
          buttonColors={buttonColors}
          ui={ui}
          editConfig={editConfig}
          nsConfig={{
            detailUrl: String(cfg.nsNotaSpeseDettaglioUrl || ''),
            parametriUrl: String(cfg.nsParametriUrl || ''),
            parametroCode: String(cfg.nsParametroCode || 'SPESE_GENERALI_PERC'),
            attrezzatureParametriUrl: String((cfg as any).attrezzatureParametriUrl || '')
          }}
          sanzioneConfig={{
            parametriSanzioniUrl: String(cfg.parametriSanzioniUrl || ''),
            regolamentoArticoliUrl: String(cfg.regolamentoArticoliUrl || ''),
            regolamentoRaccordiUrl: String(cfg.regolamentoRaccordiUrl || '')
          }}
          accessGate={directAccessGate}
          supportPreview={supportPreview}
        />
    </div>
  )
}

export default function Widget(props: AllWidgetProps<IMConfig>) {
  const readRole = () => { try { const u = (window as any).__giiUserRole; return String(u?.ruoloCod || u?.ruolo_cod || '').trim().toUpperCase() } catch { return '' } }
  const [role, setRole] = React.useState(readRole)
  React.useEffect(() => { const sync = () => setRole(readRole()); sync(); window.addEventListener('gii:userLoaded', sync); return () => window.removeEventListener('gii:userLoaded', sync) }, [])
  if (!role || role === 'MON') return null
  return <OperationalActionsWidget {...props} />
}
