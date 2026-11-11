/* Shared GII alerts utilities.
 *
 * Scopo:
 * - calcolare gli allarmi attivi derivanti dai termini amministrativi;
 * - leggere la tabella GII_ALLARMI_ARCHIVIATI;
 * - filtrare gli allarmi già archiviati dall'utente corrente;
 * - archiviare un singolo allarme.
 *
 * Il modulo non monta UI e non dipende da un widget specifico.
 */

import { ensureAttivitaCorrentiJsonOnlyQueryFormat } from './attivita-correnti-query-format-fix'
import { buildIaAssignmentWhereClause, isPracticeAssignedToCurrentIa } from '../gii-access/ia-assignment'

export type GiiAlertType =
  | 'PAGAMENTO_SCADUTO'
  | 'RICORSO_SCADUTO'
  | 'RICORSO_TARDIVO'
  | 'PAGAMENTO_RIDETERMINATO_SCADUTO'
  | 'PRATICA_DA_DEFINIRE'
  | 'PRATICA_DA_PRENDERE_IN_CARICO'
  | 'PRESA_IN_CARICO_IA'
  | 'PRESA_IN_CARICO_RIA'
  | 'PRESA_IN_CARICO_DA'
  | 'PRESA_IN_CARICO_CS_TEC'
  | 'PRESA_IN_CARICO_CS_AGR'
  | 'PRESA_IN_CARICO_IT_TEC'
  | 'PRESA_IN_CARICO_RIT_TEC'
  | 'PRESA_IN_CARICO_DT_TEC'
  | 'PRESA_IN_CARICO_IT_AGR'
  | 'PRESA_IN_CARICO_RIT_AGR'
  | 'PRESA_IN_CARICO_DT_AGR'
  | 'PRESA_IN_CARICO_CORRENTE'
  | 'ATTIVITA_INFORMATIVA'
  | 'ALTRO'

export type GiiAlertStatus =
  | 'IN_SCADENZA'
  | 'SCADUTO'
  | 'CRITICO'
  | 'INFORMATIVO'

export type GiiAlertSeverity = 'red' | 'orange' | 'blue' | 'gray'

export interface GiiUserProfileForAlerts {
  username: string
  fullName?: string
  role?: string
  roleCod?: string
  areaCod?: string
  settoreCod?: string
  isAdmin?: boolean
}

export interface GiiAlertItem {
  alertKey: string
  tipoAlert: GiiAlertType
  statoAlert: GiiAlertStatus
  severity: GiiAlertSeverity
  title: string
  message: string
  parentGlobalId: string
  parentObjectId: number | null
  reportCode: string
  termineData: number | null
  giorniResidui: number | null
  raw: Record<string, any>
}

export interface GiiArchivedAlertRecord {
  alert_key?: string
  username?: string
  tipo_alert?: string
  stato_alert_snapshot?: string
  parent_globalid?: string
  parent_objectid?: number
  archiviato_il?: number
  archiviato_da?: string
}

export interface GiiAlertQueryOptions {
  practiceLayerUrl: string
  archiveTableUrl: string
  user: GiiUserProfileForAlerts
  warningDays?: number
  now?: number | Date
  where?: string
  pageSize?: number
  includeArchived?: boolean
  signal?: AbortSignal
}

export interface GiiAlertQueryResult {
  alerts: GiiAlertItem[]
  archivedKeys: Set<string>
  counts: {
    total: number
    red: number
    orange: number
    blue: number
    gray: number
    scaduti: number
    inScadenza: number
    critici: number
    informativi: number
  }
}

export interface GiiArchiveAlertOptions {
  archiveTableUrl: string
  alert: GiiAlertItem
  user: GiiUserProfileForAlerts
  now?: number | Date
}

const DAY_MS = 24 * 60 * 60 * 1000

export const GII_ALERT_FIELDS = [
  'objectid',
  'OBJECTID',
  'globalid',
  'GlobalID',
  'numero_rapporto_tecnico',
  'numero_rilevazione',
  'area_cod',
  'settore_cod',
  'n_rapporto',
  'numero_rapporto',
  'codice_rapporto',
  'cod_pratica',
  'rapporto',
  'num_rapporto',
  'origine_pratica',
  'it_assegnato_username',
  'it_assegnato_user',
  'it_assegnato',
  'it_assegnato_nome',
  'it_assegnato_name',
  'created_user',
  'Creator',
  'creator',
  'username',
  'user_name',
  'utente',
  'utente_ins',
  'created_by',
  'submitter',
  'owner',
  'ia_assegnato_username',
  'ia_assegnato_nome',
  'stato_IA',
  'stato_RIA',
  'determinazione_stato',
  'stato_CS',
  'stato_IT',
  'stato_RIT',
  'stato_DT_TEC',
  'stato_DT_AGR',
  'stato_DT',
  'dt_stato_IA',
  'dt_stato_RIA',
  'determinazione_data',
  'dt_stato_CS',
  'dt_stato_IT',
  'dt_stato_RIT',
  'dt_stato_DT_TEC',
  'dt_stato_DT_AGR',
  'tipo_atto_amm',
  'accertamento_numero',
  'accertamento_data',
  'determinazione_numero',
  'determinazione_trasmessa_firma_il',
  'notifica_data',
  'notifica_esito',
  'pagamento_scadenza',
  'pagamento_stato',
  'pagamento_importo_totale',
  'pagamento_importo_incassato',
  'termine_ricorso_data',
  'ricorso_presentato',
  'ricorso_data_presentazione',
  'termine_pagamento_rideterminato_data',
  'cda_importo_rideterminato',
  'definizione_pratica_esito',
  'definizione_pratica_data'
]

export const GII_ARCHIVE_FIELDS = [
  'alert_key',
  'parent_globalid',
  'parent_objectid',
  'tipo_alert',
  'username',
  'archiviato_il',
  'archiviato_da',
  'titolo_snapshot',
  'messaggio_snapshot',
  'termine_data_snapshot',
  'stato_alert_snapshot',
  'creato_il',
  'creato_da'
]

function normalizeKey (value: any): string {
  return String(value ?? '').trim().toLowerCase()
}

function attr (data: Record<string, any>, names: string[]): any {
  if (!data) return null
  const direct = names.find(n => Object.prototype.hasOwnProperty.call(data, n))
  if (direct) return data[direct]
  const map = new Map<string, any>()
  Object.keys(data).forEach(k => map.set(normalizeKey(k), data[k]))
  for (const n of names) {
    const v = map.get(normalizeKey(n))
    if (v !== undefined) return v
  }
  return null
}

function hasValue (value: any): boolean {
  return value !== null && value !== undefined && String(value).trim() !== ''
}

function asNumber (value: any): number {
  if (value === null || value === undefined || value === '') return 0
  const n = Number(String(value).replace(/\./g, '').replace(',', '.'))
  return Number.isFinite(n) ? n : 0
}

function asDateMs (value: any): number | null {
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'number' && Number.isFinite(value)) return value
  const d = value instanceof Date ? value : new Date(value)
  const t = d.getTime()
  return Number.isFinite(t) ? t : null
}

function dayStart (value: number | Date | undefined): number {
  const d = value instanceof Date ? new Date(value) : new Date(value ?? Date.now())
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

function daysUntil (termineMs: number, nowStartMs: number): number {
  const d = new Date(termineMs)
  d.setHours(0, 0, 0, 0)
  return Math.ceil((d.getTime() - nowStartMs) / DAY_MS)
}

function isYes (value: any): boolean {
  const s = String(value ?? '').trim().toUpperCase()
  return ['1', 'SI', 'SÌ', 'YES', 'TRUE', 'Y'].includes(s)
}

function isPaidStatus (value: any): boolean {
  const s = String(value ?? '').trim().toUpperCase()
  if (!s) return false
  return (
    s.includes('PAGATO') ||
    s.includes('SALDATO') ||
    s.includes('INCASSATO') ||
    s === 'P' ||
    s === '2'
  )
}


function isDefinedClosed (value: any): boolean {
  const s = String(value ?? '').trim().toUpperCase()
  return !!s && !['DA_DEFINIRE', 'APERTO', 'IN_CORSO', ''].includes(s)
}

function cleanPracticeNumberText (value: any): string {
  return String(value ?? '')
    .trim()
    .replace(/^rapporto\s+tecnico\s+n\.?\s*/i, '')
    .replace(/^rapporto\s+n\.?\s*/i, '')
    .replace(/^rapporto\s*/i, '')
    .replace(/^rilevazione\s+n\.?\s*/i, '')
    .replace(/^rilevazione\s*/i, '')
    .trim()
}

function normalizePracticeSectorCode (value: any): string {
  const s = String(value ?? '').trim().toUpperCase()
  if (!s) return ''
  const mDist = s.match(/^D\s*([1-7])$/)
  if (mDist) return `D${mDist[1]}`
  if (s === 'DS' || s === 'CR' || s === 'GI') return s
  return s
}

function practiceSectorForMessage (data: Record<string, any>): string {
  return normalizePracticeSectorCode(attr(data, [
    'settore_cod',
    'settore',
    'destinatario_settore',
    'settore_destinatario'
  ]))
}

function practicePrefixForMessage (data: Record<string, any>, rawCode?: any): 'TR' | 'IT' {
  const raw = String(rawCode ?? '').trim().toUpperCase()
  if (/(^|[-_\s])IT([-_\s]|$)/.test(raw) || /^IT[-_\s]/.test(raw)) return 'IT'
  if (/(^|[-_\s])TR([-_\s]|$)/.test(raw) || /^TR[-_\s]/.test(raw)) return 'TR'
  const op = String(attr(data, ['origine_pratica']) ?? '').trim().toUpperCase()
  return (op === '2' || op === 'IT') ? 'IT' : 'TR'
}

function officialReportNumberForMessage (data: Record<string, any>): string {
  const candidates = [
    attr(data, ['numero_rapporto_tecnico']),
    attr(data, ['n_rapporto']),
    attr(data, ['numero_rapporto']),
    attr(data, ['codice_rapporto']),
    attr(data, ['rapporto']),
    attr(data, ['num_rapporto'])
  ]
  for (const candidate of candidates) {
    const text = cleanPracticeNumberText(candidate)
    if (!text || /^[-–—]+$/.test(text)) continue
    // I numeri provvisori di rilevazione non sono numeri ufficiali di rapporto.
    if (/^RILEVAZIONE\b/i.test(String(candidate ?? '').trim())) continue
    if (/^(TR|IT)[-_\s]*\d+/i.test(text)) continue
    if (/^\d+[-_\s]*(TR|IT)\b/i.test(text)) continue
    if (/^R[-_\s]*\d+/i.test(text) || /^\d+\s*\/\s*\d{4}$/.test(text)) return text.replace(/\s+/g, '')
  }
  return ''
}

function rilevazioneNumberForMessage (data: Record<string, any>, oid: number | null): string {
  const rawCandidate = cleanPracticeNumberText(
    attr(data, ['numero_rilevazione']) ||
    attr(data, ['cod_pratica']) ||
    attr(data, ['numero_rapporto']) ||
    attr(data, ['n_rapporto']) ||
    ''
  )
  const raw = rawCandidate.toUpperCase().replace(/_/g, '-').replace(/\s+/g, '-')
  const settore = practiceSectorForMessage(data)

  let oidPart = oid != null && Number.isFinite(Number(oid)) ? String(Number(oid)) : ''
  let prefix = practicePrefixForMessage(data, raw)
  let sectorPart = settore

  let m = raw.match(/^(TR|IT)-?(\d+)(?:-([A-Z0-9]+))?$/i)
  if (m) {
    prefix = m[1].toUpperCase() as 'TR' | 'IT'
    oidPart = m[2]
    if (!sectorPart && m[3]) sectorPart = normalizePracticeSectorCode(m[3])
  } else {
    m = raw.match(/^(\d+)-?(TR|IT)(?:-([A-Z0-9]+))?$/i)
    if (m) {
      oidPart = m[1]
      prefix = m[2].toUpperCase() as 'TR' | 'IT'
      if (!sectorPart && m[3]) sectorPart = normalizePracticeSectorCode(m[3])
    } else if (/^\d+$/.test(raw)) {
      oidPart = raw
    }
  }

  const base = oidPart || rawCandidate || '—'
  if (base === '—') return base
  // Numero di rilevazione: solo l’OID (es. 81). L’origine TR/IT non fa parte del numero.
  return base
}

function practiceDescriptionForMessage (data: Record<string, any>, oid: number | null): string {
  const reportNumber = officialReportNumberForMessage(data)
  if (reportNumber) return `Rapporto tecnico n. ${reportNumber}`
  return `Rilevazione n. ${rilevazioneNumberForMessage(data, oid)}`
}

function getReportCode (data: Record<string, any>, oid: number | null): string {
  return practiceDescriptionForMessage(data, oid)
}


function getParentObjectId (data: Record<string, any>): number | null {
  const v = attr(data, ['objectid', 'OBJECTID'])
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

function getParentGlobalId (data: Record<string, any>): string {
  return String(attr(data, ['globalid', 'GlobalID']) || '').trim()
}

function makeKeyDatePart (dateMs: number | null): string {
  if (dateMs == null) return 'NO_DATE'
  const d = new Date(dateMs)
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function isGiiTakeChargeAlert (alertOrType: GiiAlertItem | GiiAlertType | string | null | undefined): boolean {
  const tipo = typeof alertOrType === 'object'
    ? String((alertOrType as GiiAlertItem)?.tipoAlert || '')
    : String(alertOrType || '')
  return tipo.toUpperCase().startsWith('PRESA_IN_CARICO_')
}

export function buildGiiAlertKey (parentGlobalId: string, tipoAlert: GiiAlertType, termineMs: number | null): string {
  return `${String(parentGlobalId || '').trim()}|${tipoAlert}|${makeKeyDatePart(termineMs)}`
}

function statusForTerm (termineMs: number, nowStartMs: number, warningDays: number): { status: GiiAlertStatus, severity: GiiAlertSeverity, giorniResidui: number } | null {
  const giorniResidui = daysUntil(termineMs, nowStartMs)
  if (giorniResidui < 0) return { status: 'SCADUTO', severity: 'red', giorniResidui }
  if (giorniResidui <= warningDays) return { status: 'IN_SCADENZA', severity: 'orange', giorniResidui }
  return null
}

function makeAlert (args: {
  data: Record<string, any>
  tipoAlert: GiiAlertType
  statoAlert: GiiAlertStatus
  severity: GiiAlertSeverity
  title: string
  message: string
  termineMs: number | null
  giorniResidui: number | null
}): GiiAlertItem | null {
  const parentGlobalId = getParentGlobalId(args.data)
  if (!parentGlobalId) return null
  const parentObjectId = getParentObjectId(args.data)
  const reportCode = getReportCode(args.data, parentObjectId)
  return {
    alertKey: buildGiiAlertKey(parentGlobalId, args.tipoAlert, args.termineMs),
    tipoAlert: args.tipoAlert,
    statoAlert: args.statoAlert,
    severity: args.severity,
    title: args.title,
    message: args.message,
    parentGlobalId,
    parentObjectId,
    reportCode,
    termineData: args.termineMs,
    giorniResidui: args.giorniResidui,
    raw: args.data
  }
}

function isPaymentCompleted (data: Record<string, any>, expectedAmount: number): boolean {
  const status = attr(data, ['pagamento_stato'])
  if (isPaidStatus(status)) return true
  if (expectedAmount <= 0) return false
  const paid = asNumber(attr(data, ['pagamento_importo_incassato']))
  return paid >= expectedAmount
}

function isAttoDefinitivoForAlerts (data: Record<string, any>): boolean {
  const tipoAtto = normalizeAlertCode(attr(data, ['tipo_atto_amm']))
  const prevedeAtto = tipoAtto === 'VERBALE' || tipoAtto === 'VERBALE_RISARCIMENTO'
  const determinazioneAdottata = normalizeAlertCode(attr(data, ['determinazione_stato'])) === 'ADOTTATA' || (hasValue(attr(data, ['determinazione_numero'])) && hasValue(attr(data, ['determinazione_data'])))
  if (prevedeAtto) {
    return hasValue(attr(data, ['accertamento_numero'])) && hasValue(attr(data, ['accertamento_data']))
  }
  return determinazioneAdottata
}

function isAttoNotificatoForAlerts (data: Record<string, any>): boolean {
  const esito = normalizeAlertCode(attr(data, ['notifica_esito']))
  return (esito === 'NOTIFICATA' || esito === 'COMPIUTA_GIACENZA') && hasValue(attr(data, ['notifica_data']))
}

function normalizeAlertCode (value: any): string {
  return String(value ?? '').trim().toUpperCase().replace(/[\s-]+/g, '_')
}

const LOG_TABLE_URL = 'https://services2.arcgis.com/vH5RykSdaAwiEGOJ/arcgis/rest/services/GII_LOG_EVENTI_CICLI/FeatureServer/0'

type LogHistoryItem = {
  evento: string
  ruolo: string
  ruoloDest: string
}

type LogEntry = {
  utente: string
  ruolo: string
  area: string
  settore: string
  evento: string
  dt: number | null
  ruoloDest: string
  utenteDest: string
  history?: LogHistoryItem[]
}

const ALLOWED_OGGETTI = new Set([
  'NUOVA RILEVAZIONE',
  'ASSEGNAZIONE ISTRUTTORIA',
  'TRASMISSIONE ISTRUTTORIA',
  'RICHIESTA DI INTEGRAZIONE',
  'TRASMISSIONE INTEGRAZIONE',
  'RILEVAZIONE RESPINTA',
  'ISTRUTTORIA TECNICA RESPINTA',
  'ISTRUTTORIA TECNICA APPROVATA',
  'SANZIONE NOTIFICATA'
])

const ALLOWED_LOG_EVENTI = new Set([
  'CREAZIONE',
  'NUOVA_ASSEGNAZIONE',
  'INTEGRAZIONE_TRASMESSA',
  'INTEGRAZIONE_RICHIESTA',
  'ISTRUTTORIA_TRASMESSA',
  'RAPPORTO_APPROVATO',
  'SANZIONE_NOTIFICATA',
  'VERBALE_NOTIFICATO',
  'RESPINTA',
])

function normGid (v: any): string {
  return String(v ?? '').trim().replace(/^\{|\}$/g, '').toLowerCase()
}

function normalizeOggettoLabel (label: any): string {
  const v = String(label || '').trim().toUpperCase().replace(/\s+/g, ' ')
  if (!v) return '—'
  if (v === 'TRASMESSIONE ISTRUTTORIA') return 'TRASMISSIONE ISTRUTTORIA'
  if (v === 'TRASMESSIONE INTEGRAZIONE') return 'TRASMISSIONE INTEGRAZIONE'
  if (ALLOWED_OGGETTI.has(v)) return v
  return '—'
}

function isOggettoLogEvent (evento: any): boolean {
  const e = String(evento || '').trim().toUpperCase()
  return ALLOWED_LOG_EVENTI.has(e)
}

function normalizeLogRole (role: any): string {
  const r = String(role || '').trim().toUpperCase().replace(/[\s-]+/g, '_')
  if (r === 'RIA' || r === 'IA') return r
  if (r === 'DA_AMM') return 'DA'
  if (r.startsWith('DT')) return 'DT'
  if (r.startsWith('RIT')) return 'RIT'
  if (r.startsWith('CS')) return 'CS'
  if (r.startsWith('IT')) return 'IT'
  if (r.startsWith('TR')) return 'TR'
  if (r.startsWith('DA')) return 'DA'
  return r
}

function formatCausale (evento: string): string {
  const e = String(evento || '').trim().toUpperCase()
  if (!e) return '—'
  if (e === 'CREAZIONE') return 'NUOVA RILEVAZIONE'
  if (e === 'NUOVA_ASSEGNAZIONE') return 'ASSEGNAZIONE ISTRUTTORIA'
  if (e === 'INTEGRAZIONE_TRASMESSA') return 'TRASMISSIONE INTEGRAZIONE'
  if (e === 'INTEGRAZIONE_RICHIESTA') return 'RICHIESTA DI INTEGRAZIONE'
  if (e === 'ISTRUTTORIA_TRASMESSA') return 'TRASMISSIONE ISTRUTTORIA'
  if (e === 'RAPPORTO_APPROVATO') return 'ISTRUTTORIA TECNICA APPROVATA'
  if (e === 'SANZIONE_NOTIFICATA' || e === 'VERBALE_NOTIFICATO') return 'SANZIONE NOTIFICATA'
  if (e === 'RESPINTA') return 'ISTRUTTORIA TECNICA RESPINTA'
  return '—'
}

function isTransmissionReturnEvent (evento: any): boolean {
  const e = String(evento || '').trim().toUpperCase()
  return e === 'ISTRUTTORIA_TRASMESSA' ||
    e === 'INTEGRAZIONE_TRASMESSA' ||
    e === 'RAPPORTO_APPROVATO'
}

function transmissionAnswersIntegration (log: LogEntry): boolean {
  const currentEvent = String(log.evento || '').trim().toUpperCase()
  if (!isTransmissionReturnEvent(currentEvent)) return false

  const chronological: LogHistoryItem[] = [
    ...(log.history || []).slice().reverse(),
    { evento: log.evento, ruolo: log.ruolo, ruoloDest: log.ruoloDest }
  ]
  const open: Array<{ requester: string, target: string }> = []

  for (let i = 0; i < chronological.length; i++) {
    const item = chronological[i]
    const event = String(item.evento || '').trim().toUpperCase()
    const sender = normalizeLogRole(item.ruolo)
    const receiver = normalizeLogRole(item.ruoloDest)
    const isCurrent = i === chronological.length - 1

    if (event === 'INTEGRAZIONE_RICHIESTA') {
      if (sender && receiver) open.push({ requester: sender, target: receiver })
      continue
    }

    if (!isTransmissionReturnEvent(event)) continue

    const isIntegrationReturn = open.length > 0
    if (isCurrent) return isIntegrationReturn

    if (isIntegrationReturn && receiver) {
      const closeIndex = open.map(req => req.requester).lastIndexOf(receiver)
      if (closeIndex >= 0) open.splice(closeIndex)
    }
  }

  return false
}

function readAlertRoleNumber (d: any, role: string, kind: 'stato' | 'esito'): number | null {
  const v = attr(d, [`${kind}_${role}`])
  if (v === null || v === undefined || v === '') return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

function formatCausaleForLog (log: LogEntry | null, d: any): string {
  if (!log) return '—'
  const evento = String(log.evento || '').trim().toUpperCase()
  let label = ''
  if (evento === 'RESPINTA') {
    const ruolo = normalizeLogRole(log.ruolo)
    if (ruolo === 'DT') label = 'ISTRUTTORIA TECNICA RESPINTA'
    else if (ruolo === 'CS') {
      const itAssigned = String(
        attr(d, ['it_assegnato_username']) ??
        attr(d, ['it_assegnato_user']) ??
        attr(d, ['it_assegnato']) ??
        ''
      ).trim()
      const itStato = readAlertRoleNumber(d, 'IT', 'stato')
      label = (itAssigned || itStato !== null) ? 'ISTRUTTORIA TECNICA RESPINTA' : 'RILEVAZIONE RESPINTA'
    } else {
      label = 'ISTRUTTORIA TECNICA RESPINTA'
    }
  } else if (evento === 'ISTRUTTORIA_TRASMESSA' && transmissionAnswersIntegration(log)) {
    label = 'TRASMISSIONE INTEGRAZIONE'
  } else {
    label = formatCausale(evento)
  }
  return normalizeOggettoLabel(label)
}

function baseWorkflowRoleForAlert (roleAreaKey: string): string {
  if (roleAreaKey === 'IA' || roleAreaKey === 'RIA' || roleAreaKey === 'DA') return roleAreaKey
  if (roleAreaKey.endsWith('_TEC') || roleAreaKey.endsWith('_AGR')) return roleAreaKey.replace(/_(TEC|AGR)$/i, '')
  return roleAreaKey
}

function takeChargeTitleForMessage (label: string, row: Record<string, any>): string {
  // Nessuna ricostruzione semantica da eventi/stati legacy: per le attività
  // correnti il titolo salvato in GII_ATTIVITA_CORRENTI è la fonte autorevole.
  // Il primo ingresso Survey/TR → CS viene riconosciuto separatamente dall'header.
  return String(attr(row, ['titolo']) || '').trim() || 'Attività da prendere in carico'
}

function takeChargeTextFromElencoLogic (
  roleAreaKey: string,
  log: LogEntry | null | undefined,
  data: Record<string, any>,
  reportCode: string
): { title: string, message: string } {
  const label = formatCausaleForLog(log || null, data)
  const eventCode = String(log?.evento || '').trim().toUpperCase()
  const parentObjectId = getParentObjectId(data)
  return {
    // I nuovi log hanno codici evento univoci: usarli direttamente evita che
    // il fallback ricada nelle vecchie etichette generiche/legacy.
    title: takeChargeTitleForMessage(eventCode || label, data),
    message: practiceDescriptionForMessage(data, parentObjectId)
  }
}


function latestLogTargetsRole (log: LogEntry | null | undefined, roleAreaKey: string): boolean {
  if (!log) return false
  const dest = normalizeLogRole(log.ruoloDest)
  const role = baseWorkflowRoleForAlert(roleAreaKey)
  return !!dest && !!role && dest === role
}

function roleAreaKeyForAlerts (data: Record<string, any>, options?: { user?: GiiUserProfileForAlerts }): string {
  const role = normalizeAlertCode(options?.user?.role || options?.user?.roleCod || (options?.user as any)?.profiloCod || (options?.user as any)?.ruoloCod)
  const area = normalizeAlertCode(options?.user?.areaCod || (options?.user as any)?.area)
  if (role === 'ADMIN') return 'ADMIN'
  if (role === 'DA') return 'DA'
  if (role === 'IA' || role === 'RIA') return role
  if (role === 'CS' && area === 'TEC') return 'CS_TEC'
  if (role === 'IT' && area === 'TEC') return 'IT_TEC'
  if (role === 'RIT' && area === 'TEC') return 'RIT_TEC'
  if (role === 'DT' && area === 'TEC') return 'DT_TEC'
  if (role === 'CS' && area === 'AGR') return 'CS_AGR'
  if (role === 'IT' && area === 'AGR') return 'IT_AGR'
  if (role === 'RIT' && area === 'AGR') return 'RIT_AGR'
  if (role === 'DT' && area === 'AGR') return 'DT_AGR'
  if (role.endsWith('_TEC') || role.endsWith('_AGR')) return role
  return role
}

function isTakeChargeState (value: any): boolean {
  const s = normalizeAlertCode(value)
  if (!s) return false
  if (s === '1') return true
  return s.includes('DA_PRENDERE_IN_CARICO') || s.includes('DA_PRENDERE') || s.includes('PRESA_DA_FARE')
}

function isBozzaDeterminazioneTrasmessaRiaForAlerts (data: Record<string, any>): boolean {
  const stato = normalizeAlertCode(attr(data, ['determinazione_stato', 'DETERMINAZIONE_STATO']))
  if (stato === 'TRASMESSA_RIA' || stato === 'BOZZA_TRASMESSA_RIA') return true

  // Fallback per viste/allarmi che non espongono determinazione_stato: dopo la
  // trasmissione della bozza il nodo RIA è aperto con stato 1/2 e il nodo IA
  // è chiuso con esito conforme. Il solo visto IA imposta invece RIA a 4/null
  // e non deve generare attività operativa.
  const statoRia = normalizeAlertCode(attr(data, ['stato_RIA', 'STATO_RIA']))
  const statoIa = normalizeAlertCode(attr(data, ['stato_IA', 'STATO_IA']))
  const esitoIa = normalizeAlertCode(attr(data, ['esito_IA', 'ESITO_IA']))
  const riaOpen = statoRia === '1' || statoRia === '2'
  const iaClosedConforme = (statoIa === '4' || statoIa === 'APPROVATA' || statoIa === 'TRASMESSO') && (esitoIa === '2' || esitoIa === 'APPROVATA' || esitoIa === 'CONFORME')
  return riaOpen && iaClosedConforme
}

function isVistoIaOnlyBeforeBozzaForAlerts (data: Record<string, any>): boolean {
  const esitoIa = normalizeAlertCode(attr(data, ['esito_IA', 'ESITO_IA']))
  if (esitoIa !== '2' && esitoIa !== 'APPROVATA' && esitoIa !== 'CONFORME') return false
  return !isBozzaDeterminazioneTrasmessaRiaForAlerts(data)
}

function isStaleIaAttestationCurrentActivity (row: Record<string, any>): boolean {
  const tipo = normalizeAlertCode(attr(row, ['tipo_attivita']))
  const dest = normalizeAlertCode(attr(row, ['destinatario_ruolo']))
  const subtipo = normalizeAlertCode(attr(row, ['sottotipo_attivita']))
  const origine = normalizeAlertCode(attr(row, ['origine_evento']))
  const titolo = normalizeAlertCode(attr(row, ['titolo']))
  return tipo === 'PRESA_IN_CARICO' &&
    dest === 'RIA' &&
    (subtipo === 'ATTESTAZIONE_CONFORMITA_IA' || origine === 'ATTESTAZIONE_CONFORMITA' || titolo.includes('ATTESTAZIONE_DI_CONFORMITA'))
}

function takeChargeConfigForRole (roleAreaKey: string): { tipo: GiiAlertType, fieldNames: string[], title: string } | null {
  switch (roleAreaKey) {
    case 'IA': return { tipo: 'PRESA_IN_CARICO_IA', fieldNames: ['stato_IA'], title: 'Pratica da prendere in carico' }
    case 'RIA': return { tipo: 'PRESA_IN_CARICO_RIA', fieldNames: ['stato_RIA'], title: 'Pratica da prendere in carico' }

    case 'CS_TEC': return { tipo: 'PRESA_IN_CARICO_CS_TEC', fieldNames: ['stato_CS'], title: 'Rapporto da prendere in carico' }
    case 'CS_AGR': return { tipo: 'PRESA_IN_CARICO_CS_AGR', fieldNames: ['stato_CS'], title: 'Rapporto da prendere in carico' }
    case 'IT_TEC': return { tipo: 'PRESA_IN_CARICO_IT_TEC', fieldNames: ['stato_IT'], title: 'Rapporto da prendere in carico' }
    case 'RIT_TEC': return { tipo: 'PRESA_IN_CARICO_RIT_TEC', fieldNames: ['stato_RIT'], title: 'Rapporto da prendere in carico' }
    case 'DT_TEC': return { tipo: 'PRESA_IN_CARICO_DT_TEC', fieldNames: ['stato_DT_TEC', 'stato_DT'], title: 'Rapporto da prendere in carico' }

    case 'IT_AGR': return { tipo: 'PRESA_IN_CARICO_IT_AGR', fieldNames: ['stato_IT'], title: 'Rapporto da prendere in carico' }
    case 'RIT_AGR': return { tipo: 'PRESA_IN_CARICO_RIT_AGR', fieldNames: ['stato_RIT'], title: 'Rapporto da prendere in carico' }
    case 'DT_AGR': return { tipo: 'PRESA_IN_CARICO_DT_AGR', fieldNames: ['stato_DT_AGR', 'stato_DT'], title: 'Rapporto da prendere in carico' }

    default: return null
  }
}

function computeTakeChargeAlert (data: Record<string, any>, options?: { user?: GiiUserProfileForAlerts, log?: LogEntry | null }): GiiAlertItem | null {
  const roleAreaKey = roleAreaKeyForAlerts(data, options)
  const cfg = takeChargeConfigForRole(roleAreaKey)
  if (!cfg) return null

  if (roleAreaKey === 'RIA' && isVistoIaOnlyBeforeBozzaForAlerts(data)) return null

  const state = attr(data, cfg.fieldNames)
  const hasExplicitState = state !== null && state !== undefined && String(state).trim() !== ''
  const logTargetsCurrentRole = latestLogTargetsRole(options?.log, roleAreaKey)

  // Coerente con gii-elenco: se il campo stato dice "da prendere in carico" lo mostriamo;
  // se il campo non è disponibile nella vista ma l'ultimo log utile è destinato al ruolo corrente,
  // lo trattiamo comunque come attività da prendere in carico.
  if (!isTakeChargeState(state) && !(logTargetsCurrentRole && !hasExplicitState)) return null

  const parentObjectId = getParentObjectId(data)
  const reportCode = getReportCode(data, parentObjectId)
  const display = takeChargeTextFromElencoLogic(roleAreaKey, options?.log || null, data, reportCode)

  return makeAlert({
    data,
    tipoAlert: cfg.tipo,
    statoAlert: 'INFORMATIVO',
    severity: 'blue',
    title: display.title || cfg.title,
    message: display.message,
    termineMs: null,
    giorniResidui: null
  })
}

export function computeGiiAlertsFromPractice (data: Record<string, any>, options?: { now?: number | Date, warningDays?: number, user?: GiiUserProfileForAlerts, log?: LogEntry | null }): GiiAlertItem[] {
  const nowStartMs = dayStart(options?.now)
  const warningDays = Number.isFinite(Number(options?.warningDays)) ? Number(options?.warningDays) : 5
  const alerts: GiiAlertItem[] = []

  const roleAreaKeyForGate = roleAreaKeyForAlerts(data, options)
  if (!practiceMatchesAlertUserScope(data, options?.user)) return alerts
  if (roleAreaKeyForGate === 'IA' && !isPracticeAssignedToCurrentIa(data, options?.user)) return alerts

  const takeChargeAlert = computeTakeChargeAlert(data, { user: options?.user, log: options?.log || null })
  if (takeChargeAlert) alerts.push(takeChargeAlert)

  if (!isAttoDefinitivoForAlerts(data) || !isAttoNotificatoForAlerts(data)) return alerts
  const parentObjectId = getParentObjectId(data)
  const reportCode = getReportCode(data, parentObjectId)

  const totalDue = asNumber(attr(data, ['pagamento_importo_totale']))
  const paymentTermMs = asDateMs(attr(data, ['pagamento_scadenza']))
  if (paymentTermMs != null && totalDue > 0 && !isPaymentCompleted(data, totalDue)) {
    const state = statusForTerm(paymentTermMs, nowStartMs, warningDays)
    if (state) {
      const title = state.status === 'SCADUTO'
        ? 'Pagamento scaduto'
        : 'Pagamento in scadenza'
      const message = state.status === 'SCADUTO'
        ? `Il termine di pagamento del ${reportCode} è decorso senza che risulti registrato il pagamento integrale.`
        : `Il termine di pagamento del ${reportCode} scade tra ${state.giorniResidui} giorni.`
      const a = makeAlert({
        data,
        tipoAlert: 'PAGAMENTO_SCADUTO',
        statoAlert: state.status,
        severity: state.severity,
        title,
        message,
        termineMs: paymentTermMs,
        giorniResidui: state.giorniResidui
      })
      if (a) alerts.push(a)
    }
  }

  const ricorsoTermMs = asDateMs(attr(data, ['termine_ricorso_data']))
  const ricorsoPresentato = isYes(attr(data, ['ricorso_presentato']))
  const ricorsoDataMs = asDateMs(attr(data, ['ricorso_data_presentazione']))
  if (ricorsoTermMs != null && ricorsoPresentato && ricorsoDataMs != null && dayStart(ricorsoDataMs) > dayStart(ricorsoTermMs)) {
    const a = makeAlert({
      data,
      tipoAlert: 'RICORSO_TARDIVO',
      statoAlert: 'CRITICO',
      severity: 'red',
      title: 'Ricorso presentato oltre il termine',
      message: `Il ricorso relativo al ${reportCode} risulta presentato oltre il termine indicato.`,
      termineMs: ricorsoTermMs,
      giorniResidui: daysUntil(ricorsoTermMs, nowStartMs)
    })
    if (a) alerts.push(a)
  } else if (ricorsoTermMs != null && !ricorsoPresentato) {
    const state = statusForTerm(ricorsoTermMs, nowStartMs, warningDays)
    if (state) {
      const title = state.status === 'SCADUTO'
        ? 'Termine ricorso scaduto'
        : 'Termine ricorso in scadenza'
      const message = state.status === 'SCADUTO'
        ? `Il termine per la presentazione del ricorso relativo al ${reportCode} è decorso senza ricorso registrato.`
        : `Il termine per la presentazione del ricorso relativo al ${reportCode} scade tra ${state.giorniResidui} giorni.`
      const a = makeAlert({
        data,
        tipoAlert: 'RICORSO_SCADUTO',
        statoAlert: state.status,
        severity: state.severity,
        title,
        message,
        termineMs: ricorsoTermMs,
        giorniResidui: state.giorniResidui
      })
      if (a) alerts.push(a)
    }
  }

  const ridetTermMs = asDateMs(attr(data, ['termine_pagamento_rideterminato_data']))
  const ridetAmount = asNumber(attr(data, ['cda_importo_rideterminato']))
  if (ridetTermMs != null && ridetAmount > 0 && !isPaymentCompleted(data, ridetAmount)) {
    const state = statusForTerm(ridetTermMs, nowStartMs, warningDays)
    if (state) {
      const title = state.status === 'SCADUTO'
        ? 'Pagamento rideterminato scaduto'
        : 'Pagamento rideterminato in scadenza'
      const message = state.status === 'SCADUTO'
        ? `Il termine per il pagamento rideterminato del ${reportCode} è decorso senza che risulti registrato il pagamento integrale.`
        : `Il termine per il pagamento rideterminato del ${reportCode} scade tra ${state.giorniResidui} giorni.`
      const a = makeAlert({
        data,
        tipoAlert: 'PAGAMENTO_RIDETERMINATO_SCADUTO',
        statoAlert: state.status,
        severity: state.severity,
        title,
        message,
        termineMs: ridetTermMs,
        giorniResidui: state.giorniResidui
      })
      if (a) alerts.push(a)
    }
  }

  const definitionDate = asDateMs(attr(data, ['definizione_pratica_data']))
  const definitionOutcome = attr(data, ['definizione_pratica_esito'])
  const hasAnyClosedPostNotificationTerm =
    (paymentTermMs != null && daysUntil(paymentTermMs, nowStartMs) < 0) ||
    (ricorsoTermMs != null && daysUntil(ricorsoTermMs, nowStartMs) < 0) ||
    (ridetTermMs != null && daysUntil(ridetTermMs, nowStartMs) < 0)

  if (hasAnyClosedPostNotificationTerm && definitionDate == null && !isDefinedClosed(definitionOutcome)) {
    const a = makeAlert({
      data,
      tipoAlert: 'PRATICA_DA_DEFINIRE',
      statoAlert: 'INFORMATIVO',
      severity: 'blue',
      title: 'Pratica da definire',
      message: `Il ${reportCode} presenta termini post-notifica decorsi e non risulta ancora definito.`,
      termineMs: null,
      giorniResidui: null
    })
    if (a) alerts.push(a)
  }

  return alerts
}

export function computeGiiAlertsFromPractices (rows: Array<Record<string, any>>, options?: { now?: number | Date, warningDays?: number, user?: GiiUserProfileForAlerts, logMap?: Map<string, LogEntry> }): GiiAlertItem[] {
  return (rows || []).flatMap(row => {
    const gid = normGid(getParentGlobalId(row))
    const log = gid ? options?.logMap?.get(gid) || null : null
    return computeGiiAlertsFromPractice(row, { now: options?.now, warningDays: options?.warningDays, user: options?.user, log })
  })
}

export function filterArchivedGiiAlerts (alerts: GiiAlertItem[], archivedKeys: Set<string>, includeArchived?: boolean): GiiAlertItem[] {
  if (includeArchived) return alerts

  // Le attività operative di presa in carico non sono archiviabili:
  // devono persistere finché lo stato della pratica resta "da prendere in carico"
  // e sparire solo dopo l'effettiva presa in carico.
  return (alerts || []).filter(a => isGiiTakeChargeAlert(a) || !archivedKeys.has(a.alertKey))
}

export function summarizeGiiAlerts (alerts: GiiAlertItem[]): GiiAlertQueryResult['counts'] {
  const list = alerts || []
  return {
    total: list.length,
    red: list.filter(a => a.severity === 'red').length,
    orange: list.filter(a => a.severity === 'orange').length,
    blue: list.filter(a => a.severity === 'blue').length,
    gray: list.filter(a => a.severity === 'gray').length,
    scaduti: list.filter(a => a.statoAlert === 'SCADUTO').length,
    inScadenza: list.filter(a => a.statoAlert === 'IN_SCADENZA').length,
    critici: list.filter(a => a.statoAlert === 'CRITICO').length,
    informativi: list.filter(a => a.statoAlert === 'INFORMATIVO').length
  }
}

function escapeSqlString (value: string): string {
  return String(value || '').replace(/'/g, "''")
}

async function loadEsriModule<T = any> (path: string): Promise<T> {
  const req = (window as any)?.require
  if (!req) throw new Error('ArcGIS AMD loader non disponibile.')
  return await new Promise<T>((resolve, reject) => {
    try {
      req([path], (m: T) => resolve(m), (e: any) => reject(e))
    } catch (e) {
      reject(e)
    }
  })
}

function normalizeLayerUrlForAlerts (url: string): string {
  let s = String(url || '').trim().replace(/[?#].*$/, '').replace(/\/+$/, '')
  if (/\/(FeatureServer|MapServer)$/i.test(s)) s = `${s}/0`
  return s
}

function isGiiAbortError (error: any): boolean {
  return String(error?.name || '').toLowerCase() === 'aborterror' ||
    String(error?.message || '').toLowerCase().includes('abort')
}

function throwIfGiiAborted (signal?: AbortSignal): void {
  if (!signal?.aborted) return
  const error = new Error('Operazione annullata.')
  ;(error as any).name = 'AbortError'
  throw error
}

async function makeFeatureLayer (url: string, signal?: AbortSignal): Promise<any> {
  const normalizedUrl = normalizeLayerUrlForAlerts(url)
  if (!normalizedUrl) throw new Error('URL layer/tabella non configurato.')
  throwIfGiiAborted(signal)
  const FeatureLayer = await loadEsriModule<any>('esri/layers/FeatureLayer')
  throwIfGiiAborted(signal)
  const layer = new FeatureLayer({ url: normalizedUrl })

  if (typeof layer.load === 'function') {
    await layer.load(signal ? { signal } : undefined)
  }
  throwIfGiiAborted(signal)
  return layer
}

/**
 * Query REST diretta in JSON per le tabelle/viste leggere degli allarmi.
 *
 * Durante il cambio della resource session ExB 1.19 / JS API 4.34 puo' tentare
 * di inizializzare un FeatureLayer mentre il registro delle credenziali e' in
 * assestamento. Sulle viste delle ATTIVITA_CORRENTI questo puo' produrre
 * internamente `_sanitizeUrl(null)` e quindi `toLowerCase` su null, pur con un
 * URL applicativo corretto. Per le sole letture tabellari non serve costruire
 * un FeatureLayer: interroghiamo direttamente l'endpoint /query tramite
 * esri/request, forzando f=json e lasciando a ExB la gestione del token.
 */
async function queryAllRowsRest (
  layerUrl: string,
  query: any,
  pageSize: number,
  signal?: AbortSignal
): Promise<Array<Record<string, any>>> {
  const normalizedUrl = normalizeLayerUrlForAlerts(layerUrl)
  if (!normalizedUrl) throw new Error('URL layer/tabella non configurato.')

  throwIfGiiAborted(signal)
  const esriRequest = await loadEsriModule<any>('esri/request')
  throwIfGiiAborted(signal)

  const rows: Array<Record<string, any>> = []
  let start = 0
  const size = Number.isFinite(Number(pageSize)) && Number(pageSize) > 0 ? Number(pageSize) : 1000

  while (true) {
    throwIfGiiAborted(signal)
    const q: any = {
      f: 'json',
      where: '1=1',
      outFields: '*',
      returnGeometry: false,
      ...query,
      resultOffset: start,
      resultRecordCount: size
    }

    if (Array.isArray(q.outFields)) q.outFields = q.outFields.join(',')
    if (Array.isArray(q.orderByFields)) q.orderByFields = q.orderByFields.join(',')

    const response = await esriRequest(`${normalizedUrl}/query`, {
      query: q,
      responseType: 'json',
      ...(signal ? { signal } : {})
    })
    throwIfGiiAborted(signal)

    const features = Array.isArray(response?.data?.features) ? response.data.features : []
    features.forEach((feature: any) => rows.push({ ...(feature?.attributes || {}) }))
    if (features.length < size) break
    start += size
  }

  return rows
}

function alertOutFieldsForLayer (layer: any): string[] {
  const available = new Map<string, string>()
  ;(Array.isArray(layer?.fields) ? layer.fields : []).forEach((f: any) => {
    const name = String(f?.name || '').trim()
    if (name) available.set(name.toLowerCase(), name)
  })
  const out: string[] = []
  GII_ALERT_FIELDS.forEach(name => {
    const real = available.get(String(name).toLowerCase())
    if (real && !out.includes(real)) out.push(real)
  })
  return out.length ? out : ['*']
}

async function queryAllRows (layer: any, query: any, pageSize: number, signal?: AbortSignal): Promise<Array<Record<string, any>>> {
  const rows: Array<Record<string, any>> = []
  let start = 0
  const size = Number.isFinite(Number(pageSize)) && Number(pageSize) > 0 ? Number(pageSize) : 1000

  while (true) {
    throwIfGiiAborted(signal)
    const q = {
      where: '1=1',
      outFields: ['*'],
      returnGeometry: false,
      ...query,
      resultOffset: start,
      resultRecordCount: size
    }
    const res = await layer.queryFeatures(q, signal ? { signal } : undefined)
    throwIfGiiAborted(signal)
    const features = Array.isArray(res?.features) ? res.features : []
    features.forEach((f: any) => rows.push({ ...(f?.attributes || {}) }))
    if (features.length < size) break
    start += size
  }

  return rows
}


async function loadAlertLogMap (rows: Array<Record<string, any>>, signal?: AbortSignal): Promise<Map<string, LogEntry>> {
  const gids = Array.from(new Set((rows || []).map(row => normGid(getParentGlobalId(row))).filter(Boolean)))
  const map = new Map<string, LogEntry>()
  if (!gids.length) return map

  try {
    const layer = await makeFeatureLayer(LOG_TABLE_URL, signal)
    const chunks: string[][] = []
    for (let i = 0; i < gids.length; i += 50) chunks.push(gids.slice(i, i + 50))

    for (const chunk of chunks) {
      const inClause = chunk.map(g => `'${escapeSqlString(g)}'`).join(',')
      const logRows = await queryAllRows(layer, {
        where: `parent_globalid IN (${inClause}) AND stato_record = 'CHIUSO'`,
        outFields: ['parent_globalid', 'utente_operatore', 'ruolo_competente', 'area', 'settore', 'evento_chiusura', 'dt_chiusura', 'ruolo_destinatario', 'utente_destinatario'],
        orderByFields: ['dt_chiusura DESC'],
        returnGeometry: false
      }, 1000, signal)

      for (const a of logRows) {
        const pgid = normGid(a?.parent_globalid)
        const eventoLog = String(a?.evento_chiusura || '')
        if (!pgid || !isOggettoLogEvent(eventoLog)) continue

        const dtRaw = a?.dt_chiusura
        const dtMs = dtRaw ? (typeof dtRaw === 'number' ? dtRaw : Date.parse(String(dtRaw))) : null
        const eventInfo: LogHistoryItem = {
          evento: String(a?.evento_chiusura || ''),
          ruolo: String(a?.ruolo_competente || ''),
          ruoloDest: String(a?.ruolo_destinatario || '')
        }

        if (!map.has(pgid)) {
          map.set(pgid, {
            utente: String(a?.utente_operatore || ''),
            ruolo: eventInfo.ruolo,
            area: String(a?.area || ''),
            settore: String(a?.settore || ''),
            evento: eventInfo.evento,
            dt: (dtMs && Number.isFinite(dtMs)) ? dtMs : null,
            ruoloDest: eventInfo.ruoloDest,
            utenteDest: String(a?.utente_destinatario || ''),
            history: []
          })
        } else {
          const current = map.get(pgid)
          if (current) {
            const history = current.history || []
            if (history.length < 50) history.push(eventInfo)
            current.history = history
          }
        }
      }
    }
  } catch (e) {
    if (isGiiAbortError(e)) throw e
    console.warn('[GII-Alerts] Errore caricamento GII_LOG_EVENTI_CICLI:', e)
  }

  return map
}

// Cache per utente e vista: il polling rapido non deve rileggere la tabella
// degli allarmi archiviati ogni 5 secondi. Le scritture locali invalidano
// subito la cache; le modifiche effettuate da altre sessioni vengono recepite
// alla scadenza del TTL (massimo 2 minuti).
const GII_ARCHIVED_KEYS_TTL_MS = 2 * 60 * 1000
const giiArchivedKeysCache = new Map<string, { expiresAt: number, keys: Set<string> }>()
const giiArchivedKeysVersions = new Map<string, number>()

function archivedKeysCacheKey (archiveTableUrl: string, username: string): string {
  return JSON.stringify([
    normalizeLayerUrlForAlerts(archiveTableUrl).toLowerCase(),
    String(username || '').trim().toLowerCase()
  ])
}

function invalidateArchivedGiiAlertKeys (archiveTableUrl: string, username: string): void {
  const key = archivedKeysCacheKey(archiveTableUrl, username)
  giiArchivedKeysVersions.set(key, (giiArchivedKeysVersions.get(key) || 0) + 1)
  giiArchivedKeysCache.delete(key)
}

export async function loadArchivedGiiAlertKeys (archiveTableUrl: string, username: string, signal?: AbortSignal): Promise<Set<string>> {
  const keys = new Set<string>()
  if (!archiveTableUrl || !String(username || '').trim()) return keys

  const cacheKey = archivedKeysCacheKey(archiveTableUrl, username)
  const cached = giiArchivedKeysCache.get(cacheKey)
  if (cached && cached.expiresAt > Date.now()) return new Set(cached.keys)
  const versionAtStart = giiArchivedKeysVersions.get(cacheKey) || 0

  const rows = await queryAllRowsRest(archiveTableUrl, {
    where: `username='${escapeSqlString(username)}'`,
    // Per filtrare le attività correnti serve soltanto la chiave: evitare '*'
    // riduce payload e tempo della verifica iniziale della campanella.
    outFields: ['alert_key'],
    returnGeometry: false
  }, 1000, signal)
  rows.forEach(r => {
    const key = String(attr(r, ['alert_key']) || '').trim()
    if (key) keys.add(key)
  })
  // Non ripristinare una cache invalidata da un'archiviazione avvenuta
  // mentre la query REST era ancora in corso.
  if ((giiArchivedKeysVersions.get(cacheKey) || 0) === versionAtStart) {
    giiArchivedKeysCache.set(cacheKey, {
      expiresAt: Date.now() + GII_ARCHIVED_KEYS_TTL_MS,
      keys: new Set(keys)
    })
    // Limite prudenziale alla memoria, in caso di molti account successivi.
    if (giiArchivedKeysCache.size > 64) {
      const oldest = giiArchivedKeysCache.keys().next().value
      if (oldest !== undefined) giiArchivedKeysCache.delete(oldest)
    }
  }
  return keys
}

export interface GiiCurrentActivityQueryOptions {
  activityLayerUrl: string
  user: GiiUserProfileForAlerts
  archiveTableUrl?: string
  where?: string
  pageSize?: number
  includeArchived?: boolean
  signal?: AbortSignal
}

function giiSqlString (value: any): string {
  return String(value ?? '').replace(/'/g, "''")
}

type GiiLatestQuerySlot<T> = {
  requestId: number
  promise: Promise<T>
}

let giiLatestQueryRequestId = 0

const giiCurrentActivityQuerySlots = new Map<string, GiiLatestQuerySlot<GiiAlertQueryResult>>()
const giiPracticeAlertQuerySlots = new Map<string, GiiLatestQuerySlot<GiiAlertQueryResult>>()

function buildGiiLatestQueryScope (parts: any[]): string {
  return JSON.stringify((parts || []).map(value => value ?? null))
}

/**
 * Garantisce che, per la stessa sorgente di allarmi, prevalga sempre la richiesta
 * avviata più di recente. È fondamentale durante il cambio account: una query
 * ancora pendente del vecchio utente non deve poter ripubblicare i suoi allarmi
 * dopo che è già iniziato il caricamento del nuovo profilo.
 *
 * Le richieste superate non restituiscono il proprio risultato (né il proprio
 * errore), ma si allineano alla promise più recente dello stesso ambito. In questo
 * modo anche un chiamante non dotato di AbortController applica soltanto dati
 * coerenti con l'ultimo caricamento richiesto.
 */
function runLatestGiiQuery<T> (
  slots: Map<string, GiiLatestQuerySlot<T>>,
  scope: string,
  task: () => Promise<T>
): Promise<T> {
  const requestId = ++giiLatestQueryRequestId

  const promise = (async (): Promise<T> => {
    try {
      const result = await task()
      const latest = slots.get(scope)
      if (latest && latest.requestId !== requestId) return await latest.promise
      return result
    } catch (error) {
      const latest = slots.get(scope)
      if (latest && latest.requestId !== requestId) return await latest.promise
      throw error
    }
  })()

  slots.set(scope, { requestId, promise })
  return promise
}

function activityRoleForUser (user?: GiiUserProfileForAlerts): string {
  const key = roleAreaKeyForAlerts({}, { user })
  return baseWorkflowRoleForAlert(key)
}

function activityAreaForUser (user?: GiiUserProfileForAlerts): string {
  const key = roleAreaKeyForAlerts({}, { user })
  if (key.endsWith('_AGR')) return 'AGR'
  if (key.endsWith('_TEC')) return 'TEC'
  if (key === 'IA' || key === 'RIA' || key === 'DA') return 'AMM'
  return normalizeAlertCode(user?.areaCod || '')
}

function buildCurrentActivityWhere (user?: GiiUserProfileForAlerts, extraWhere?: string): string {
  const clauses: string[] = []

  // La campanella mostra soltanto attività operative destinate all'utente:
  // gli avanzamenti compiuti da altri ruoli restano consultabili nell'Iter.
  clauses.push(`tipo_attivita = 'PRESA_IN_CARICO'`)

  if (user?.isAdmin) {
    // ADMIN vede tutto ciò che è corrente nella vista/tabella configurata.
  } else {
    const role = activityRoleForUser(user)
    const area = activityAreaForUser(user)
    const username = String(user?.username || '').trim()
    const settore = String(user?.settoreCod || '').trim()

    if (role) clauses.push(`destinatario_ruolo = '${giiSqlString(role)}'`)
    if (area) clauses.push(`destinatario_area = '${giiSqlString(area)}'`)

    // Se una riga è indirizzata a uno username specifico, deve coincidere.
    // Se il campo è vuoto/null, vale per tutto il ruolo/area/settore.
    if (username) {
      clauses.push(`(destinatario_username IS NULL OR destinatario_username = '' OR UPPER(destinatario_username) = '${giiSqlString(username.toUpperCase())}')`)
    }

    // Il filtro per settore serve per ruoli effettivamente settoriali (IT/CS/TR).
    // RIT e DT sono ruoli d'area: devono vedere tutte le attività della propria area,
    // anche se il record conserva il settore/distretto di provenienza della rilevazione.
    const roleForSectorFilter = String(role || '').trim().toUpperCase()
    const mustMatchSector = roleForSectorFilter === 'IT' || roleForSectorFilter === 'CS' || roleForSectorFilter === 'TR'
    if (settore && mustMatchSector) {
      // IT/CS/TR sono ruoli settoriali: una riga senza destinatario_settore non
      // può essere trattata come attività valida per qualunque distretto. Il
      // precedente fallback NULL/vuoto faceva arrivare, ad esempio, attività di
      // CS_D1 anche a CS_D2 durante il polling.
      clauses.push(`UPPER(destinatario_settore) = '${giiSqlString(settore.toUpperCase())}'`)
    }
  }

  const extra = String(extraWhere || '').trim()
  if (extra) clauses.push(`(${extra})`)

  return clauses.length ? clauses.join(' AND ') : '1=1'
}

function buildPracticeAlertWhere (user?: GiiUserProfileForAlerts, extraWhere?: string): string {
  const clauses: string[] = []
  const key = roleAreaKeyForAlerts({}, { user })
  const area = activityAreaForUser(user)
  const settore = String(user?.settoreCod || '').trim().toUpperCase()
  const username = String(user?.username || '').trim()

  if (key === 'CS_AGR' || key === 'CS_TEC') {
    // Le viste *_ALL sono d'area: il ruolo CS deve essere ulteriormente chiuso
    // sul proprio distretto/settore, altrimenti la riconciliazione background
    // genera allarmi delle altre zone ogni ~30 secondi.
    if (!area || !settore) clauses.push('1=0')
    else clauses.push(`area_cod = '${giiSqlString(area)}' AND settore_cod = '${giiSqlString(settore)}'`)
  } else if (key === 'IT_AGR' || key === 'IT_TEC') {
    if (!area || !settore || !username) {
      clauses.push('1=0')
    } else {
      // La vista *_ALL deve essere chiusa server-side almeno su area e settore.
      // L'assegnazione al singolo IT viene verificata client-side sui campi che
      // la vista espone realmente. Non inseriamo qui it_assegnato_*/Creator:
      // non tutte le viste tecniche espongono gli stessi alias e un solo nome
      // campo assente fa fallire l'intera query periodica con HTTP 400, facendo
      // comparire la campanella rossa a ogni riconciliazione background.
      clauses.push(`area_cod = '${giiSqlString(area)}' AND settore_cod = '${giiSqlString(settore)}'`)
    }
  } else if (key === 'RIT_AGR' || key === 'DT_AGR' || key === 'RIT_TEC' || key === 'DT_TEC') {
    if (!area) clauses.push('1=0')
    else clauses.push(`area_cod = '${giiSqlString(area)}'`)
  } else if (key === 'IA') {
    clauses.push(buildIaAssignmentWhereClause(user))
  }

  const extra = String(extraWhere || '').trim()
  if (extra) clauses.push(`(${extra})`)
  return clauses.length ? clauses.map(c => `(${c})`).join(' AND ') : '1=1'
}

function practiceMatchesAlertUserScope (data: Record<string, any>, user?: GiiUserProfileForAlerts): boolean {
  const key = roleAreaKeyForAlerts(data, { user })
  const userArea = activityAreaForUser(user)
  const userSector = String(user?.settoreCod || '').trim().toUpperCase()
  const practiceArea = normalizeAlertCode(attr(data, ['area_cod', 'area']))
  const practiceSector = normalizeAlertCode(attr(data, ['settore_cod', 'settore']))

  if (key === 'CS_AGR' || key === 'CS_TEC') {
    return !!userArea && !!userSector && practiceArea === userArea && practiceSector === userSector
  }

  if (key === 'IT_AGR' || key === 'IT_TEC') {
    if (!userArea || !userSector || practiceArea !== userArea || practiceSector !== userSector) return false

    const meUser = String(user?.username || '').trim().toLowerCase()
    const meName = String(user?.fullName || '').trim().toLowerCase()
    if (!meUser && !meName) return false

    const sameCurrentIt = (value: any): boolean => {
      const candidate = String(value ?? '').trim().toLowerCase()
      if (!candidate) return false
      return (!!meUser && candidate === meUser) || (!!meName && candidate === meName)
    }

    // Le viste non sono perfettamente uniformi nei nomi dei campi di
    // assegnazione. Usiamo gli stessi alias tollerati da elenco/dashboard.
    const assignedValues = [
      attr(data, ['it_assegnato_username']),
      attr(data, ['it_assegnato_user']),
      attr(data, ['it_assegnato']),
      attr(data, ['it_assegnato_nome']),
      attr(data, ['it_assegnato_name'])
    ]
    const hasExplicitAssignment = assignedValues.some(v => String(v ?? '').trim() !== '')
    if (hasExplicitAssignment) return assignedValues.some(sameCurrentIt)

    // Per le pratiche originate direttamente dall’IT, prima dell'eventuale
    // valorizzazione dei campi it_assegnato_* l'identità è ricavabile dai
    // campi creator. Se nessuno di questi è esposto/valorizzato non allarghiamo
    // la visibilità: fail-closed, così un IT non riceve allarmi di un collega.
    const creatorValues = [
      attr(data, ['created_user']),
      attr(data, ['Creator']),
      attr(data, ['creator']),
      attr(data, ['username']),
      attr(data, ['user_name']),
      attr(data, ['utente']),
      attr(data, ['utente_ins']),
      attr(data, ['created_by']),
      attr(data, ['submitter']),
      attr(data, ['owner'])
    ]
    return creatorValues.some(sameCurrentIt)
  }

  if (key === 'RIT_AGR' || key === 'DT_AGR' || key === 'RIT_TEC' || key === 'DT_TEC') {
    return !!userArea && practiceArea === userArea
  }

  if (key === 'IA') return isPracticeAssignedToCurrentIa(data, user)
  return true
}

function severityFromActivityPriority (value: any): GiiAlertSeverity {
  const p = normalizeAlertCode(value)
  if (p === 'CRITICA') return 'red'
  if (p === 'ATTENZIONE') return 'orange'
  return 'blue'
}


function currentActivityToAlert (row: Record<string, any>): GiiAlertItem | null {
  const parentGlobalId = String(attr(row, ['parent_globalid']) || '').trim()
  const parentObjectIdRaw = attr(row, ['parent_objectid'])
  const parentObjectIdNum = Number(parentObjectIdRaw)
  const parentObjectId = Number.isFinite(parentObjectIdNum) ? parentObjectIdNum : null
  const numero = String(attr(row, ['numero_rapporto']) || '').trim()
  const rowForDisplay = { ...row, numero_rapporto: numero }
  const reportCode = practiceDescriptionForMessage(rowForDisplay, parentObjectId)
  const chiave = String(attr(row, ['chiave_attivita']) || '').trim()
  const rawGlobalId = String(attr(row, ['GlobalID', 'globalid']) || '').trim()
  const keyBase = parentGlobalId || rawGlobalId || chiave
  if (!keyBase) return null

  if (isStaleIaAttestationCurrentActivity(row)) return null

  const tipoAttivita = String(attr(row, ['tipo_attivita']) || '').trim().toUpperCase()
  const isInformativa = tipoAttivita === 'INFORMATIVA'
  const titoloRecord = String(attr(row, ['titolo']) || '').trim()
  const messageRecord = String(attr(row, ['messaggio']) || '').trim()
  const sottotipoAttivita = normalizeAlertCode(attr(row, ['sottotipo_attivita']))
  const origineEvento = normalizeAlertCode(attr(row, ['origine_evento']))
  const isNuovaRilevazioneTrCs =
    sottotipoAttivita === 'NUOVA_RILEVAZIONE' ||
    origineEvento === 'NUOVA_RILEVAZIONE_SURVEY' ||
    sottotipoAttivita.includes('NUOVA_RILEVAZIONE') ||
    origineEvento.includes('NUOVA_RILEVAZIONE')
  // Per le attività correnti il titolo salvato resta la fonte autorevole, con una
  // sola eccezione strutturata: il primo ingresso Survey/TR → CS deve sempre
  // essere esposto come "Nuova rilevazione ricevuta", anche per record già
  // materializzati in passato con il vecchio titolo generico.
  const title = isNuovaRilevazioneTrCs
    ? 'Nuova rilevazione ricevuta'
    : isInformativa
      ? (titoloRecord || 'Comunicazione informativa')
      : (titoloRecord || 'Attività da prendere in carico')
  const message = isInformativa
    ? (messageRecord || reportCode)
    : (messageRecord || reportCode)
  const tipoAlert: GiiAlertType = isInformativa ? 'ATTIVITA_INFORMATIVA' : 'PRESA_IN_CARICO_CORRENTE'

  return {
    alertKey: chiave || `${keyBase}|${tipoAlert}`,
    tipoAlert,
    statoAlert: 'INFORMATIVO',
    severity: severityFromActivityPriority(attr(row, ['priorita'])),
    title,
    message,
    parentGlobalId,
    parentObjectId,
    reportCode,
    // Le attività correnti non hanno una scadenza: data_attivazione/creato_il sono solo dati di apertura.
    // Non valorizziamo termineData per evitare che lo header mostri un finto “Termine”.
    termineData: null,
    giorniResidui: null,
    raw: { ...row }
  }
}

export async function queryGiiCurrentActivities (options: GiiCurrentActivityQueryOptions): Promise<GiiAlertQueryResult> {
  const scope = buildGiiLatestQueryScope([
    'CURRENT_ACTIVITIES',
    normalizeLayerUrlForAlerts(options.activityLayerUrl),
    normalizeLayerUrlForAlerts(options.archiveTableUrl || ''),
    String(options.where || '').trim(),
    Number(options.pageSize) || 100,
    !!options.includeArchived,
    String(options.user?.username || '').trim().toLowerCase(),
    String(options.user?.roleCod || options.user?.role || '').trim().toUpperCase(),
    String(options.user?.areaCod || '').trim().toUpperCase(),
    String(options.user?.settoreCod || '').trim().toUpperCase()
  ])

  return await runLatestGiiQuery(giiCurrentActivityQuerySlots, scope, async () => {
    await ensureAttivitaCorrentiJsonOnlyQueryFormat()
    const pageSize = Number.isFinite(Number(options.pageSize)) && Number(options.pageSize) > 0 ? Number(options.pageSize) : 100
    // Attività correnti e archivio sono indipendenti: eseguirli in parallelo
    // elimina un round-trip seriale dal percorso critico della campanella.
    const archivedKeysPromise = options.archiveTableUrl
      ? loadArchivedGiiAlertKeys(options.archiveTableUrl, options.user?.username, options.signal)
      : Promise.resolve(new Set<string>())

    const [rows, archivedKeys] = await Promise.all([
      queryAllRowsRest(options.activityLayerUrl, {
        where: buildCurrentActivityWhere(options.user, options.where),
        // Usiamo * intenzionalmente: le viste per area non devono essere rese
        // fragili da differenze marginali di schema tra AGR/TEC/AMM.
        outFields: '*',
        orderByFields: ['data_attivazione DESC', 'OBJECTID DESC'],
        returnGeometry: false
      }, pageSize, options.signal),
      archivedKeysPromise
    ])

    const computed = rows
      .map(row => currentActivityToAlert(row))
      .filter((a): a is GiiAlertItem => !!a)
    const alerts = filterArchivedGiiAlerts(computed, archivedKeys, options.includeArchived)

    return {
      alerts,
      archivedKeys,
      counts: summarizeGiiAlerts(alerts)
    }
  })
}

export async function queryGiiAlerts (options: GiiAlertQueryOptions): Promise<GiiAlertQueryResult> {
  const scope = buildGiiLatestQueryScope([
    'PRACTICE_ALERTS',
    normalizeLayerUrlForAlerts(options.practiceLayerUrl),
    normalizeLayerUrlForAlerts(options.archiveTableUrl),
    String(options.where || '1=1').trim(),
    Number(options.pageSize) || 1000,
    !!options.includeArchived,
    String(options.user?.username || '').trim().toLowerCase(),
    String(options.user?.roleCod || options.user?.role || '').trim().toUpperCase(),
    String(options.user?.areaCod || '').trim().toUpperCase(),
    String(options.user?.settoreCod || '').trim().toUpperCase()
  ])

  return await runLatestGiiQuery(giiPracticeAlertQuerySlots, scope, async () => {
    const user = options.user || { username: '' }
    const practiceLayer = await makeFeatureLayer(options.practiceLayerUrl, options.signal)
    const pageSize = Number.isFinite(Number(options.pageSize)) && Number(options.pageSize) > 0 ? Number(options.pageSize) : 1000
    const rows = await queryAllRows(practiceLayer, {
      where: buildPracticeAlertWhere(options.user, options.where),
      outFields: alertOutFieldsForLayer(practiceLayer),
      returnGeometry: false
    }, pageSize, options.signal)

    const logMap = await loadAlertLogMap(rows, options.signal)
    const computed = computeGiiAlertsFromPractices(rows, {
      now: options.now,
      warningDays: options.warningDays,
      user: options.user,
      logMap
    })

    const archivedKeys = await loadArchivedGiiAlertKeys(options.archiveTableUrl, user.username, options.signal)
    const alerts = filterArchivedGiiAlerts(computed, archivedKeys, options.includeArchived)
      .sort((a, b) => {
        const sevRank: Record<GiiAlertSeverity, number> = { red: 0, orange: 1, blue: 2, gray: 3 }
        const sr = (sevRank[a.severity] ?? 9) - (sevRank[b.severity] ?? 9)
        if (sr) return sr
        const da = a.termineData ?? Number.MAX_SAFE_INTEGER
        const db = b.termineData ?? Number.MAX_SAFE_INTEGER
        return da - db
      })

    return {
      alerts,
      archivedKeys,
      counts: summarizeGiiAlerts(alerts)
    }
  })
}

function filterArchiveAttrs (attrs: Record<string, any>, fields: any[]): Record<string, any> {
  const names = new Set((fields || []).map(f => String(f.name)))
  const out: Record<string, any> = {}
  Object.entries(attrs || {}).forEach(([k, v]) => {
    if (names.has(k)) out[k] = v
  })
  return out
}

export async function archiveGiiAlert (options: GiiArchiveAlertOptions): Promise<void> {
  const alert = options.alert
  if (!alert?.alertKey) throw new Error('Allarme non valido.')
  const username = String(options.user?.username || '').trim()
  if (!username) throw new Error('Utente corrente non disponibile.')

  const table = await makeFeatureLayer(options.archiveTableUrl)
  const fields = Array.isArray(table?.fields) ? table.fields : []
  const nowMs = asDateMs(options.now ?? Date.now()) ?? Date.now()
  const displayName = String(options.user?.fullName || username)

  const attrs = filterArchiveAttrs({
    alert_key: alert.alertKey,
    parent_globalid: alert.parentGlobalId,
    parent_objectid: alert.parentObjectId,
    tipo_alert: alert.tipoAlert,
    username,
    archiviato_il: nowMs,
    archiviato_da: displayName,
    titolo_snapshot: alert.title,
    messaggio_snapshot: alert.message,
    termine_data_snapshot: alert.termineData,
    stato_alert_snapshot: alert.statoAlert,
    creato_il: nowMs,
    creato_da: displayName
  }, fields)

  const res = await table.applyEdits({ addFeatures: [{ attributes: attrs }] })
  const add = res?.addFeatureResults?.[0] || res?.addResults?.[0]
  if (add?.error) throw new Error(add.error.message || JSON.stringify(add.error))
  invalidateArchivedGiiAlertKeys(options.archiveTableUrl, username)
}

export function getGiiAlertBellTone (counts: GiiAlertQueryResult['counts']): 'none' | 'red' | 'orange' | 'blue' {
  if (!counts || counts.total <= 0) return 'none'
  if (counts.red > 0 || counts.scaduti > 0 || counts.critici > 0) return 'red'
  if (counts.orange > 0 || counts.inScadenza > 0) return 'orange'
  return 'blue'
}
