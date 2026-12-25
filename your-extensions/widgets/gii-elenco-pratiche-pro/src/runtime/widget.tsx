/** @jsx jsx */
/** @jsxFrag React.Fragment */
import {
  React,
  jsx,
  css,
  type DataRecord,
  type DataSource,
  DataSourceManager,
  SessionManager,
} from "jimu-core";

import { Loading } from "jimu-ui";
import { giiLogReadUrl, readGiiSupportRole } from '../../../_shared/gii-access/read-only'
import type { AllWidgetProps } from "jimu-core";
import type { IMConfig, ColumnDef } from "../config";
import { defaultConfig, DEFAULT_COLUMNS, OGGETTO_STATUS_CATALOG } from "../config";
import { GiiPageTitle } from "../../../_shared/gii-ui/page-title";
import { isPracticeAssignedToCurrentIa } from "../../../_shared/gii-access/ia-assignment";
import { clearGiiPracticeSelectionContext, isGiiPracticePayloadCurrent, stampGiiPracticePayload, writeGiiPracticeSelectionContext } from "../../../_shared/gii-selection/practice-context";
import {
  pickGiiRuntimeView,
  type GiiRuntimeView as RuntimeDsView,
} from "../../../_shared/gii-runtime/runtime-views";

type Props = AllWidgetProps<IMConfig>;

type GiiAssignment = {
  ruoloCod: string;
  ruoloLabel: string;
  ruoloFull?: string;
  profiloLabel?: string;
  area: number | null;
  areaCod: "AMM" | "AGR" | "TEC" | "";
  areaFull?: string;
  settore: number | null;
  settoreCod: string;
  settoreFull?: string;
  gruppo?: string;
};

type GiiUserInfo = {
  username: string;
  ruoloCod: string;
  ruoloLabel: string;
  area: number | null;
  areaCod: "AMM" | "AGR" | "TEC" | "";
  settore: number | null;
  settoreCod: string;
  gruppo?: string;
  isAdmin: boolean;
  isWorkflowAdmin?: boolean;
  assignments: GiiAssignment[];
};

type OggettoLegendInfo = {
  label: string;
  description: string;
  detail?: string;
  color: string;
  x: number;
  y: number;
};

function getOriginePraticaPrefix(d: any, rec?: DataRecord): "TR" | "IT" {
  const op = pickField(d, "origine_pratica");
  if (op === 2 || op === "2") return "IT";
  if (op === 1 || op === "1") return "TR";

  return "TR";
}

function pickOfficialRapportoNumber(d: any): string {
  return String(
    getFirstValue(d, [
      "numero_rapporto",
      "numero_rapporto_tecnico",
      "num_rapporto",
      "codice_rapporto",
      "n_rapporto",
    ]) || "",
  ).trim();
}

function pickVerbaleNumber(d: any): string {
  return String(
    getFirstValue(d, ["accertamento_numero"]) || "",
  ).trim();
}

function getRilevazioneOid(rec: DataRecord): number | null {
  const a: any = rec?.getData?.() || {};
  const oid = Number(a?.OBJECTID ?? a?.ObjectId ?? a?.objectid ?? a?.objectId);
  return Number.isFinite(oid) ? oid : null;
}

// Numero di rilevazione: solo l'OID (es. 81), come nel Report, nella Dashboard e
// nel popup della Mappa. L'origine TR/IT è mostrata nella colonna Origine.
function getRilevazioneDisplay(rec: DataRecord): string {
  const oid = getRilevazioneOid(rec);
  return oid != null ? String(oid) : "?";
}

function getOrigineDisplay(rec: DataRecord): "TR" | "IT" {
  return getOriginePraticaPrefix(rec?.getData?.() || {}, rec);
}

function getOrigineEstesa(rec: DataRecord): string {
  return getOrigineDisplay(rec) === "IT" ? "Istruttore tecnico" : "Tecnico rilevatore";
}

function getTipoPraticaDisplay(rec: DataRecord): string {
  const d: any = rec?.getData?.() || {};
  return pickOfficialRapportoNumber(d) ? "Rapporto tecnico" : "Rilevazione";
}

function getNumeroPraticaDisplay(rec: DataRecord): string {
  const d: any = rec?.getData?.() || {};
  return pickOfficialRapportoNumber(d) || getRilevazioneDisplay(rec);
}

function getNumeroRapportoDisplay(rec: DataRecord): string {
  const d: any = rec?.getData?.() || {};
  return pickOfficialRapportoNumber(d) || "—";
}

function getNumeroVerbaleDisplay(rec: DataRecord): string {
  const d: any = rec?.getData?.() || {};
  return pickVerbaleNumber(d) || "—";
}

function getCodPraticaDisplay(rec: DataRecord): string {
  return getNumeroPraticaDisplay(rec);
}

type SortDir = "ASC" | "DESC";
type SortItem = { field: string; dir: SortDir };

// Campi virtuali (ordinamento su campi calcolati)
const V_STATO = "__stato_sint__";
const V_RUOLO_OPERATIVO = "__ruolo_operativo__";
const V_FASE = "__fase_istruttoria__";
const V_TIPO_PRATICA = "__tipo_pratica__";
const V_NUMERO_RILEVAZIONE = "__numero_rilevazione__";
const V_ORIGINE = "__origine__";
const V_NUMERO_PRATICA = "__numero_pratica__";
const V_NUMERO_VERBALE = "__accertamento_numero_display__";
const V_NUMERO_VERBALE_LEGACY = "__numero_atto_accertamento_display__";
function isNumeroAttoVirtualField (field: string): boolean { return field === V_NUMERO_VERBALE || field === V_NUMERO_VERBALE_LEGACY }
const V_ULTIMO = "__ultimo_agg__";
const V_PROSSIMA = "__prossima__";
const V_PROSSIMA_RUOLO = "__prossima_ruolo__";
const V_MITTENTE = "__mittente__";
const V_MITTENTE_RUOLO = "__mittente_ruolo__";
const V_CAUSALE = "__causale__";
const V_DATA_MSG = "__data_msg__";

/** Normalizza un GlobalID: lowercase, senza graffe, trimmed */
function normGid(v: any): string {
  return String(v ?? "")
    .trim()
    .replace(/^\{|\}$/g, "")
    .toLowerCase();
}

/** Legge un campo dati in modo case-insensitive */
function pickField(d: any, name: string): any {
  if (d == null) return undefined;
  if (d[name] !== undefined) return d[name];
  const lc = name.toLowerCase();
  for (const k of Object.keys(d)) {
    if (k.toLowerCase() === lc) return d[k];
  }
  return undefined;
}

/** Normalizza i codici ruolo eventualmente presenti nelle etichette visibili. */
function labelNorm(s: string): string {
  return String(s || "")
    .replace(/\bRIA\b/g, "Responsabile istruttoria amministrativa")
    .replace(/\bIA\b/g, "Istruttore amministrativo");
}

function normalizeMioStatoLabel(label: any): string {
  const raw = labelNorm(String(label || "")).trim();
  const l = raw.toLowerCase().replace(/\s+/g, " ");
  if (!l || l === "—") return "—";

  if (l === "da prendere in carico" || l.startsWith("da prendere"))
    return "Da prendere in carico";
  if (
    l === "in carico" ||
    l.startsWith("presa in carico") ||
    l.startsWith("preso in carico")
  )
    return "In carico";
  if (l === "rimandato" || l.startsWith("rimandat")) return "Rimandato";
  if (
    l === "trasmesso" ||
    l.startsWith("trasmess") ||
    l === "approvato" ||
    l === "approvata" ||
    l === "sanzione approvata"
  )
    return "Trasmesso";
  if (
    l === "istruttoria assegnata" ||
    l === "assegnato a istruttore amministrativo" ||
    l === "assegnato all’istruttore amministrativo" ||
    l === "assegnato a istruttore tecnico" ||
    l === "assegnato all’istruttore tecnico"
  )
    return "Istruttoria assegnata";
  if (l === "respinto" || l.startsWith("respint")) return "Respinto";

  // Nessun fallback descrittivo: lo schema Excel ammette solo gli stati sopra.
  return "—";
}

function normalizeMioStatoView<T extends { label: string }>(view: T): T {
  return { ...view, label: normalizeMioStatoLabel(view.label) };
}

const OGGETTO_STATUS_BY_LABEL = new Map(
  OGGETTO_STATUS_CATALOG.map((s) => [s.label, s]),
);
const ALLOWED_OGGETTI = new Set(OGGETTO_STATUS_CATALOG.map((s) => s.label));

const EVENTO_OGGETTO_LABELS: Record<string, string> = {
  CREAZIONE: 'BOZZA',
  NUOVA_RILEVAZIONE_TRASMESSA: 'RILEVAZIONE TRASMESSA',
  // Trasferimento di Settore: per il CS ricevente sono rilevazioni trasmesse.
  ISTRUTTORIA_TRASMESSA_SETTORE_NON_COMPETENTE: 'RILEVAZIONE TRASMESSA',
  RILEVAZIONE_TRASFERITA_SETTORE: 'RILEVAZIONE TRASMESSA',
  ISTRUTTORIA_ASSEGNATA: 'ASSEGNATA',
  ISTRUTTORIA_TRASMESSA_VERIFICA: 'ISTRUITA',
  INTEGRAZIONE_TRASMESSA_VERIFICA: 'ESITO INTEGRAZIONE TRASMESSO',
  ISTRUTTORIA_VERIFICATA: 'VERIFICATA',
  ISTRUTTORIA_TECNICA_VALIDATA: 'VALIDATA',
  INTEGRAZIONE_TECNICA_TRASMESSA_VERIFICA: 'ESITO INTEGRAZIONE TRASMESSO',
  ISTRUTTORIA_TECNICA_APPROVATA: 'APPROVATA',
  ISTRUTTORIA_AMMINISTRATIVA_ASSEGNATA: 'ASSEGNATA',
  FASCICOLO_TRASMESSO_VERIFICA: 'FASCICOLO TRASMESSO',
  ISTRUTTORIA_AMMINISTRATIVA_VALIDATA: 'VALIDATA',
  ISTRUTTORIA_RIMANDATA_INTEGRAZIONE: 'RIMANDATA',
  ISTRUTTORIA_RIMANDATA_PER_INTEGRAZIONE: 'RIMANDATA',
  FASCICOLO_RIMANDATO_INTEGRAZIONE: 'RIMANDATA',
  ESITO_INTEGRAZIONE_TRASMESSO: 'ESITO INTEGRAZIONE TRASMESSO',
  ESITO_INTEGRAZIONE_TECNICA_TRASMESSO: 'ESITO INTEGRAZIONE TRASMESSO',
  ATTO_ACCERTAMENTO_TRASMESSO_VERIFICA: 'ATTO TRASMESSO',
  ATTO_ACCERTAMENTO_RIMANDATO_INTEGRAZIONE: 'RIMANDATA',
  ATTO_ACCERTAMENTO_APPROVATO: 'ATTO APPROVATO',
  ARCHIVIAZIONE: 'ARCHIVIATA',
  SANZIONE_NOTIFICATA: 'SANZIONE NOTIFICATA',
  VERBALE_NOTIFICATO: 'SANZIONE NOTIFICATA'
};

const ALLOWED_LOG_EVENTI = new Set([
  ...Object.keys(EVENTO_OGGETTO_LABELS),
  'CREAZIONE',
  'RESPINTA'
]);

function normalizeOggettoLabel(label: any): string {
  const v = String(label || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, ' ');
  if (!v) return '—';
  if (ALLOWED_OGGETTI.has(v)) return v;
  return '—';
}

function isOggettoLogEvent(evento: any): boolean {
  const e = String(evento || '')
    .trim()
    .toUpperCase();
  return ALLOWED_LOG_EVENTI.has(e);
}

function normalizeLogRole(role: any): string {
  const r = String(role || '')
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '_');
  if (r === 'RIA' || r === 'IA') return r;
  if (r === 'DA_AMM') return 'DA';
  if (r.startsWith('DT')) return 'DT';
  if (r.startsWith('RIT') && r !== 'RIA') return 'RIT';
  if (r.startsWith('CS')) return 'CS';
  if (r.startsWith('IT') && r !== 'IA') return 'IT';
  if (r.startsWith('TR')) return 'TR';
  if (r.startsWith('DA')) return 'DA';
  return r;
}

function formatCausale(evento: string): string {
  const e = String(evento || '').trim().toUpperCase();
  return normalizeOggettoLabel(EVENTO_OGGETTO_LABELS[e] || '—');
}

function num(v: any, fallback: number): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}
function txt(v: any): string {
  if (v === null || v === undefined) return "";
  return String(v);
}
function asJs<T = any>(v: any): T {
  return v?.asMutable ? v.asMutable({ deep: true }) : v;
}

function parseToMs(v: any): number | null {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v.getTime();
  const s = String(v);
  const t = Date.parse(s);
  return Number.isNaN(t) ? null : t;
}

function formatDateIt(v: any): string {
  if (v === null || v === undefined || v === "") return "";
  let d: Date | null = null;
  if (typeof v === "number") d = new Date(v);
  else if (typeof v === "string") {
    const t = Date.parse(v);
    if (!Number.isNaN(t)) d = new Date(t);
  } else if (v instanceof Date) d = v;
  if (!d || Number.isNaN(d.getTime())) return txt(v);
  return new Intl.DateTimeFormat("it-IT", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

function formatDateOnlyIt(v: any): string {
  if (v === null || v === undefined || v === "") return "";
  let d: Date | null = null;
  if (typeof v === "number") d = new Date(v);
  else if (typeof v === "string") {
    const t = Date.parse(v);
    if (!Number.isNaN(t)) d = new Date(t);
  } else if (v instanceof Date) d = v;
  if (!d || Number.isNaN(d.getTime())) return txt(v);
  return new Intl.DateTimeFormat("it-IT", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

function isSurveyOriginRecord(d: any): boolean {
  const op = pickField(d, "origine_pratica");
  return op === 1 || op === "1";
}

function isMidnightUtcDateValue(v: any): boolean {
  const ms = parseToMs(v);
  if (ms === null) return false;
  const d = new Date(ms);
  return (
    d.getUTCHours() === 0 &&
    d.getUTCMinutes() === 0 &&
    d.getUTCSeconds() === 0 &&
    d.getUTCMilliseconds() === 0
  );
}

function sameLocalDate(a: any, b: any): boolean {
  const ma = parseToMs(a);
  const mb = parseToMs(b);
  if (ma === null || mb === null) return false;
  const da = new Date(ma);
  const db = new Date(mb);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
}

function pickSurveyRuntimeDateMs(d: any, dateOnlyValue: any): number | null {
  const candidates = [
    "end",
    "End",
    "END",
    "start",
    "Start",
    "START",
    "CreationDate",
    "creationDate",
    "creationdate",
    "CREATIONDATE",
  ];
  for (const name of candidates) {
    const raw = pickField(d, name);
    const ms = parseToMs(raw);
    if (ms !== null && sameLocalDate(dateOnlyValue, ms)) return ms;
  }
  return null;
}

function pickRilevazioneDateMs(
  d: any,
  configuredField?: string,
): number | null {
  const field = configuredField || "data_rilevazione";
  const primary = pickField(d, field);
  const primaryMs = parseToMs(primary);

  // Per le rilevazioni Survey il campo data_rilevazione può arrivare come sola data
  // a mezzanotte UTC: in Italia viene visualizzato come 01:00/02:00. In quel caso
  // l'elenco deve usare l'orario reale di compilazione/invio del Survey.
  if (primaryMs !== null) {
    if (isSurveyOriginRecord(d) && isMidnightUtcDateValue(primary)) {
      const surveyMs = pickSurveyRuntimeDateMs(d, primary);
      if (surveyMs !== null) return surveyMs;
    }
    return primaryMs;
  }

  const fallbackFields = [
    "data_rilevazione",
    "dt_rilevazione",
    "end",
    "start",
    "CreationDate",
    "creationDate",
    "creationdate",
    "CREATIONDATE",
  ];
  for (const name of fallbackFields) {
    const ms = parseToMs(pickField(d, name));
    if (ms !== null) return ms;
  }
  return null;
}

type SelectedFeatureCacheEntry = {
  layerUrl: string;
  oid: number;
  idFieldName: string;
  data: any;
  ts: number;
  source: "edit" | "list" | "detail" | "azioni";
};

function getSelectedFeatureCacheBucket(): Record<
  string,
  SelectedFeatureCacheEntry
> {
  try {
    const w: any = window as any;
    w.__giiSelectedFeatureCache = w.__giiSelectedFeatureCache || {};
    return w.__giiSelectedFeatureCache;
  } catch {
    return {};
  }
}

function getSelectedFeatureCacheKey(layerUrl: string, oid: any): string {
  return `${String(layerUrl || "").trim()}::${Number(oid)}`;
}

function writeSelectedFeatureCache(
  layerUrl: string,
  oid: any,
  idFieldName: string,
  data: any,
  source: "edit" | "list" | "detail" | "azioni",
): SelectedFeatureCacheEntry | null {
  try {
    const oidNum = Number(oid);
    const url = String(layerUrl || "").trim();
    if (!url || !Number.isFinite(oidNum) || !data || typeof data !== "object")
      return null;
    const key = getSelectedFeatureCacheKey(url, oidNum);
    const bucket = getSelectedFeatureCacheBucket();
    const prev: any = bucket[key];
    const now = Date.now();
    const holdMs = 15000;
    let nextData = { ...(data || {}) };
    let nextSource: "edit" | "list" | "detail" | "azioni" = source;
    let nextTs = now;
    if (
      prev &&
      prev.source === "edit" &&
      source !== "edit" &&
      now - Number(prev.ts || 0) < holdMs
    ) {
      nextData = { ...(data || {}), ...(prev.data || {}) };
      nextSource = "edit";
      nextTs = Number(prev.ts || now);
    }
    const next: SelectedFeatureCacheEntry = {
      layerUrl: url,
      oid: oidNum,
      idFieldName:
        String(idFieldName || prev?.idFieldName || "OBJECTID") || "OBJECTID",
      data: nextData,
      ts: nextTs,
      source: nextSource,
    };
    bucket[key] = next;
    return next;
  } catch {
    return null;
  }
}

function invalidateRuntimeProxyCache(layerUrl?: string | null) {
  try {
    const url = String(layerUrl || "").trim();
    if (!url) {
      try {
        delete (window as any).__giiRuntimeDsProxyCache;
      } catch {}
      return;
    }
    try {
      const bucket = (window as any).__giiRuntimeDsProxyCache;
      if (bucket && typeof bucket === "object") delete bucket[url];
    } catch {}
  } catch {}
}
function getDsLabel(useDs: any, fallback: string): string {
  const localLabel = String(useDs?.__label || useDs?.label || "").trim();
  if (localLabel) return localLabel;
  try {
    const ds = DataSourceManager.getInstance().getDataSource(
      useDs?.dataSourceId,
    );
    const label = ds?.getLabel?.();
    return label && String(label).trim() ? String(label) : fallback;
  } catch {
    return fallback;
  }
}

function trySelectRecord(ds: any, record: DataRecord, recordId: string) {
  try {
    ds.selectRecordsByIds?.([recordId]);
  } catch {}
  try {
    ds.selectRecordById?.(recordId);
  } catch {}
  try {
    ds.setSelectedRecords?.([record]);
  } catch {}
}

function tryClearSelection(ds: any) {
  try {
    ds.selectRecordsByIds?.([]);
  } catch {}
  try {
    ds.clearSelection?.();
  } catch {}
  try {
    ds.setSelectedRecords?.([]);
  } catch {}
}

function notifySelectionCleared() {
  try {
    sessionStorage.removeItem("GII_SELECTED_OID");
    sessionStorage.removeItem("GII_SELECTED_LAYER_URL");
    sessionStorage.removeItem("GII_SELECTED_SERVICE_URL");
    sessionStorage.removeItem("GII_SELECTED_IDFIELD");
    sessionStorage.removeItem("GII_SELECTED_VIEW_NAME");
    sessionStorage.removeItem("GII_SELECTED_OPERATIONAL_ROLE");
    sessionStorage.removeItem("GII_SELECTED_OPERATIONAL_ROLE_LABEL");
    sessionStorage.removeItem("GII_SELECTED_DATA");
    clearGiiPracticeSelectionContext();
    try {
      delete (window as any).__giiSelection;
    } catch {}
    window.dispatchEvent(
      new CustomEvent("gii-selection-changed", { detail: null }),
    );
  } catch {}
}

function readRestoreSelectionAfterEdit(): {
  oid: number;
  layerUrl: string;
  idFieldName: string;
} | null {
  try {
    const raw = sessionStorage.getItem("GII_RESTORE_SELECTION_AFTER_EDIT");
    if (!raw) return null;
    const j: any = JSON.parse(raw);
    if (!isGiiPracticePayloadCurrent(j)) {
      try { sessionStorage.removeItem("GII_RESTORE_SELECTION_AFTER_EDIT"); } catch {}
      return null;
    }
    const oidNum = j?.oid != null && j?.oid !== "" ? Number(j.oid) : NaN;
    if (!Number.isFinite(oidNum)) return null;
    const ts = Number(j?.ts || 0);
    const ageMs = Math.abs(Date.now() - (Number.isFinite(ts) ? ts : 0));
    if (!Number.isFinite(ts) || ageMs > 10 * 60 * 1000) {
      try {
        sessionStorage.removeItem("GII_RESTORE_SELECTION_AFTER_EDIT");
      } catch {}
      return null;
    }
    return {
      oid: Number(oidNum),
      layerUrl: String(j?.layerUrl || "").trim(),
      idFieldName: String(j?.idFieldName || "OBJECTID").trim() || "OBJECTID",
    };
  } catch {
    return null;
  }
}

function clearRestoreSelectionAfterEdit() {
  try {
    sessionStorage.removeItem("GII_RESTORE_SELECTION_AFTER_EDIT");
  } catch {}
}

type GiiAfterWorkflowNav = {
  oid: number;
  source?: string;
  targetRoleTab?: string;
  ts?: number;
};

function readAfterWorkflowNav(): GiiAfterWorkflowNav | null {
  try {
    const raw = sessionStorage.getItem("GII_AFTER_WORKFLOW_NAV");
    if (!raw) return null;
    const j: any = JSON.parse(raw);
    if (!isGiiPracticePayloadCurrent(j)) {
      try { sessionStorage.removeItem("GII_AFTER_WORKFLOW_NAV"); } catch {}
      return null;
    }
    const oidNum = Number(j?.oid);
    if (!Number.isFinite(oidNum)) return null;
    const ts = Number(j?.ts || 0);
    const ageMs = Math.abs(Date.now() - (Number.isFinite(ts) ? ts : 0));
    if (!Number.isFinite(ts) || ageMs > 5 * 60 * 1000) {
      try {
        sessionStorage.removeItem("GII_AFTER_WORKFLOW_NAV");
      } catch {}
      return null;
    }
    return {
      oid: oidNum,
      source: String(j?.source || ""),
      targetRoleTab: String(j?.targetRoleTab || "attesa_altri"),
      ts,
    };
  } catch {
    return null;
  }
}

function clearAfterWorkflowNav() {
  try {
    sessionStorage.removeItem("GII_AFTER_WORKFLOW_NAV");
  } catch {}
}

type GiiOpenPracticeIntent = {
  oid: number | null;
  parentObjectId?: number | null;
  parentGlobalId?: string;
  reportCode?: string;
  layerUrl?: string;
  idFieldName?: string;
  ts?: number;
  requestedByUsername?: string;
  requestedByRole?: string;
  requestedByArea?: string;
  requestedBySettore?: string;
};

function normalizeOpenPracticeScopeValue(value: any): string {
  const s = String(value ?? "")
    .trim()
    .toUpperCase();
  return s === "NULL" || s === "UNDEFINED" ? "" : s;
}

function normalizeOpenPracticeScopeUsername(value: any): string {
  const s = String(value ?? "")
    .trim()
    .toLowerCase();
  return s === "null" || s === "undefined" ? "" : s;
}

function buildOpenPracticeScopeFromUser(user: any): {
  username: string;
  role: string;
  area: string;
  settore: string;
} {
  const role = getEffectiveRole(
    String(user?.ruoloCod || "").trim(),
    user?.area,
  );
  return {
    username: normalizeOpenPracticeScopeUsername(user?.username),
    role: normalizeOpenPracticeScopeValue(
      role || user?.ruoloCod,
    ),
    area: normalizeOpenPracticeScopeValue(
      user?.areaCod || normalizeAreaCode(user?.area),
    ),
    settore: normalizeOpenPracticeScopeValue(
      user?.settoreCod || normalizeSettoreCode(user?.settore),
    ),
  };
}

function clearOpenPracticeIntentIfStaleForUser(
  intentRaw: any,
  currentUser: any,
): boolean {
  const requested = {
    username: normalizeOpenPracticeScopeUsername(
      intentRaw?.requestedByUsername,
    ),
    role: normalizeOpenPracticeScopeValue(intentRaw?.requestedByRole),
    area: normalizeOpenPracticeScopeValue(intentRaw?.requestedByArea),
    settore: normalizeOpenPracticeScopeValue(intentRaw?.requestedBySettore),
  };

  // Gli intenti vecchi, privi della firma utente, non devono più produrre
  // selezioni automatiche dopo cambio login/ruolo. Verranno ricreati dallo
  // header solo al prossimo clic esplicito su "Apri pratica".
  if (!requested.username || !requested.role) {
    clearOpenPracticeIntent();
    return true;
  }

  const current = buildOpenPracticeScopeFromUser(currentUser);
  if (!current.username || !current.role) return true;

  const mismatch =
    requested.username !== current.username ||
    requested.role !== current.role ||
    requested.area !== current.area ||
    requested.settore !== current.settore;

  if (mismatch) {
    clearOpenPracticeIntent();
    return true;
  }

  return false;
}

function readOpenPracticeIntent(
  currentUser?: any,
): GiiOpenPracticeIntent | null {
  try {
    // Deve reagire solo al clic esplicito su "Apri pratica" dalla campanella.
    // Il flag evita selezioni automatiche entrando normalmente nell'elenco,
    // anche se qualche dato residuo fosse rimasto in sessionStorage.
    const requested =
      sessionStorage.getItem("GII_OPEN_PRACTICE_REQUESTED") === "1";
    if (!requested) return null;
    const raw = sessionStorage.getItem("GII_OPEN_PRACTICE_INTENT");
    if (!raw) return null;
    const j: any = JSON.parse(raw);
    if (!isGiiPracticePayloadCurrent(j)) {
      clearOpenPracticeIntent();
      return null;
    }
    if (clearOpenPracticeIntentIfStaleForUser(j, currentUser)) return null;

    const ts = Number(j?.ts || 0);
    const ageMs = Math.abs(Date.now() - (Number.isFinite(ts) ? ts : 0));
    if (!Number.isFinite(ts) || ageMs > 10 * 60 * 1000) {
      try {
        sessionStorage.removeItem("GII_OPEN_PRACTICE_INTENT");
      } catch {}
      return null;
    }
    const oidRaw = j?.parentObjectId ?? j?.oid;
    const oidNum = oidRaw != null && oidRaw !== "" ? Number(oidRaw) : NaN;
    return {
      oid: Number.isFinite(oidNum) ? oidNum : null,
      parentObjectId: Number.isFinite(oidNum) ? oidNum : null,
      parentGlobalId: String(j?.parentGlobalId || j?.globalId || "").trim(),
      reportCode: String(j?.reportCode || "").trim(),
      layerUrl: String(j?.layerUrl || "").trim(),
      idFieldName: String(j?.idFieldName || "OBJECTID").trim() || "OBJECTID",
      ts,
      requestedByUsername: String(j?.requestedByUsername || "").trim(),
      requestedByRole: String(j?.requestedByRole || "").trim(),
      requestedByArea: String(j?.requestedByArea || "").trim(),
      requestedBySettore: String(j?.requestedBySettore || "").trim(),
    };
  } catch {
    return null;
  }
}

function clearOpenPracticeIntent() {
  try {
    sessionStorage.removeItem("GII_OPEN_PRACTICE_INTENT");
  } catch {}
  try {
    sessionStorage.removeItem("GII_OPEN_PRACTICE_REQUESTED");
  } catch {}
}

function normalizeReportCodeForMatch(value: any): string {
  return String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/^RAPPORTO\s+/i, "")
    .replace(/^N\.\s*/i, "")
    .replace(/\s+/g, "");
}

function recordMatchesOpenPracticeIntent(
  recordData: any,
  rid: string,
  idFieldName: string,
  intent: GiiOpenPracticeIntent,
): boolean {
  const d = recordData || {};

  const oidWanted = Number(intent?.parentObjectId ?? intent?.oid);
  if (Number.isFinite(oidWanted)) {
    const oidHere = Number(
      d?.[idFieldName] ??
        d?.OBJECTID ??
        d?.objectid ??
        d?.ObjectId ??
        d?.objectId ??
        rid,
    );
    if (Number.isFinite(oidHere) && oidHere === oidWanted) return true;
  }

  const gidWanted = normGid(intent?.parentGlobalId);
  if (gidWanted) {
    const gidHere = normGid(
      d?.GlobalID ?? d?.globalid ?? d?.globalId ?? d?.GLOBALID,
    );
    if (gidHere && gidHere === gidWanted) return true;
  }

  const reportWanted = normalizeReportCodeForMatch(intent?.reportCode);
  if (reportWanted) {
    const candidates = [
      d?.n_rapporto,
      d?.numero_rapporto,
      d?.codice_rapporto,
      d?.cod_pratica,
      d?.rapporto,
      d?.num_rapporto,
    ]
      .map(normalizeReportCodeForMatch)
      .filter(Boolean);
    if (candidates.some((v) => v === reportWanted)) return true;
  }

  return false;
}

function compareValues(a: any, b: any): number {
  const aNull = a === null || a === undefined || a === "";
  const bNull = b === null || b === undefined || b === "";
  if (aNull && bNull) return 0;
  if (aNull) return 1;
  if (bNull) return -1;

  if (typeof a === "number" && typeof b === "number") return a - b;

  const aStr = String(a);
  const bStr = String(b);

  // date?
  const aDate = Date.parse(aStr);
  const bDate = Date.parse(bStr);
  if (!Number.isNaN(aDate) && !Number.isNaN(bDate)) return aDate - bDate;

  return aStr.localeCompare(bStr, "it", { numeric: true, sensitivity: "base" });
}

function sortSig(s: SortItem[]): string {
  return (s || []).map((x) => `${x.field}:${x.dir}`).join("|");
}

function migrateColumns(cfg: any): ColumnDef[] {
  const raw = cfg?.columns;
  const src: any[] =
    Array.isArray(asJs(raw)) && asJs(raw).length > 0
      ? asJs(raw)
      : DEFAULT_COLUMNS;

  const normalized = src
    .map((c: any) => ({
      id: String(c.id || ""),
      label: String(c.label || ""),
      field: String(c.field || ""),
      width: num(c.width, 150),
    }))
    .filter((c: ColumnDef) => !!c.field);

  const used = new Set<string>();
  const findByField = (field: string): ColumnDef | null => {
    const target = String(field || "").toLowerCase();
    return (
      normalized.find((c) => String(c.field || "").toLowerCase() === target) ||
      null
    );
  };
  const take = (
    fallback: ColumnDef,
    existing?: ColumnDef | null,
  ): ColumnDef => {
    const base = existing || findByField(fallback.field);
    const field = String(base?.field || fallback.field);
    used.add(field.toLowerCase());
    return {
      id: String(base?.id || fallback.id),
      label: fallback.label,
      field,
      width: num(base?.width, fallback.width),
    };
  };
  const takeFixedField = (
    fallback: ColumnDef,
    existing?: ColumnDef | null,
  ): ColumnDef => {
    const base = existing || findByField(fallback.field);
    const baseField = String(base?.field || "");
    if (baseField) used.add(baseField.toLowerCase());
    used.add(String(fallback.field || "").toLowerCase());
    return {
      id: fallback.id,
      label: fallback.label,
      field: fallback.field,
      width: num(base?.width, fallback.width),
    };
  };

  // Ordine operativo: prima identificazione/origine del rapporto, poi lettura
  // operativa per il ruolo corrente. Le colonne procedimentali sono raggruppate
  // visivamente nell'header: stato istruttoria + mittente + destinatario + ultimo agg.
  const out: ColumnDef[] = [
    takeFixedField(
      {
        id: "col_numero_rilevazione",
        label: "N. rilevazione",
        field: V_NUMERO_RILEVAZIONE,
        width: 150,
      },
      findByField(V_NUMERO_RILEVAZIONE) || findByField(V_TIPO_PRATICA),
    ),
    take({
      id: "col_origine",
      label: "Origine",
      field: V_ORIGINE,
      width: 80,
    }),
    takeFixedField(
      {
        id: "col_numero",
        label: "N. rapporto",
        field: V_NUMERO_PRATICA,
        width: 140,
      },
      findByField(V_NUMERO_PRATICA),
    ),
    take({
      id: "col_accertamento_numero",
      label: "N. atto",
      field: V_NUMERO_VERBALE,
      width: 120,
    }),
    take({
      id: "col_data",
      label: "Data rilevazione",
      field: "data_rilevazione",
      width: 140,
    }),
    take({
      id: "col_stato",
      label: "Il mio stato e il mio ruolo operativo",
      field: V_STATO,
      width: 170,
    }),
    take({
      id: "col_fase",
      label: "Fase istruttoria",
      field: V_FASE,
      width: 150,
    }),
    take({ id: "col_causale", label: "Stato pratica", field: V_CAUSALE, width: 250 }),
    take({
      id: "col_mittente",
      label: "Eseguito da",
      field: V_MITTENTE,
      width: 210,
    }),
    take({
      id: "col_prossima",
      label: "Trasmesso a",
      field: V_PROSSIMA,
      width: 210,
    }),
  ];

  // Mantieni eventuali altre colonne configurate, ma dopo quelle operative.
  for (const c of normalized) {
    const f = String(c.field || "").toLowerCase();
    if (!f || used.has(f)) continue;
    if (f === "objectid" || f === "oid" || f === "object_id") continue;
    if (f === V_TIPO_PRATICA) continue;
    if (f === V_ULTIMO || f === V_DATA_MSG) continue;
    out.push(c);
    used.add(f);
  }

  const dataMsg = findByField(V_DATA_MSG);
  out.push({
    id: String(dataMsg?.id || "col_data_msg"),
    label: "Ultimo agg.",
    field: V_DATA_MSG,
    width: num(dataMsg?.width, 150),
  });

  return out;
}

/**
 * Componente figlio di DataSourceComponent — raccoglie i record e li segnala al parent.
 * Usa useEffect con signature stabile per evitare loop infiniti.
 */
const GII_PORTAL = "https://cbsm-hub.maps.arcgis.com";

// ── LOG + Utenti: tabelle per colonne virtuali Mittente/Causale/Data msg ────
const LOG_TABLE_URL =
  "https://services2.arcgis.com/vH5RykSdaAwiEGOJ/arcgis/rest/services/GII_LOG_EVENTI_CICLI/FeatureServer/0";
const UTENTI_TABLE_URL =
  "https://services2.arcgis.com/vH5RykSdaAwiEGOJ/arcgis/rest/services/GII_VIEW_UTENTI_RO/FeatureServer/0";

type LogHistoryItem = {
  evento: string;
  ruolo: string;
  ruoloDest: string;
};

type LogEntry = {
  utente: string; // utente_operatore (mittente)
  ruolo: string; // ruolo_competente (es. "CS") (mittente)
  area: string; // area (es. "AGR")
  settore: string; // settore (es. "D1")
  evento: string; // evento_chiusura (causale)
  dt: number | null; // dt_chiusura (epoch ms)
  ruoloDest: string; // ruolo_destinatario (es. "RIT")
  utenteDest: string; // utente_destinatario (username)
  history?: LogHistoryItem[]; // eventi utili precedenti, ordinati dal più recente al più vecchio
};
type UtentiEntry = {
  username: string;
  full_name: string;
  nome: string;
  cognome: string;
  ruoloCod: string;
  area: number | null;
  areaCod: string;
  settore: number | null;
  settoreCod: string;
};

const AREA_LABELS: Record<string, string> = {
  AMM: "Affari Generali e P.F.",
  AGR: "Agraria",
  TEC: "Tecnica",
};
const SETTORE_LABELS: Record<string, string> = {
  CR: "Catasto, Ruoli e Servizi Territoriali",
  GI: "Gestione irrigua",
  D1: "Distretto 1 Quartu Sant’Elena",
  D2: "Distretto 2 Serramanna",
  D3: "Distretto 3 San Gavino",
  D4: "Distretto 4 Basso Sulcis",
  D5: "Distretto 5 Senorbì",
  D6: "Distretto 6 Cixerri",
  D7: "Distretto 7 San Sperate",
  DS: "Manutenzione opere di dreno e di scolo",
};

const AREA_FROM_TEXT_CODE: Record<string, "AMM" | "AGR" | "TEC"> = {
  AMM: "AMM",
  AGR: "AGR",
  TEC: "TEC",
};
const SETTORE_TEXT_CODES = new Set([
  "CR",
  "GI",
  "D1",
  "D2",
  "D3",
  "D4",
  "D5",
  "D6",
  "D7",
  "DS",
]);

type DomainLabelGroup = "area" | "settore" | "ruolo";
type DomainLabelMaps = Record<DomainLabelGroup, Record<string, string>>;

const EMPTY_DOMAIN_LABELS: DomainLabelMaps = {
  area: {},
  settore: {},
  ruolo: {},
};

function normalizeTextCode(v: any): string {
  return String(v ?? "")
    .trim()
    .toUpperCase();
}

function cloneEmptyDomainLabels(): DomainLabelMaps {
  return { area: {}, settore: {}, ruolo: {} };
}

function getDomainGroupFromFieldName(
  fieldName: string,
): DomainLabelGroup | null {
  const f = String(fieldName || "")
    .trim()
    .toLowerCase();
  if (f === "area" || f === "area_cod" || f === "areacod") return "area";
  if (
    f === "settore" ||
    f === "settore_cod" ||
    f === "settorecod" ||
    f === "id_settore"
  )
    return "settore";
  if (f === "ruolo_cod" || f === "ruolocod") return "ruolo";
  return null;
}

function normalizeDomainLookupKey(group: DomainLabelGroup, value: any): string {
  const text = normalizeTextCode(value);
  if (!text) return "";
  if (group === "area") {
    if (AREA_FROM_TEXT_CODE[text]) return AREA_FROM_TEXT_CODE[text];
    const n = Number(value);
    return Number.isFinite(n) ? normalizeAreaCode(n) : text;
  }
  if (group === "settore") {
    if (SETTORE_TEXT_CODES.has(text)) return text;
    const n = Number(value);
    return Number.isFinite(n) ? normalizeSettoreCode(n) : text;
  }
  if (group === "ruolo") {
    if (text === "RIA") return "RIA";
    if (text === "Istruttore amministrativo" || text === "IA-AMM") return "IA";
    return text;
  }
  return text;
}

function buildDomainLabelMapsFromFields(fields: any[]): DomainLabelMaps {
  const maps = cloneEmptyDomainLabels();
  for (const f of Array.isArray(fields) ? fields : []) {
    const group = getDomainGroupFromFieldName(String(f?.name || ""));
    const codedValues = f?.domain?.codedValues;
    if (!group || !Array.isArray(codedValues)) continue;
    for (const cv of codedValues) {
      const label = String(cv?.name ?? "").trim();
      if (!label) continue;
      const normalizedKey = normalizeDomainLookupKey(group, cv?.code);
      const rawKey = normalizeTextCode(cv?.code);
      if (normalizedKey) maps[group][normalizedKey] = label;
      if (rawKey) maps[group][rawKey] = label;
    }
  }
  return maps;
}

async function loadDomainLabelMaps(layerUrl: string): Promise<DomainLabelMaps> {
  const layer = await getLoadedFeatureLayer(layerUrl, ["*"]);
  return buildDomainLabelMapsFromFields(
    Array.isArray(layer?.fields) ? layer.fields : [],
  );
}

function getDomainLabel(
  domainLabels: DomainLabelMaps | null | undefined,
  group: DomainLabelGroup,
  code: any,
): string | null {
  const key = normalizeDomainLookupKey(group, code);
  if (!key) return null;
  const direct = domainLabels?.[group]?.[key];
  if (direct) return direct;
  const raw = normalizeTextCode(code);
  return raw ? domainLabels?.[group]?.[raw] || null : null;
}

function fallbackAreaLabel(code: any): string {
  const key = normalizeDomainLookupKey("area", code);
  return AREA_LABELS[key] || key || "—";
}

function fallbackSettoreLabel(code: any): string {
  const key = normalizeDomainLookupKey("settore", code);
  return SETTORE_LABELS[key] || key || "—";
}

function getAreaLabelFromCode(
  code: any,
  domainLabels?: DomainLabelMaps | null,
): string {
  return getDomainLabel(domainLabels, "area", code) || fallbackAreaLabel(code);
}

function getSettoreLabelFromCode(
  code: any,
  domainLabels?: DomainLabelMaps | null,
): string {
  return (
    getDomainLabel(domainLabels, "settore", code) || fallbackSettoreLabel(code)
  );
}

function resolveAreaCode(
  area: number | null | undefined,
  areaCod?: any,
): "AMM" | "AGR" | "TEC" | "" {
  const code = normalizeTextCode(areaCod);
  if (code && AREA_FROM_TEXT_CODE[code]) return AREA_FROM_TEXT_CODE[code];
  return normalizeAreaCode(area);
}

function resolveSettoreCode(
  settore: number | null | undefined,
  settoreCod?: any,
): string {
  const code = normalizeTextCode(settoreCod);
  if (code && SETTORE_TEXT_CODES.has(code)) return code;
  return normalizeSettoreCode(settore);
}

const WORKFLOW_ROLE_CODES = new Set([
  "TR", "IT", "CS", "RIT", "DT", "DA", "ADMIN", "RIA", "IA", "MON", "SUP",
]);

function resolveRoleCode(
  ruoloCod?: any,
  isAdmin?: boolean,
): string {
  const code = normalizeRoleDisplayCode(ruoloCod);
  if (code && WORKFLOW_ROLE_CODES.has(code)) return code;
  return isAdmin ? "ADMIN" : "";
}

function normalizeRoleDisplayCode(role: any): string {
  const raw = String(role || "")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
  if (raw === "RIA") return "RIA";
  if (raw === "IA") return "IA";
  if (raw.startsWith("CS")) return "CS";
  if (raw.startsWith("TR")) return "TR";
  if (raw.startsWith("IT") && raw !== "IA") return "IT";
  if (raw.startsWith("RIT") && raw !== "RIA") return "RIT";
  if (raw.startsWith("DT") || raw.startsWith("DIR")) return "DT";
  if (raw.startsWith("DA")) return "DA";
  if (raw.startsWith("ADMIN")) return "ADMIN";
  return raw;
}

function getQualificaLabel(role: any): string {
  switch (normalizeRoleDisplayCode(role)) {
    case "TR":
      return "Tecnico rilevatore";
    case "IT":
      return "Istruttore tecnico";
    case "CS":
      return "Capo Settore";
    case "RIT":
      return "Responsabile istruttoria tecnica";
    case "DT":
      return "Direttore d’Area";
    case "IA":
      return "Istruttore amministrativo";
    case "RIA":
      return "Responsabile istruttoria amministrativa";
    case "DA":
      return "Direttore Area AA. GG. e P.F.";
    case "ADMIN":
      return "Amministratore";
    default:
      return "";
  }
}

function cleanNomeCognome(value: any): string {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim();
}

function getUtenteNomeCognome(utente?: UtentiEntry | null): string {
  const nome = cleanNomeCognome(utente?.nome || "");
  const cognome = cleanNomeCognome(utente?.cognome || "");
  const composed = cleanNomeCognome(`${nome} ${cognome}`.trim());
  if (composed) return composed;
  return cleanNomeCognome(utente?.full_name || "");
}

function normalizePersonaRoleForMatch(role: any, area?: any): string {
  const r = normalizeRoleDisplayCode(role);
  if (r === "RIA" || r === "IA") return r;
  const a = normalizePersonaAreaForMatch(area, r);
  return r;
}

function normalizePersonaAreaForMatch(area: any, role?: any): string {
  const roleCode = normalizeRoleDisplayCode(role);
  if (roleCode === "RIA" || roleCode === "IA" || roleCode === "DA")
    return "AMM";

  const text = normalizeTextCode(area);
  if (AREA_FROM_TEXT_CODE[text]) return AREA_FROM_TEXT_CODE[text];

  const n = Number(area);
  return Number.isFinite(n) ? normalizeAreaCode(n) : "";
}

function normalizePersonaSettoreForMatch(settore: any): string {
  const text = normalizeTextCode(settore);
  if (SETTORE_TEXT_CODES.has(text)) return text;

  const n = Number(settore);
  return Number.isFinite(n) ? normalizeSettoreCode(n) : "";
}

function getUtenteEntryRoleCode(utente?: UtentiEntry | null): string {
  if (!utente) return "";
  return normalizePersonaRoleForMatch(
    utente.ruoloCod,
    utente.areaCod || utente.area,
  );
}

function getUtenteEntryAreaCode(utente?: UtentiEntry | null): string {
  if (!utente) return "";
  return resolveAreaCode(utente.area, utente.areaCod);
}

function getUtenteEntrySettoreCode(utente?: UtentiEntry | null): string {
  if (!utente) return "";
  return resolveSettoreCode(utente.settore, utente.settoreCod);
}

function resolveUtenteForPersona(
  utentiMap: Map<string, UtentiEntry> | null,
  ruolo: string,
  area: string,
  settore: string,
  usernameOrName?: string,
): UtentiEntry | null {
  if (!utentiMap) return null;

  const rawUser = String(usernameOrName || "").trim();
  const uname = rawUser.toLowerCase();
  const targetRole = normalizePersonaRoleForMatch(ruolo, area);
  const targetArea = normalizePersonaAreaForMatch(area, ruolo);
  const targetSettore = normalizePersonaSettoreForMatch(settore);
  const needsSettore =
    (targetRole === "TR" || targetRole === "IT" || targetRole === "CS") && targetArea !== "AMM";

  const matchesContext = (entry: UtentiEntry | null | undefined): boolean => {
    if (!entry) return false;
    if (targetRole && getUtenteEntryRoleCode(entry) !== targetRole) return false;
    if (targetArea && getUtenteEntryAreaCode(entry) !== targetArea) return false;
    if (needsSettore && targetSettore && getUtenteEntrySettoreCode(entry) !== targetSettore) return false;
    return true;
  };

  const direct = uname ? utentiMap.get(uname) : null;
  if (direct && matchesContext(direct)) return direct;

  // Con assegnazioni multiple lo stesso username può comparire più volte: si cerca
  // prima la riga che coincide con ruolo/area/settore del LOG.
  if (targetRole) {
    for (const entry of utentiMap.values()) {
      if (uname && String(entry.username || "").trim().toLowerCase() !== uname) continue;
      if (matchesContext(entry)) return entry;
    }
    // Se e' stato fornito uno username, non si deve mai sostituire la persona
    // con un altro utente che possiede il ruolo richiesto. Il ruolo operativo
    // appartiene all'evento/pratica; GII_utenti serve a risolvere l'anagrafica.
    if (!uname) {
      for (const entry of utentiMap.values()) if (matchesContext(entry)) return entry;
    }
  }

  if (direct) return direct; // fallback anagrafico: nome/cognome restano comunque corretti
  const cleanCandidate = cleanNomeCognome(rawUser).toLowerCase();
  if (cleanCandidate && cleanCandidate !== "—") {
    for (const entry of utentiMap.values()) {
      const entryName = getUtenteNomeCognome(entry).toLowerCase();
      if (entryName && entryName === cleanCandidate) return entry;
    }
  }
  return null;
}

function formatPersonaDisplay(nomeCognome: string, qualifica: string): string {
  const name = cleanNomeCognome(nomeCognome) || "—";
  const role = String(qualifica || "").trim();
  return role ? `${name}\n${role}` : name;
}

function getPersonaDisplayParts(value: any): { name: string; role: string } {
  const raw = String(value || "").trim();
  if (!raw || raw === "—") return { name: "—", role: "" };
  const lines = raw
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
  const name = lines[0] || "—";
  const role = (lines[1] || "").replace(/^\((.*)\)$/u, "$1").trim();
  return { name, role };
}

function getPersonaDisplayTitle(value: any): string {
  const p = getPersonaDisplayParts(value);
  return p.role ? `${p.name} — ${p.role}` : p.name;
}

function PersonaCell(props: { value: string }) {
  const p = getPersonaDisplayParts(props.value);
  return (
    <div className="personaCell">
      <div className="personaName">{p.name}</div>
      {p.role && (
        <>
          <span className="myStateCellSeparator" aria-hidden />
          <div className="personaRole">{p.role}</div>
        </>
      )}
    </div>
  );
}

/**
 * Formatta una persona (mittente) nel formato visuale richiesto:
 *   Nome Cognome
 *   Qualifica
 */
function formatPersona(
  ruolo: string,
  area: string,
  settore: string,
  username: string,
  utentiMap: Map<string, UtentiEntry> | null,
): string {
  const utente = resolveUtenteForPersona(
    utentiMap,
    ruolo,
    area,
    settore,
    username,
  );
  return formatPersonaDisplay(
    getUtenteNomeCognome(utente),
    // Il ruolo visualizzato e' quello svolto nell'evento di workflow, non il
    // ruolo principale/di grado maggiore eventualmente presente in GII_utenti.
    getQualificaLabel(ruolo),
  );
}

/**
 * Formatta il destinatario dal LOG nel formato visuale richiesto.
 * Usa il profilo del destinatario in GII_utenti per risolvere nome/cognome
 * e ruolo effettivo.
 */
function formatPersonaDest(
  ruoloDest: string,
  logArea: string,
  logSettore: string,
  usernameDest: string,
  utentiMap: Map<string, UtentiEntry> | null,
): string {
  const destEntry = resolveUtenteForPersona(
    utentiMap,
    ruoloDest,
    logArea,
    logSettore,
    usernameDest,
  );
  return formatPersonaDisplay(
    getUtenteNomeCognome(destEntry),
    // Anche per il destinatario la qualifica appartiene al passaggio di
    // workflow; un eventuale multi-ruolo dello stesso utente non deve cambiarla.
    getQualificaLabel(ruoloDest),
  );
}

// Cache globale utenti (sopravvive a re-render ma non a refresh pagina)
let _utentiMapCache: Map<string, UtentiEntry> | null = null;
let _utentiMapLoading = false;

// Cache dei FeatureLayer caricati: evita di ricreare/caricare lo stesso layer
// a ogni refresh dell'elenco o delle colonne virtuali.
const _loadedFeatureLayerCache: Record<string, Promise<any>> = {};

async function getLoadedFeatureLayer(
  url: string,
  outFields?: string[],
): Promise<any> {
  const key = String(url || "").trim();
  if (!key) throw new Error("FeatureLayer URL non valorizzato");
  if (!_loadedFeatureLayerCache[key]) {
    _loadedFeatureLayerCache[key] = (async () => {
      const FL = await loadEsriModule<any>("esri/layers/FeatureLayer");
      const layer = new FL({
        url: key,
        outFields: (outFields && outFields.length ? outFields : ["*"]) as any,
      });
      if (typeof layer.load === "function") {
        try {
          await layer.load();
        } catch {}
      }
      return layer;
    })();
  }
  return _loadedFeatureLayerCache[key];
}

function loadEsriModule<T = any>(path: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const req = (window as any).require;
    if (!req) {
      reject(new Error("AMD require non disponibile"));
      return;
    }
    try {
      req(
        [path],
        (mod: T) => resolve(mod),
        (err: any) => reject(err),
      );
    } catch (e) {
      reject(e);
    }
  });
}

function normalizeAreaCode(
  area: number | null | undefined,
): "AMM" | "AGR" | "TEC" | "" {
  if (area === 1) return "AMM";
  if (area === 2) return "AGR";
  if (area === 3) return "TEC";
  return "";
}

/** Restituisce il codice ruolo corrente. */
function getEffectiveRole(
  ruoloLabel: string,
  area: number | null | undefined,
): string {
  const r = String(ruoloLabel || "").toUpperCase();
  return r;
}

function normalizeSettoreCode(settore: number | null | undefined): string {
  const map: Record<number, string> = {
    1: "CR",
    2: "GI",
    3: "D1",
    4: "D2",
    5: "D3",
    6: "D4",
    7: "D5",
    8: "D6",
    9: "DS",
    10: "D7",
  };
  return settore != null ? map[Number(settore)] || "" : "";
}

function getFirstValue(d: any, names: string[]): any {
  for (const name of names) {
    const v = pickField(d, name);
    if (v !== null && v !== undefined && v !== "") return v;
  }
  return "";
}

function getAreaCodeFromRecord(
  d: any,
): "AMM" | "AGR" | "TEC" | "" {
  const raw = getFirstValue(d, [
    "area_cod",
    "Area_cod",
    "AREA_COD",
    "area",
    "Area",
  ]);
  const code = normalizeTextCode(raw);
  if (AREA_FROM_TEXT_CODE[code]) return AREA_FROM_TEXT_CODE[code];
  const n = Number(raw);
  return Number.isFinite(n) ? normalizeAreaCode(n) : "";
}

function getAreaDisplayFromRecord(
  d: any,
  domainLabels?: DomainLabelMaps | null,
): string {
  const code = getAreaCodeFromRecord(d);
  return getAreaLabelFromCode(code, domainLabels);
}

function getSettoreCodeFromRecord(d: any): string {
  const raw = getFirstValue(d, [
    "settore_cod",
    "Settore_cod",
    "SETTORE_COD",
    "settore",
    "Settore",
    "id_settore",
  ]);
  const text = normalizeTextCode(raw);
  if (SETTORE_TEXT_CODES.has(text)) return text;
  const n = Number(raw);
  return Number.isFinite(n) ? normalizeSettoreCode(n) : "";
}

function getSettoreDisplayFromRecord(
  d: any,
  domainLabels?: DomainLabelMaps | null,
): string {
  const code = getSettoreCodeFromRecord(d);
  return getSettoreLabelFromCode(code, domainLabels);
}

function getDateOnlyMsFromInput(
  value: string,
  endOfDay = false,
): number | null {
  if (!value) return null;
  const t = Date.parse(`${value}T${endOfDay ? "23:59:59" : "00:00:00"}`);
  return Number.isNaN(t) ? null : t;
}

function pickReportDateMs(d: any, configuredField?: string): number | null {
  const rilMs = pickRilevazioneDateMs(d, configuredField);
  if (rilMs !== null) return rilMs;
  const candidates = [
    "data_rapporto",
    "dt_rapporto",
    "CreationDate",
    "creationDate",
    "creationdate",
    "CREATIONDATE",
  ];
  for (const name of candidates) {
    const ms = parseToMs(pickField(d, name));
    if (ms !== null) return ms;
  }
  return null;
}

function pickTecnicoIstruttore(d: any): string {
  return String(
    getFirstValue(d, [
      "it_assegnato_nome",
      "it_assegnato_username",
    ]) || "",
  );
}

function pickTecnicoRilevatore(d: any): string {
  return String(
    getFirstValue(d, [
      "tecnico_rilevatore",
      "Tecnico_rilevatore",
      "TECNICO_RILEVATORE",
      "tr_nome",
      "TR_nome",
      "tecnico_rilevatore_nome",
      "nome_tecnico_rilevatore",
      "utente_loggato",
      "created_user",
      "Creator",
      "creator",
    ]) || "",
  );
}

// Parte numerica di un numero di pratica (R-25/2026 → 25, A-12/2026 → 12, 83 → 83).
function numeroPraticaCifre(v: any): string {
  const m = String(v ?? "").trim().match(/^[A-Za-z]*\s*-?\s*(\d+)/);
  return m ? String(Number(m[1])) : "";
}

// Ricerca per numero, come nel Report: con il tipo scelto confronta solo quel numero,
// con "Tutti" i numeri di rilevazione, rapporto e atto; il confronto è esatto.
// Con un tipo e senza numero: Rapporto e Atto trovano le pratiche che ne hanno uno, Rilevazione tutte.
function matchNumeroPratica(d: any, tipo: string, cifre: string): boolean {
  const n = cifre ? String(Number(cifre)) : "";
  const ril = numeroPraticaCifre(d?.OBJECTID ?? d?.ObjectId ?? d?.objectid ?? d?.objectId);
  const rap = numeroPraticaCifre(pickOfficialRapportoNumber(d));
  const att = numeroPraticaCifre(pickVerbaleNumber(d));
  if (tipo === "rilevazione") return !n || ril === n;
  if (tipo === "rapporto") return n ? rap === n : !!rap;
  if (tipo === "atto") return n ? att === n : !!att;
  return !n || ril === n || rap === n || att === n;
}

function pickComparableDisplayValue(
  d: any,
  field: string,
  domainLabels?: DomainLabelMaps | null,
): any {
  const f = String(field || "").toLowerCase();
  if (f === "area" || f === "area_cod")
    return getAreaDisplayFromRecord(d, domainLabels);
  if (f === "settore" || f === "settore_cod" || f === "id_settore")
    return getSettoreDisplayFromRecord(d, domainLabels);
  return pickField(d, field);
}

function pickRuntimeViewForUser(
  user: GiiUserInfo | null,
): RuntimeDsView | null {
  if (!user) return null;
  const role = resolveRoleCode(
    user.ruoloCod,
    user.isAdmin,
  );
  const areaCode = resolveAreaCode(user.area, user.areaCod);
  const settoreCode = resolveSettoreCode(user.settore, user.settoreCod);
  return pickGiiRuntimeView({
    roleCode: role,
    areaCode,
    settoreCode,
    isAdmin: user.isAdmin,
  });
}

function makeRuntimeRecord(
  attrs: any,
  idFieldName: string,
  sourceKey: string,
): DataRecord {
  const id = String(
    attrs?.[idFieldName] ?? attrs?.OBJECTID ?? attrs?.objectid ?? "",
  );
  return {
    getData: () => attrs,
    getId: () => id,
    dataSource: { id: sourceKey },
  } as any;
}

async function createRuntimeFeatureLayerProxy(
  view: RuntimeDsView,
  recordsRef: { current: DataRecord[] },
): Promise<any> {
  const layer = await getLoadedFeatureLayer(view.layerUrl, ["*"]);
  const idFieldName = String(layer?.objectIdField || "OBJECTID");
  const schemaFields: Record<string, any> = {};
  const fields = Array.isArray(layer?.fields) ? layer.fields : [];
  for (const f of fields) {
    if (!f?.name) continue;
    schemaFields[String(f.name)] = {
      alias: String(f.alias || f.name),
      type: String(f.type || ""),
    };
  }
  const query = async (q: any) => {
    const res = await layer.queryFeatures({
      where: q?.where || "1=1",
      outFields: (Array.isArray(q?.outFields) && q.outFields.length
        ? q.outFields
        : ["*"]) as any,
      returnGeometry: !!q?.returnGeometry,
      num: q?.pageSize || q?.num || undefined,
    });
    const recs = (res?.features || []).map((f: any) => {
      const attrs = f?.attributes || {};
      const oidVal = Number(
        attrs?.[idFieldName] ?? attrs?.OBJECTID ?? attrs?.objectid,
      );
      let recordAttrs = attrs;
      if (Number.isFinite(oidVal)) {
        try {
          const cached = writeSelectedFeatureCache(
            view.layerUrl,
            oidVal,
            idFieldName,
            attrs,
            "list",
          );
          // Se un cw operativo ha appena salvato il record, ArcGIS puo' restituire
          // per pochi istanti attributi ancora vecchi. In quel caso usiamo la cache
          // ottimistica prodotta dall'azione, cosi' chip/stato elenco si aggiornano
          // subito e non restano su "Da prendere in carico" dopo la presa.
          if (cached?.data && cached.source === "edit")
            recordAttrs = cached.data;
        } catch {}
      }
      return makeRuntimeRecord(recordAttrs, idFieldName, view.layerUrl);
    });
    recordsRef.current = recs;
    return { records: recs };
  };
  return {
    id: `runtime:${view.key}`,
    getIdField: () => idFieldName,
    getSchema: () => ({ fields: schemaFields, idField: idFieldName }),
    getLabel: () => view.viewName,
    getRecords: () => recordsRef.current,
    getLayer: () => layer,
    getJSAPILayer: () => layer,
    getJsApiLayer: () => layer,
    layer,
    query,
    getDataSourceJson: () => ({ url: view.layerUrl }),
  };
}

function publishRuntimeSelection(p: {
  oid: number;
  layerUrl: string;
  serviceUrl: string;
  idFieldName: string;
  viewName: string;
  data?: any;
  operationalRole?: string;
  operationalRoleLabel?: string;
}) {
  try {
    writeGiiPracticeSelectionContext();
    sessionStorage.setItem("GII_SELECTED_OID", String(p.oid));
    sessionStorage.setItem("GII_SELECTED_LAYER_URL", p.layerUrl);
    sessionStorage.setItem("GII_SELECTED_SERVICE_URL", p.serviceUrl);
    sessionStorage.setItem("GII_SELECTED_IDFIELD", p.idFieldName);
    sessionStorage.setItem("GII_SELECTED_VIEW_NAME", p.viewName);
    if (p.operationalRole) sessionStorage.setItem("GII_SELECTED_OPERATIONAL_ROLE", p.operationalRole);
    else sessionStorage.removeItem("GII_SELECTED_OPERATIONAL_ROLE");
    if (p.operationalRoleLabel) sessionStorage.setItem("GII_SELECTED_OPERATIONAL_ROLE_LABEL", p.operationalRoleLabel);
    else sessionStorage.removeItem("GII_SELECTED_OPERATIONAL_ROLE_LABEL");
    try {
      sessionStorage.removeItem("GII_SELECTED_DATA");
    } catch {}
    if (p.data && typeof p.data === "object") {
      try {
        writeSelectedFeatureCache(
          p.layerUrl,
          p.oid,
          p.idFieldName,
          p.data,
          "list",
        );
      } catch {}
    }
    const nextSel: any = stampGiiPracticePayload({
      oid: p.oid,
      layerUrl: p.layerUrl,
      serviceUrl: p.serviceUrl,
      idFieldName: p.idFieldName,
      viewName: p.viewName,
      operationalRole: p.operationalRole || '',
      operationalRoleLabel: p.operationalRoleLabel || '',
      ts: Date.now(),
    });
    try {
      (window as any).__giiSelection = nextSel;
    } catch {}
    window.dispatchEvent(
      new CustomEvent("gii-selection-changed", { detail: nextSel }),
    );
  } catch {}
}

// Best-effort: prova a capire se l'utente è amministratore AGOL (org_admin),
// anche quando l'Header non valorizza isAdmin.
function inferIsOrgAdminFromSession(): boolean {
  try {
    const sm = SessionManager.getInstance();
    const session: any =
      sm?.getMainSession?.() || sm?.getSessionByUrl?.(GII_PORTAL);
    const role =
      session?.user?.role ??
      session?.userInfo?.role ??
      session?.portalUser?.role ??
      session?.portal?.user?.role ??
      session?.portal?.userInfo?.role ??
      session?.portalSelf?.user?.role ??
      session?.portalSelf?.user?.userRole ??
      session?.userRole;

    if (role) {
      const r = String(role).toLowerCase();
      if (r.includes("admin")) return true;
    }

    const priv =
      session?.user?.privileges ??
      session?.userInfo?.privileges ??
      session?.portalUser?.privileges ??
      session?.portal?.user?.privileges ??
      session?.portal?.userInfo?.privileges;

    if (Array.isArray(priv)) {
      const p = priv.map((x) => String(x).toLowerCase());
      if (
        p.some(
          (x) =>
            x.includes("portal:admin") ||
            x.includes("portal:administrator") ||
            x.includes("orgadmin") ||
            x.includes("administrator"),
        )
      ) {
        return true;
      }
    }

    if (session?.isAdmin === true) return true;
  } catch {}
  return false;
}

function getServiceKeyFromDataSourceId(dsId: string): string {
  try {
    const ds = DataSourceManager.getInstance().getDataSource(dsId);
    const j: any = ds?.getDataSourceJson?.() || (ds as any)?.dataSourceJson;
    const url = String(j?.url || "");
    const part = url.split("/rest/services/")[1] || "";
    const name = (part.split("/FeatureServer")[0] || "").trim();
    if (name) return name.toUpperCase();
    const lbl = String(ds?.getLabel?.() || "").trim();
    return lbl ? lbl.toUpperCase() : dsId;
  } catch {
    return dsId;
  }
}

function getRecordUniqKey(
  rec: DataRecord,
  dsId: string,
  svcCache: Map<string, string>,
): string {
  const svc =
    svcCache.get(dsId) ||
    (svcCache.set(dsId, getServiceKeyFromDataSourceId(dsId)),
    svcCache.get(dsId)!);
  const d: any = rec?.getData?.() || {};
  const gid = d?.GlobalID ?? d?.globalid ?? d?.globalId ?? d?.GLOBALID ?? null;
  if (gid !== null && gid !== undefined && String(gid).trim() !== "")
    return `GID|${String(gid).trim()}`;
  const oid = d?.OBJECTID ?? d?.ObjectId ?? d?.objectid ?? d?.objectId ?? null;
  if (oid !== null && oid !== undefined && String(oid).trim() !== "")
    return `${svc}|OID|${String(oid).trim()}`;
  const rid = (rec as any)?.getId?.() || (rec as any)?.id || "";
  return `${svc}|RID|${String(rid)}`;
}

function getRecordObjectIdValue(
  rec: DataRecord | null | undefined,
  idFieldName?: string,
  fallbackRid?: string,
): number | null {
  try {
    const d: any = rec?.getData?.() || {};
    const raw =
      (idFieldName ? d?.[idFieldName] : undefined) ??
      d?.OBJECTID ??
      d?.ObjectId ??
      d?.objectid ??
      d?.objectId ??
      fallbackRid;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  } catch {
    const n = Number(fallbackRid);
    return Number.isFinite(n) ? n : null;
  }
}

// Legge il profilo utente caricato dall'Header (unica fonte).
function readGiiUserFromHeader(): GiiUserInfo | null {
  const cached: any = (window as any).__giiUserRole;
  if (!cached?.username) return null;

  const gruppo = String(cached.gruppo || "");
  const inferredAdmin = inferIsOrgAdminFromSession();
  const cachedRoleCode = resolveRoleCode(
    cached.ruoloCod ?? cached.ruolo_cod,
    false,
  );
  const isWorkflowAdmin =
    cachedRoleCode === "ADMIN" ||
    !!cached.isWorkflowAdmin;
  const isAdmin =
    (cachedRoleCode !== "MON" && cachedRoleCode !== "SUP") && (!!cached.isAdmin || inferredAdmin || isWorkflowAdmin);

  const area = cached.area != null ? Number(cached.area) : null;
  const settore = cached.settore != null ? Number(cached.settore) : null;
  const areaCod = resolveAreaCode(area, cached.areaCod ?? cached.area_cod);
  const settoreCod = resolveSettoreCode(
    settore,
    cached.settoreCod ?? cached.settore_cod,
  );
  const ruoloCod = resolveRoleCode(
    cached.ruoloCod ?? cached.ruolo_cod,
    isAdmin,
  );
  const ruoloLabel = ruoloCod || (isAdmin ? "ADMIN" : "");

  const rawAssignments = Array.isArray(cached.assignments) ? cached.assignments : [];
  const assignments: GiiAssignment[] = rawAssignments.map((a: any) => {
    const aArea = a?.area != null ? Number(a.area) : null;
    const aSettore = a?.settore != null ? Number(a.settore) : null;
    const aAreaCod = resolveAreaCode(aArea, a?.areaCod ?? a?.area_cod);
    const aRuoloCod = resolveRoleCode(a?.ruoloCod ?? a?.ruolo_cod, false);
    return {
      ruoloCod: aRuoloCod, ruoloLabel: aRuoloCod,
      ruoloFull: String(a?.ruoloFull || a?.profiloLabel || aRuoloCod),
      profiloLabel: String(a?.profiloLabel || a?.ruoloFull || aRuoloCod),
      area: aArea, areaCod: aAreaCod, areaFull: String(a?.areaFull || ""),
      settore: aSettore, settoreCod: resolveSettoreCode(aSettore, a?.settoreCod ?? a?.settore_cod), settoreFull: String(a?.settoreFull || ""),
      gruppo: String(a?.gruppo || ""),
    };
  });
  if (!assignments.length) assignments.push({
    ruoloCod, ruoloLabel, area, areaCod, settore, settoreCod, gruppo
  });

  return {
    username: String(cached.username),
    ruoloCod,
    ruoloLabel,
    area,
    areaCod,
    settore,
    settoreCod,
    gruppo,
    isAdmin,
    assignments,
  };
}

// Verifica rapida: esiste un utente autenticato (senza chiamate di rete)
function isSignedInNow(): boolean {
  try {
    const sm = SessionManager.getInstance();
    const session: any =
      sm?.getMainSession?.() || sm?.getSessionByUrl?.(GII_PORTAL);
    const u = session?.username || session?.userId || "";
    return !!u;
  } catch {
    return false;
  }
}

type GiiSidebarHit = {
  layout: HTMLElement;
  normal: HTMLElement;
  collapsable: HTMLElement;
  divider: HTMLElement;
};

function giiFindNearestLayoutSidebar(
  host: HTMLElement | null,
): GiiSidebarHit | null {
  if (!host) return null;
  try {
    let cur: HTMLElement | null = host.parentElement;
    while (cur && cur !== document.body) {
      if (String(cur.className || "").includes("widget-sidebar-layout")) {
        const inner = cur.children[0] as HTMLElement | undefined;
        if (!inner) {
          cur = cur.parentElement;
          continue;
        }
        const normal = Array.from(inner.children || []).find((c) =>
          String((c as HTMLElement).className || "").includes("side-normal"),
        ) as HTMLElement | undefined;
        const collapsable = Array.from(inner.children || []).find((c) =>
          String((c as HTMLElement).className || "").includes(
            "side-collapsable",
          ),
        ) as HTMLElement | undefined;
        const divider = inner.children[1] as HTMLElement | undefined;

        // Nella pagina Elenco pratiche il pannello sinistro è il lato FIRST
        // della Sidebar ExB (collapseSide FIRST) e quindi può risultare
        // "side-collapsable", non "side-normal". Nel cw editing, invece,
        // il widget è nel lato normal. La funzionalità è la stessa: bisogna
        // agganciare la Sidebar più vicina che contiene questo widget in uno
        // dei due pannelli, poi comandare il suo divisore reale con eventi
        // sintetici. Non usare portal/fixed e non agganciare Sidebar esterne.
        if (divider && normal && collapsable && (normal.contains(host) || collapsable.contains(host))) {
          return { layout: cur, normal, collapsable, divider };
        }
      }
      cur = cur.parentElement;
    }
  } catch {}
  return null;
}

function giiReadNearestLayoutSidebarBoundaryX(
  host: HTMLElement | null,
): number | null {
  const hit = giiFindNearestLayoutSidebar(host);
  if (!hit) return null;
  try {
    const dr = hit.divider.getBoundingClientRect();
    const x = dr.left + dr.width / 2;
    if (!Number.isFinite(x)) return null;
    return x;
  } catch {}
  return null;
}

const GII_ELENCO_SIDEBAR_DEFAULT_RATIO = 0.68;

function giiReadNearestLayoutSidebarDefaultBoundaryX(
  host: HTMLElement | null,
): number | null {
  const hit = giiFindNearestLayoutSidebar(host);
  if (!hit) return null;
  try {
    const r = hit.layout.getBoundingClientRect();
    if (!Number.isFinite(r.left) || !Number.isFinite(r.width) || r.width <= 0) {
      return null;
    }
    return r.left + r.width * GII_ELENCO_SIDEBAR_DEFAULT_RATIO;
  } catch {}
  return null;
}

function giiMoveNearestLayoutSidebarToX(
  host: HTMLElement | null,
  targetX: number | null,
): void {
  if (!host || targetX == null || !Number.isFinite(Number(targetX))) return;
  const hit = giiFindNearestLayoutSidebar(host);
  if (!hit) return;
  try {
    const dr = hit.divider.getBoundingClientRect();
    const startX = dr.left + dr.width / 2;
    const y = dr.top + dr.height / 2;
    const fire = (
      target: EventTarget,
      type: string,
      x: number,
      buttons: number,
    ) => {
      const opts = {
        bubbles: true,
        cancelable: true,
        clientX: x,
        clientY: y,
        screenX: x,
        screenY: y,
        button: 0,
        buttons,
      };
      try {
        target.dispatchEvent(
          new PointerEvent(type, {
            ...opts,
            pointerId: 1,
            pointerType: "mouse",
            isPrimary: true,
          }),
        );
      } catch {}
      try {
        target.dispatchEvent(
          new MouseEvent(type.replace("pointer", "mouse"), opts),
        );
      } catch {}
    };
    fire(hit.divider, "pointerdown", startX, 1);
    const steps = 12;
    for (let i = 1; i <= steps; i++) {
      const x = startX + ((Number(targetX) - startX) * i) / steps;
      fire(document, "pointermove", x, 1);
    }
    fire(document, "pointerup", Number(targetX), 0);
  } catch {}
}

// Determina il campo stato del ruolo corrente
function getStatoFieldForRuolo(ruoloLabel: string): string {
  const r = ruoloLabel.toUpperCase();
  if (r === "TR") return "stato_TR";
  if (r === "IT") return "stato_IT";
  if (r === "CS") return "stato_CS";
  if (r === "RIT") return "stato_RIT";
  if (r === "DT") return "stato_DT";
  if (r === "DA") return "determinazione_stato";
  if (r === "RIA") return "stato_RIA";
  if (r === "IA") return "stato_IA";
  return "stato_DT"; // fallback
}

// Priorità ordinamento operativo: prima ciò che devo prendere/lavorare,
// poi ciò che ho già rimandato/trasmesso ad altri, infine chiusi/non attivi.
function PracticeListWidget(props: Props) {
  const cfg: any = (props.config ?? defaultConfig) as any;

  const useDsImm: any = props.useDataSources ?? [];
  const useDsJs: any[] = asJs(useDsImm);

  // ── Rilevamento ruolo utente loggato ──────────────────────────────────────
  const [giiUser, setGiiUser] = React.useState<GiiUserInfo | null>(null);
  const [userLoading, setUserLoading] = React.useState(true);
  // notLogged: true quando non c'è utente autenticato → overlay bloccante
  const [notLogged, setNotLogged] = React.useState(false);
  const [domainLabels, setDomainLabels] =
    React.useState<DomainLabelMaps>(EMPTY_DOMAIN_LABELS);
  const elencoSidebarHostRef = React.useRef<HTMLDivElement | null>(null);
  const elencoSidebarDividerRef = React.useRef<HTMLElement | null>(null);
  const elencoSidebarAutoResettingRef = React.useRef(false);
  const elencoSidebarUserDraggingRef = React.useRef(false);
  const [elencoSidebarDirty, setElencoSidebarDirty] = React.useState(false);
  const [elencoSidebarReady, setElencoSidebarReady] = React.useState(false);
  const [oggettoLegendInfo, setOggettoLegendInfo] =
    React.useState<OggettoLegendInfo | null>(null);
  const oggettoLegendTouchTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (!oggettoLegendInfo) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOggettoLegendInfo(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [oggettoLegendInfo]);

  React.useEffect(() => {
    return () => {
      if (oggettoLegendTouchTimerRef.current != null) {
        window.clearTimeout(oggettoLegendTouchTimerRef.current);
      }
    };
  }, []);

  // Stesso accorgimento usato nel cw editing: l’overlay è locale al widget,
  // però il ramo ExB che lo contiene deve poter mostrare elementi fuori bordo.
  // Senza questo, il pulsante/riga restano sotto o tagliati dai contenitori
  // della colonna/sidebar, soprattutto quando il divisore nativo è invisibile.
  React.useEffect(() => {
    const touched: Array<{
      el: HTMLElement;
      zIndex: string;
      overflow: string;
      overflowX: string;
      overflowY: string;
      position: string;
    }> = [];

    const touch = (el: HTMLElement) => {
      try {
        const st = window.getComputedStyle(el);
        touched.push({
          el,
          zIndex: el.style.zIndex,
          overflow: el.style.overflow,
          overflowX: el.style.overflowX,
          overflowY: el.style.overflowY,
          position: el.style.position,
        });
        if (st.position === "static") el.style.position = "relative";
        el.style.setProperty("z-index", "2147483000", "important");
        el.style.setProperty("overflow", "visible", "important");
        el.style.setProperty("overflow-x", "visible", "important");
        el.style.setProperty("overflow-y", "visible", "important");
      } catch {}
    };

    try {
      let cur = elencoSidebarHostRef.current?.parentElement ?? null;
      while (cur && cur !== document.body) {
        const cls = String(cur.className || "");
        if (cls.includes("widget-sidebar-layout")) break;
        touch(cur);
        cur = cur.parentElement;
      }
    } catch {}

    return () => {
      for (const item of touched.reverse()) {
        try {
          item.el.style.zIndex = item.zIndex;
          item.el.style.overflow = item.overflow;
          item.el.style.overflowX = item.overflowX;
          item.el.style.overflowY = item.overflowY;
          item.el.style.position = item.position;
        } catch {}
      }
    };
  }, []);

  // Firma metadata datasource (label/url) per ricalcolare bestDsId quando ExB popola i datasource
  const [dsMetaSig, setDsMetaSig] = React.useState("");

  // --- Selection bridge boot reset ---
  // La selezione NON deve persistere tra refresh/riapertura pagina.
  // Facciamo il reset UNA sola volta per page-load qui nell'Elenco (source of truth),
  // cosi Azioni non mostra mai il record precedente quando l'Elenco non ha selezione.
  React.useEffect(() => {
    try {
      const w: any = window as any;
      if (w.__giiSelBootCleared) return;
      w.__giiSelBootCleared = true;
    } catch {}
    notifySelectionCleared();
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    let dividerEl: HTMLElement | null = null;
    let oldDividerZ = "";
    let oldDividerPosition = "";
    let oldDividerPointerEvents = "";
    let oldDividerCursor = "";

    const install = () => {
      if (cancelled) return false;
      const hit = giiFindNearestLayoutSidebar(elencoSidebarHostRef.current);
      if (!hit) {
        elencoSidebarDividerRef.current = null;
        setElencoSidebarReady(false);
        return false;
      }
      dividerEl = hit.divider;
      elencoSidebarDividerRef.current = hit.divider;
      oldDividerZ = hit.divider.style.zIndex;
      oldDividerPosition = hit.divider.style.position;
      oldDividerPointerEvents = hit.divider.style.pointerEvents;
      oldDividerCursor = hit.divider.style.cursor;
      hit.divider.style.setProperty("z-index", "2147483646", "important");
      hit.divider.style.setProperty("position", "relative", "important");
      // Come nel cw editing: il divisore nativo ExB resta il destinatario
      // degli eventi sintetici, ma non intercetta più il mouse né copre
      // il pulsante reset quando il divisore del Builder non è visibile.
      hit.divider.style.setProperty("pointer-events", "none", "important");
      hit.divider.style.setProperty("cursor", "default", "important");
      setElencoSidebarReady(true);

      // All'apertura della pagina l'Elenco deve partire dal default reale
      // del layout (68%). Se il browser/Builder conserva una larghezza
      // precedente, la riallineo subito senza mostrare il reset giallo.
      window.setTimeout(() => {
        if (cancelled || elencoSidebarUserDraggingRef.current) return;
        const host = elencoSidebarHostRef.current;
        const target = giiReadNearestLayoutSidebarDefaultBoundaryX(host);
        const x = giiReadNearestLayoutSidebarBoundaryX(host);
        if (target == null || x == null) return;
        if (Math.abs(Number(x) - Number(target)) > 2) {
          elencoSidebarAutoResettingRef.current = true;
          giiMoveNearestLayoutSidebarToX(host, target);
          window.setTimeout(() => {
            elencoSidebarAutoResettingRef.current = false;
            setElencoSidebarDirty(false);
          }, 450);
        } else {
          setElencoSidebarDirty(false);
        }
      }, 180);

      return true;
    };

    const installed = install();
    const t1 = installed ? 0 : window.setTimeout(install, 300);
    const t2 = installed ? 0 : window.setTimeout(install, 1000);

    return () => {
      cancelled = true;
      if (t1) window.clearTimeout(t1);
      if (t2) window.clearTimeout(t2);
      try {
        if (dividerEl) {
          dividerEl.style.zIndex = oldDividerZ;
          dividerEl.style.position = oldDividerPosition;
          dividerEl.style.pointerEvents = oldDividerPointerEvents;
          dividerEl.style.cursor = oldDividerCursor;
        }
      } catch {}
      elencoSidebarDividerRef.current = null;
      setElencoSidebarReady(false);
    };
  }, []);

  React.useEffect(() => {
    let cancelled = false;

    const syncDirty = () => {
      if (cancelled || elencoSidebarAutoResettingRef.current) return;
      const host = elencoSidebarHostRef.current;
      const target = giiReadNearestLayoutSidebarDefaultBoundaryX(host);
      const x = giiReadNearestLayoutSidebarBoundaryX(host);
      if (target == null || x == null) return;
      setElencoSidebarDirty(Math.abs(Number(x) - Number(target)) > 2);
    };

    const t = window.setTimeout(syncDirty, 250);
    const id = window.setInterval(syncDirty, 350);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
      window.clearInterval(id);
      setElencoSidebarDirty(false);
    };
  }, []);

  // ── Bootstrap contesto utente (solo dall'Header) ─────────────────────────
  React.useEffect(() => {
    let cancelled = false;

    const apply = () => {
      if (cancelled) return;

      const u = readGiiUserFromHeader();
      if (u) {
        setGiiUser(u);
        setNotLogged(false);
        setUserLoading(false);
        return;
      }

      // Nessun profilo dall'Header:
      // - non autenticato → overlay "Accesso richiesto"
      // - autenticato ma profilo non ancora pronto → resta in loading
      if (!isSignedInNow()) {
        setGiiUser(null);
        setNotLogged(true);
        setUserLoading(false);
      } else {
        setGiiUser(null);
        setNotLogged(false);
        setUserLoading(true);
      }
    };

    apply();
    window.addEventListener("gii:userLoaded", apply);
    return () => {
      cancelled = true;
      window.removeEventListener("gii:userLoaded", apply);
    };
  }, []);

  // Viste runtime effettive: una per ogni assegnazione, deduplicate per layer.
  const resolvedViews = React.useMemo(() => {
    if (!giiUser) return [] as RuntimeDsView[];
    if (giiUser.isAdmin) {
      const v = pickRuntimeViewForUser(giiUser);
      return v ? [v] : [];
    }
    const uniq = new Map<string, RuntimeDsView>();
    for (const a of giiUser.assignments || []) {
      const v = pickGiiRuntimeView({ roleCode: a.ruoloCod, areaCode: a.areaCod, settoreCode: a.settoreCod });
      if (v && !uniq.has(v.layerUrl)) uniq.set(v.layerUrl, v);
    }
    return Array.from(uniq.values());
  }, [giiUser]);
  const resolvedView = resolvedViews[0] || null; // compatibilità per i fallback non ancora migrati
  const getRuntimeViewForLayer = React.useCallback(
    (layerUrl?: string | null) => {
      const key = String(layerUrl || "").trim().toLowerCase();
      if (!key) return null;
      return (
        resolvedViews.find(
          (v) => String(v.layerUrl || "").trim().toLowerCase() === key,
        ) || null
      );
    },
    [resolvedViews],
  );

  const filteredUseDsJs: any[] = React.useMemo(() =>
    resolvedViews.map((v) => ({ dataSourceId: v.layerUrl, mainDataSourceId: v.layerUrl, rootDataSourceId: v.serviceUrl, __label: v.viewName })),
    [resolvedViews],
  );

  // Domini ufficiali AGOL del layer/vista runtime: fonte primaria per label Area/Settore.
  // I record continuano a determinare quali opzioni mostrare; i domini determinano come chiamarle.
  React.useEffect(() => {
    let cancelled = false;
    const layerUrls = resolvedViews.map(v => String(v.layerUrl || "").trim()).filter(Boolean);
    if (!layerUrls.length) {
      setDomainLabels(EMPTY_DOMAIN_LABELS);
      return () => {
        cancelled = true;
      };
    }
    (async () => {
      try {
        const merged = cloneEmptyDomainLabels();
        for (const layerUrl of layerUrls) {
          const labels = await loadDomainLabelMaps(layerUrl);
          for (const group of ["area", "settore", "ruolo"] as DomainLabelGroup[]) Object.assign(merged[group], labels[group]);
        }
        if (!cancelled) setDomainLabels(merged);
      } catch (ex) {
        console.warn(
          "[GII-Elenco] Domini AGOL non disponibili, uso fallback locale:",
          ex,
        );
        if (!cancelled) setDomainLabels(EMPTY_DOMAIN_LABELS);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [resolvedViews]);

  const supportReference = giiUser?.ruoloCod === "SUP" ? readGiiSupportRole((window as any).__giiUserRole) : "";
  const statoRuoloField = supportReference ? "__multi__" : (giiUser?.isAdmin || giiUser?.ruoloCod === "SUP" || giiUser?.ruoloCod === "MON") ? null : ((giiUser?.assignments?.length || 0) > 0 ? "__multi__" : null);

  // ── Enrichment: GII_LOG_EVENTI_CICLI + GII_utenti (colonne virtuali Mittente/Causale/Data) ──
  const logMapRef = React.useRef<Map<string, LogEntry>>(new Map());
  const [logVer, setLogVer] = React.useState(0);
  const utentiMapRef = React.useRef<Map<string, UtentiEntry> | null>(
    _utentiMapCache,
  );
  const lastLogGidSigRef = React.useRef("");
  const logLoadedRef = React.useRef(false);

  // ── Tab ruolo: In attesa mia / In attesa di altri / Tutte ────────────────────
  const ROLE_TABS = [
    { id: "attesa_mia", label: "In attesa mia" },
    { id: "attesa_altri", label: "In attesa di altri" },
    { id: "tutte", label: "Tutte le pratiche" },
  ];
  const [activeRoleTab, setActiveRoleTab] =
    React.useState<string>(() => readGiiSupportRole((window as any).__giiUserRole) ? "tutte" : "attesa_mia");
  React.useEffect(() => { if (supportReference) setActiveRoleTab("tutte"); }, [supportReference]);

  // Funzione filtro per tab ruolo
  const passesRoleTab = React.useCallback(
    (r: DataRecord, tabId: string): boolean => {
      if (!statoRuoloField || tabId === "tutte") return true;

      const d = r.getData?.() || {};
      const stato = computeDisplaySintetico(d);
      const label = labelNorm(txt(stato.label)).trim().toLowerCase();

      // La tab "In attesa mia" contiene solo pratiche su cui il ruolo
      // corrente deve agire adesso. La tab "In attesa di altri" contiene
      // le pratiche ancora operative presso altri ruoli; le pratiche respinte
      // sono chiuse e restano consultabili solo in "Tutte le pratiche".
      const isDraftIt = isInitialItDraft(d);
      const displayRole = normalizeWorkflowRole(stato.ruolo);
      const isAttesaMia =
        label === "da prendere in carico" ||
        label === "in carico" ||
        (isDraftIt && displayRole === "IT");
      const isRespinto =
        isRapportoRespintoChiuso(d) ||
        label === "respinto" ||
        label.startsWith("respint");

      if (tabId === "attesa_mia") return isAttesaMia;
      if (tabId === "attesa_altri") {
        if (isDraftIt) return displayRole !== "IT";
        return !isAttesaMia && !isRespinto && label !== "—";
      }
      return true;
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [
      statoRuoloField,
      supportReference,
      giiUser?.ruoloLabel,
      giiUser?.area,
      giiUser?.username,
      logVer,
    ],
  );

  const equalsUser = React.useCallback((a: any, b: any): boolean => {
    const sa = String(a ?? "")
      .trim()
      .toLowerCase();
    const sb = String(b ?? "")
      .trim()
      .toLowerCase();
    return !!sa && !!sb && sa == sb;
  }, []);

  const getAssignmentRole = React.useCallback((a: GiiAssignment): string =>
    getEffectiveRole(a?.ruoloCod || "", a?.area), []);

  const assignmentAppliesToRecord = React.useCallback((a: GiiAssignment, d: any): boolean => {
    const role = getAssignmentRole(a);
    if (!role) return false;
    if (role === "DA" || role === "RIA" || role === "IA") return isInFaseSanzionatoria(d);
    const recArea = getAreaCodeFromRecord(d);
    if (a.areaCod && recArea && a.areaCod !== recArea) return false;
    if (role === "IT" || role === "CS") {
      const recSettore = getSettoreCodeFromRecord(d);
      if (a.settoreCod && recSettore && a.settoreCod !== recSettore) return false;
    }
    return true;
  }, [getAssignmentRole]);

  const isVisibleUnderAssignment = React.useCallback((a: GiiAssignment, d: any): boolean => {
    if (!assignmentAppliesToRecord(a, d)) return false;
    const role = getAssignmentRole(a);
    if (role === "IA") return isPracticeAssignedToCurrentIa(d, { ...(giiUser as any), ruoloCod: a.ruoloCod, area: a.area, areaCod: a.areaCod, settore: a.settore, settoreCod: a.settoreCod } as any);
    if (role !== "IT") return true;

    const meUser = String(giiUser?.username || "").trim();
    const meName = String((giiUser as any)?.fullName ?? (giiUser as any)?.nome ?? (giiUser as any)?.displayName ?? "").trim();
    const opRaw = d["origine_pratica"];
    const opNum = opRaw !== null && opRaw !== undefined && opRaw !== "" ? Number(opRaw) : null;
    const tiUser = String(d["it_assegnato_username"] ?? "").trim();
    const tiName = String(d["it_assegnato_nome"] ?? "").trim();
    const assignedToMe = equalsUser(tiUser, meUser) || equalsUser(tiName, meUser) || (meName ? equalsUser(tiName, meName) : false);
    const creatorVals = [d["created_user"], d["Creator"], d["creator"], d["username"], d["user_name"], d["utente"], d["utente_ins"], d["created_by"], d["submitter"], d["owner"]];
    const createdByMe = creatorVals.some((v) => equalsUser(v, meUser) || (meName ? equalsUser(v, meName) : false));
    const hasTiWorkflow = hasRuoloData(d, "IT");
    if (opNum === 1) {
      if (!tiUser && !tiName && !hasTiWorkflow) return false;
      if (tiUser || tiName) return assignedToMe;
      return false;
    }
    if (opNum === 2) {
      if (tiUser || tiName) return assignedToMe;
      if (createdByMe) return true;
      return hasTiWorkflow;
    }
    return true;
  }, [assignmentAppliesToRecord, getAssignmentRole, giiUser, equalsUser]);

  const getVisibleAssignmentsForRecord = React.useCallback((d: any): GiiAssignment[] => {
    if (!giiUser || giiUser.isAdmin) return [];
    return (giiUser.assignments || []).filter((a) => isVisibleUnderAssignment(a, d));
  }, [giiUser, isVisibleUnderAssignment]);

  const isRecordVisibleForCurrentUser = React.useCallback(
    (r: DataRecord): boolean => {
      if (giiUser?.isAdmin || giiUser?.ruoloCod === "SUP") return true;
      if (giiUser?.ruoloCod === "MON") return false;
      const d: any = r.getData?.() || {};
      const archVal = d["GII_arch"] ?? d["gii_arch"] ?? d["GII_ARCH"];
      if (archVal !== null && archVal !== undefined && archVal !== "" && Number(archVal) === 1) return false;
      return getVisibleAssignmentsForRecord(d).length > 0;
    },
    [giiUser, getVisibleAssignmentsForRecord],
  );

  const filterByRoleTab = React.useCallback(
    (recs: DataRecord[]): DataRecord[] => {
      // La classificazione "In attesa mia / In attesa di altri / Tutte" dipende
      // anche dall'ultimo evento di workflow. Prima che il LOG sia stato caricato
      // non mostriamo classificazioni provvisorie, altrimenti la pratica può
      // comparire per un istante nella scheda sbagliata e poi spostarsi.
      if (statoRuoloField && !logLoadedRef.current) return [];
      if (!statoRuoloField || activeRoleTab === "tutte") return recs;
      return recs.filter((r) => passesRoleTab(r, activeRoleTab));
    },
    [statoRuoloField, activeRoleTab, passesRoleTab, logVer],
  );

  // Ordinamento priorità ruolo: prima ciò che devo lavorare, poi ciò che ho inviato ad altri.
  const sortByRolePriority = React.useCallback(
    (recs: DataRecord[]): DataRecord[] => {
      if (!statoRuoloField) return recs;
      const rank = (r: DataRecord): number => {
        const d = r.getData?.() || {};
        const view = computeDisplaySintetico(d);
        const label = labelNorm(txt(view.label))
          .trim()
          .toLowerCase();
        if (label === "da prendere in carico") return 0;
        if (label === "in carico") return 1;
        if (isInitialItDraft(d))
          return normalizeWorkflowRole(view.ruolo) === "IT" ? 1 : 2;
        if (
          label === "rimandato" ||
          label === "trasmesso" ||
          label === "istruttoria assegnata"
        )
          return 2;
        if (label === "respinto") return 3;
        return 4;
      };
      return [...recs].sort((ra, rb) => rank(ra) - rank(rb));
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [
      statoRuoloField,
      giiUser?.ruoloLabel,
      giiUser?.area,
      giiUser?.isAdmin,
      logVer,
    ],
  );

  // ── Un solo tab effettivo per sessione: la vista runtime scelta dal contesto utente ──
  const tabGroups = React.useMemo(() => {
    if (!resolvedViews.length) return [] as { label: string; dsIndices: number[] }[];
    return [{ label: "Tutte le assegnazioni", dsIndices: resolvedViews.map((_, i) => i) }];
  }, [resolvedViews]);

  const hasTabs = false;
  const [activeTab, setActiveTab] = React.useState<number>(0);

  // ── Raccolta record dalla sola vista runtime di sessione ──
  const [localSelectedByDs, setLocalSelectedByDs] = React.useState<
    Record<string, string>
  >({});
  const [localSelectedOid, setLocalSelectedOid] = React.useState<number | null>(null);
  const dsDataRef = React.useRef<
    Record<
      string,
      { recs: DataRecord[]; ds: DataSource | null; loading: boolean }
    >
  >({});
  const runtimeRecordsRef = React.useRef<DataRecord[]>([]);
  const prevUserRef = React.useRef<string>("");
  const [dsDataVer, setDsDataVer] = React.useState(0);
  // Incrementato solo dopo il reset completo del contesto utente. In questo
  // modo il caricamento riparte nel render successivo anche quando due ruoli
  // usano la stessa vista runtime (es. TI_D1 e CS_D1), senza sovrapporsi al reset.
  const [accountDataEpoch, setAccountDataEpoch] = React.useState(0);

  React.useEffect(() => {
    const cur = giiUser?.username || "";
    const prev = prevUserRef.current;
    if (cur === prev) return;
    prevUserRef.current = cur;

    const nextIsLoading = !!cur && resolvedViews.length > 0;

    runtimeRecordsRef.current = [];
    dsDataRef.current = {};
    if (resolvedViews.length) {
      for (const v of resolvedViews) dsDataRef.current[v.layerUrl] = { recs: [], ds: null as any, loading: nextIsLoading };
    } else dsDataRef.current["__none__"] = { recs: [], ds: null as any, loading: false };

    // Record, proxy e FeatureLayer caricati prima del cambio account non devono
    // sopravvivere alla nuova identità, anche se la URL della vista resta uguale.
    invalidateRuntimeProxyCache();
    for (const key of Object.keys(_loadedFeatureLayerCache)) {
      delete _loadedFeatureLayerCache[key];
    }

    // Azzera anche lo stato derivato del LOG: in caso contrario mergedRecs e
    // classificazione per ruolo possono continuare a usare lo snapshot precedente.
    logMapRef.current = new Map();
    lastLogGidSigRef.current = "";
    logLoadedRef.current = !nextIsLoading;

    setLocalSelectedByDs({});
    setLocalSelectedOid(null);
    setDsDataVer((v) => v + 1);
    setLogVer((v) => v + 1);
    setAccountDataEpoch((v) => v + 1);
    notifySelectionCleared();
  }, [giiUser?.username, resolvedViews]);

  const whereClause = txt(cfg.whereClause || "1=1");
  const pageSize = num(cfg.pageSize, 200);
  const isReady = !notLogged && !userLoading && !!giiUser?.username;

  const [listRefreshNonce, setListRefreshNonce] = React.useState(0);
  const [lastListRefreshAt, setLastListRefreshAt] = React.useState<
    number | null
  >(null);
  const preserveSelectionRefreshUntilRef = React.useRef<number>(0);

  const forceListRefresh = React.useCallback(
    (options?: { refreshAlerts?: boolean; preserveSelection?: boolean }) => {
      if (options?.preserveSelection) {
        preserveSelectionRefreshUntilRef.current = Date.now() + 10000;
      }
      // Forza anche il ricaricamento del LOG: il set dei GlobalID puo' restare
      // identico dopo un'azione (es. CS assegna a IT), ma l'ultimo evento cambia.
      // Senza azzerare questa firma l'elenco continua a mostrare l'oggetto vecchio
      // fino al refresh manuale della pagina/lista.
      lastLogGidSigRef.current = "";
      logLoadedRef.current = false;
      Object.keys(dsDataRef.current || {}).forEach((key) => {
        const entry = dsDataRef.current[key];
        if (entry) dsDataRef.current[key] = { ...entry, loading: true };
      });
      setDsDataVer((v) => v + 1);
      setListRefreshNonce((n) => n + 1);

      // Il pulsante "Aggiorna elenco" deve allineare anche la campanella:
      // elenco e allarmi sono due viste dello stesso stato operativo.
      if (options?.refreshAlerts) {
        try {
          window.dispatchEvent(
            new CustomEvent("gii-alerts-refresh", {
              detail: { source: "elenco-refresh" },
            }),
          );
        } catch {}
      }
    },
    [],
  );

  React.useEffect(() => {
    const h = (evt?: any) => {
      const source = String(evt?.detail?.source || "");
      const restoreInfo = readRestoreSelectionAfterEdit();
      const evtOid = evt?.detail?.oid;
      const sameRestoreOid =
        !!restoreInfo &&
        (evtOid == null || Number(evtOid) === Number(restoreInfo.oid));
      forceListRefresh({
        preserveSelection:
          source.startsWith("azioni-presa-in-carico") ||
          (source === "gii-azioni" && sameRestoreOid),
      });
    };
    const hSelectionCleared = (evt?: any) => {
      const source = String(evt?.detail?.source || "");
      // Dopo un'azione procedimentale il cw azioni azzera la selezione; l'elenco
      // deve ricaricare record e LOG, altrimenti puo' restare visualizzato lo
      // snapshot precedente della pratica appena presa in carico/trasmessa/ecc.
      if (source === "azioni-post-applyedits") forceListRefresh();
    };
    window.addEventListener("gii-force-refresh-selection", h as any);
    window.addEventListener("gii:record-updated", h as any);
    window.addEventListener("gii-log-eventi-cicli-changed", h as any);
    window.addEventListener("gii-selection-cleared", hSelectionCleared as any);
    return () => {
      window.removeEventListener("gii-force-refresh-selection", h as any);
      window.removeEventListener("gii:record-updated", h as any);
      window.removeEventListener("gii-log-eventi-cicli-changed", h as any);
      window.removeEventListener(
        "gii-selection-cleared",
        hSelectionCleared as any,
      );
    };
  }, [forceListRefresh]);

  React.useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const loadUsername = giiUser?.username || "";
      if (!resolvedViews.length || !isReady) {
        runtimeRecordsRef.current = [];
        if (!cancelled) setDsDataVer((v) => v + 1);
        return;
      }
      logLoadedRef.current = false;
      for (const v of resolvedViews) dsDataRef.current[v.layerUrl] = { recs: [], ds: null as any, loading: true };
      setDsDataVer((v) => v + 1);
      await Promise.all(resolvedViews.map(async (view) => {
        try {
          const recordsHolder = { current: [] as DataRecord[] };
          const proxy = await createRuntimeFeatureLayerProxy(view, recordsHolder);
          const res: any = await proxy.query({ where: whereClause, outFields: ["*"], returnGeometry: false, pageSize });
          if (cancelled || prevUserRef.current !== loadUsername) return;
          const recs = (res?.records || []) as DataRecord[];
          dsDataRef.current[view.layerUrl] = { recs, ds: proxy, loading: false };
          try { const w = window as any; w.__giiRuntimeDsProxyCache = w.__giiRuntimeDsProxyCache || {}; w.__giiRuntimeDsProxyCache[view.layerUrl] = proxy; } catch {}
        } catch {
          if (!cancelled) dsDataRef.current[view.layerUrl] = { recs: [], ds: null as any, loading: false };
        }
      }));
      if (cancelled || prevUserRef.current !== loadUsername) return;
      const gids: string[] = [];
      for (const e of Object.values(dsDataRef.current) as Array<{ recs: DataRecord[] }>) for (const r of e.recs || []) { const d:any=r.getData?.()||{}; const gid=d.GlobalID??d.globalid??d.globalId??d.GLOBALID; if(gid) gids.push(normGid(gid)); }
      const nextLogSig = `${Array.from(new Set(gids)).sort().join(",")}::${listRefreshNonce}`;
      logLoadedRef.current = !gids.length || nextLogSig === lastLogGidSigRef.current;
      setLastListRefreshAt(Date.now());
      setDsDataVer((v) => v + 1);
    };
    load();
    return () => { cancelled = true; };
  }, [resolvedViews, isReady, whereClause, pageSize, listRefreshNonce, accountDataEpoch]);

  // ── Enrichment: carica GII_LOG_EVENTI_CICLI + GII_utenti ──

  // Carica GII_utenti UNA volta (cache globale)
  React.useEffect(() => {
    if (_utentiMapCache) {
      utentiMapRef.current = _utentiMapCache;
      return;
    }
    if (_utentiMapLoading) return;
    _utentiMapLoading = true;
    (async () => {
      try {
        const layer = await getLoadedFeatureLayer(UTENTI_TABLE_URL);
        const res = await layer.queryFeatures({
          where: "1=1",
          outFields: ["*"],
          returnGeometry: false,
        });
        const map = new Map<string, UtentiEntry>();
        for (const f of res?.features || []) {
          const a = f?.attributes || {};
          const username = String(pickField(a, "username") || "").trim();
          if (username) {
            const nome = cleanNomeCognome(pickField(a, "nome"));
            const cognome = cleanNomeCognome(pickField(a, "cognome"));
            const fullName =
              cleanNomeCognome(`${nome} ${cognome}`.trim()) ||
              cleanNomeCognome(pickField(a, "full_name")) ||
              cleanNomeCognome(pickField(a, "nome_cognome")) ||
              cleanNomeCognome(pickField(a, "nominativo"));
            const entry: UtentiEntry = {
              username, full_name: fullName, nome, cognome,
              ruoloCod: resolveRoleCode(pickField(a, "ruolo_cod")),
              area: pickField(a, "area") ?? null,
              areaCod: resolveAreaCode(pickField(a, "area") ?? null, pickField(a, "area_cod")),
              settore: pickField(a, "settore") ?? null,
              settoreCod: resolveSettoreCode(pickField(a, "settore") ?? null, pickField(a, "settore_cod")),
            };
            const baseKey = username.toLowerCase();
            if (!map.has(baseKey)) map.set(baseKey, entry);
            map.set(`${baseKey}::${map.size}`, entry);
          }
        }
        _utentiMapCache = map;
        utentiMapRef.current = map;
        // Ri-trigger render per aggiornare mittente con nomi
        setLogVer((v) => v + 1);
      } catch (ex) {
        console.warn("[GII-Elenco] Errore caricamento GII_utenti:", ex);
      } finally {
        _utentiMapLoading = false;
      }
    })();
  }, []);

  // Carica GII_LOG_EVENTI_CICLI quando cambia il set di record (dsDataVer)
  React.useEffect(() => {
    // Raccogli tutti i GlobalID dai record caricati
    const gids: string[] = [];
    for (const key of Object.keys(dsDataRef.current)) {
      const entry = dsDataRef.current[key];
      if (!entry?.recs) continue;
      for (const r of entry.recs) {
        const d = r.getData?.() || ({} as any);
        const gid = d.GlobalID ?? d.globalid ?? d.globalId ?? d.GLOBALID;
        if (gid) gids.push(normGid(gid));
      }
    }
    // La firma include anche il nonce di refresh elenco: dopo una modifica
    // workflow il set dei record/GlobalID puo' essere identico, ma l'ultimo
    // evento di GII_LOG_EVENTI_CICLI deve comunque essere riletto.
    const sig = `${gids.sort().join(",")}::${listRefreshNonce}`;
    if (sig === lastLogGidSigRef.current) return;
    lastLogGidSigRef.current = sig;
    logLoadedRef.current = false;

    if (!gids.length) {
      // Non svuotare logMap se i dati stanno ancora caricando (transizione refresh)
      const anyLoading = Object.values(dsDataRef.current).some(
        (e: any) => e?.loading,
      );
      if (!anyLoading) {
        logMapRef.current = new Map();
        logLoadedRef.current = true;
        setLogVer((v) => v + 1);
      }
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const layer = await getLoadedFeatureLayer(giiLogReadUrl(LOG_TABLE_URL));

        const map = new Map<string, LogEntry>();
        const chunks: string[][] = [];
        // Chunk in gruppi da 50 GlobalID per evitare limiti URL
        for (let i = 0; i < gids.length; i += 50)
          chunks.push(gids.slice(i, i + 50));

        const results = await Promise.all(
          chunks.map(async (chunk) => {
            if (cancelled) return [] as any[];
            const inClause = chunk
              .map((g) => `'${g.replace(/'/g, "''")}'`)
              .join(",");
            const res = await layer.queryFeatures({
              where: `parent_globalid IN (${inClause}) AND stato_record = 'CHIUSO'`,
              outFields: [
                "parent_globalid",
                "utente_operatore",
                "ruolo_competente",
                "area",
                "settore",
                "evento_chiusura",
                "dt_chiusura",
                "ruolo_destinatario",
                "utente_destinatario",
              ],
              orderByFields: ["dt_chiusura DESC"],
              returnGeometry: false,
            });
            return (res?.features || []) as any[];
          }),
        );

        if (cancelled) return;
        for (const features of results) {
          for (const f of features) {
            const a = f?.attributes;
            const pgid = normGid(a?.parent_globalid);
            // Primo evento procedimentale utile per ogni parent_globalid
            // (ordinato DESC = più recente). Le colonne Stato pratica / Eseguito da /
            // Trasmesso a ignorano i soli eventi tecnici che non cambiano lo stato
            // della pratica, come la semplice presa in carico.
            const eventoLog = String(a?.evento_chiusura || "");
            if (pgid && isOggettoLogEvent(eventoLog)) {
              const dtRaw = a?.dt_chiusura;
              const dtMs = dtRaw
                ? typeof dtRaw === "number"
                  ? dtRaw
                  : Date.parse(String(dtRaw))
                : null;
              const eventInfo: LogHistoryItem = {
                evento: String(a?.evento_chiusura || ""),
                ruolo: String(a?.ruolo_competente || ""),
                ruoloDest: String(a?.ruolo_destinatario || ""),
              };

              if (!map.has(pgid)) {
                map.set(pgid, {
                  utente: String(a?.utente_operatore || ""),
                  ruolo: eventInfo.ruolo,
                  area: String(a?.area || ""),
                  settore: String(a?.settore || ""),
                  evento: eventInfo.evento,
                  dt: dtMs && Number.isFinite(dtMs) ? dtMs : null,
                  ruoloDest: eventInfo.ruoloDest,
                  utenteDest: String(a?.utente_destinatario || ""),
                  history: [],
                });
              } else {
                const current = map.get(pgid);
                if (current) {
                  const history = current.history || [];
                  if (history.length < 50) history.push(eventInfo);
                  current.history = history;
                }
              }
            }
          }
        }
        if (!cancelled) {
          logMapRef.current = map;
          logLoadedRef.current = true;
          setLogVer((v) => v + 1);
        }
      } catch (ex) {
        console.warn(
          "[GII-Elenco] Errore caricamento GII_LOG_EVENTI_CICLI:",
          ex,
        );
        logLoadedRef.current = true;
        setLogVer((v) => v + 1);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dsDataVer, listRefreshNonce]);

  // Helper: leggi log entry per un record.
  // Durante il refresh del LOG non restituiamo il vecchio valore in cache:
  // meglio mostrare temporaneamente un trattino che un Oggetto provvisorio/superato
  // (es. RILEVAZIONE TRASMESSA o ASSEGNATA) destinato a cambiare
  // dopo pochi istanti.
  const getLogForRecord = React.useCallback(
    (d: any): LogEntry | null => {
      if (!logLoadedRef.current) return null;
      const gid = d?.GlobalID ?? d?.globalid ?? d?.globalId ?? d?.GLOBALID;
      if (!gid) return null;
      return logMapRef.current.get(normGid(gid)) || null;
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [logVer],
  );

  // Sort: array (ordinamento multiplo con clic sulle intestazioni)
  const defaultSort: SortItem[] = React.useMemo(() => {
    const f = txt(cfg.orderByField || V_DATA_MSG);
    const d = (
      txt(cfg.orderByDir || "DESC").toUpperCase() === "ASC" ? "ASC" : "DESC"
    ) as SortDir;
    return [{ field: f, dir: d }];
  }, [cfg.orderByField, cfg.orderByDir]);

  const [sortState, setSortState] = React.useState<SortItem[]>(defaultSort);
  const showOperationalRole = !giiUser?.isAdmin && (giiUser?.assignments?.length || 0) > 1;

  React.useEffect(() => {
    if (showOperationalRole) return;
    setSortState((prev) => {
      const next = prev.filter((item) => item.field !== V_RUOLO_OPERATIVO);
      return next.length === prev.length ? prev : (next.length ? next : defaultSort);
    });
  }, [showOperationalRole, defaultSort]);

  // ── Filtri integrati nell'elenco ─────────────────────────────────────────────
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [searchFilter, setSearchFilter] = React.useState("");
  const [tipoFilter, setTipoFilter] = React.useState("");
  const [origineFilter, setOrigineFilter] = React.useState("tutte");
  const [areaFilter, setAreaFilter] = React.useState("tutte");
  const [settoreFilter, setSettoreFilter] = React.useState("tutte");
  const [fromDateFilter, setFromDateFilter] = React.useState("");
  const [toDateFilter, setToDateFilter] = React.useState("");
  const [statoFilter, setStatoFilter] = React.useState("tutte");

  // Se cambia il sort default da settings, riallineo SOLO se l'utente non ha un custom sort
  React.useEffect(() => {
    const isCustom = sortSig(sortState) !== sortSig(defaultSort);
    if (!isCustom) setSortState(defaultSort);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortSig(defaultSort)]);

  // ── Record fusi per il tab attivo ──
  const clampedTab = Math.min(activeTab, Math.max(0, tabGroups.length - 1));
  const activeGroup = tabGroups[clampedTab] || tabGroups[0];

  // Campi base
  const fieldPratica = txt(cfg.fieldPratica || "objectid");
  const fieldDataRil = txt(cfg.fieldDataRilevazione || "data_rilevazione");

  // Nota: per DT/DA la presa in carico è derivata da stato_* e dt_presa_in_carico_*.


  const statoDaPrendere = num(cfg.statoDaPrendereVal, 1);
  const statoPresa = num(cfg.statoPresaVal, 2);
  const statoIntegrazione = num(cfg.statoIntegrazioneVal, 3);
  const statoApprovata = num(cfg.statoApprovataVal, 4);
  const statoRespinta = num(cfg.statoRespintaVal, 5);

  const esitoIntegrazione = num(cfg.esitoIntegrazioneVal, 1);
  const esitoApprovata = num(cfg.esitoApprovataVal, 2);
  const esitoRespinta = num(cfg.esitoRespintaVal, 3);

  const labelEsito = (v: any): string => {
    const n = Number(v);
    if (!Number.isFinite(n)) return normalizeMioStatoLabel(txt(v));
    if (n === esitoIntegrazione) return "Rimandato";
    if (n === esitoApprovata) return "Trasmesso";
    if (n === esitoRespinta) return "Respinto";
    return "—";
  };

  // ── Chip colors — label-driven, colori da config ─────────────────────────
  const CHIP_YELLOW = {
    background: txt(cfg.chipBgGiallo || "#feeb22"),
    color: txt(cfg.chipTextGiallo || "#5a4000"),
    borderColor: txt(cfg.chipBorderGiallo || "#c9b800"),
  };
  const CHIP_BLUE = {
    background: txt(cfg.chipBgAzzurro || "#2f6fed"),
    color: txt(cfg.chipTextAzzurro || "#ffffff"),
    borderColor: txt(cfg.chipBorderAzzurro || "#1d4ed8"),
  };
  const CHIP_GREEN = {
    background: txt(cfg.chipBgVerde || "#009246"),
    color: txt(cfg.chipTextVerde || "#ffffff"),
    borderColor: txt(cfg.chipBorderVerde || "#006b33"),
  };
  const CHIP_CELESTE = {
    background: txt(cfg.chipBgCeleste || "#7dd3fc"),
    color: txt(cfg.chipTextCeleste || "#0c4a6e"),
    borderColor: txt(cfg.chipBorderCeleste || "#38bdf8"),
  };
  const CHIP_ORANGE = {
    background: txt(cfg.chipBgArancione || "#ff6400"),
    color: txt(cfg.chipTextArancione || "#ffffff"),
    borderColor: txt(cfg.chipBorderArancione || "#cc5000"),
  };
  const CHIP_RED = {
    background: txt(cfg.chipBgRosso || "#dc2626"),
    color: txt(cfg.chipTextRosso || "#ffffff"),
    borderColor: txt(cfg.chipBorderRosso || "#991b1b"),
  };
  const CHIP_LILAC = {
    background: txt(cfg.chipBgLilla || "#faf5ff"),
    color: txt(cfg.chipTextLilla || "#6b21a8"),
    borderColor: txt(cfg.chipBorderLilla || "#d8b4fe"),
  };
  const CHIP_PURPLE = {
    background: txt(cfg.chipBgViola || "#ede9fe"),
    color: txt(cfg.chipTextViola || "#4c1d95"),
    borderColor: txt(cfg.chipBorderViola || "#a78bfa"),
  };
  const CHIP_NEUTRAL = {
    background: txt(cfg.chipBgNeutro || "#f2f2f2"),
    color: txt(cfg.chipTextNeutro || "#333333"),
    borderColor: txt(cfg.chipBorderNeutro || "#d0d0d0"),
  };

  const getChipStyleByLabel = (label: string) => {
    const l = String(label || "").toLowerCase();
    // La chip deve rappresentare solo lo stato operativo corrente.
    // L'eventuale approvazione resta informazione dell'Oggetto: non deve
    // cambiare colore dopo il caricamento asincrono del log, altrimenti
    // l'utente vede prima "Trasmesso" blu e poi verde.
    if (l.startsWith("da prendere")) return CHIP_YELLOW;
    if (l.startsWith("in carico")) return CHIP_CELESTE;
    if (l.startsWith("rimandato")) return CHIP_ORANGE;
    if (l.startsWith("trasmesso")) return CHIP_BLUE;
    if (l === "istruttoria assegnata") return CHIP_BLUE;
    if (l.startsWith("respint")) return CHIP_RED;
    return CHIP_NEUTRAL;
  };

  const getLegacyOggettoAccentColor = (statusKey: string): string => {
    if (statusKey === 'BOZZA') return txt(cfg.oggettoBadgeColorBozza || '#6b7280');
    if (statusKey === 'NUOVA_RILEVAZIONE_TRASMESSA') return txt(cfg.oggettoBadgeColorNuovaRilevazione || CHIP_CELESTE.background);
    if (statusKey === 'ISTRUTTORIA_ASSEGNATA') return txt(cfg.oggettoBadgeColorAssegnazione || CHIP_BLUE.background);
    if (statusKey === 'ISTRUTTORIA_RIMANDATA_INTEGRAZIONE' || statusKey === 'FASCICOLO_RIMANDATO_INTEGRAZIONE' || statusKey === 'ATTO_ACCERTAMENTO_RIMANDATO_INTEGRAZIONE') return txt(cfg.oggettoBadgeColorIntegrazione || CHIP_ORANGE.background);
    if (statusKey === 'ISTRUTTORIA_APPROVATA') return txt(cfg.oggettoBadgeColorApprovazioneTecnica || cfg.oggettoBadgeColorApprovazione || CHIP_GREEN.background);
    if (statusKey === 'ATTO_ACCERTAMENTO_APPROVATO') return txt(cfg.oggettoBadgeColorApprovazioneAmministrativa || cfg.oggettoBadgeColorApprovazione || CHIP_GREEN.background);
    if (statusKey === 'SANZIONE_NOTIFICATA') return txt(cfg.oggettoBadgeColorNotifica || cfg.oggettoBadgeColorApprovazione || CHIP_GREEN.background);
    if (statusKey === 'RILEVAZIONE_RESPINTA' || statusKey === 'ISTRUTTORIA_RESPINTA') return txt(cfg.oggettoBadgeColorRespingimento || CHIP_RED.background);
    if ([
      'ISTRUTTORIA_TRASMESSA_VERIFICA',
      'ISTRUTTORIA_VERIFICATA',
      'ISTRUTTORIA_VALIDATA',
      'FASCICOLO_TRASMESSO_VERIFICA',
      'ESITO_INTEGRAZIONE_TRASMESSO',
      'ATTO_ACCERTAMENTO_TRASMESSO_VERIFICA'
    ].includes(statusKey)) return txt(cfg.oggettoBadgeColorTrasmissione || CHIP_PURPLE.background);
    return txt(cfg.oggettoBadgeColorNeutro || CHIP_NEUTRAL.borderColor || '#d0d0d0');
  };

  const badgeRuleAliasesForKey = (key: string): string[] => {
    const aliases: Record<string, string[]> = {
      ISTRUTTORIA_ASSEGNATA: ['ISTRUTTORIA_ASSEGNATA', 'ISTRUTTORIA_AMMINISTRATIVA_ASSEGNATA'],
      ISTRUTTORIA_VALIDATA: ['ISTRUTTORIA_VALIDATA', 'ISTRUTTORIA_TECNICA_VALIDATA', 'ISTRUTTORIA_AMMINISTRATIVA_VALIDATA'],
      ISTRUTTORIA_APPROVATA: ['ISTRUTTORIA_APPROVATA', 'ISTRUTTORIA_TECNICA_APPROVATA'],
      ISTRUTTORIA_RIMANDATA_INTEGRAZIONE: ['ISTRUTTORIA_RIMANDATA_INTEGRAZIONE', 'FASCICOLO_RIMANDATO_INTEGRAZIONE', 'ATTO_ACCERTAMENTO_RIMANDATO_INTEGRAZIONE'],
      ESITO_INTEGRAZIONE_TRASMESSO: ['ESITO_INTEGRAZIONE_TRASMESSO', 'INTEGRAZIONE_TRASMESSA_VERIFICA', 'INTEGRAZIONE_TECNICA_TRASMESSA_VERIFICA', 'ESITO_INTEGRAZIONE_TECNICA_TRASMESSO'],
      ISTRUTTORIA_RESPINTA: ['ISTRUTTORIA_RESPINTA', 'ISTRUTTORIA_TECNICA_RESPINTA', 'RILEVAZIONE_RESPINTA']
    };
    return aliases[key] || [key];
  };

  const getOggettoAccentColor = (oggetto: string): string => {
    const o = normalizeOggettoLabel(oggetto);
    if (!oggettoBadgeEnabled || !o || o === "—") return "transparent";

    const status = OGGETTO_STATUS_BY_LABEL.get(o);
    if (!status)
      return txt(
        cfg.oggettoBadgeColorNeutro || CHIP_NEUTRAL.borderColor || "#d0d0d0",
      );

    if (cfg.oggettoBadgeRules !== undefined) {
      const configuredRules: any[] = asJs(cfg.oggettoBadgeRules) || [];
      const aliases = badgeRuleAliasesForKey(status.key);
      const configured = Array.isArray(configuredRules)
        ? aliases.map((key) => configuredRules.find((r: any) => String(r?.key || "") === key)).find(Boolean)
        : null;
      const configuredColor = txt(configured?.color).trim();
      if (configuredColor) return configuredColor;
      return txt(
        cfg.oggettoBadgeColorNeutro || CHIP_NEUTRAL.borderColor || "#d0d0d0",
      );
    }

    return getLegacyOggettoAccentColor(status.key);
  };

  const getWorkflowRoleSubject = (role: any): string => {
    switch (normalizeWorkflowRole(role)) {
      case "TR": return "Il Tecnico rilevatore";
      case "IT": return "L’Istruttore tecnico";
      case "CS": return "Il Capo Settore";
      case "RIT": return "Il Responsabile dell’istruttoria tecnica";
      case "DT": return "Il Direttore d’Area";
      case "IA": return "L’Istruttore amministrativo";
      case "RIA": return "Il Responsabile dell’istruttoria amministrativa";
      case "DA": return "Il Direttore Area AA. GG. e P.F.";
      default: return "Il soggetto competente";
    }
  };

  const getWorkflowRoleRecipient = (role: any): string => {
    switch (normalizeWorkflowRole(role)) {
      case "TR": return "al Tecnico rilevatore";
      case "IT": return "all’Istruttore tecnico";
      case "CS": return "al Capo Settore";
      case "RIT": return "al Responsabile dell’istruttoria tecnica";
      case "DT": return "al Direttore d’Area";
      case "IA": return "all’Istruttore amministrativo";
      case "RIA": return "al Responsabile dell’istruttoria amministrativa";
      case "DA": return "al Direttore Area AA. GG. e P.F.";
      default: return "al soggetto competente";
    }
  };

  const getWorkflowRoleRequester = (role: any): string => {
    switch (normalizeWorkflowRole(role)) {
      case "TR": return "dal Tecnico rilevatore";
      case "IT": return "dall’Istruttore tecnico";
      case "CS": return "dal Capo Settore";
      case "RIT": return "dal Responsabile dell’istruttoria tecnica";
      case "DT": return "dal Direttore d’Area";
      case "IA": return "dall’Istruttore amministrativo";
      case "RIA": return "dal Responsabile dell’istruttoria amministrativa";
      case "DA": return "dal Direttore Area AA. GG. e P.F.";
      default: return "";
    }
  };

  const getOpenIntegrationRequester = (log: LogEntry | null): string => {
    if (!log) return "";

    const requestEvents = new Set([
      "ISTRUTTORIA_RIMANDATA_INTEGRAZIONE",
      "ISTRUTTORIA_RIMANDATA_PER_INTEGRAZIONE",
      "FASCICOLO_RIMANDATO_INTEGRAZIONE",
      "ATTO_ACCERTAMENTO_RIMANDATO_INTEGRAZIONE",
    ]);
    const returnEvents = new Set([
      "ESITO_INTEGRAZIONE_TRASMESSO",
      "ESITO_INTEGRAZIONE_TECNICA_TRASMESSO",
      "INTEGRAZIONE_TRASMESSA_VERIFICA",
      "INTEGRAZIONE_TECNICA_TRASMESSA_VERIFICA",
    ]);

    // history e' ordinato dal piu' recente al piu' vecchio e non contiene
    // l'evento corrente. Ricostruiamo quindi i cicli in ordine cronologico.
    // Le richieste intermedie possono annidarsi: quando un esito raggiunge il
    // ruolo che aveva aperto una richiesta, chiudiamo quella richiesta e tutte
    // le eventuali richieste piu' interne. Il primo elemento ancora aperto resta
    // il richiedente originario del ciclo complessivo.
    const chronological = [...(log.history || [])].reverse();
    const openRequesters: string[] = [];

    for (const item of chronological) {
      const event = String(item?.evento || "").trim().toUpperCase();
      const sender = normalizeWorkflowRole(item?.ruolo);
      const receiver = normalizeWorkflowRole(item?.ruoloDest);

      if (requestEvents.has(event)) {
        if (sender && receiver) openRequesters.push(sender);
        continue;
      }

      if (!returnEvents.has(event) || !receiver || !openRequesters.length)
        continue;

      const closeIndex = openRequesters.lastIndexOf(receiver);
      if (closeIndex >= 0) openRequesters.splice(closeIndex);
    }

    return openRequesters[0] || "";
  };

  const getOggettoLegendDescription = (
    oggetto: string,
    log: LogEntry | null,
    d: any,
  ): string => {
    const o = normalizeOggettoLabel(oggetto);
    const evento = String(log?.evento || "").trim().toUpperCase();
    const subject = getWorkflowRoleSubject(log?.ruolo);
    const recipient = getWorkflowRoleRecipient(log?.ruoloDest);

    if (o === "BOZZA")
      return "La rilevazione è stata creata e non è ancora stata trasmessa.";

    // Lo stesso evento tecnico può rappresentare il primo invio di una pratica
    // creata direttamente da IT: in quel caso lo Stato pratica viene corretto a
    // RILEVAZIONE TRASMESSA e anche la narrativa deve seguire lo stato mostrato.
    if (o === "RILEVAZIONE TRASMESSA") {
      if (log?.ruolo)
        return `${subject} ha trasmesso la rilevazione ${recipient}.`;
      return "La rilevazione è stata trasmessa dal Tecnico rilevatore al Capo Settore.";
    }

    if (o === "ASSEGNATA") {
      if (evento === "ISTRUTTORIA_AMMINISTRATIVA_ASSEGNATA")
        return `${subject} ha assegnato l’istruttoria ${recipient}.`;
      return `${subject} ha assegnato l’istruttoria ${recipient}.`;
    }

    if (o === "ISTRUITA")
      return `${subject} ha istruito la pratica e l’ha trasmessa ${recipient}.`;

    if (o === "VERIFICATA")
      return `${subject} ha verificato l’istruttoria e l’ha trasmessa ${recipient}.`;

    if (o === "VALIDATA") {
      if (evento === "ISTRUTTORIA_AMMINISTRATIVA_VALIDATA")
        return `${subject} ha validato l’istruttoria amministrativa e l’ha trasmessa ${recipient}.`;
      return `${subject} ha validato l’istruttoria tecnica e l’ha trasmessa ${recipient}.`;
    }

    if (o === "APPROVATA")
      return `${subject} ha approvato l’istruttoria tecnica e l’ha trasmessa ${recipient} per l’avvio della fase amministrativa.`;

    if (o === "FASCICOLO TRASMESSO") {
      const senderRole = normalizeWorkflowRole(log?.ruolo);
      const recipientRole = normalizeWorkflowRole(log?.ruoloDest);
      if (evento === "FASCICOLO_TRASMESSO_VERIFICA" && senderRole === "RIA" && recipientRole === "IA")
        return `${subject} ha trasmesso ${recipient} il fascicolo aggiornato per una nuova valutazione.`;
      return `${subject} ha trasmesso l’intero fascicolo ${recipient} per la verifica.`;
    }

    if (o === "RIMANDATA") {
      if (evento === "FASCICOLO_RIMANDATO_INTEGRAZIONE")
        return `${subject} ha rimandato il fascicolo ${recipient} per integrazioni o chiarimenti.`;
      if (evento === "ATTO_ACCERTAMENTO_RIMANDATO_INTEGRAZIONE")
        return `${subject} ha rimandato l’Atto di accertamento ${recipient} per integrazioni o chiarimenti.`;
      return `${subject} ha rimandato l’istruttoria ${recipient} per integrazioni o chiarimenti.`;
    }

    if (o === "ESITO INTEGRAZIONE TRASMESSO") {
      const requesterRole = normalizeWorkflowRole(getOpenIntegrationRequester(log));
      const recipientRole = normalizeWorkflowRole(log?.ruoloDest);
      if (requesterRole === recipientRole)
        return `${subject} ha trasmesso ${recipient} l’esito dell’integrazione da lui richiesta.`;
      const requester = getWorkflowRoleRequester(requesterRole);
      return requester
        ? `${subject} ha trasmesso ${recipient} l’esito dell’integrazione richiesta ${requester}.`
        : `${subject} ha trasmesso ${recipient} l’esito dell’integrazione richiesta.`;
    }

    if (o === "ATTO TRASMESSO")
      return `${subject} ha trasmesso l’Atto di accertamento ${recipient} per la verifica.`;

    if (o === "ATTO APPROVATO")
      return `${subject} ha approvato l’Atto di accertamento e l’ha trasmesso ${recipient}.`;

    if (o === "RESPINTA") {
      const ruolo = normalizeWorkflowRole(log?.ruolo);
      const itAssigned = String(pickField(d, "it_assegnato_username") ?? "").trim();
      const itTouched = hasWorkflowValue(pickField(d, "stato_IT"));
      const objectLabel = ruolo === "CS" && !itAssigned && !itTouched ? "la rilevazione" : "l’istruttoria";
      return `${subject} ha respinto ${objectLabel}.`;
    }

    if (o === "ARCHIVIATA")
      return `${subject} ha archiviato la pratica.`;

    if (o === "SANZIONE NOTIFICATA")
      return "La sanzione è stata notificata.";

    return "Stato risultante dall’ultimo evento procedimentale registrato per la pratica.";
  };

  const getOggettoLegendDocumentDetail = (d: any): string => {
    const stato = String(pickField(d, "determinazione_stato") ?? "")
      .trim()
      .toUpperCase();
    const numero = String(pickField(d, "determinazione_numero") ?? "").trim();
    const dataRaw = pickField(d, "determinazione_data");
    const dataMs = parseToMs(dataRaw);
    const data = dataMs !== null ? formatDateOnlyIt(dataMs) : "";
    const adopted = stato === "ADOTTATA" || (!!numero && !!data);
    if (!adopted) return "";

    const parts: string[] = ["Determinazione adottata"];
    if (data) parts.push(`il ${data}`);
    if (numero) parts.push(`n. ${numero}`);
    return `${parts.join(" · ")}.`;
  };

  const showOggettoLegend = (
    target: HTMLElement,
    oggetto: string,
    color: string,
    options?: { log?: LogEntry | null; data?: any; autoClose?: boolean },
  ) => {
    if (oggettoLegendTouchTimerRef.current != null) {
      window.clearTimeout(oggettoLegendTouchTimerRef.current);
      oggettoLegendTouchTimerRef.current = null;
    }
    const rect = target.getBoundingClientRect();
    const d = options?.data || {};
    setOggettoLegendInfo({
      label: normalizeOggettoLabel(oggetto),
      description: getOggettoLegendDescription(oggetto, options?.log || null, d),
      detail: getOggettoLegendDocumentDetail(d) || undefined,
      color,
      x: rect.right + 10,
      y: rect.top,
    });
    if (options?.autoClose) {
      oggettoLegendTouchTimerRef.current = window.setTimeout(() => {
        setOggettoLegendInfo(null);
        oggettoLegendTouchTimerRef.current = null;
      }, 4000);
    }
  };

  const hideOggettoLegend = () => {
    if (oggettoLegendTouchTimerRef.current != null) {
      window.clearTimeout(oggettoLegendTouchTimerRef.current);
      oggettoLegendTouchTimerRef.current = null;
    }
    setOggettoLegendInfo(null);
  };

  const getOggettoAccentStyle = (oggetto: string): any => ({
    "--gii-object-accent": getOggettoAccentColor(oggetto),
    "--gii-object-accent-width": `${oggettoBadgeEnabled ? oggettoBadgeWidth : 0}px`,
    "--gii-object-accent-opacity": oggettoBadgeOpacity,
  });

  // Mantenuta per compatibilità con eventuali usi interni residui
  // converte esito (1..3) in "stato visuale" per chip (3/4/5)
  const statoNumFromEsito = (esito: number): number => {
    if (esito === esitoIntegrazione) return statoIntegrazione;
    if (esito === esitoApprovata) return statoApprovata;
    if (esito === esitoRespinta) return statoRespinta;
    return statoApprovata;
  };

  // Verifica se un ruolo ha dati workflow realmente attivi.
  // Attenzione: nei campi stato_* il valore 0 significa "Non attivo" e non deve
  // far considerare quel ruolo come nodo corrente. Questo era il motivo per cui,
  // dopo la presa in carico di RIA, un vecchio stato_IA = 0 veniva comunque
  // letto come presenza del nodo IA e mostrava "In attesa di istruttoria".
  const hasWorkflowValue = (v: any): boolean => {
    if (v === null || v === undefined || v === "") return false;
    if (v === 0 || v === "0") return false;
    return true;
  };

  const hasRuoloData = (d: any, role: string): boolean => {
    const s = d[`stato_${role}`];
    if (['CS', 'IT', 'RIT'].includes(String(role || '').toUpperCase())) return hasWorkflowValue(s);
    const e = d[`esito_${role}`];
    return hasWorkflowValue(s) || hasWorkflowValue(e);
  };

  const hasTransmissionProgressWithoutLog = (d: any): boolean => {
    const fields = [
      "it_assegnato_username",
      "ia_assegnato_username",
      "stato_RIT",
      "esito_DT",
      "esito_RIA",
      "esito_IA",
      "determinazione_numero",
      "stato_IT",
      "stato_DT",
      "stato_RIA",
      "stato_IA",
      "determinazione_stato",
    ];
    return fields.some((f) => hasWorkflowValue(pickField(d, f)));
  };

  const shouldUseInitialOggettoFallback = (d: any): boolean => {
    // L'oggetto iniziale e' ammesso solo per pratiche realmente appena nate,
    // cioe' senza log e senza indicatori di trasmissioni/assegnazioni successive.
    // Se la pratica ha gia' avanzato nel workflow ma il LOG non e' ancora
    // disponibile, non inventiamo un oggetto provvisorio: mostriamo '—' finche'
    // arriva il log corretto.
    return !hasTransmissionProgressWithoutLog(d);
  };

  const getRoleLastTouchMs = (d: any, role: string): number | null => {
    const vals = [
      parseToMs(d[`dt_presa_in_carico_${role}`]),
      parseToMs(d[`dt_stato_${role}`]),
      ...(['IT', 'CS', 'RIT'].includes(String(role || '').toUpperCase()) ? [] : [parseToMs(d[`dt_esito_${role}`])]),
    ].filter((v): v is number => v !== null);
    return vals.length ? Math.max(...vals) : null;
  };

  // Rilevazione creata direttamente da IT e non ancora trasmessa al CS.
  // È una condizione procedimentale reale, distinta dagli stati di ruolo: finché
  // non avviene il primo invio IT → CS nessun ruolo ha formalmente ricevuto la pratica.
  const isInitialItDraft = (d: any): boolean => {
    if (!d) return false;

    const opRaw = pickField(d, "origine_pratica");
    const opNum =
      opRaw !== null && opRaw !== undefined && opRaw !== ""
        ? Number(opRaw)
        : null;
    if (opNum !== 2) return false;
    if (pickOfficialRapportoNumber(d)) return false;

    // Il primo invio IT → CS apre il nodo CS e chiude quello IT. Questi campi
    // permettono di riconoscere subito l'avvenuta trasmissione anche mentre il
    // LOG viene ancora caricato, senza inventare stati provvisori.
    const statoIt = readRoleNumber(d, "IT", "stato");
    if (
      statoIt === statoIntegrazione ||
      statoIt === statoApprovata ||
      statoIt === statoRespinta
    )
      return false;

    if (hasRuoloData(d, "CS") || getRoleLastTouchMs(d, "CS") !== null)
      return false;
    if (
      hasRuoloData(d, "RIT") ||
      hasRuoloData(d, "DT") ||
      hasRuoloData(d, "RIA") ||
      hasRuoloData(d, "IA")
    )
      return false;

    const log = getLogForRecord(d);
    if (log) {
      const events = [
        String(log.evento || "").trim().toUpperCase(),
        ...(log.history || []).map((h) =>
          String(h?.evento || "").trim().toUpperCase(),
        ),
      ].filter(Boolean);
      if (events.some((e) => e !== "CREAZIONE")) return false;
    }

    return true;
  };

  // ── Determina se il Rapporto è entrato in fase sanzionatoria ─────────────
  // Indicatore: DT ha approvato e trasmesso alla fase amministrativa (esito_DT = ESITO_APPROVATA),
  // oppure il DA ha già ricevuto il verbale.
  // NB: questo threshold è l'unico rilevabile in modo affidabile nel modello dati
  // corrente; RIA è un ruolo autonomo dell’area amministrativa.
  const isInFaseSanzionatoria = (d: any): boolean => {
    const meaningful = (v: any) =>
      v !== null && v !== undefined && v !== "" && v !== 0 && v !== "0";
    // Fase sanzionatoria = qualsiasi campo AMM valorizzato
    return (
      meaningful(d["stato_RIA"]) ||
      meaningful(d["esito_RIA"]) ||
      meaningful(d["stato_IA"]) ||
      meaningful(d["esito_IA"]) ||
      meaningful(d["determinazione_stato"]) ||
      meaningful(d["determinazione_numero"])
    );
  };

  const isBozzaDeterminazioneTrasmessaRia = (d: any): boolean => {
    const stato = String(pickField(d, "determinazione_stato") ?? "")
      .trim()
      .toUpperCase();

    // Dopo l'adozione della Determinazione, eventuali record prodotti dalle
    // versioni precedenti possono ancora contenere TRASMESSA_RIA. Numero e data
    // registrati prevalgono: il ciclo dell'Atto non usa più determinazione_stato.
    const hasValue = (v: any) =>
      v !== null && v !== undefined && String(v).trim() !== "" && String(v).trim() !== "0";
    const determinazioneGiaAdottata =
      hasValue(pickField(d, "determinazione_numero")) &&
      hasValue(pickField(d, "determinazione_data"));
    if (determinazioneGiaAdottata) return false;

    if (stato === "TRASMESSA_RIA" || stato === "BOZZA_TRASMESSA_RIA") return true;

    // Fallback necessario per le viste elenco che non espongono determinazione_stato:
    // dopo "Trasmetti bozza al Responsabile" il record porta comunque stato_RIA
    // a 1/2 e chiude il nodo IA. Il solo visto di conformità lascia invece RIA
    // a 4/null e non deve aprire l'attesa del Responsabile.
    const statoRia = readRoleNumber(d, "RIA", "stato");
    const statoIa = readRoleNumber(d, "IA", "stato");
    const esitoIa = readRoleNumber(d, "IA", "esito");
    const riaOpen = statoRia === statoDaPrendere || statoRia === statoPresa;
    return !!riaOpen && esitoIa === esitoApprovata && statoIa === statoApprovata;
  };

  const isDeterminazioneAdottata = (d: any): boolean => {
    const stato = String(pickField(d, "determinazione_stato") ?? "")
      .trim()
      .toUpperCase();
    if (stato === "ADOTTATA") return true;
    const numDet = pickField(d, "determinazione_numero");
    const dataDet = pickField(d, "determinazione_data");
    const hasVal = (v: any) =>
      v !== null && v !== undefined && String(v).trim() !== "" && String(v).trim() !== "0";
    return hasVal(numDet) && hasVal(dataDet);
  };

  const isIaAwaitingRetakeFromRia = (d: any): boolean => {
    if (!d) return false;

    // Dopo l'adozione della Determinazione il ciclo dell'Atto è distinto e
    // determinazione_stato resta ADOTTATA. Per capire se siamo nel rientro RIA→IA
    // dell'Atto usiamo quindi il log e i timestamp RIA successivi alla registrazione
    // della Determinazione, non più stati temporanei della Determinazione.
    const log = getLogForRecord(d);
    const logRole = normalizeWorkflowRole(log?.ruolo);
    const logDest = normalizeWorkflowRole(log?.ruoloDest);
    const detRegisteredAt = parseToMs(pickField(d, "determinazione_registrata_il"));
    const riaTimeline = [
      parseToMs(pickField(d, "dt_esito_RIA")),
      parseToMs(pickField(d, "dt_stato_RIA")),
    ].filter((v): v is number => v !== null);
    const riaLatestAt = riaTimeline.length ? Math.max(...riaTimeline) : null;
    const logIdentificaCicloAtto =
      isDeterminazioneAdottata(d) &&
      log?.dt != null &&
      (detRegisteredAt === null || log.dt > detRegisteredAt) &&
      ((logRole === "IA" && logDest === "RIA") || (logRole === "RIA" && logDest === "IA"));
    const attoContestazioneWorkflowAttivo =
      isDeterminazioneAdottata(d) &&
      (logIdentificaCicloAtto || (detRegisteredAt !== null && riaLatestAt !== null && riaLatestAt > detRegisteredAt));
    if (isDeterminazioneAdottata(d) && !attoContestazioneWorkflowAttivo) return false;

    // esito/stato_RIA = Integrazione è ambiguo: RIA ha due percorsi
    // distinti di richiesta integrazione che scrivono lo stesso valore
    // (amministrativo verso il IA assegnato; tecnico verso il RIT
    // dell'area di provenienza). La destinazione reale non è deducibile dal
    // solo record: va letta dal LOG, che registra esplicitamente il
    // destinatario di ogni trasmissione chiusa.
    const riaSentToIa =
      normalizeWorkflowRole(log?.ruolo) === "RIA" &&
      normalizeWorkflowRole(log?.ruoloDest) === "IA";

    const esitoRia = readRoleNumber(d, "RIA", "esito");
    const statoRia = readRoleNumber(d, "RIA", "stato");
    // L'approvazione di RIA non è ambigua: sblocca sempre la trasmissione
    // del fascicolo al protocollo da parte di IA.
    // Una vera restituzione RIA → IA non può essere dedotta dal solo stato_RIA = 4:
    // quel valore viene usato anche internamente durante la predisposizione dell’Atto
    // e può quindi essere aggiornato mentre la pratica è ancora regolarmente in carico a IA.
    // L'approvazione reale è attestata dall'esito RIA; in alternativa il LOG esplicita
    // direttamente il passaggio RIA → IA.
    const riaApproved = esitoRia === esitoApprovata;

    const riaReturnedToIa = riaApproved || riaSentToIa;
    if (!riaReturnedToIa) return false;

    // Il confronto temporale deve riferirsi al vero passaggio RIA → IA, non
    // all'ultimo aggiornamento generico del nodo RIA. Durante la successiva
    // predisposizione dell'Atto, infatti, dt_stato_RIA può essere aggiornato
    // senza che vi sia una nuova restituzione della pratica a IA.
    // Se il LOG corrente attesta RIA → IA, la sua data è la fonte di verità.
    // In assenza del LOG usiamo la data dell'esito RIA approvato, mai dt_stato_RIA.
    const riaReturnMs = riaSentToIa
      ? parseToMs(log?.dt)
      : (riaApproved ? parseToMs(pickField(d, "dt_esito_RIA")) : null);
    if (riaReturnMs === null) return false;

    const iaPresaMs = parseToMs(pickField(d, "dt_presa_in_carico_IA"));
    return iaPresaMs === null || iaPresaMs < riaReturnMs;
  };

  const isCurrentIaToRiaBozzaTransmissionLog = (log: LogEntry | null): boolean => {
    if (!log) return false;
    const logRole = normalizeWorkflowRole(log.ruolo);
    const logDest = normalizeWorkflowRole(log.ruoloDest);
    const logEvent = String(log.evento || "").trim().toUpperCase();
    return (
      logRole === "IA" &&
      logDest === "RIA" &&
      (logEvent === "FASCICOLO_TRASMESSO_VERIFICA" ||
        logEvent === "ESITO_INTEGRAZIONE_TRASMESSO")
    );
  };

  // determinazione_stato = TRASMESSA_RIA descrive la posizione documentale
  // della bozza, ma non deve oscurare un movimento procedurale successivo.
  // La rappresentazione speciale IA -> RIA resta quindi valida solo finche'
  // il LOG corrente e' ancora quella trasmissione. Se il LOG non e' ancora
  // disponibile, manteniamo il fallback documentale per evitare un vuoto
  // temporaneo subito dopo la trasmissione della bozza.
  const shouldUseBozzaDeterminazioneTrasmissionDisplay = (d: any): boolean => {
    if (!isBozzaDeterminazioneTrasmessaRia(d)) return false;
    const log = getLogForRecord(d);
    if (!log) return true;
    return isCurrentIaToRiaBozzaTransmissionLog(log);
  };

  const getBozzaDeterminazioneTrasmissionDisplay = (d: any) => {
    const iaUser = String(
      pickField(d, "bozza_determinazione_da") ??
      pickField(d, "ia_assegnato_username") ??
      "",
    ).trim();
    const riaUser = "";

    // determinazione_stato = TRASMESSA_RIA descrive soltanto la posizione
    // documentale del fascicolo e non distingue il primo invio dal ritorno di
    // un'integrazione. Quando il LOG corrente contiene gia' la trasmissione
    // IA -> RIA, l'oggetto/stato dell'Elenco deve quindi derivare dall'evento
    // reale, senza essere forzato a FASCICOLO_TRASMESSO_VERIFICA.
    // Il fallback fisso resta utile nel brevissimo intervallo in cui la feature
    // e' stata aggiornata ma il nuovo evento non e' ancora disponibile nel LOG.
    const log = getLogForRecord(d);
    const logEvent = String(log?.evento || "").trim().toUpperCase();
    const isCurrentIaToRiaTransmission = isCurrentIaToRiaBozzaTransmissionLog(log);

    const logDt = isCurrentIaToRiaTransmission ? (log?.dt ?? null) : null;
    const dt =
      logDt ??
      parseToMs(pickField(d, "dt_stato_RIA")) ??
      parseToMs(pickField(d, "dt_stato_IA")) ??
      parseToMs(pickField(d, "dt_bozza_determinazione")) ??
      computeUltimoAggMs(d);
    return {
      mittente: formatPersona("IA", "AMM", "CR", iaUser, utentiMapRef.current),
      destinatario: formatPersonaDest("RIA", "AMM", "CR", riaUser, utentiMapRef.current),
      causale: isCurrentIaToRiaTransmission
        ? formatCausale(logEvent)
        : "FASCICOLO TRASMESSO",
      dataMs: dt,
      data: dt ? formatDateIt(dt) : "—",
    };
  };

  const computeFaseIstruttoria = (d: any): "Tecnica" | "Amministrativa" => {
    // La fase descrive l'ambito dell'ULTIMA AZIONE PROCEDIMENTALE compiuta,
    // non l'area del semplice destinatario della pratica.
    //
    // In questo modo il cambio di fase avviene solo quando il nuovo ambito
    // inizia concretamente ad operare:
    // - DT -> RIA: resta Tecnica (l'ultima azione e' ancora del DT);
    // - RIA -> IA: diventa Amministrativa;
    // - RIA -> RIT per integrazione tecnica: resta Amministrativa;
    // - appena il RIT agisce verso IT o DT: torna Tecnica.
    const log = getLogForRecord(d);
    const sourceRole = normalizeWorkflowRole(log?.ruolo);

    if (sourceRole) {
      if (sourceRole === "RIA" || sourceRole === "IA" || sourceRole === "DA") {
        return "Amministrativa";
      }
      if (
        sourceRole === "TR" ||
        sourceRole === "IT" ||
        sourceRole === "CS" ||
        sourceRole === "RIT" ||
        sourceRole === "DT"
      ) {
        return "Tecnica";
      }
    }

    // Fallback solo quando il LOG non e' ancora disponibile: mantiene il
    // comportamento corrente senza anticipare cambi di fase sulla base del
    // destinatario dell'ultimo passaggio.
    const currentRole = normalizeWorkflowRole(computeSintetico(d)?.ruolo);
    return currentRole === "IA" ||
      currentRole === "RIA" ||
      currentRole === "DA"
      ? "Amministrativa"
      : "Tecnica";
  };

  // Destinatario di trasmissione positiva per ruolo — dipende dal contesto del record.
  // DT approva e trasmette direttamente a RIA; RIA e IA si scambiano
  // la pratica solo nei passaggi interni previsti. Il DA è consultivo e resta fuori
  // dal workflow interno del gestionale.
  const getFwdDest = (role: string, d: any): string => {
    switch (role) {
      case "IT":
        return "CS";
      case "CS":
        return "RIT";
      case "RIT":
        return "DT";
      case "DT":
        return "RIA";
      case "RIA":
        return isBozzaDeterminazioneTrasmessaRia(d) ? "IA" : "";
      case "IA":
        return isBozzaDeterminazioneTrasmessaRia(d) ? "RIA" : "";
      default:
        return "";
    }
  };

  // Destinatario di richiesta integrazioni per ruolo
  const getIntegDest = (role: string): string => {
    switch (role) {
      case "CS":
        return "IT";
      case "RIT":
        return "IT";
      case "DT":
        return "RIT";
      case "RIA":
        return "RIT";
      case "IA":
        return "RIA";
      default:
        return "";
    }
  };

  // Calcola lo stato storico di un ruolo specifico su questo record.
  // Restituisce null se il ruolo non ha ancora dati (non è ancora stato coinvolto).
  const isStateOnlyWorkflowRole = (role: string): boolean =>
    ["IT", "CS", "RIT"].includes(String(role || "").trim().toUpperCase());

  const computeStatoStorico = (
    d: any,
    ruolo: string,
  ): { label: string; statoForChip: number | null } | null => {
    if (!hasRuoloData(d, ruolo)) return null;
    const stateOnly = isStateOnlyWorkflowRole(ruolo);
    const statoRaw = d[`stato_${ruolo}`];
    const esitoRaw = stateOnly ? null : d[`esito_${ruolo}`];
    const statoNum =
      statoRaw !== null && statoRaw !== undefined && statoRaw !== ""
        ? Number(statoRaw)
        : null;
    const esitoNum =
      esitoRaw !== null && esitoRaw !== undefined && esitoRaw !== ""
        ? Number(esitoRaw)
        : null;

    if (esitoNum !== null && Number.isFinite(esitoNum)) {
      if (esitoNum === esitoApprovata) {
        if (ruolo === "DT")
          return { label: "Trasmesso", statoForChip: statoApprovata };
        if (ruolo === "DA")
          return { label: "Trasmesso", statoForChip: statoApprovata };
        if (ruolo === "IA" && !isBozzaDeterminazioneTrasmessaRia(d)) {
          return { label: "In carico", statoForChip: statoPresa };
        }
        const dest = getFwdDest(ruolo, d);
        if (dest) return { label: "Trasmesso", statoForChip: statoApprovata };
      }
      if (esitoNum === esitoIntegrazione) {
        const dest = getIntegDest(ruolo);
        return { label: "Rimandato", statoForChip: statoIntegrazione };
      }
      if (esitoNum === esitoRespinta) {
        return { label: "Respinto", statoForChip: statoRespinta };
      }
      return { label: "—", statoForChip: null };
    }
    if (statoNum !== null && Number.isFinite(statoNum)) {
      if (statoNum === statoDaPrendere)
        return { label: "Trasmesso", statoForChip: statoDaPrendere };
      if (statoNum === statoPresa)
        return { label: "In carico", statoForChip: statoPresa };
      if (statoNum === statoApprovata) {
        if (ruolo === "DT")
          return { label: "Trasmesso", statoForChip: statoApprovata };
        if (ruolo === "DA")
          return { label: "Trasmesso", statoForChip: statoApprovata };
        const dest = getFwdDest(ruolo, d);
        if (dest) return { label: "Trasmesso", statoForChip: statoApprovata };
        return { label: "Trasmesso", statoForChip: statoApprovata };
      }
      if (statoNum === statoIntegrazione)
        return { label: "Rimandato", statoForChip: statoIntegrazione };
      if (statoNum === statoRespinta)
        return { label: "Respinto", statoForChip: statoRespinta };
      return { label: "—", statoForChip: null };
    }
    return { label: "In carico", statoForChip: null };
  };

  const getTiIstruttoriaInfo = (d: any) => {
    const tiUser = String(d["it_assegnato_username"] ?? "").trim();
    const higherTouched =
      hasRuoloData(d, "RIT") || hasRuoloData(d, "DT") || hasRuoloData(d, "DA");

    const statoTiRaw = d["stato_IT"];
    const statoTiNum =
      statoTiRaw !== null && statoTiRaw !== undefined && statoTiRaw !== ""
        ? Number(statoTiRaw)
        : null;

    const tiReturned =
      statoTiNum === statoApprovata ||
      statoTiNum === statoRespinta;

    const tiLastTouchMs = getRoleLastTouchMs(d, "IT");
    const csLastTouchMs = getRoleLastTouchMs(d, "CS");
    const awaitingRetakeByCs =
      !!tiUser &&
      tiReturned &&
      !higherTouched &&
      tiLastTouchMs !== null &&
      (csLastTouchMs === null || csLastTouchMs <= tiLastTouchMs);

    return {
      hasAssignedTi: !!tiUser,
      tiUser,
      higherTouched,
      statoTiNum,
      tiReturned,
      tiLastTouchMs,
      csLastTouchMs,
      awaitingRetakeByCs,
      isInTiIstruttoria: !!tiUser && !higherTouched && !tiReturned,
    };
  };

  // ── computeSintetico: workflow-aware su tutti i ruoli ──────────────────────
  //
  // Logica:
  //   - Scansiona i ruoli operativi dal più avanzato (IA) al meno avanzato (TR)
  //   - Il primo ruolo con dati valorizzati è il "nodo corrente"
  //   - presa=1 (DA PRENDERE) → il Rapporto è stato trasmesso ma non ancora preso in carico
  //     → "Trasmesso a [ruolo]"  chip arancio
  //   - presa=2 (PRESA) o stato=presa → il ruolo ci sta lavorando
  //     → "Preso in carico [ruolo]"  chip verde
  //
  // Rapporti senza nessun campo workflow:
  //   origine=1 (TR) → implicitamente trasmesso a CS → "Da prendere in carico CS"  chip arancio
  //   origine=2 (IT) → IT l'ha creato, non ancora trasmesso → "Da trasmettere a CS"  chip verde

  const computeSintetico = (
    d: any,
  ): { ruolo: string; label: string; statoForChip: number | null } => {
    if (isInitialItDraft(d)) {
      return { ruolo: "IT", label: "—", statoForChip: null };
    }

    const bozzaTrasmessaRia = isBozzaDeterminazioneTrasmessaRia(d);
    const statoRia = readRoleNumber(d, "RIA", "stato");
    if (bozzaTrasmessaRia && (statoRia === null || statoRia === statoDaPrendere)) {
      return { ruolo: "RIA", label: "Da prendere in carico", statoForChip: statoDaPrendere };
    }
    if (bozzaTrasmessaRia && statoRia === statoPresa) {
      return { ruolo: "RIA", label: "In carico", statoForChip: statoPresa };
    }

    const scanOrder = ["IA", "RIA", "DT", "RIT", "CS", "IT", "TR"];

    // Caso speciale: assegnazione CS -> IT.
    // Finche' IT non "restituisce" la pratica, lo stato sintetico segue
    // le voci del file xlsx sul tratto CS -> IT.
    const tiInfo = getTiIstruttoriaInfo(d);
    if (tiInfo.awaitingRetakeByCs) {
      return { ruolo: "CS", label: "Trasmesso", statoForChip: statoDaPrendere };
    }
    if (tiInfo.hasAssignedTi && tiInfo.isInTiIstruttoria) {
      // IT origine=2 che non ha ancora trasmesso a CS → "Da trasmettere"
      const opRaw = d["origine_pratica"];
      const isOrigineTi = opRaw === 2 || opRaw === "2";
      const csNeverTouched = !hasRuoloData(d, "CS");
      if (isOrigineTi && csNeverTouched) {
        return { ruolo: "IT", label: "In carico", statoForChip: statoPresa };
      }
      if (tiInfo.statoTiNum !== null && Number.isFinite(tiInfo.statoTiNum)) {
        if (tiInfo.statoTiNum === statoDaPrendere) {
          return {
            ruolo: "IT",
            label: "Da prendere in carico",
            statoForChip: statoDaPrendere,
          };
        }
        if (tiInfo.statoTiNum === statoPresa) {
          return { ruolo: "IT", label: "In carico", statoForChip: statoPresa };
        }
        return { ruolo: "IT", label: "In carico", statoForChip: null };
      }
      return { ruolo: "IT", label: "Trasmesso", statoForChip: statoDaPrendere };
    }

    // fwdDest e integDest sono ora funzioni dinamiche (dipendono dal record d)

    for (const role of scanOrder) {
      if (!hasRuoloData(d, role)) continue;

      const stateOnly = isStateOnlyWorkflowRole(role);
      const statoRaw = d[`stato_${role}`];
      const esitoRaw = stateOnly ? null : d[`esito_${role}`];
      const statoNum =
        statoRaw !== null && statoRaw !== undefined && statoRaw !== ""
          ? Number(statoRaw)
          : null;
      const esitoNum =
        esitoRaw !== null && esitoRaw !== undefined && esitoRaw !== ""
          ? Number(esitoRaw)
          : null;

      if (esitoNum !== null && Number.isFinite(esitoNum)) {
        if (esitoNum === esitoApprovata) {
          // Fix F: DT approval → "Approvato" (generic label; displaySintetico overrides per-role)
          if (role === "DT")
            return {
              ruolo: "DT",
              label: "Trasmesso",
              statoForChip: statoApprovata,
            };
          if (role === "IA" && !isBozzaDeterminazioneTrasmessaRia(d)) {
            // Il visto IA da solo resta sul IA. Se però la vista non
            // espone determinazione_stato ma espone già il nodo RIA aperto,
            // non oscurare il passaggio reale "bozza trasmessa al Responsabile".
            const riaStato = readRoleNumber(d, "RIA", "stato");
            if (riaStato === statoDaPrendere) {
              return { ruolo: "RIA", label: "Da prendere in carico", statoForChip: statoDaPrendere };
            }
            if (riaStato === statoPresa) {
              return { ruolo: "RIA", label: "In carico", statoForChip: statoPresa };
            }
            return { ruolo: "IA", label: "In carico", statoForChip: statoPresa };
          }
          const dest = getFwdDest(role, d);
          if (dest) {
            if (hasRuoloData(d, dest)) {
              // Fix E: se il ruolo corrente è stato riattivato (stato=DA_PRENDERE/PRESA),
              // significa un nuovo ciclo — esito è vecchio, non fare continue
              if (statoNum === statoDaPrendere)
                return {
                  ruolo: role,
                  label: "Trasmesso",
                  statoForChip: statoDaPrendere,
                };
              if (statoNum === statoPresa)
                return {
                  ruolo: role,
                  label: "In carico",
                  statoForChip: statoPresa,
                };
              continue;
            }
            return {
              ruolo: dest,
              label: "Trasmesso",
              statoForChip: statoDaPrendere,
            };
          }
        }
        if (esitoNum === esitoIntegrazione) {
          const dest = getIntegDest(role);
          if (dest) {
            const destEsitoRaw = isStateOnlyWorkflowRole(dest) ? null : d[`esito_${dest}`];
            const destEsitoNum =
              destEsitoRaw !== null &&
              destEsitoRaw !== undefined &&
              destEsitoRaw !== ""
                ? Number(destEsitoRaw)
                : null;
            if (destEsitoNum == null) {
              if (hasRuoloData(d, dest)) {
                const destStatoRaw = d[`stato_${dest}`];
                const destStatoNum =
                  destStatoRaw !== null &&
                  destStatoRaw !== undefined &&
                  destStatoRaw !== ""
                    ? Number(destStatoRaw)
                    : null;
                if (destStatoNum === statoDaPrendere)
                  return {
                    ruolo: dest,
                    label: "Trasmesso",
                    statoForChip: statoDaPrendere,
                  };
                if (destStatoNum === statoPresa)
                  return {
                    ruolo: dest,
                    label: "In carico",
                    statoForChip: statoPresa,
                  };
              }
              return {
                ruolo: dest,
                label: "Trasmesso",
                statoForChip: statoDaPrendere,
              };
            }
            // Fix E: dest ha risposto, ma se il ruolo corrente è stato riattivato, non continuare
            if (statoNum === statoDaPrendere)
              return {
                ruolo: role,
                label: "Trasmesso",
                statoForChip: statoDaPrendere,
              };
            if (statoNum === statoPresa)
              return {
                ruolo: role,
                label: "In carico",
                statoForChip: statoPresa,
              };
            continue;
          }
        }
        return { ruolo: role, label: "—", statoForChip: null };
      }

      if (statoNum !== null && Number.isFinite(statoNum)) {
        if (statoNum === statoDaPrendere) {
          return {
            ruolo: role,
            label: "Trasmesso",
            statoForChip: statoDaPrendere,
          };
        }
        if (statoNum === statoPresa) {
          return { ruolo: role, label: "In carico", statoForChip: statoPresa };
        }
        if (statoNum === statoApprovata) {
          const dest = getFwdDest(role, d);
          if (dest) {
            if (hasRuoloData(d, dest)) continue;
            return {
              ruolo: dest,
              label: "Trasmesso",
              statoForChip: statoDaPrendere,
            };
          }
        }
        if (statoNum === statoIntegrazione) {
          return {
            ruolo: role,
            label: "Rimandato",
            statoForChip: statoIntegrazione,
          };
        }
        if (statoNum === statoRespinta) {
          return {
            ruolo: role,
            label: "Respinto",
            statoForChip: statoRespinta,
          };
        }
        return { ruolo: role, label: "—", statoForChip: null };
      }

      // Ha dati ma valore non riconosciuto
      return { ruolo: role, label: "In carico", statoForChip: null };
    }

    // Nessun campo workflow → Rapporto appena creato
    const op = d["origine_pratica"];
    const opNum =
      op !== null && op !== undefined && op !== "" ? Number(op) : null;
    if (opNum === 2) {
      // Caso anomalo non classificabile come bozza iniziale: non attribuire
      // artificialmente una presa in carico a IT.
      return { ruolo: "IT", label: "—", statoForChip: null };
    }
    // origine=1 (TR) o non valorizzato: implicitamente trasmesso a CS
    return {
      ruolo: "CS",
      label: "Da prendere in carico",
      statoForChip: statoDaPrendere,
    };
  };

  function normalizeWorkflowRole(role: any): string {
    const r = String(role || "")
      .trim()
      .toUpperCase()
      .replace(/[\s-]+/g, "_");
    if (r === "RIA" || r === "IA") return r;
    if (r === "DA_AMM") return "DA";
    if (r.startsWith("DT")) return "DT";
    if (r.startsWith("RIT") && r !== "RIA") return "RIT";
    if (r.startsWith("CS")) return "CS";
    if (r.startsWith("IT") && r !== "IA") return "IT";
    if (r.startsWith("TR")) return "TR";
    if (r.startsWith("DA")) return "DA";
    return r;
  }

  function readRoleNumber(
    d: any,
    role: string,
    kind: "stato" | "esito",
  ): number | null {
    if (isStateOnlyWorkflowRole(role) && kind !== "stato") return null;
    const v = pickField(d, `${kind}_${role}`);
    if (v === null || v === undefined || v === "") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  function isRapportoRespintoChiuso(d: any): boolean {
    const logEvent = String(getLogForRecord(d)?.evento || "")
      .trim()
      .toUpperCase();
    if (logEvent === "RESPINTA") return true;

    const roles = ["CS", "DT", "RIT", "DA", "RIA", "IA", "IT", "TR"];
    return roles.some((role) => {
      const statoNum = readRoleNumber(d, role, "stato");
      const esitoNum = readRoleNumber(d, role, "esito");
      return statoNum === statoRespinta || esitoNum === esitoRespinta;
    });
  }

  function formatCausaleForLog(log: LogEntry | null, d: any): string {
    if (!log) return '—';
    const evento = String(log.evento || '').trim().toUpperCase();

    // Correzione semantica per le rilevazioni create direttamente da IT.
    // gii-editing-tec, in create mode, inizializza it_assegnato_username,
    // it_assegnato_da e dt_assegnazione_it con lo stesso IT creatore: non e'
    // una assegnazione CS -> IT. Se un vecchio record di test e' stato chiuso
    // con ISTRUTTORIA_TRASMESSA_VERIFICA, l'Elenco deve comunque rappresentare
    // correttamente il primo invio IT -> CS come RILEVAZIONE TRASMESSA.
    if (evento === 'ISTRUTTORIA_TRASMESSA_VERIFICA') {
      const ruolo = normalizeWorkflowRole(log.ruolo);
      const destinatario = normalizeWorkflowRole(log.ruoloDest);
      const opRaw = pickField(d, 'origine_pratica');
      const opText = String(opRaw ?? '').trim().toUpperCase();
      const origineIt = Number(opRaw) === 2 || opText === 'IT';
      const itAssignee = String(pickField(d, 'it_assegnato_username') ?? '').trim().toLowerCase();
      const itAssigner = String(pickField(d, 'it_assegnato_da') ?? '').trim().toLowerCase();
      const selfCreatedIt = origineIt && !!itAssignee && !!itAssigner && itAssignee === itAssigner;
      const numeroRapporto = pickOfficialRapportoNumber(d);
      if (ruolo === 'IT' && destinatario === 'CS' && selfCreatedIt && !numeroRapporto) {
        return normalizeOggettoLabel('RILEVAZIONE TRASMESSA');
      }
    }

    if (evento === 'RESPINTA') return normalizeOggettoLabel('RESPINTA');
    return formatCausale(evento);
  }

  function getStateView(
    role: string,
    label: string,
    statoForChip: number | null,
  ): { ruolo: string; label: string; statoForChip: number | null } {
    return { ruolo: role, label, statoForChip };
  }

  function mapOperationalState(
    role: string,
    statoNum: number | null,
    esitoNum: number | null,
  ): { ruolo: string; label: string; statoForChip: number | null } | null {
    // stato_* è il campo portante: se valorizzato a 3/4/5 non deve essere
    if (statoNum === statoDaPrendere)
      return getStateView(role, "Da prendere in carico", statoDaPrendere);
    if (statoNum === statoPresa)
      return getStateView(role, "In carico", statoPresa);
    if (statoNum === statoIntegrazione)
      return getStateView(role, "Rimandato", statoIntegrazione);
    if (statoNum === statoApprovata)
      return getStateView(role, "Trasmesso", statoApprovata);
    if (statoNum === statoRespinta)
      return getStateView(role, "Respinto", statoRespinta);

    if (esitoNum === esitoIntegrazione)
      return getStateView(role, "Rimandato", statoIntegrazione);
    if (esitoNum === esitoApprovata)
      return getStateView(role, "Trasmesso", statoApprovata);
    if (esitoNum === esitoRespinta)
      return getStateView(role, "Respinto", statoRespinta);

    return null;
  }

  function computeMioStato(
    d: any,
    roleRaw: string,
  ): { ruolo: string; label: string; statoForChip: number | null } {
    const role = normalizeWorkflowRole(roleRaw);
    if (!role) return computeSintetico(d);
    if (role === "DA") return computeSintetico(d);

    // Una pratica definitivamente respinta/chiusa (da qualsiasi ruolo, anche
    // di origine dopo un rientro dalla fase sanzionatoria) resta "Respinto"
    // per tutti, a prescindere da valori residui nei campi del proprio ruolo
    // rimasti dall'ultimo passaggio attivo (es. campi AMM non azzerati dopo
    // un rientro all'origine e successivo rigetto a monte).
    if (isRapportoRespintoChiuso(d)) {
      return getStateView(role, "Respinto", statoRespinta);
    }

    if (isInitialItDraft(d)) {
      return getStateView(role, "—", null);
    }

    const log = getLogForRecord(d);
    const logRole = normalizeWorkflowRole(log?.ruolo);
    const logDest = normalizeWorkflowRole(log?.ruoloDest);
    const logEvent = String(log?.evento || "")
      .trim()
      .toUpperCase();

    const statoNum = readRoleNumber(d, role, "stato");
    const esitoNum = readRoleNumber(d, role, "esito");

    const bozzaTrasmessaRia = isBozzaDeterminazioneTrasmessaRia(d);
    if (role === "IA" && isIaAwaitingRetakeFromRia(d)) {
      return getStateView(role, "Da prendere in carico", statoDaPrendere);
    }
    if (role === "RIA" && statoNum === statoDaPrendere) {
      return getStateView(role, "Da prendere in carico", statoDaPrendere);
    }
    if (role === "RIA" && statoNum === statoPresa) {
      return getStateView(role, "In carico", statoPresa);
    }
    const vistoIaSenzaBozzaTrasmessa =
      !bozzaTrasmessaRia &&
      role === "RIA" &&
      readRoleNumber(d, "IA", "esito") === esitoApprovata;
    if (vistoIaSenzaBozzaTrasmessa) {
      return getStateView(role, "Trasmesso", statoApprovata);
    }
    if (bozzaTrasmessaRia && role === "RIA" && (statoNum === null || statoNum === statoDaPrendere)) {
      return getStateView(role, "Da prendere in carico", statoDaPrendere);
    }
    // La bozza trasmessa al Responsabile dell'istruttoria amministrativa vale come
    // stato precedente dell’Istruttore amministrativo solo finché il nodo IA non viene riaperto.
    // Dopo un rimando RIA → IA, infatti, stato_IA torna a 1/2 e deve
    // prevalere sul determinazione_stato rimasto TRASMESSA_RIA.
    if (bozzaTrasmessaRia && role === "IA" && statoNum !== statoDaPrendere && statoNum !== statoPresa) {
      return getStateView(role, "Trasmesso", statoApprovata);
    }
    // Il visto IA è un passaggio interno alla scheda amministrativa:
    // non trasferisce la pratica al RIA finché non viene trasmessa anche la bozza.
    if (!bozzaTrasmessaRia && role === "IA" && esitoNum === esitoApprovata) {
      return getStateView(role, "In carico", statoPresa);
    }

    // Ultima trasmissione partita dal mio ruolo: lo stato è mio, l'oggetto
    // racconta la causale e Da/A raccontano il percorso.
    if (log && logRole === role && logDest && logDest !== role) {
      if (
        (logEvent === "ISTRUTTORIA_ASSEGNATA" || logEvent === "ISTRUTTORIA_AMMINISTRATIVA_ASSEGNATA") &&
        (logDest === "IT" || logDest === "IA")
      ) {
        return getStateView(
          role,
          "Istruttoria assegnata",
          statoApprovata,
        );
      }
      if (logEvent === "ISTRUTTORIA_RIMANDATA_INTEGRAZIONE" || logEvent === "FASCICOLO_RIMANDATO_INTEGRAZIONE" || logEvent === "ATTO_ACCERTAMENTO_RIMANDATO_INTEGRAZIONE")
        return getStateView(role, "Rimandato", statoIntegrazione);
      if (
        logEvent === "NUOVA_RILEVAZIONE_TRASMESSA" ||
        logEvent === "ISTRUTTORIA_TRASMESSA_SETTORE_NON_COMPETENTE" ||
        logEvent === "RILEVAZIONE_TRASFERITA_SETTORE" ||
        logEvent === "ISTRUTTORIA_TRASMESSA_VERIFICA" ||
        logEvent === "INTEGRAZIONE_TRASMESSA_VERIFICA" ||
        logEvent === "ISTRUTTORIA_VERIFICATA" ||
        logEvent === "ISTRUTTORIA_TECNICA_VALIDATA" ||
        logEvent === "INTEGRAZIONE_TECNICA_TRASMESSA_VERIFICA" ||
        logEvent === "ISTRUTTORIA_TECNICA_APPROVATA" ||
        logEvent === "FASCICOLO_TRASMESSO_VERIFICA" ||
        logEvent === "ISTRUTTORIA_AMMINISTRATIVA_VALIDATA" ||
        logEvent === "ESITO_INTEGRAZIONE_TRASMESSO" ||
        logEvent === "ESITO_INTEGRAZIONE_TECNICA_TRASMESSO" ||
        logEvent === "ATTO_ACCERTAMENTO_TRASMESSO_VERIFICA" ||
        logEvent === "ATTO_ACCERTAMENTO_APPROVATO"
      ) {
        return getStateView(role, "Trasmesso", statoApprovata);
      }
      if (logEvent === "RESPINTA")
        return getStateView(role, "Respinto", statoRespinta);
    }

    // Casi di assegnazione CS → IT: il nodo IT è attivo ma CS non ha un campo esito dedicato,
    // per CS deve leggersi come "Istruttoria assegnata", non come "In carico".
    if (role === "CS") {
      const tiInfo = getTiIstruttoriaInfo(d);
      if (
        tiInfo.hasAssignedTi &&
        tiInfo.isInTiIstruttoria &&
        !hasRuoloData(d, "RIT") &&
        !hasRuoloData(d, "DT") &&
        !hasRuoloData(d, "DA")
      ) {
        return getStateView("CS", "Istruttoria assegnata", statoApprovata);
      }
    }

    const mapped = mapOperationalState(role, statoNum, esitoNum);
    if (mapped) return mapped;

    // Se l'ultimo messaggio è diretto al mio ruolo ma i campi stato/presa non
    // sono ancora leggibili, la vista operativa deve comunque indicare che la
    // pratica è da prendere in carico, non ricadere in vecchi fallback generici.
    if (log && logDest === role && logRole !== role) {
      return getStateView(role, "Da prendere in carico", statoDaPrendere);
    }

    const sint = computeSintetico(d);
    if (normalizeWorkflowRole(sint.ruolo) === role) {
      if (sint.statoForChip === statoDaPrendere)
        return getStateView(role, "Da prendere in carico", statoDaPrendere);
      if (sint.statoForChip === statoPresa)
        return getStateView(role, "In carico", statoPresa);
      if (sint.statoForChip === statoIntegrazione)
        return getStateView(role, "Rimandato", statoIntegrazione);
      if (sint.statoForChip === statoApprovata)
        return getStateView(role, "Trasmesso", statoApprovata);
      if (sint.statoForChip === statoRespinta)
        return getStateView(role, "Respinto", statoRespinta);
      return { ...sint, ruolo: role };
    }

    const storico = computeStatoStorico(d, role);
    if (storico) {
      if (storico.statoForChip === statoDaPrendere)
        return getStateView(role, "Da prendere in carico", statoDaPrendere);
      if (storico.statoForChip === statoPresa)
        return getStateView(role, "In carico", statoPresa);
      if (storico.statoForChip === statoIntegrazione)
        return getStateView(role, "Rimandato", statoIntegrazione);
      if (storico.statoForChip === statoApprovata)
        return getStateView(role, "Trasmesso", statoApprovata);
      if (storico.statoForChip === statoRespinta)
        return getStateView(role, "Respinto", statoRespinta);
      return { ruolo: role, ...storico };
    }

    return {
      ruolo: sint.ruolo,
      label: "—",
      statoForChip: null,
    };
  }

  function computeDisplaySintetico(d: any): {
    ruolo: string;
    label: string;
    statoForChip: number | null;
    ruoloOperativoLabel?: string;
  } {
    if (supportReference) return normalizeMioStatoView(computeMioStato(d, supportReference));
    if (!giiUser || giiUser.isAdmin || giiUser.ruoloCod === "SUP") return normalizeMioStatoView(computeSintetico(d));
    const candidates = getVisibleAssignmentsForRecord(d);
    if (!candidates.length) return normalizeMioStatoView(computeSintetico(d));
    const sintRole = normalizeWorkflowRole(computeSintetico(d).ruolo);
    const log = getLogForRecord(d);
    const logRole = normalizeWorkflowRole(log?.ruolo);
    const logDest = normalizeWorkflowRole(log?.ruoloDest);
    const ranked = candidates.map((a, idx) => {
      const role = getAssignmentRole(a);
      const state = normalizeMioStatoView(computeMioStato(d, role));
      const label = normalizeMioStatoLabel(String(state.label || "")).toLowerCase();
      let rank = 50;
      if (label === "da prendere in carico" || label === "in carico") rank = 0;
      else if (role === sintRole) rank = 10;
      else if (role === logDest || role === logRole) rank = 20;
      else if (label && label !== "—") rank = 30;
      const last = getRoleLastTouchMs(d, role) || 0;
      return { a, role, state, rank, last, idx };
    }).sort((x, y) => x.rank - y.rank || y.last - x.last || x.idx - y.idx);
    const best = ranked[0];
    const bestLabel = normalizeMioStatoLabel(String(best.state?.label || "")).toLowerCase();
    // La bozza iniziale creata direttamente da IT non ha ancora prodotto un passaggio
    // di workflow, ma appartiene gia' operativamente all'IT che l'ha creata. Questo e'
    // essenziale anche per i profili multi-ruolo (es. RIT + IT): il ruolo operativo IT
    // deve restare visibile e accompagnare la selezione della pratica gia' in bozza.
    const isInitialDraftOwnedByIt = isInitialItDraft(d) && best.role === "IT";
    const hasCurrentOperationalRole =
      bestLabel === "da prendere in carico" || bestLabel === "in carico" || isInitialDraftOwnedByIt;
    return {
      ...best.state,
      ruolo: best.role || best.state.ruolo,
      ruoloOperativoLabel: hasCurrentOperationalRole
        ? String(best.a.profiloLabel || best.a.ruoloFull || best.a.ruoloLabel || best.role || "")
        : "",
    };
  }

  function getOperationalSelectionMeta(d: any): { operationalRole: string; operationalRoleLabel: string } {
    if (giiUser?.ruoloCod === 'SUP') return { operationalRole: 'SUP', operationalRoleLabel: 'Supporto operativo' };
    const view = computeDisplaySintetico(d || {});
    const label = normalizeMioStatoLabel(String(view?.label || "")).toLowerCase();
    const role = normalizeWorkflowRole(view?.ruolo);
    // Anche senza una presa in carico formale successiva, la bozza originata da IT e'
    // gia' nella disponibilita' dell'IT creatore. Non svuotare quindi operationalRole:
    // Azioni e la pagina di modifica devono lavorare come IT, non ricadere sul profilo
    // principale dell'utente (che nei casi multi-ruolo puo' essere RIT).
    const isInitialDraftOwnedByIt = isInitialItDraft(d) && role === "IT";
    const hasCurrentOperationalRole =
      label === "da prendere in carico" || label === "in carico" || isInitialDraftOwnedByIt;
    if (!hasCurrentOperationalRole) {
      return { operationalRole: "", operationalRoleLabel: "" };
    }

    return {
      operationalRole: role,
      operationalRoleLabel: String(view?.ruoloOperativoLabel || view?.ruolo || '').trim(),
    };
  }

  // ── computeUltimoAggMs: considera timestamp workflow/log e, per le nuove rilevazioni, la data di invio ──────────────
  const computeUltimoAggMs = (d: any): number | null => {
    const roles = ["TR", "IT", "CS", "RIT", "DT", "DA", "RIA", "IA"];
    const candidates: number[] = [];
    for (const role of roles) {
      const p = parseToMs(pickField(d, `dt_presa_in_carico_${role}`));
      const s = parseToMs(pickField(d, `dt_stato_${role}`));
      const e = isStateOnlyWorkflowRole(role) ? null : parseToMs(pickField(d, `dt_esito_${role}`));
      if (p !== null) candidates.push(p);
      if (s !== null) candidates.push(s);
      if (e !== null) candidates.push(e);
    }

    const logDt = getLogForRecord(d)?.dt;
    if (logDt != null && Number.isFinite(Number(logDt)))
      candidates.push(Number(logDt));

    // Le rilevazioni appena inviate da Survey/TR possono non avere ancora un log
    // e, a seconda della vista, possono non esporre i timestamp di stato. In quel
    // caso l'ultimo aggiornamento deve comunque coincidere con la rilevazione/invio,
    // altrimenti la colonna resta vuota e l'ordinamento cronologico le porta in fondo.
    if (candidates.length === 0) {
      const rilMs = pickRilevazioneDateMs(d, fieldDataRil);
      if (rilMs !== null) candidates.push(rilMs);
    }

    if (candidates.length === 0) {
      const fallbackFields = [
        "EditDate",
        "editDate",
        "editdate",
        "EDITDATE",
        "CreationDate",
        "creationDate",
        "creationdate",
        "CREATIONDATE",
        "end",
        "End",
        "END",
        "start",
        "Start",
        "START",
      ];
      for (const name of fallbackFields) {
        const ms = parseToMs(pickField(d, name));
        if (ms !== null) candidates.push(ms);
      }
    }

    if (candidates.length === 0) return null;
    return Math.max(...candidates);
  };

  const getPersonaRoleSortValue = (d: any, field: string): string => {
    const isMittenteRole = field === V_MITTENTE_RUOLO;
    const isDestinatarioRole = field === V_PROSSIMA_RUOLO;
    if (!isMittenteRole && !isDestinatarioRole) return "";

    if (shouldUseBozzaDeterminazioneTrasmissionDisplay(d)) {
      const display = getBozzaDeterminazioneTrasmissionDisplay(d);
      return getPersonaDisplayParts(
        isMittenteRole ? display.mittente : display.destinatario,
      ).role;
    }

    const log = getLogForRecord(d);
    if (log) {
      const roleCode = isMittenteRole ? log.ruolo : log.ruoloDest;
      return roleCode ? getQualificaLabel(roleCode) : "";
    }

    if (isInitialItDraft(d) || !logLoadedRef.current) return "";

    if (shouldUseInitialOggettoFallback(d)) {
      const opRaw = d.origine_pratica ?? d.ORIGINE_PRATICA;
      const opN = opRaw != null && opRaw !== "" ? Number(opRaw) : null;
      if (opN === 1) {
        return getQualificaLabel(isMittenteRole ? "TR" : "CS");
      }
    }

    return "";
  };

  const getSortValue = (r: DataRecord, field: string): any => {
    const d = r.getData?.() || {};
    if (field === V_STATO) return computeDisplaySintetico(d).label;
    if (field === V_RUOLO_OPERATIVO) return computeDisplaySintetico(d).ruoloOperativoLabel || "";
    if (field === V_MITTENTE_RUOLO || field === V_PROSSIMA_RUOLO)
      return getPersonaRoleSortValue(d, field);
    if (field === V_FASE) return computeFaseIstruttoria(d);
    if (field === V_TIPO_PRATICA) return getTipoPraticaDisplay(r);
    if (field === V_NUMERO_RILEVAZIONE) return getRilevazioneOid(r) ?? -1;
    if (field === V_ORIGINE) return getOrigineDisplay(r);
    if (field === V_NUMERO_PRATICA) return getNumeroRapportoDisplay(r);
    if (isNumeroAttoVirtualField(field)) return getNumeroVerbaleDisplay(r);
    if (field === V_ULTIMO) return computeUltimoAggMs(d);
    if (field === V_PROSSIMA) {
      if (shouldUseBozzaDeterminazioneTrasmissionDisplay(d)) return getBozzaDeterminazioneTrasmissionDisplay(d).destinatario;
      const log = getLogForRecord(d);
      return log?.ruoloDest
        ? formatPersonaDest(
            log.ruoloDest,
            log.area,
            log.settore,
            log.utenteDest,
            utentiMapRef.current,
          )
        : "";
    }
    if (field === V_MITTENTE) {
      if (shouldUseBozzaDeterminazioneTrasmissionDisplay(d)) return getBozzaDeterminazioneTrasmissionDisplay(d).mittente;
      const log = getLogForRecord(d);
      return log
        ? formatPersona(
            log.ruolo,
            log.area,
            log.settore,
            log.utente,
            utentiMapRef.current,
          )
        : "";
    }
    if (field === V_CAUSALE) {
      if (shouldUseBozzaDeterminazioneTrasmissionDisplay(d)) return getBozzaDeterminazioneTrasmissionDisplay(d).causale;
      if (isInitialItDraft(d)) return "BOZZA";
      const log = getLogForRecord(d);
      if (log) return formatCausaleForLog(log, d);
      return shouldUseInitialOggettoFallback(d) ? "RILEVAZIONE TRASMESSA" : "";
    }
    if (field === V_DATA_MSG) {
      // "Ultimo agg." deve rappresentare l'ultimo movimento effettivo della pratica
      // (presa in carico, rimando, trasmissione, esito), non solo la data del LOG
      // usato per le colonne Stato/Mittente/Destinatario. Altrimenti, se il LOG
      // informativo resta quello di un ciclo precedente, l'ordinamento rimane congelato.
      if (shouldUseBozzaDeterminazioneTrasmissionDisplay(d)) return getBozzaDeterminazioneTrasmissionDisplay(d).dataMs ?? computeUltimoAggMs(d) ?? 0;
      return computeUltimoAggMs(d) ?? 0;
    }
    return d[field];
  };

  const sortRecords = (recs: DataRecord[], sort: SortItem[]): DataRecord[] => {
    if (!sort || sort.length === 0) return recs;
    const copy = [...recs];
    copy.sort((ra, rb) => {
      for (const s of sort) {
        const da = ra.getData?.() || {};
        const db = rb.getData?.() || {};
        const sortFieldLc = String(s.field || "").toLowerCase();
        const rilFieldLc = String(
          fieldDataRil || "data_rilevazione",
        ).toLowerCase();
        const isRilevazioneDateSort =
          sortFieldLc === rilFieldLc || sortFieldLc === "data_rilevazione";
        const a = isRilevazioneDateSort
          ? pickRilevazioneDateMs(da, fieldDataRil)
          : (pickComparableDisplayValue(
              da,
              s.field,
              domainLabels,
            ) ?? getSortValue(ra, s.field));
        const b = isRilevazioneDateSort
          ? pickRilevazioneDateMs(db, fieldDataRil)
          : (pickComparableDisplayValue(
              db,
              s.field,
              domainLabels,
            ) ?? getSortValue(rb, s.field));
        const cmp = compareValues(a, b);
        if (cmp !== 0) return s.dir === "ASC" ? cmp : -cmp;
      }
      return 0;
    });
    return copy;
  };

  const passesIntegratedFilters = React.useCallback(
    (r: DataRecord): boolean => {
      const d = r.getData?.() || {};
      const cifreRicerca = String(searchFilter || "").replace(/\D+/g, "");
      const areaCode = getAreaCodeFromRecord(d);
      const settoreCode = getSettoreCodeFromRecord(d);
      const dateMs = pickReportDateMs(d, fieldDataRil);
      const fromMs = getDateOnlyMsFromInput(fromDateFilter);
      const toMs = getDateOnlyMsFromInput(toDateFilter, true);
      const statoLabel = computeDisplaySintetico(d).label;

      if ((cifreRicerca || tipoFilter) && !matchNumeroPratica(d, tipoFilter, cifreRicerca))
        return false;
      if (origineFilter !== "tutte" && getOriginePraticaPrefix(d) !== origineFilter)
        return false;
      if (areaFilter !== "tutte" && areaCode !== areaFilter) return false;
      if (settoreFilter !== "tutte" && settoreCode !== settoreFilter)
        return false;
      if (fromMs !== null && (dateMs === null || dateMs < fromMs)) return false;
      if (toMs !== null && (dateMs === null || dateMs > toMs)) return false;
      if (statoFilter !== "tutte" && statoLabel !== statoFilter) return false;
      return true;
    },
    [
      searchFilter,
      tipoFilter,
      origineFilter,
      areaFilter,
      settoreFilter,
      fromDateFilter,
      toDateFilter,
      statoFilter,
      giiUser?.areaCod,
      giiUser?.area,
      giiUser?.settoreCod,
      giiUser?.settore,
      fieldPratica,
      fieldDataRil,
      domainLabels,
      logVer,
    ],
  );

  const toggleSort = (field: string) => {
    setSortState((prev) => {
      const hasOnlyDefault = sortSig(prev) === sortSig(defaultSort);
      const defaultField = defaultSort[0]?.field;
      const defaultDir = defaultSort[0]?.dir;

      // Se l'elenco è ancora sull'ordinamento predefinito e l'utente clicca
      // un'altra intestazione, il default non deve restare come primo criterio:
      // la colonna cliccata diventa il nuovo criterio principale.
      const base = hasOnlyDefault && field !== defaultField ? [] : [...prev];
      const idx = base.findIndex((x) => x.field === field);

      // Ordinamento multiplo:
      // 1° clic = crescente, 2° clic = decrescente, 3° clic = rimuove la colonna dal sort.
      // Caso speciale: se il default è già sulla stessa colonna in DESC, il primo
      // clic deve produrre un cambio visibile passando ad ASC, non tornare al default.
      if (idx >= 0) {
        const cur = base[idx];
        if (
          hasOnlyDefault &&
          field === defaultField &&
          defaultDir === "DESC" &&
          cur.dir === "DESC"
        ) {
          return [{ field, dir: "ASC" }];
        }
        if (cur.dir === "ASC") {
          base[idx] = { field, dir: "DESC" };
          return base;
        }
        base.splice(idx, 1);
        return base.length ? base : defaultSort;
      }

      return [...base, { field, dir: "ASC" }];
    });
  };

  const isCustomSort = sortSig(sortState) !== sortSig(defaultSort);

  const resetIntegratedFilters = React.useCallback(() => {
    setSearchFilter("");
    setTipoFilter("");
    setOrigineFilter("tutte");
    setAreaFilter("tutte");
    setSettoreFilter("tutte");
    setFromDateFilter("");
    setToDateFilter("");
    setStatoFilter("tutte");
  }, []);

  const hasIntegratedFilters = !!(
    searchFilter.trim() ||
    tipoFilter ||
    origineFilter !== "tutte" ||
    areaFilter !== "tutte" ||
    settoreFilter !== "tutte" ||
    fromDateFilter ||
    toDateFilter ||
    statoFilter !== "tutte"
  );

  const clearAllSelections = React.useCallback(() => {
    setLocalSelectedByDs({});
    setLocalSelectedOid(null);
    Object.keys(dsDataRef.current).forEach((id) => {
      const e = dsDataRef.current[id];
      if (e?.ds) tryClearSelection(e.ds);
    });
    filteredUseDsJs.forEach((u: any) => {
      const dsId = String(u?.dataSourceId || "");
      try {
        const mainDs = DataSourceManager.getInstance().getDataSource(dsId);
        if (mainDs) tryClearSelection(mainDs);
        const parentId =
          (mainDs as any)?.parentDataSource?.id ||
          (mainDs as any)?.getMainDataSource?.()?.id;
        if (parentId) {
          const parentDs =
            DataSourceManager.getInstance().getDataSource(parentId);
          if (parentDs) tryClearSelection(parentDs);
        }
      } catch {}
    });
    notifySelectionCleared();
  }, [filteredUseDsJs]);

  // ── Record fusi per il tab attivo, prima dei filtri integrati ─────────────
  const roleTabRecs = React.useMemo(() => {
    if (!activeGroup) return [] as DataRecord[];
    // Evita il rendering di righe e contatori basati su uno stato ancora
    // provvisorio: prima si carica il LOG, poi si stabilisce la scheda corretta.
    if (statoRuoloField && !logLoadedRef.current) return [] as DataRecord[];
    const svcCache = new Map<string, string>();
    const uniq = new Map<string, DataRecord>();
    for (const di of activeGroup.dsIndices) {
      const dsId = String(filteredUseDsJs[di]?.dataSourceId || "");
      const entry = dsDataRef.current[dsId];
      if (entry?.recs) {
        for (const r of entry.recs) {
          const k = getRecordUniqKey(r, dsId, svcCache);
          if (!uniq.has(k)) uniq.set(k, r);
        }
      }
    }
    const allUniq: DataRecord[] = Array.from(uniq.values());
    const visibleForUser = allUniq.filter((r) =>
      isRecordVisibleForCurrentUser(r),
    );
    return filterByRoleTab(visibleForUser);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeGroup,
    dsDataVer,
    activeRoleTab,
    statoRuoloField,
    isRecordVisibleForCurrentUser,
    logVer,
  ]);

  const filteredRecs = React.useMemo(() => {
    return roleTabRecs.filter((r) => passesIntegratedFilters(r));
  }, [roleTabRecs, passesIntegratedFilters]);

  const areeDisponibili = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const r of roleTabRecs) {
      const d = r.getData?.() || {};
      const settoreCode = getSettoreCodeFromRecord(d);
      if (settoreFilter !== "tutte" && settoreCode !== settoreFilter) continue;
      const code = getAreaCodeFromRecord(d);
      if (code) map.set(code, getAreaLabelFromCode(code, domainLabels));
    }
    const order = ["AMM", "AGR", "TEC"];
    return Array.from(map.entries()).sort((a, b) => {
      const ia = order.indexOf(a[0]);
      const ib = order.indexOf(b[0]);
      if (ia >= 0 && ib >= 0) return ia - ib;
      if (ia >= 0) return -1;
      if (ib >= 0) return 1;
      return a[1].localeCompare(b[1], "it");
    });
  }, [
    roleTabRecs,
    settoreFilter,
    giiUser?.areaCod,
    giiUser?.area,
    giiUser?.settoreCod,
    giiUser?.settore,
    domainLabels,
  ]);

  const settoriDisponibili = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const r of roleTabRecs) {
      const d = r.getData?.() || {};
      const areaCode = getAreaCodeFromRecord(d);
      if (areaFilter !== "tutte" && areaCode !== areaFilter) continue;
      const code = getSettoreCodeFromRecord(d);
      if (code) map.set(code, getSettoreLabelFromCode(code, domainLabels));
    }
    return Array.from(map.entries()).sort((a, b) =>
      a[1].localeCompare(b[1], "it", { numeric: true, sensitivity: "base" }),
    );
  }, [
    roleTabRecs,
    areaFilter,
    giiUser?.areaCod,
    giiUser?.area,
    giiUser?.settoreCod,
    giiUser?.settore,
    domainLabels,
  ]);

  React.useEffect(() => {
    if (areaFilter === "tutte" || areeDisponibili.length === 0) return;
    if (!areeDisponibili.some(([code]) => code === areaFilter))
      setAreaFilter("tutte");
  }, [areaFilter, areeDisponibili]);

  React.useEffect(() => {
    if (
      settoreFilter === "tutte" ||
      areaFilter !== "tutte" ||
      areeDisponibili.length !== 1
    )
      return;
    setAreaFilter(areeDisponibili[0][0]);
  }, [settoreFilter, areaFilter, areeDisponibili]);

  React.useEffect(() => {
    if (settoreFilter === "tutte" || settoriDisponibili.length === 0) return;
    if (!settoriDisponibili.some(([code]) => code === settoreFilter))
      setSettoreFilter("tutte");
  }, [settoreFilter, settoriDisponibili]);

  const statiDisponibili = React.useMemo(() => {
    const set = new Set<string>();
    for (const r of roleTabRecs) {
      const d = r.getData?.() || {};
      const lbl = computeDisplaySintetico(d).label;
      if (lbl) set.add(lbl);
    }
    return Array.from(set).sort((a, b) =>
      a.localeCompare(b, "it", { numeric: true, sensitivity: "base" }),
    );
  }, [
    roleTabRecs,
    giiUser?.ruoloLabel,
    giiUser?.area,
    giiUser?.isAdmin,
    logVer,
  ]);

  // ── Record fusi, filtrati e ordinati per il tab attivo ──────────────────────
  const mergedRecs = React.useMemo(() => {
    const withPriority = sortByRolePriority(filteredRecs);
    return sortRecords(withPriority, sortState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredRecs, sortState, sortByRolePriority, logVer, domainLabels]);

  // Lookup: record → dsId (via WeakMap su identità oggetto, sopravvive al sort)
  const recDsLookup = React.useMemo(() => {
    const map = new WeakMap<DataRecord, string>();
    if (!activeGroup) return map;
    for (const di of activeGroup.dsIndices) {
      const dsId = String(filteredUseDsJs[di]?.dataSourceId || "");
      const entry = dsDataRef.current[dsId];
      if (entry?.recs) {
        for (const r of entry.recs) map.set(r, dsId);
      }
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeGroup, dsDataVer]);

  React.useEffect(() => {
    const selectedPairs = Object.entries(localSelectedByDs || {});
    const selectedOid =
      localSelectedOid != null && Number.isFinite(Number(localSelectedOid))
        ? Number(localSelectedOid)
        : null;
    if (!selectedPairs.length && selectedOid == null) return;

    // Durante il completamento di una trasmissione/rimando, la pratica può uscire
    // da "In attesa mia" e ricomparire in "In attesa di altri" dopo il refresh.
    // Non cancelliamo la selezione in quel brevissimo intervallo: un effetto dedicato
    // la riposiziona nella scheda corretta.
    if (readAfterWorkflowNav()) return;

    const stillVisible = mergedRecs.some((r) => {
      const dsId = recDsLookup.get(r) || "";
      const rid = String(r.getId?.() ?? "");
      if (selectedPairs.some(([selDsId, selRid]) => dsId === selDsId && rid === String(selRid)))
        return true;
      if (selectedOid != null) {
        const entry = dsDataRef.current[dsId];
        const idFieldName =
          String(entry?.ds?.getIdField?.() || "OBJECTID").trim() || "OBJECTID";
        return getRecordObjectIdValue(r, idFieldName, rid) === selectedOid;
      }
      return false;
    });

    if (!stillVisible) {
      const restoreInfo = readRestoreSelectionAfterEdit();
      const preserveUntil = preserveSelectionRefreshUntilRef.current || 0;
      // Durante una presa in carico il record resta nella disponibilita' del ruolo.
      // Se il refresh FL/LOG genera un intervallo vuoto o una doppia notifica,
      // non azzeriamo il focus: la selezione viene confermata appena il record
      // rientra nella lista aggiornata.
      if (restoreInfo && Date.now() <= preserveUntil) return;
      clearAllSelections();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mergedRecs, recDsLookup, localSelectedByDs, localSelectedOid]);

  React.useEffect(() => {
    const pending = readAfterWorkflowNav();
    if (!pending) return;

    // Il marker post-workflow rimane valido anche dopo il primo cambio scheda:
    // prima possiamo dover passare da "In attesa mia" a "In attesa di altri",
    // poi, nel render successivo, dobbiamo ancora selezionare la stessa pratica.

    const anyLoading = Object.values(dsDataRef.current || {}).some(
      (e: any) => !!e?.loading,
    );
    if (anyLoading) return;
    // La scheda di destinazione dopo una trasmissione/rimando dipende anche
    // dall'ultimo LOG chiuso. Se il LOG non è ancora ricaricato, attendiamo:
    // altrimenti la selezione può essere spostata/azzerata sulla scheda sbagliata.
    if (statoRuoloField && !logLoadedRef.current) return;
    if (!activeGroup) return;

    let found: {
      dsId: string;
      rid: string;
      rec: DataRecord;
      idFieldName: string;
    } | null = null;

    for (const di of activeGroup.dsIndices) {
      const dsId = String(filteredUseDsJs[di]?.dataSourceId || "");
      const entry = dsDataRef.current[dsId];
      if (!entry?.recs?.length) continue;
      const idFieldName =
        String(entry?.ds?.getIdField?.() || "OBJECTID").trim() || "OBJECTID";

      for (const r of entry.recs) {
        if (!isRecordVisibleForCurrentUser(r)) continue;
        const d = r.getData?.() || {};
        const rid = String(r.getId?.() ?? "");
        const recOid = Number(
          d?.[idFieldName] ??
            d?.OBJECTID ??
            d?.objectid ??
            d?.ObjectId ??
            d?.objectId ??
            rid,
        );
        if (Number.isFinite(recOid) && recOid === Number(pending.oid)) {
          found = {
            dsId,
            rid: rid || String(pending.oid),
            rec: r,
            idFieldName,
          };
          break;
        }
      }
      if (found) break;
    }

    if (!found) {
      clearAfterWorkflowNav();
      clearAllSelections();
      return;
    }

    const targetRoleTab = statoRuoloField
      ? passesRoleTab(found.rec, "attesa_altri")
        ? "attesa_altri"
        : "tutte"
      : activeRoleTab;

    if (statoRuoloField && activeRoleTab !== targetRoleTab) {
      setActiveRoleTab(targetRoleTab);
      return;
    }

    Object.keys(dsDataRef.current).forEach((id) => {
      const e = dsDataRef.current[id];
      if (e?.ds) tryClearSelection(e.ds);
    });
    notifySelectionCleared();

    setLocalSelectedByDs({ [found.dsId]: found.rid });
    setLocalSelectedOid(Number(pending.oid));
    const entry = dsDataRef.current[found.dsId];
    if (entry?.ds) trySelectRecord(entry.ds, found.rec, found.rid);

    if (activeGroup) {
      activeGroup.dsIndices.forEach((di) => {
        const otherId = String(filteredUseDsJs[di]?.dataSourceId || "");
        if (otherId === found?.dsId) return;
        const otherEntry = dsDataRef.current[otherId];
        if (otherEntry?.ds) {
          try {
            (otherEntry.ds as any).setSelectedRecords?.([found?.rec]);
          } catch {}
          try {
            (otherEntry.ds as any).selectRecordsByIds?.([found?.rid]);
          } catch {}
        }
      });
    }

    const selectedData = found.rec.getData?.() || {};
    const selectedView = getRuntimeViewForLayer(found.dsId);
    publishRuntimeSelection({
      oid: Number(pending.oid),
      layerUrl:
        selectedView?.layerUrl ||
        sessionStorage.getItem("GII_SELECTED_LAYER_URL") ||
        found.dsId,
      serviceUrl:
        selectedView?.serviceUrl ||
        sessionStorage.getItem("GII_SELECTED_SERVICE_URL") ||
        found.dsId,
      idFieldName: found.idFieldName,
      viewName:
        selectedView?.viewName ||
        sessionStorage.getItem("GII_SELECTED_VIEW_NAME") ||
        getDsLabel({ __label: "" }, "Vista runtime"),
      data: selectedData,
      ...getOperationalSelectionMeta(selectedData),
    });

    clearAfterWorkflowNav();

    window.setTimeout(() => {
      try {
        const el = document.querySelector(
          `[data-gii-oid="${Number(pending.oid)}"]`,
        ) as HTMLElement | null;
        el?.scrollIntoView?.({ block: "center", behavior: "smooth" });
      } catch {}
    }, 120);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeGroup,
    filteredUseDsJs,
    dsDataVer,
    logVer,
    activeRoleTab,
    statoRuoloField,
    passesRoleTab,
    isRecordVisibleForCurrentUser,
    resolvedView,
  ]);

  // Quando si rientra nell'elenco dopo la modifica di un rapporto, ripristina
  // la selezione del record appena salvato/chiuso. Usiamo un marker separato
  // dai normali GII_SELECTED_* per evitare che una pulizia transitoria della
  // selezione runtime lo cancelli durante il cambio pagina.
  React.useEffect(() => {
    const restoreInfo = readRestoreSelectionAfterEdit();
    if (!restoreInfo) return;
    const preserveUntil = preserveSelectionRefreshUntilRef.current || 0;
    const anyLoading = Object.values(dsDataRef.current || {}).some(
      (e: any) => !!e?.loading,
    );
    if (anyLoading || (statoRuoloField && !logLoadedRef.current)) return;
    const selectedPairs = Object.entries(localSelectedByDs || {});
    if (selectedPairs.length > 0 || localSelectedOid != null) {
      const stillSelectedVisible = mergedRecs.some((r) => {
        const dsId = recDsLookup.get(r) || "";
        const rid = String(r.getId?.() ?? "");
        if (selectedPairs.some(([selDsId, selRid]) => dsId === selDsId && rid === String(selRid)))
          return true;
        if (localSelectedOid != null) {
          const entry = dsDataRef.current[dsId];
          const idFieldName =
            String(entry?.ds?.getIdField?.() || "OBJECTID").trim() || "OBJECTID";
          return getRecordObjectIdValue(r, idFieldName, rid) === Number(localSelectedOid);
        }
        return false;
      });
      // Se la selezione locale è ancora agganciata a una riga reale, non serve
      // ripristinarla. Se invece il refresh ha ricreato record con id runtime
      // diverso, proseguiamo e la riagganciamo per OBJECTID.
      if (stillSelectedVisible) {
        if (Date.now() > preserveUntil) clearRestoreSelectionAfterEdit();
        return;
      }
    }
    if (!mergedRecs.length) return;

    const oidNum = Number(restoreInfo.oid);
    if (!Number.isFinite(oidNum)) return;

    let found: {
      dsId: string;
      rid: string;
      rec: DataRecord;
      idFieldName: string;
    } | null = null;
    for (const r of mergedRecs) {
      const dsId = recDsLookup.get(r) || "";
      if (!dsId) continue;
      const entry = dsDataRef.current[dsId];
      const idFieldName =
        String(
          restoreInfo?.idFieldName || entry?.ds?.getIdField?.() || "OBJECTID",
        ).trim() || "OBJECTID";
      const d = r.getData?.() || {};
      const rid = String(r.getId?.() ?? "");
      const recOid = Number(
        d?.[idFieldName] ??
          d?.OBJECTID ??
          d?.objectid ??
          d?.ObjectId ??
          d?.objectId ??
          rid,
      );
      if (Number.isFinite(recOid) && recOid === oidNum) {
        found = { dsId, rid: rid || String(oidNum), rec: r, idFieldName };
        break;
      }
    }
    if (!found) {
      // Il record non è più presente nella scheda corrente: non va forzata
      // alcuna selezione e il marker non deve riattivarsi cambiando tab.
      // Durante una presa in carico, però, può trattarsi solo di un transitorio
      // del doppio refresh FL/LOG: attendiamo la stabilizzazione prima di perdere
      // il focus.
      if (Date.now() <= preserveUntil) return;
      clearRestoreSelectionAfterEdit();
      return;
    }

    setLocalSelectedByDs({ [found.dsId]: found.rid });
    setLocalSelectedOid(Number(oidNum));
    const entry = dsDataRef.current[found.dsId];
    if (entry?.ds) trySelectRecord(entry.ds, found.rec, found.rid);

    if (activeGroup) {
      activeGroup.dsIndices.forEach((di) => {
        const otherId = String(filteredUseDsJs[di]?.dataSourceId || "");
        if (otherId === found?.dsId) return;
        const otherEntry = dsDataRef.current[otherId];
        if (otherEntry?.ds) {
          try {
            (otherEntry.ds as any).setSelectedRecords?.([found?.rec]);
          } catch {}
          try {
            (otherEntry.ds as any).selectRecordsByIds?.([found?.rid]);
          } catch {}
        }
      });
    }

    const restoredData = found.rec.getData?.() || {};
    const restoredView = getRuntimeViewForLayer(found.dsId);
    publishRuntimeSelection({
      oid: Number(oidNum),
      layerUrl:
        restoredView?.layerUrl ||
        restoreInfo.layerUrl ||
        sessionStorage.getItem("GII_SELECTED_LAYER_URL") ||
        found.dsId,
      serviceUrl:
        restoredView?.serviceUrl ||
        sessionStorage.getItem("GII_SELECTED_SERVICE_URL") ||
        found.dsId,
      idFieldName: found.idFieldName,
      viewName:
        restoredView?.viewName ||
        sessionStorage.getItem("GII_SELECTED_VIEW_NAME") ||
        getDsLabel({ __label: "" }, "Vista runtime"),
      data: restoredData,
      ...getOperationalSelectionMeta(restoredData),
    });
    clearRestoreSelectionAfterEdit();
    preserveSelectionRefreshUntilRef.current = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    mergedRecs,
    recDsLookup,
    activeGroup,
    filteredUseDsJs,
    localSelectedByDs,
    localSelectedOid,
    resolvedView,
  ]);

  // Cambio tab manuale (non un'azione): se il record già selezionato è ancora
  // presente tra le righe della tab corrente, ripubblica la selezione così i
  // pulsanti in gii-azioni si riattivano — indipendentemente da un eventuale
  // intento di ripristino post-azione (gestito dall'effect sopra).
  const lastTabSelectionCheckedRef = React.useRef<any>(null);
  const lastTabMergedRecsLengthRef = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (lastTabSelectionCheckedRef.current === activeRoleTab) return;
    const selectedPairs = Object.entries(localSelectedByDs || {});
    if (selectedPairs.length === 0 && localSelectedOid == null) {
      lastTabSelectionCheckedRef.current = activeRoleTab;
      lastTabMergedRecsLengthRef.current = null;
      return;
    }

    let found: { dsId: string; rid: string; rec: DataRecord; idFieldName: string } | null = null;
    for (const r of mergedRecs) {
      if (!passesRoleTab(r, activeRoleTab)) continue;
      const dsId = recDsLookup.get(r) || "";
      if (!dsId) continue;
      const entry = dsDataRef.current[dsId];
      const idFieldName =
        String(entry?.ds?.getIdField?.() || "OBJECTID").trim() || "OBJECTID";
      const rid = String(r.getId?.() ?? "");
      const isSelectedPair = selectedPairs.some(
        ([selDsId, selRid]) => dsId === selDsId && rid === String(selRid),
      );
      const oidMatch =
        localSelectedOid != null &&
        getRecordObjectIdValue(r, idFieldName, rid) === Number(localSelectedOid);
      if (isSelectedPair || oidMatch) {
        found = { dsId, rid, rec: r, idFieldName };
        break;
      }
    }

    if (!found) {
      // mergedRecs potrebbe ancora riflettere dati transitori del refresh in corso
      // (non ancora sostituiti da quelli veri): ci fidiamo solo se la lunghezza è
      // rimasta stabile rispetto all'ultimo controllo per questo stesso cambio di
      // tab — altrimenti aspettiamo il prossimo aggiornamento.
      if (lastTabMergedRecsLengthRef.current !== mergedRecs.length) {
        lastTabMergedRecsLengthRef.current = mergedRecs.length;
        return;
      }
      lastTabSelectionCheckedRef.current = activeRoleTab;
      lastTabMergedRecsLengthRef.current = null;
      return;
    }

    lastTabSelectionCheckedRef.current = activeRoleTab;
    lastTabMergedRecsLengthRef.current = null;

    const data = found.rec.getData?.() || {};
    const oidVal = Number(
      data?.[found.idFieldName] ??
        data?.OBJECTID ??
        data?.objectid ??
        data?.ObjectId ??
        data?.objectId ??
        found.rid,
    );
    if (!Number.isFinite(oidVal)) return;

    const tabSelectionView = getRuntimeViewForLayer(found.dsId);
    publishRuntimeSelection({
      oid: oidVal,
      layerUrl:
        tabSelectionView?.layerUrl ||
        sessionStorage.getItem("GII_SELECTED_LAYER_URL") ||
        found.dsId,
      serviceUrl:
        tabSelectionView?.serviceUrl ||
        sessionStorage.getItem("GII_SELECTED_SERVICE_URL") ||
        found.dsId,
      idFieldName: found.idFieldName,
      viewName:
        tabSelectionView?.viewName ||
        sessionStorage.getItem("GII_SELECTED_VIEW_NAME") ||
        getDsLabel({ __label: "" }, "Vista runtime"),
      data,
      ...getOperationalSelectionMeta(data),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRoleTab, mergedRecs, recDsLookup, localSelectedByDs, localSelectedOid, resolvedView, passesRoleTab]);

  const [openPracticeIntentTick, setOpenPracticeIntentTick] = React.useState(0);
  const openPracticeIntentRefreshKeyRef = React.useRef("");

  React.useEffect(() => {
    const h = () => setOpenPracticeIntentTick((v) => v + 1);
    window.addEventListener("gii-open-practice-intent", h as EventListener);
    return () =>
      window.removeEventListener(
        "gii-open-practice-intent",
        h as EventListener,
      );
  }, []);

  // Quando lo header apre la pagina Elenco pratiche da un allarme, seleziona
  // automaticamente la pratica corrispondente appena i record sono disponibili.
  React.useLayoutEffect(() => {
    const intent = readOpenPracticeIntent(giiUser);
    if (!intent) {
      openPracticeIntentRefreshKeyRef.current = "";
      return;
    }

    // Il clic su "Apri pratica" dalla campanella deve prima riallineare l'elenco.
    // Se l'allarme è appena stato creato, la pratica può non essere ancora nella
    // snapshot locale: forziamo una rilettura del FL/LOG e poi selezioniamo.
    const intentRefreshKey = [
      intent.parentObjectId ?? intent.oid ?? "",
      intent.parentGlobalId || "",
      intent.reportCode || "",
      intent.ts || "",
    ].join("|");

    if (openPracticeIntentRefreshKeyRef.current !== intentRefreshKey) {
      openPracticeIntentRefreshKeyRef.current = intentRefreshKey;
      // Ogni clic su un messaggio di allarme sostituisce integralmente
      // l'eventuale navigazione pendente precedente: niente scheda/record
      // ereditati dal clic precedente.
      clearAllSelections();
      // Non forziamo preventivamente "In attesa mia": la scheda corretta viene
      // stabilita dopo il refresh, sui dati e sul LOG aggiornati. Così il record
      // non compare per un istante nella scheda sbagliata.
      forceListRefresh();
      return;
    }

    const anyLoading = Object.values(dsDataRef.current).some(
      (e: any) => !!e?.loading,
    );
    if (anyLoading) return;
    if (statoRuoloField && !logLoadedRef.current) return;
    if (!activeGroup) return;

    // Cerca su tutti i record visibili del gruppo, non solo nella scheda ruolo attiva:
    // se l'utente era in "In attesa di altri", una pratica da prendere in carico
    // sarebbe filtrata fuori e non verrebbe mai selezionata.
    const svcCache = new Map<string, string>();
    const candidates: Array<{ dsId: string; rec: DataRecord }> = [];
    const seen = new Set<string>();

    for (const di of activeGroup.dsIndices) {
      const dsId = String(filteredUseDsJs[di]?.dataSourceId || "");
      const entry = dsDataRef.current[dsId];
      if (!entry?.recs?.length) continue;

      for (const r of entry.recs) {
        const key = getRecordUniqKey(r, dsId, svcCache);
        if (seen.has(key)) continue;
        seen.add(key);
        if (!isRecordVisibleForCurrentUser(r)) continue;
        candidates.push({ dsId, rec: r });
      }
    }

    if (!candidates.length) return;

    let found: {
      dsId: string;
      rid: string;
      rec: DataRecord;
      idFieldName: string;
    } | null = null;

    for (const item of candidates) {
      const entry = dsDataRef.current[item.dsId];
      const idFieldName =
        String(
          intent.idFieldName || entry?.ds?.getIdField?.() || "OBJECTID",
        ).trim() || "OBJECTID";
      const rid = String(item.rec.getId?.() ?? "");
      const d = item.rec.getData?.() || {};
      if (recordMatchesOpenPracticeIntent(d, rid, idFieldName, intent)) {
        found = {
          dsId: item.dsId,
          rid: rid || String(intent.parentObjectId || intent.oid || ""),
          rec: item.rec,
          idFieldName,
        };
        break;
      }
    }

    if (!found) return;

    // La scheda di destinazione non viene mai presa dal messaggio: viene
    // calcolata solo dopo FL + LOG, sulla classificazione reale della pratica.
    if (statoRuoloField) {
      const targetRoleTab = passesRoleTab(found.rec, "attesa_mia")
        ? "attesa_mia"
        : passesRoleTab(found.rec, "attesa_altri")
          ? "attesa_altri"
          : "tutte";
      if (activeRoleTab !== targetRoleTab) {
        setActiveRoleTab(targetRoleTab);
        return;
      }
    }

    // Se filtri integrati la nasconderebbero, li resettiamo e attendiamo il
    // render successivo: la selezione viene eseguita solo quando la riga è
    // davvero presente nella lista filtrata corrente.
    if (!passesIntegratedFilters(found.rec)) {
      resetIntegratedFilters();
      return;
    }

    if (!mergedRecs.includes(found.rec)) return;

    // Pulisce tutte le selezioni precedenti su tutti i DS del gruppo.
    Object.keys(dsDataRef.current).forEach((id) => {
      const e = dsDataRef.current[id];
      if (e?.ds) tryClearSelection(e.ds);
    });
    notifySelectionCleared();

    setLocalSelectedByDs({ [found.dsId]: found.rid });
    const entry = dsDataRef.current[found.dsId];
    if (entry?.ds) trySelectRecord(entry.ds, found.rec, found.rid);

    if (activeGroup) {
      activeGroup.dsIndices.forEach((di) => {
        const otherId = String(filteredUseDsJs[di]?.dataSourceId || "");
        if (otherId === found?.dsId) return;
        const otherEntry = dsDataRef.current[otherId];
        if (otherEntry?.ds) {
          try {
            (otherEntry.ds as any).setSelectedRecords?.([found?.rec]);
          } catch {}
          try {
            (otherEntry.ds as any).selectRecordsByIds?.([found?.rid]);
          } catch {}
        }
      });
    }

    const selectedData = found.rec.getData?.() || {};
    const oidVal = Number(
      selectedData?.[found.idFieldName] ??
        selectedData?.OBJECTID ??
        selectedData?.objectid ??
        selectedData?.ObjectId ??
        selectedData?.objectId ??
        found.rid,
    );

    setLocalSelectedOid(
      Number.isFinite(oidVal)
        ? Number(oidVal)
        : Number(intent.parentObjectId || intent.oid || 0),
    );

    const intentSelectionView = getRuntimeViewForLayer(found.dsId);
    publishRuntimeSelection({
      oid: Number.isFinite(oidVal)
        ? oidVal
        : Number(intent.parentObjectId || intent.oid || 0),
      layerUrl:
        intentSelectionView?.layerUrl ||
        intent.layerUrl ||
        sessionStorage.getItem("GII_SELECTED_LAYER_URL") ||
        found.dsId,
      serviceUrl:
        intentSelectionView?.serviceUrl ||
        sessionStorage.getItem("GII_SELECTED_SERVICE_URL") ||
        found.dsId,
      idFieldName: found.idFieldName,
      viewName:
        intentSelectionView?.viewName ||
        sessionStorage.getItem("GII_SELECTED_VIEW_NAME") ||
        getDsLabel({ __label: "" }, "Vista runtime"),
      data: selectedData,
      ...getOperationalSelectionMeta(selectedData),
    });

    clearOpenPracticeIntent();
    openPracticeIntentRefreshKeyRef.current = "";

    window.setTimeout(() => {
      try {
        const el = document.querySelector(
          `[data-gii-oid="${Number.isFinite(oidVal) ? oidVal : ""}"]`,
        ) as HTMLElement | null;
        el?.scrollIntoView?.({ block: "center", behavior: "smooth" });
      } catch {}
    }, 120);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeGroup,
    filteredUseDsJs,
    dsDataVer,
    logVer,
    activeRoleTab,
    statoRuoloField,
    resolvedView,
    passesRoleTab,
    passesIntegratedFilters,
    resetIntegratedFilters,
    isRecordVisibleForCurrentUser,
    clearAllSelections,
    mergedRecs,
    openPracticeIntentTick,
    giiUser?.username,
    giiUser?.ruoloLabel,
    giiUser?.ruoloCod,
    giiUser?.area,
    giiUser?.areaCod,
    giiUser?.settore,
    giiUser?.settoreCod,
    forceListRefresh,
  ]);

  const ultimoIngressoCodaMs = React.useMemo(() => {
    let best: number | null = null;
    for (const r of mergedRecs) {
      try {
        const d =
          typeof (r as any)?.getData === "function"
            ? (r as any).getData()
            : (r as any)?.feature?.attributes || {};
        const sint = computeSintetico(d);
        const ms = getRoleLastTouchMs(d, sint.ruolo) ?? computeUltimoAggMs(d);
        if (ms != null && (best == null || ms > best)) best = ms;
      } catch {}
    }
    return best;
  }, [mergedRecs]);

  // Loading: true solo se TUTTI i DS del tab attivo stanno ancora caricando
  // (non se solo uno manca dall'entry — potrebbe essere che non ha ancora risposto)
  const roleTabStateLoading = !!statoRuoloField && !logLoadedRef.current;

  const anyLoading =
    roleTabStateLoading ||
    (activeGroup?.dsIndices.every((di) => {
      const dsId = String(filteredUseDsJs[di]?.dataSourceId || "");
      const entry = dsDataRef.current[dsId];
      if (!entry) return true; // mai aggiornato → stiamo aspettando
      return entry.loading;
    }) ?? false);

  // layout
  const gap = num(cfg.gap, 12);
  const padFirst = num(cfg.paddingLeftFirstCol, 0);

  // ── Colonne dinamiche da config ──
  const columns = migrateColumns(asJs(cfg));

  const gridCols = columns.map((c) => `${c.width}px`).join(" ");
  const minWidth =
    columns.reduce((sum, c) => sum + c.width, 0) +
    gap * Math.max(0, columns.length - 1) +
    24;
  const procGroupFields = new Set([
    V_FASE,
    V_CAUSALE,
    V_MITTENTE,
    V_PROSSIMA,
    V_DATA_MSG,
  ]);
  const procGroupIndexes = columns
    .map((c, i) =>
      procGroupFields.has(String(c.field || "").toLowerCase()) ? i : -1,
    )
    .filter((i) => i >= 0);
  const procGroupStart = procGroupIndexes.length
    ? Math.min(...procGroupIndexes)
    : -1;
  const procGroupEnd = procGroupIndexes.length
    ? Math.max(...procGroupIndexes)
    : -1;
  const procGroupSpan =
    procGroupStart >= 0 ? procGroupEnd - procGroupStart + 1 : 0;

  const rowGap = num(cfg.rowGap, 8);
  const rowPaddingX = num(cfg.rowPaddingX, 12);
  const rowPaddingY = num(cfg.rowPaddingY, 10);
  const rowMinHeight = num(cfg.rowMinHeight, 44);
  const rowRadius = num(cfg.rowRadius, 12);
  const rowBorderWidth = num(cfg.rowBorderWidth, 1);
  const rowBorderColor = txt(cfg.rowBorderColor || "rgba(0,0,0,0.08)");

  const oggettoBadgeEnabled = cfg.oggettoBadgeEnabled !== false;
  const oggettoBadgeWidth = Math.max(0, num(cfg.oggettoBadgeWidth, 8));
  const oggettoBadgeContentOffset = Math.max(
    0,
    num(cfg.oggettoBadgeContentOffset, 10),
  );
  const oggettoBadgeOpacity = Math.max(
    0,
    Math.min(1, num(cfg.oggettoBadgeOpacity, 1)),
  );

  const chipRadius = num(cfg.statoChipRadius, 999);
  const chipPadX = num(cfg.statoChipPadX, 10);
  const chipPadY = num(cfg.statoChipPadY, 4);
  const chipBorderW = num(cfg.statoChipBorderW, 1);
  const chipFontWeight = num(cfg.statoChipFontWeight, 600);
  const chipFontSize = num(cfg.statoChipFontSize, 12);
  const chipFontStyle = (
    cfg.statoChipFontStyle === "italic" ? "italic" : "normal"
  ) as any;
  const chipTextTransform = (
    ["none", "uppercase", "lowercase", "capitalize"].includes(
      cfg.statoChipTextTransform,
    )
      ? cfg.statoChipTextTransform
      : "none"
  ) as any;
  const chipLetterSpacing = num(cfg.statoChipLetterSpacing, 0);

  const styles = css`
    height: 100%;
    width: 100%;
    display: flex;
    flex-direction: column;

    .tabBar {
      display: ${hasTabs ? "flex" : "none"};
      gap: 8px;
      padding: 8px 12px;
      border-bottom: 1px solid rgba(0, 0, 0, 0.08);
      background: var(--bs-body-bg, #fff);
    }
    .tabBtn {
      border: 1px solid rgba(0, 0, 0, 0.12);
      background: rgba(0, 0, 0, 0.02);
      color: #111827;
      padding: 8px 10px;
      border-radius: 10px;
      cursor: pointer;
      font-weight: 700;
      font-size: 12px;
      white-space: nowrap;
    }
    .tabBtn.active {
      background: #eaf2ff;
      border-color: #2f6fed;
      color: #1d4ed8;
    }

    .integratedFiltersCollapse {
      display: grid;
      grid-template-rows: 0fr;
      flex: 0 0 auto;
      overflow: hidden;
      transition: grid-template-rows 220ms ease;
    }
    .integratedFiltersCollapse.open {
      grid-template-rows: 1fr;
    }
    .integratedFiltersCollapseInner {
      min-height: 0;
      overflow: hidden;
      transform: translateY(-8px);
      opacity: 0;
      transition:
        transform 220ms ease,
        opacity 160ms ease;
    }
    .integratedFiltersCollapse.open .integratedFiltersCollapseInner {
      transform: translateY(0);
      opacity: 1;
    }

    .integratedFilters {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: flex-end;
      padding: 10px 12px;
      border-bottom: 1px solid rgba(0, 0, 0, 0.08);
      background: #eaf2ff;
    }
    .integratedFilters > div {
      flex: 1 1 130px;
      min-width: 0;
    }
    .integratedFilters > div.clearFiltersCell {
      flex: 0 0 34px;
    }
    .filterLabel {
      display: block;
      margin-bottom: 5px;
      font-size: 10.5px;
      font-weight: 800;
      line-height: 1;
      color: rgba(0, 0, 0, 0.56);
      text-transform: uppercase;
      letter-spacing: 0.6px;
    }
    .filterInput,
    .filterSelect {
      width: 100%;
      height: 34px;
      border: 1px solid rgba(0, 0, 0, 0.14);
      border-radius: 10px;
      background: #fff;
      color: #111827;
      padding: 0 10px;
      font-size: 12px;
      outline: none;
      box-sizing: border-box;
    }
    .filterInput:focus,
    .filterSelect:focus {
      border-color: rgba(47, 111, 237, 0.75);
      box-shadow: 0 0 0 2px rgba(47, 111, 237, 0.12);
    }
    .clearFiltersBtn {
      width: 34px;
      height: 34px;
      padding: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 1px solid rgba(0, 0, 0, 0.14);
      border-radius: 10px;
      background: ${hasIntegratedFilters ? "#fff" : "rgba(0,0,0,0.03)"};
      color: ${hasIntegratedFilters ? "#111827" : "rgba(0,0,0,0.38)"};
      font-size: 12px;
      font-weight: 800;
      cursor: ${hasIntegratedFilters ? "pointer" : "not-allowed"};
    }
    .filtersSummary {
      padding: 4px 12px 8px;
      border-bottom: 1px solid rgba(0, 0, 0, 0.06);
      font-size: 11px;
      color: rgba(0, 0, 0, 0.56);
      background: #eaf2ff;
    }

    .viewport {
      flex: 1;
      min-height: 0;
      overflow: auto;
    }
    .content {
      min-width: ${minWidth}px;
      padding: 0 12px 10px;
    }

    .headerWrap {
      position: sticky;
      top: 0;
      z-index: 2;
      background: var(--bs-body-bg, #fff);
      border-bottom: 1px solid rgba(0, 0, 0, 0.08);
      padding: 6px 0;
      margin: 0 0 8px 0;
    }

    .gridGroupHeader {
      display: grid;
      grid-template-columns: ${gridCols};
      column-gap: ${gap}px;
      align-items: end;
      min-height: 26px;
      padding: 2px ${rowPaddingX + rowBorderWidth}px 4px
        ${rowPaddingX + rowBorderWidth}px;
      box-sizing: border-box;
    }

    .groupHeaderCell {
      position: relative;
      min-width: 0;
      height: 22px;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      color: rgba(17, 24, 39, 0.68);
      font-size: 10px;
      font-weight: 800;
      line-height: 1;
      text-transform: uppercase;
      letter-spacing: 0.035em;
      text-align: center;
      white-space: nowrap;
      overflow: visible;
      text-overflow: ellipsis;
      --group-left-extra: 14px;
      --group-right-shrink: 22px;
    }

    .groupHeaderCell::before {
      content: "";
      position: absolute;
      left: calc(-1 * var(--group-left-extra));
      right: var(--group-right-shrink);
      top: 11px;
      border-top: 1px solid rgba(15, 23, 42, 0.2);
    }

    .groupHeaderCell::after {
      content: "";
      position: absolute;
      left: calc(-1 * var(--group-left-extra));
      right: var(--group-right-shrink);
      top: 11px;
      height: 12px;
      border-left: 1px solid rgba(15, 23, 42, 0.2);
      border-right: 1px solid rgba(15, 23, 42, 0.2);
      pointer-events: none;
    }

    .groupHeaderLabel {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      max-width: calc(100% - 16px);
      padding: 0 8px;
      background: var(--bs-body-bg, #fff);
      color: rgba(17, 24, 39, 0.68);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .gridHeader {
      display: grid;
      grid-template-columns: ${gridCols};
      column-gap: ${gap}px;
      align-items: center;
      min-height: 28px;
      padding: 0 ${rowPaddingX + rowBorderWidth}px;
      box-sizing: border-box;
    }

    .headerCell {
      display: flex;
      align-items: center;
      min-width: 0;
      font-weight: 700;
      font-size: 12px;
      color: rgba(0, 0, 0, 0.65);
    }

    .hdrBtn {
      width: 100%;
      border: none;
      background: transparent;
      padding: 0;
      margin: 0;
      text-align: left;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: inherit;
      font: inherit;
      line-height: 1;
    }
    .hdrBtn:hover {
      color: rgba(0, 0, 0, 0.9);
    }

    .hdrBtnMyState {
      align-items: stretch;
    }
    .myStateHeaderLabels {
      display: flex;
      flex: 1 1 auto;
      min-width: 0;
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
      line-height: 1.15;
    }
    .myStateSeparator {
      display: block;
      width: 100%;
      border-top: 1px solid rgba(0, 0, 0, 0.16);
    }
    .myStateCellContent {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
      min-width: 0;
      width: 100%;
      margin-bottom: 0;
    }
    .myStateHeaderSorts {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      width: 100%;
      min-width: 0;
    }
    .hdrBtnMyStatePart {
      width: 100%;
      min-height: 22px;
      justify-content: space-between;
      padding-top: 2px;
      padding-bottom: 2px;
    }
    .headerRoleSubLabel {
      width: 100%;
      min-height: 22px;
      display: flex;
      align-items: center;
      padding-top: 2px;
      padding-bottom: 2px;
      color: inherit;
      font: inherit;
      line-height: 1;
    }

    .myStateCellSeparator {
      display: block;
      width: 100%;
      border-top: 1px solid rgba(0, 0, 0, 0.12);
    }
    .myStateRoleLabel {
      font-size: 12px;
      line-height: 1.05;
      color: rgba(17, 24, 39, 0.68);
      white-space: normal;
    }

    .sortBadge {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-size: 12px;
      opacity: 0.9;
      flex: 0 0 auto;
    }
    .sortTri {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 10px;
      line-height: 1;
    }
    .sortPri {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 16px;
      height: 16px;
      border-radius: 4px;
      background: rgba(0, 0, 0, 0.07);
      font-weight: 800;
    }

    .resetSortTabBtn {
      width: 28px;
      height: 28px;
      min-width: 28px;
      border: 1px solid rgba(0, 0, 0, 0.12);
      background: rgba(0, 0, 0, 0.06);
      color: #374151;
      border-radius: 999px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-weight: 800;
      line-height: 1;
      padding: 0;
      flex: 0 0 auto;
      transition:
        background 120ms ease,
        border-color 120ms ease,
        color 120ms ease,
        transform 120ms ease;
    }
    .resetSortTabBtn:hover {
      background: rgba(47, 111, 237, 0.12);
      border-color: rgba(47, 111, 237, 0.35);
      color: #1d4ed8;
    }
    .resetSortTabBtn:active {
      transform: scale(0.97);
    }

    .first {
      padding-left: ${padFirst +
      (oggettoBadgeEnabled ? oggettoBadgeContentOffset : 0)}px;
    }

    .list {
      display: flex;
      flex-direction: column;
    }

    .rowCard {
      position: relative;
      overflow: hidden;
      display: grid;
      grid-template-columns: ${gridCols};
      column-gap: ${gap}px;
      align-items: center;

      padding: ${rowPaddingY}px ${rowPaddingX}px ${Math.max(0, rowPaddingY - 4)}px;
      min-height: ${rowMinHeight}px;

      border-radius: ${rowRadius}px;
      border: ${rowBorderWidth}px solid ${rowBorderColor};

      margin-bottom: ${rowGap}px;
      cursor: pointer;
    }
    .rowCard::before {
      content: "";
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: var(--gii-object-accent-width, 0px);
      background: var(--gii-object-accent, transparent);
      opacity: var(--gii-object-accent-opacity, 1);
      pointer-events: none;
    }
    .objectAccentBtn {
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: var(--gii-object-accent-width, 0px);
      min-width: var(--gii-object-accent-width, 0px);
      border: 0;
      padding: 0;
      margin: 0;
      background: transparent;
      cursor: pointer;
      z-index: 3;
    }
    .objectAccentBtn:hover {
      background: rgba(255, 255, 255, 0.22);
    }
    .objectAccentBtn:focus-visible {
      outline: 2px solid rgba(17, 24, 39, 0.9);
      outline-offset: -2px;
    }
    .rowCard.even {
      background: ${txt(cfg.zebraEvenBg || "#ffffff")};
    }
    .rowCard.odd {
      background: ${txt(cfg.zebraOddBg || "#fbfbfb")};
    }
    .rowCard:hover {
      background: ${txt(cfg.hoverBg || "#f2f6ff")};
    }

    .rowCard.selected {
      border-color: ${txt(cfg.selectedBorderColor || "#2f6fed")};
      box-shadow: 0 0 0 ${num(cfg.selectedBorderWidth, 2)}px
        rgba(47, 111, 237, 0.18);
      background: ${txt(cfg.selectedBg || "#eaf2ff")};
    }

    .cell {
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      position: relative;
      z-index: 1;
    }

    .statoCellWrap {
      white-space: normal;
      overflow: visible;
      text-overflow: clip;
      line-height: 1.2;
      overflow-wrap: anywhere;
      word-break: normal;
    }

    .personaCell {
      min-width: 0;
      width: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: stretch;
      gap: 4px;
      line-height: 1.06;
    }
    .personaName {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      line-height: 1.08;
    }
    .personaRole {
      min-width: 0;
      margin-top: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 12px;
      line-height: 1.05;
      color: rgba(17, 24, 39, 0.68);
    }

    .chip {
      display: inline-flex;
      align-items: center;
      padding: ${chipPadY}px ${chipPadX}px;
      border-radius: ${chipRadius}px;
      border: ${chipBorderW}px solid rgba(0, 0, 0, 0.12);
      font-weight: ${chipFontWeight};
      font-size: ${chipFontSize}px;
      font-style: ${chipFontStyle};
      text-transform: ${chipTextTransform};
      letter-spacing: ${chipLetterSpacing}px;
      line-height: 1;
      white-space: nowrap;
      max-width: 100%;
    }

    .empty {
      padding: 14px;
      color: rgba(0, 0, 0, 0.65);
    }
  `;

  const Header = (p: { label: string; field: string; first?: boolean }) => {
    const renderSortBadge = (field: string) => {
      const idx = sortState.findIndex((x) => x.field === field);
      const item = idx >= 0 ? sortState[idx] : null;
      if (!item) return null;
      return (
        <span className="sortBadge" aria-hidden>
          <span className="sortTri">{item.dir === "ASC" ? "▲" : "▼"}</span>
          <span className="sortPri">{idx + 1}</span>
        </span>
      );
    };

    const isMyState = p.field === V_STATO;
    const isPersonHeader = p.field === V_MITTENTE || p.field === V_PROSSIMA;

    return (
      <div className={`headerCell ${p.first ? "first" : ""}`}>
        {isMyState ? (
          showOperationalRole ? (
            <div className="myStateHeaderSorts">
              <button
                type="button"
                className="hdrBtn hdrBtnMyStatePart"
                onClick={() => toggleSort(V_STATO)}
                title="Ordina per Il mio stato. Click successivi: crescente, decrescente, rimuovi ordinamento."
              >
                <span>Il mio stato</span>
                {renderSortBadge(V_STATO)}
              </button>
              <span className="myStateSeparator" aria-hidden />
              <button
                type="button"
                className="hdrBtn hdrBtnMyStatePart"
                onClick={() => toggleSort(V_RUOLO_OPERATIVO)}
                title="Ordina per Il mio ruolo operativo. Click successivi: crescente, decrescente, rimuovi ordinamento."
              >
                <span>Il mio ruolo operativo</span>
                {renderSortBadge(V_RUOLO_OPERATIVO)}
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="hdrBtn"
              onClick={() => toggleSort(V_STATO)}
              title="Ordina per Il mio stato. Click successivi: crescente, decrescente, rimuovi ordinamento."
            >
              <span>Il mio stato</span>
              {renderSortBadge(V_STATO)}
            </button>
          )
        ) : isPersonHeader ? (
          <div className="myStateHeaderSorts">
            <button
              type="button"
              className="hdrBtn hdrBtnMyStatePart"
              onClick={() => toggleSort(p.field)}
              title="Click: ordina in modalità multipla. Terzo clic: rimuove ordinamento."
            >
              <span>{p.label}</span>
              {renderSortBadge(p.field)}
            </button>
            <span className="myStateSeparator" aria-hidden />
            <button
              type="button"
              className="hdrBtn hdrBtnMyStatePart"
              onClick={() =>
                toggleSort(
                  p.field === V_MITTENTE
                    ? V_MITTENTE_RUOLO
                    : V_PROSSIMA_RUOLO,
                )
              }
              title="Click: ordina in modalità multipla. Terzo clic: rimuove ordinamento."
            >
              <span>Ruolo</span>
              {renderSortBadge(
                p.field === V_MITTENTE
                  ? V_MITTENTE_RUOLO
                  : V_PROSSIMA_RUOLO,
              )}
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="hdrBtn"
            onClick={() => toggleSort(p.field)}
            title="Click: ordina in modalità multipla. Terzo clic: rimuove ordinamento."
          >
            <span>{p.label}</span>
            {renderSortBadge(p.field)}
          </button>
        )}
      </div>
    );
  };

  const maskOuterOffset = Number.isFinite(Number(cfg.maskOuterOffset))
    ? Number(cfg.maskOuterOffset)
    : 12;
  const maskInnerPadding = Number.isFinite(Number(cfg.maskInnerPadding))
    ? Number(cfg.maskInnerPadding)
    : 8;
  const generalMaskBg = String(cfg.generalMaskBg ?? "#ffffff");
  const generalMaskRadius = Number.isFinite(Number(cfg.generalMaskRadius))
    ? Number(cfg.generalMaskRadius)
    : 20;

  const maskBg = String(cfg.maskBg ?? "#ffffff");
  const maskBorderColor = String(cfg.maskBorderColor ?? "rgba(0,0,0,0.12)");
  const maskBorderWidth = Number.isFinite(Number(cfg.maskBorderWidth))
    ? Number(cfg.maskBorderWidth)
    : 1;
  const maskRadius = Number.isFinite(Number(cfg.maskRadius))
    ? Number(cfg.maskRadius)
    : 12;

  if (!userLoading && !notLogged && !!giiUser?.username && !resolvedView) {
    return (
      <div style={{ padding: 12 }}>
        Nessuna vista AGOL associata a ruolo, area e settore dell’utente.
      </div>
    );
  }

  // Titolo elenco
  const listTitleText = txt(cfg.listTitleText || "Elenco pratiche");
  const listTitleHeight = num(cfg.listTitleHeight, 28);
  const listTitlePaddingBottom = num(cfg.listTitlePaddingBottom, 10);
  const listTitlePaddingLeft = num(cfg.listTitlePaddingLeft, 0);
  const listTitleFontSize = num(cfg.listTitleFontSize, 14);
  const listTitleFontWeight = num(cfg.listTitleFontWeight, 600);
  const listTitleColor = txt(cfg.listTitleColor || "rgba(0,0,0,0.85)");
  const listTitleDividerColor = txt((cfg as any).listTitleDividerColor || "#1F4E79");
  const listTitleDividerWidth = Math.max(0, num((cfg as any).listTitleDividerWidth, 2));
  const listTitleIconSize = Math.max(16, num((cfg as any).listTitleIconSize, 22));
  const listTitleSubtitleColor = txt((cfg as any).listTitleSubtitleColor || '#475569');
  const listTitleSubtitleFontSize = Math.max(10, num((cfg as any).listTitleSubtitleFontSize, 12));
  const listTitleSubtitleText = txt((cfg as any).listTitleSubtitleText || '').trim();
  const listTitleContentGap = Math.max(0, num((cfg as any).listTitleContentGap, 0));
  const listLastUpdateColor = txt((cfg as any).listLastUpdateColor || 'rgba(0,0,0,0.58)');
  const listLastUpdateFontSize = Math.max(9, num((cfg as any).listLastUpdateFontSize, 12));
  const listLastUpdateFontWeight = Math.max(100, num((cfg as any).listLastUpdateFontWeight, 600));
  // Il comando a destra deve restare entro l'altezza della riga titolo,
  // così non sposta separatore e sottotitolo.
  const listTitleRowContentHeight = Math.ceil(Math.max(listTitleIconSize, listTitleFontSize * 1.25));

  return (
    <div
      ref={elencoSidebarHostRef}
      style={{
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        padding: maskOuterOffset,
        background: generalMaskBg,
        borderRadius: generalMaskRadius,
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        position: "relative",
        overflow: "visible",
        zIndex: 2147483000,
      }}
    >
      {/* Titolo elenco - icona/etichetta derivate dalla card Home della pagina corrente */}
      {listTitleText && (
        <GiiPageTitle
          showSubtitle={(cfg as any).showTitleSubtitle !== false}
          showDivider={(cfg as any).showTitleDivider !== false}
          showIcon={(cfg as any).showTitleIcon !== false}
          title={listTitleText}
          subtitle={listTitleSubtitleText || undefined}
          fallbackIcon="elenco"
          titleColor={listTitleColor}
          titleFontSize={listTitleFontSize}
          titleFontWeight={listTitleFontWeight}
          subtitleColor={listTitleSubtitleColor}
          subtitleFontSize={listTitleSubtitleFontSize}
          iconSize={listTitleIconSize}
          dividerColor={listTitleDividerColor}
          dividerWidth={listTitleDividerWidth}
          dividerPaddingBottom={Math.max(4, listTitlePaddingBottom)}
          style={{ minHeight: listTitleHeight, paddingLeft: listTitlePaddingLeft, marginBottom: listTitleContentGap, flex: "0 0 auto" }}
          rightContent={<div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flexWrap: "nowrap", justifyContent: "flex-end", whiteSpace: "nowrap" }}>
            <span style={{ fontSize: listLastUpdateFontSize, color: listLastUpdateColor, fontWeight: listLastUpdateFontWeight, whiteSpace: "nowrap", lineHeight: 1.1 }}>
              Ultimo aggiornamento: {lastListRefreshAt ? formatDateIt(lastListRefreshAt) : "—"}
            </span>
            <button
              type="button"
              onClick={() => {
                setLocalSelectedByDs({});
                Object.keys(dsDataRef.current).forEach((id) => {
                  const e = dsDataRef.current[id];
                  if (e?.ds) tryClearSelection(e.ds);
                });
                notifySelectionCleared();
                forceListRefresh({ refreshAlerts: true });
              }}
              style={{
                height: listTitleRowContentHeight, minHeight: 0, boxSizing: "border-box",
                padding: "0 10px", borderRadius: 10, border: "1px solid #d6a11d",
                background: "#fff3cd", color: "#755200", fontSize: 12, lineHeight: 1, fontWeight: 700, cursor: "pointer",
                display: "inline-flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", flex: "0 0 auto"
              }}
            >
              Aggiorna elenco
            </button>
          </div>}
        />
      )}
      <div
        style={{
          width: "100%",
          flex: "1 1 auto",
          minHeight: 0,
          boxSizing: "border-box",
          border: `${maskBorderWidth}px solid ${maskBorderColor}`,
          borderRadius: maskRadius,
          background: maskBg,
          padding: maskInnerPadding,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div css={styles} style={{ width: "100%", height: "100%" }}>
          {/* ── Overlay bloccante: copre i dati finche' non c'e' login ── */}
          {(notLogged || userLoading) && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                zIndex: 100,
                background: "rgba(255,255,255,0.97)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 16,
                padding: 32,
                textAlign: "center",
                borderRadius: maskRadius,
                pointerEvents: "all",
              }}
            >
              {userLoading ? (
                <>
                  <Loading />
                  <div style={{ fontSize: 13, color: "#6b7280" }}>
                    Verifica accesso in corso…
                  </div>
                </>
              ) : (
                <>
                  <div style={{ fontSize: 32 }}>🔒</div>
                  <div
                    style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}
                  >
                    Accesso richiesto
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: "#6b7280",
                      maxWidth: 300,
                      lineHeight: 1.5,
                    }}
                  >
                    Utilizza il pulsante di accesso in alto a destra per entrare
                    con le credenziali CBSM.
                  </div>
                </>
              )}
            </div>
          )}

          {/* ── Tab ruolo: In attesa mia / In attesa di altri / Tutte ── */}
          {!userLoading && statoRuoloField && (
            <div
              style={{
                display: "flex",
                gap: 8,
                padding: "8px 12px",
                borderBottom: "1px solid rgba(0,0,0,0.08)",
                alignItems: "center",
                flexWrap: "nowrap",
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  alignItems: "center",
                  flexWrap: "wrap",
                  minWidth: 0,
                  flex: "1 1 auto",
                }}
              >
                {ROLE_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`tabBtn ${activeRoleTab === t.id ? "active" : ""}`}
                    onClick={() => {
                      setLocalSelectedByDs({});
                      Object.keys(dsDataRef.current).forEach((id) => {
                        const e = dsDataRef.current[id];
                        if (e?.ds) tryClearSelection(e.ds);
                      });
                      filteredUseDsJs.forEach((u: any) => {
                        const dsId = String(u?.dataSourceId || "");
                        try {
                          const mainDs =
                            DataSourceManager.getInstance().getDataSource(dsId);
                          if (mainDs) tryClearSelection(mainDs);
                          const parentId =
                            (mainDs as any)?.parentDataSource?.id ||
                            (mainDs as any)?.getMainDataSource?.()?.id;
                          if (parentId) {
                            const parentDs =
                              DataSourceManager.getInstance().getDataSource(
                                parentId,
                              );
                            if (parentDs) tryClearSelection(parentDs);
                          }
                        } catch {}
                      });
                      notifySelectionCleared();
                      setActiveRoleTab(t.id);
                    }}
                  >
                    {t.label}
                    {(() => {
                      if (!activeGroup) return null;
                      if (statoRuoloField && !logLoadedRef.current) return null;
                      const svcCache = new Map<string, string>();
                      const uniq = new Map<string, DataRecord>();
                      for (const di of activeGroup.dsIndices) {
                        const dsId = String(
                          filteredUseDsJs[di]?.dataSourceId || "",
                        );
                        const entry = dsDataRef.current[dsId];
                        if (entry?.recs) {
                          for (const r of entry.recs) {
                            const k = getRecordUniqKey(r, dsId, svcCache);
                            if (!uniq.has(k)) uniq.set(k, r);
                          }
                        }
                      }
                      const all: DataRecord[] = Array.from(uniq.values());
                      const visibleForUser = all.filter((r) =>
                        isRecordVisibleForCurrentUser(r),
                      );
                      const count =
                        t.id === "tutte"
                          ? visibleForUser.length
                          : visibleForUser.filter((r) => passesRoleTab(r, t.id))
                              .length;
                      return count > 0 ? (
                        <span
                          style={{
                            marginLeft: 6,
                            background:
                              activeRoleTab === t.id
                                ? "#2f6fed"
                                : "rgba(0,0,0,0.1)",
                            color: activeRoleTab === t.id ? "#fff" : "#374151",
                            borderRadius: 999,
                            padding: "1px 7px",
                            fontSize: 11,
                            fontWeight: 700,
                          }}
                        >
                          {count}
                        </span>
                      ) : null;
                    })()}
                  </button>
                ))}
              </div>
              <button
                type="button"
                css={css`
                  height: 34px;
                  min-height: 34px;
                  padding: 0 12px;
                  box-sizing: border-box;
                  border-radius: 10px;
                  border: 1px solid #2f6fed;
                  background: ${filtersOpen ? "#2f6fed" : "#fff"};
                  color: ${filtersOpen ? "#fff" : "#1d4ed8"};
                  display: inline-flex;
                  align-items: center;
                  justify-content: center;
                  gap: 6px;
                  font-size: 12px;
                  font-weight: 700;
                  line-height: 1;
                  cursor: pointer;
                  white-space: nowrap;
                  box-shadow: ${hasIntegratedFilters && !filtersOpen ? "inset 0 -3px 0 #3d77c9" : "none"};
                  flex: 0 0 auto;
                `}
                onClick={() => setFiltersOpen((v) => !v)}
                title={filtersOpen ? "Chiudi filtri" : "Apri filtri"}
                aria-label={filtersOpen ? "Chiudi filtri" : "Apri filtri"}
                aria-expanded={filtersOpen}
              >
                <span>Filtri</span>
                <span
                  aria-hidden="true"
                  style={{
                    display: "inline-block",
                    transformOrigin: "50% 50%",
                    transform: filtersOpen ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.18s ease",
                  }}
                >
                  ▾
                </span>
              </button>
              <button
                type="button"
                className="resetSortTabBtn"
                onClick={() => {
                  if (isCustomSort) setSortState(defaultSort);
                }}
                disabled={!isCustomSort}
                title="Ripristina ordinamento predefinito"
                aria-label="Ripristina ordinamento predefinito"
                style={{
                  width: 38,
                  minWidth: 38,
                  height: 38,
                  borderRadius: "50%",
                  border: `1px solid ${isCustomSort ? "#2f6fed" : "rgba(0,0,0,0.14)"}`,
                  background: isCustomSort ? "#2f6fed" : "#fff",
                  color: isCustomSort ? "#fff" : "rgba(0,0,0,0.32)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  alignSelf: "center",
                  fontSize: 18,
                  fontWeight: 800,
                  lineHeight: 1,
                  cursor: isCustomSort ? "pointer" : "not-allowed",
                  pointerEvents: isCustomSort ? "auto" : "none",
                  boxShadow: "none",
                  flex: "0 0 auto",
                  marginLeft: 0,
                }}
              >
                ↺
              </button>
            </div>
          )}

          {/* Filtri integrati: sotto le tab, apertura/chiusura a saracinesca */}
          {!userLoading && !notLogged && (
            <div
              className={`integratedFiltersCollapse${filtersOpen ? " open" : ""}`}
              aria-hidden={!filtersOpen}
            >
              <div className="integratedFiltersCollapseInner">
                <div className="integratedFilters">
                  <div>
                    <label className="filterLabel">Tipo</label>
                    <select
                      className="filterSelect"
                      value={tipoFilter}
                      onChange={(e: any) => setTipoFilter(e?.target?.value || "")}
                    >
                      <option value="">Tutti</option>
                      <option value="rilevazione">Rilevazione</option>
                      <option value="rapporto">Rapporto</option>
                      <option value="atto">Atto</option>
                    </select>
                  </div>
                  <div>
                    <label className="filterLabel">Numero</label>
                    <input
                      className="filterInput"
                      inputMode="numeric"
                      value={searchFilter}
                      onChange={(e: any) =>
                        setSearchFilter(String(e?.target?.value || "").replace(/\D+/g, ""))
                      }
                      placeholder={
                        tipoFilter === "rapporto"
                          ? "N. rapporto…"
                          : tipoFilter === "atto"
                            ? "N. atto…"
                            : tipoFilter === "rilevazione"
                              ? "N. rilevazione…"
                              : "N. rilevazione, rapporto o atto…"
                      }
                    />
                  </div>
                  <div>
                    <label className="filterLabel">Origine</label>
                    <select
                      className="filterSelect"
                      value={origineFilter}
                      onChange={(e: any) => setOrigineFilter(e?.target?.value || "tutte")}
                    >
                      <option value="tutte">Tutte</option>
                      <option value="TR">TR – Tecnico rilevatore</option>
                      <option value="IT">IT – Istruttore tecnico</option>
                    </select>
                  </div>
                  <div>
                    <label className="filterLabel">Area</label>
                    <select
                      className="filterSelect"
                      value={areaFilter}
                      onChange={(e: any) => {
                        setAreaFilter(e?.target?.value || "tutte");
                        setSettoreFilter("tutte");
                      }}
                    >
                      <option value="tutte">Tutte</option>
                      {areeDisponibili.map(([code, label]) => (
                        <option key={code} value={code}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="filterLabel">Settore</label>
                    <select
                      className="filterSelect"
                      value={settoreFilter}
                      onChange={(e: any) =>
                        setSettoreFilter(e?.target?.value || "tutte")
                      }
                    >
                      <option value="tutte">Tutti</option>
                      {settoriDisponibili.map(([code, label]) => (
                        <option key={code} value={code}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="filterLabel">Dal</label>
                    <input
                      className="filterInput"
                      type="date"
                      value={fromDateFilter}
                      onChange={(e: any) =>
                        setFromDateFilter(e?.target?.value || "")
                      }
                    />
                  </div>
                  <div>
                    <label className="filterLabel">Al</label>
                    <input
                      className="filterInput"
                      type="date"
                      value={toDateFilter}
                      onChange={(e: any) =>
                        setToDateFilter(e?.target?.value || "")
                      }
                    />
                  </div>
                  <div>
                    <label className="filterLabel">Stato</label>
                    <select
                      className="filterSelect"
                      value={statoFilter}
                      onChange={(e: any) =>
                        setStatoFilter(e?.target?.value || "tutte")
                      }
                    >
                      <option value="tutte">Tutti</option>
                      {statiDisponibili.map((label) => (
                        <option key={label} value={label}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="clearFiltersCell">
                    <label className="filterLabel">&nbsp;</label>
                    <button
                      type="button"
                      className="clearFiltersBtn"
                      disabled={!hasIntegratedFilters}
                      title="Pulisci filtri"
                      aria-label="Pulisci filtri"
                      onClick={() => {
                        if (!hasIntegratedFilters) return;
                        resetIntegratedFilters();
                      }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M13.013 3H2l8 9.46V19l4 2v-8.54l.9-1.055" /><path d="m22 3-5 5" /><path d="m17 3 5 5" /></svg>
                    </button>
                  </div>
                </div>
                <div className="filtersSummary">
                  Mostrate {mergedRecs.length} pratiche su {roleTabRecs.length}{" "}
                  della scheda corrente.
                </div>
              </div>
            </div>
          )}

          {/* Indicatore admin: vede tutto senza filtri */}
          {!userLoading && (giiUser?.isAdmin || giiUser?.ruoloCod === "SUP") && (
            <div
              style={{
                padding: "6px 12px",
                fontSize: 11,
                color: "#6b7280",
                borderBottom: "1px solid rgba(0,0,0,0.06)",
                background: "#fafafa",
              }}
            >
              👤 {giiUser?.ruoloCod === "SUP" ? "SUP — consultazione completa per il ruolo di riferimento, sola lettura" : "ADMIN — visualizzazione completa senza filtri ruolo"}
            </div>
          )}

          {/* Indicatore caricamento ruolo (visibile solo quando loggato ma ancora caricando) */}
          {userLoading && !notLogged && (
            <div
              style={{ padding: "6px 12px", fontSize: 11, color: "#6b7280" }}
            >
              Rilevamento ruolo utente…
            </div>
          )}

          {/* ── Tab bar datasource (raggruppati per etichetta) — solo se ci sono tab multiple E non ci sono tab ruolo ── */}
          {hasTabs && !statoRuoloField && (
            <div className="tabBar">
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  alignItems: "center",
                  flexWrap: "wrap",
                  minWidth: 0,
                  flex: "1 1 auto",
                }}
              >
                {tabGroups.map((g, i) => (
                  <button
                    key={g.label}
                    type="button"
                    className={`tabBtn ${i === activeTab ? "active" : ""}`}
                    onClick={() => {
                      const curGroup = tabGroups[activeTab];
                      if (curGroup) {
                        curGroup.dsIndices.forEach((di) => {
                          const dsId = String(
                            filteredUseDsJs[di]?.dataSourceId || "",
                          );
                          const entry = dsDataRef.current[dsId];
                          if (entry?.ds) tryClearSelection(entry.ds);
                        });
                        notifySelectionCleared();
                        setLocalSelectedByDs((prev) => {
                          const updated = { ...prev };
                          curGroup.dsIndices.forEach((di) => {
                            delete updated[
                              String(filteredUseDsJs[di]?.dataSourceId || "")
                            ];
                          });
                          return updated;
                        });
                      }
                      setActiveTab(i);
                    }}
                    title={g.label}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── Contenuto: record fusi da tutti i DS del tab attivo ── */}
          <div className="viewport">
            <div className="content">
              {anyLoading && <Loading />}

              {!anyLoading && mergedRecs.length === 0 && (
                <div className="empty">
                  {txt(cfg.emptyMessage || "Nessun record trovato.")}
                </div>
              )}

              {mergedRecs.length > 0 && (
                <>
                  {cfg.showHeader !== false && (
                    <div className="headerWrap">
                      {procGroupSpan > 0 && (
                        <div className="gridGroupHeader">
                          <div
                            className="groupHeaderCell"
                            style={{
                              gridColumn: `${procGroupStart + 1} / span ${procGroupSpan}`,
                            }}
                          >
                            <span className="groupHeaderLabel">
                              Stato e trasmissione del procedimento
                            </span>
                          </div>
                        </div>
                      )}
                      <div className="gridHeader">
                        {columns.map((col, ci) => (
                          <Header
                            key={col.id}
                            first={ci === 0}
                            label={col.label}
                            field={col.field}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="list">
                    {mergedRecs.map((r, idx) => {
                      const d = r.getData?.() || {};
                      const recDsId = recDsLookup.get(r) || "";
                      const entryForRow = dsDataRef.current[recDsId];
                      const rowIdFieldName =
                        String(entryForRow?.ds?.getIdField?.() || "OBJECTID").trim() ||
                        "OBJECTID";
                      const oid = getRecordObjectIdValue(r, rowIdFieldName) ?? Number(d.OBJECTID);
                      const rid = String(r.getId?.() ?? oid);

                      const fp = String(fieldPratica || "").toLowerCase();
                      const pratica =
                        fp === "objectid" || fp === "oid" || fp === "object_id"
                          ? getCodPraticaDisplay(r)
                          : txt(d[fieldPratica]);
                      const dataRil = formatDateOnlyIt(
                        pickRilevazioneDateMs(d, fieldDataRil),
                      );

                      const displaySintetico = computeDisplaySintetico(d);
                      const faseIstruttoria = computeFaseIstruttoria(d);
                      const statoLabel = labelNorm(txt(displaySintetico.label));
                      const statoChipNum = displaySintetico.statoForChip;

                      const ultimoMs = computeUltimoAggMs(d);
                      const ultimo = ultimoMs ? formatDateIt(ultimoMs) : "—";

                      // Colonne virtuali da LOG
                      const _logEntry = getLogForRecord(d);
                      let mittenteVal: string;
                      let destinatario: string;
                      let causaleVal: string;
                      let dataMsgVal: string;
                      if (shouldUseBozzaDeterminazioneTrasmissionDisplay(d)) {
                        const bozzaDisplay = getBozzaDeterminazioneTrasmissionDisplay(d);
                        mittenteVal = bozzaDisplay.mittente;
                        destinatario = bozzaDisplay.destinatario;
                        causaleVal = bozzaDisplay.causale;
                        dataMsgVal = bozzaDisplay.data;
                      } else if (_logEntry) {
                        mittenteVal = formatPersona(
                          _logEntry.ruolo,
                          _logEntry.area,
                          _logEntry.settore,
                          _logEntry.utente,
                          utentiMapRef.current,
                        );
                        destinatario = _logEntry.ruoloDest
                          ? formatPersonaDest(
                              _logEntry.ruoloDest,
                              _logEntry.area,
                              _logEntry.settore,
                              _logEntry.utenteDest,
                              utentiMapRef.current,
                            )
                          : "—";
                        causaleVal = formatCausaleForLog(_logEntry, d);
                        // La data visualizzata in "Ultimo agg." segue l'ultimo
                        // movimento effettivo della pratica. Il LOG resta la fonte per
                        // Stato/Mittente/Destinatario, ma non deve bloccare la data se
                        // dopo quel LOG ci sono state prese in carico o nuove trasmissioni.
                        dataMsgVal = ultimoMs ? formatDateIt(ultimoMs) : "—";
                      } else if (isInitialItDraft(d)) {
                        // La pratica è ancora una bozza dell'IT: non esiste alcuna
                        // trasmissione, quindi Mittente e Destinatario restano vuoti.
                        // Ultimo agg. resta valorizzato per rendere individuabili le
                        // bozze ferme da troppo tempo.
                        const draftMs = computeUltimoAggMs(d);
                        mittenteVal = "—";
                        destinatario = "—";
                        causaleVal = "BOZZA";
                        dataMsgVal = draftMs ? formatDateIt(draftMs) : "—";
                      } else if (!logLoadedRef.current) {
                        const fallbackMs = computeUltimoAggMs(d);
                        mittenteVal = "—";
                        destinatario = "—";
                        causaleVal = "—";
                        dataMsgVal = fallbackMs
                          ? formatDateIt(fallbackMs)
                          : "—";
                      } else if (shouldUseInitialOggettoFallback(d)) {
                        // Nessun record LOG e pratica realmente iniziale proveniente da TR.
                        causaleVal = "RILEVAZIONE TRASMESSA";
                        const creator = String(
                          d.Creator ?? d.creator ?? d.CREATOR ?? "",
                        ).trim();
                        const creatorLc = creator.toLowerCase();
                        const creatorEntry =
                          utentiMapRef.current?.get(creatorLc);
                        const opRaw = d.origine_pratica ?? d.ORIGINE_PRATICA;
                        const opN =
                          opRaw != null && opRaw !== "" ? Number(opRaw) : null;

                        if (opN === 1) {
                          // Una rilevazione proveniente da Survey nasce e viene trasmessa
                          // nell'esercizio della funzione TR. Con utenti multi-ruolo non
                          // dobbiamo quindi dedurre la qualifica dalla prima assegnazione
                          // dello username (che potrebbe essere RIT, DT, IT, ...).
                          const trEntry = resolveUtenteForPersona(
                            utentiMapRef.current,
                            "TR",
                            getAreaCodeFromRecord(d),
                            getSettoreCodeFromRecord(d),
                            creator,
                          );
                          const aLbl =
                            getAreaCodeFromRecord(d) ||
                            getUtenteEntryAreaCode(trEntry) ||
                            getUtenteEntryAreaCode(creatorEntry);
                          const sLbl =
                            getSettoreCodeFromRecord(d) ||
                            getUtenteEntrySettoreCode(trEntry) ||
                            getUtenteEntrySettoreCode(creatorEntry);

                          mittenteVal = formatPersona(
                            "TR",
                            aLbl,
                            sLbl,
                            creator,
                            utentiMapRef.current,
                          );

                          // Il destinatario iniziale dipende dal contesto della pratica,
                          // non da una delle eventuali assegnazioni personali del TR.
                          const csEntry = resolveUtenteForPersona(
                            utentiMapRef.current,
                            "CS",
                            aLbl,
                            sLbl,
                            "",
                          );
                          destinatario = formatPersona(
                            "CS",
                            aLbl,
                            sLbl,
                            String(csEntry?.username || ""),
                            utentiMapRef.current,
                          );
                        } else {
                          // Questo fallback e' destinato alle nuove rilevazioni TR; per
                          // origini diverse non inventiamo mittente/destinatario.
                          mittenteVal = "—";
                          destinatario = "—";
                        }
                        const initialMs = computeUltimoAggMs(d);
                        dataMsgVal = initialMs ? formatDateIt(initialMs) : "—";
                      } else {
                        // Nessun LOG disponibile ma il record mostra gia' avanzamenti: evita
                        // oggetti iniziali provvisori destinati a essere sostituiti dopo il refresh.
                        mittenteVal = "—";
                        destinatario = "—";
                        causaleVal = "—";
                        dataMsgVal = "—";
                      }

                      const isSel =
                        localSelectedByDs[recDsId] === rid ||
                        (localSelectedOid != null &&
                          Number.isFinite(Number(oid)) &&
                          Number(localSelectedOid) === Number(oid));
                      const even = idx % 2 === 0;
                      const rowOggettoStyle = getOggettoAccentStyle(causaleVal);
                      const rowOggettoColor =
                        getOggettoAccentColor(causaleVal);
                      const hasOggettoBadge =
                        oggettoBadgeEnabled &&
                        causaleVal !== "—" &&
                        rowOggettoColor !== "transparent";

                      return (
                        <div
                          key={`${recDsId}_${rid}`}
                          className={`rowCard ${even ? "even" : "odd"} ${isSel ? "selected" : ""}`}
                          style={rowOggettoStyle}
                          onClick={() => {
                            setOggettoLegendInfo(null);
                            clearRestoreSelectionAfterEdit();
                            if (isSel) {
                              // Deseleziona su TUTTI i DS
                              setLocalSelectedByDs({});
                              setLocalSelectedOid(null);
                              Object.keys(dsDataRef.current).forEach((id) => {
                                const e = dsDataRef.current[id];
                                if (e?.ds) tryClearSelection(e.ds);
                              });
                              // Deseleziona anche su tutti i DS parent via DataSourceManager
                              filteredUseDsJs.forEach((u: any) => {
                                const dsId = String(u?.dataSourceId || "");
                                try {
                                  const mainDs =
                                    DataSourceManager.getInstance().getDataSource(
                                      dsId,
                                    );
                                  if (mainDs) tryClearSelection(mainDs);
                                  const parentId =
                                    (mainDs as any)?.parentDataSource?.id ||
                                    (mainDs as any)?.getMainDataSource?.()?.id;
                                  if (parentId) {
                                    const parentDs =
                                      DataSourceManager.getInstance().getDataSource(
                                        parentId,
                                      );
                                    if (parentDs) tryClearSelection(parentDs);
                                  }
                                } catch {}
                              });
                              notifySelectionCleared();
                            } else {
                              // Pulisci tutte le selezioni precedenti su tutti i DS
                              Object.keys(dsDataRef.current).forEach((id) => {
                                const e = dsDataRef.current[id];
                                if (e?.ds) tryClearSelection(e.ds);
                              });
                              notifySelectionCleared();
                              // Seleziona questo record sul suo DS nativo
                              setLocalSelectedByDs({ [recDsId]: rid });
                              setLocalSelectedOid(Number.isFinite(Number(oid)) ? Number(oid) : null);
                              const entry = dsDataRef.current[recDsId];
                              if (entry?.ds) trySelectRecord(entry.ds, r, rid);
                              // Notifica azioni del record selezionato
                              try {
                                const idFieldName = String(
                                  entry?.ds?.getIdField?.() || "OBJECTID",
                                );
                                const oidVal = Number(
                                  getRecordObjectIdValue(r, idFieldName, rid) ?? rid,
                                );
                                if (Number.isFinite(oidVal)) {
                                  const recordView =
                                    getRuntimeViewForLayer(recDsId);
                                  publishRuntimeSelection({
                                    oid: oidVal,
                                    layerUrl:
                                      recordView?.layerUrl || recDsId,
                                    serviceUrl:
                                      recordView?.serviceUrl || recDsId,
                                    idFieldName,
                                    viewName:
                                      recordView?.viewName ||
                                      getDsLabel(
                                        { __label: "" },
                                        "Vista runtime",
                                      ),
                                    data: r.getData?.() || {},
                                    ...getOperationalSelectionMeta(r.getData?.() || {}),
                                  });
                                } else {
                                  notifySelectionCleared();
                                }
                              } catch {
                                notifySelectionCleared();
                              }

                              // Propaga: forza setSelectedRecords con lo stesso record
                              // su TUTTI i DS del gruppo (ExB usa l'interfaccia DataRecord)
                              if (activeGroup) {
                                activeGroup.dsIndices.forEach((di) => {
                                  const otherId = String(
                                    filteredUseDsJs[di]?.dataSourceId || "",
                                  );
                                  if (otherId === recDsId) return;
                                  const otherEntry = dsDataRef.current[otherId];
                                  if (otherEntry?.ds) {
                                    try {
                                      (
                                        otherEntry.ds as any
                                      ).setSelectedRecords?.([r]);
                                    } catch {}
                                    try {
                                      (
                                        otherEntry.ds as any
                                      ).selectRecordsByIds?.([rid]);
                                    } catch {}
                                  }
                                  // Anche sul parent DS (il feature layer principale)
                                  try {
                                    const mainDs =
                                      DataSourceManager.getInstance().getDataSource(
                                        otherId,
                                      );
                                    const parentDs =
                                      (mainDs as any)?.parentDataSource ||
                                      (mainDs as any)?.getMainDataSource?.();
                                    if (parentDs) {
                                      try {
                                        parentDs.setSelectedRecords?.([r]);
                                      } catch {}
                                    }
                                  } catch {}
                                });
                              }
                            }
                          }}
                        >
                          {hasOggettoBadge && (
                            <button
                              type="button"
                              className="objectAccentBtn"
                              aria-label={`Significato del colore: ${normalizeOggettoLabel(causaleVal)}`}
                              onMouseEnter={(event) => {
                                showOggettoLegend(
                                  event.currentTarget,
                                  causaleVal,
                                  rowOggettoColor,
                                  { log: _logEntry, data: d },
                                );
                              }}
                              onMouseLeave={hideOggettoLegend}
                              onFocus={(event) => {
                                showOggettoLegend(
                                  event.currentTarget,
                                  causaleVal,
                                  rowOggettoColor,
                                  { log: _logEntry, data: d },
                                );
                              }}
                              onBlur={hideOggettoLegend}
                              onTouchStart={(event) => {
                                event.stopPropagation();
                                showOggettoLegend(
                                  event.currentTarget,
                                  causaleVal,
                                  rowOggettoColor,
                                  { log: _logEntry, data: d, autoClose: true },
                                );
                              }}
                              onMouseDown={(event) => {
                                event.stopPropagation();
                              }}
                              onClick={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                              }}
                            />
                          )}
                          {columns.map((col, ci) => {
                            const f = col.field;
                            if (f === V_STATO) {
                              return (
                                <div
                                  key={col.id}
                                  className={ci === 0 ? "cell first" : "cell"}
                                  title={statoLabel}
                                >
                                  <div className="myStateCellContent">
                                    <span
                                      className="chip"
                                      style={getChipStyleByLabel(statoLabel)}
                                    >
                                      {statoLabel}
                                    </span>
                                    {showOperationalRole && (
                                      <>
                                        <span className="myStateCellSeparator" aria-hidden />
                                        <span className="myStateRoleLabel">
                                          {displaySintetico.ruoloOperativoLabel || "—"}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              );
                            }
                            if (f === V_FASE) {
                              const faseLabel = String(
                                faseIstruttoria || "",
                              ).toUpperCase();
                              return (
                                <div
                                  key={col.id}
                                  className={ci === 0 ? "cell first" : "cell"}
                                  title={faseLabel}
                                >
                                  {faseLabel}
                                </div>
                              );
                            }
                            if (f === V_TIPO_PRATICA) {
                              const val = getTipoPraticaDisplay(r);
                              return (
                                <div
                                  key={col.id}
                                  className={ci === 0 ? "cell first" : "cell"}
                                  title={val}
                                >
                                  {val}
                                </div>
                              );
                            }
                            if (f === V_ORIGINE) {
                              const val = getOrigineDisplay(r);
                              return (
                                <div
                                  key={col.id}
                                  className={ci === 0 ? "cell first" : "cell"}
                                  title={getOrigineEstesa(r)}
                                >
                                  {val}
                                </div>
                              );
                            }
                            if (f === V_NUMERO_RILEVAZIONE) {
                              const val = getRilevazioneDisplay(r);
                              return (
                                <div
                                  key={col.id}
                                  className={ci === 0 ? "cell first" : "cell"}
                                  title={val}
                                >
                                  {val}
                                </div>
                              );
                            }
                            if (f === V_NUMERO_PRATICA) {
                              const val = getNumeroRapportoDisplay(r);
                              return (
                                <div
                                  key={col.id}
                                  className={ci === 0 ? "cell first" : "cell"}
                                  title={val}
                                >
                                  {val}
                                </div>
                              );
                            }
                            if (isNumeroAttoVirtualField(f)) {
                              const val = getNumeroVerbaleDisplay(r);
                              return (
                                <div
                                  key={col.id}
                                  className={ci === 0 ? "cell first" : "cell"}
                                  title={val}
                                >
                                  {val}
                                </div>
                              );
                            }
                            if (f === V_ULTIMO) {
                              return (
                                <div
                                  key={col.id}
                                  className={ci === 0 ? "cell first" : "cell"}
                                  title={ultimo}
                                >
                                  {ultimo}
                                </div>
                              );
                            }
                            if (f === V_PROSSIMA) {
                              return (
                                <div
                                  key={col.id}
                                  className={ci === 0 ? "cell first" : "cell"}
                                  title={getPersonaDisplayTitle(destinatario)}
                                >
                                  <PersonaCell value={destinatario} />
                                </div>
                              );
                            }
                            if (f === V_MITTENTE) {
                              return (
                                <div
                                  key={col.id}
                                  className={ci === 0 ? "cell first" : "cell"}
                                  title={getPersonaDisplayTitle(mittenteVal)}
                                >
                                  <PersonaCell value={mittenteVal} />
                                </div>
                              );
                            }
                            if (f === V_CAUSALE) {
                              return (
                                <div
                                  key={col.id}
                                  className={
                                    ci === 0
                                      ? "cell first statoCellWrap"
                                      : "cell statoCellWrap"
                                  }
                                  title={causaleVal}
                                >
                                  {causaleVal}
                                </div>
                              );
                            }
                            if (f === V_DATA_MSG) {
                              return (
                                <div
                                  key={col.id}
                                  className={ci === 0 ? "cell first" : "cell"}
                                  title={dataMsgVal}
                                >
                                  {dataMsgVal}
                                </div>
                              );
                            }
                            const fl = f.toLowerCase();
                            if (
                              fl === "objectid" ||
                              fl === "oid" ||
                              fl === "object_id"
                            ) {
                              return (
                                <div
                                  key={col.id}
                                  className={ci === 0 ? "cell first" : "cell"}
                                  title={pratica}
                                >
                                  {pratica}
                                </div>
                              );
                            }
                            if (fl === "area" || fl === "area_cod") {
                              const val = getAreaDisplayFromRecord(
                                d,
                                domainLabels,
                              );
                              return (
                                <div
                                  key={col.id}
                                  className={ci === 0 ? "cell first" : "cell"}
                                  title={val}
                                >
                                  {val}
                                </div>
                              );
                            }
                            if (
                              fl === "settore" ||
                              fl === "settore_cod" ||
                              fl === "id_settore"
                            ) {
                              const val = getSettoreDisplayFromRecord(
                                d,
                                domainLabels,
                              );
                              return (
                                <div
                                  key={col.id}
                                  className={ci === 0 ? "cell first" : "cell"}
                                  title={val}
                                >
                                  {val}
                                </div>
                              );
                            }
                            if (
                              fl.startsWith("data_") ||
                              fl.startsWith("dt_")
                            ) {
                              const isRilDate =
                                fl ===
                                  String(
                                    fieldDataRil || "data_rilevazione",
                                  ).toLowerCase() || fl === "data_rilevazione";
                              const val = isRilDate
                                ? formatDateOnlyIt(
                                    pickRilevazioneDateMs(d, fieldDataRil),
                                  )
                                : formatDateIt(d[f]);
                              return (
                                <div
                                  key={col.id}
                                  className={ci === 0 ? "cell first" : "cell"}
                                  title={val}
                                >
                                  {val}
                                </div>
                              );
                            }
                            const val = txt(d[f]);
                            return (
                              <div
                                key={col.id}
                                className={ci === 0 ? "cell first" : "cell"}
                                title={val}
                              >
                                {val}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      {oggettoLegendInfo &&
        (() => {
          const tooltipWidth = 360;
          const tooltipHeight = oggettoLegendInfo.detail ? 205 : 165;
          const viewportWidth =
            typeof window !== "undefined" ? window.innerWidth : 1280;
          const viewportHeight =
            typeof window !== "undefined" ? window.innerHeight : 720;
          const left = Math.max(
            12,
            Math.min(
              oggettoLegendInfo.x,
              viewportWidth - tooltipWidth - 12,
            ),
          );
          const top = Math.max(
            12,
            Math.min(
              oggettoLegendInfo.y,
              viewportHeight - tooltipHeight - 12,
            ),
          );
          return (
            <div
              role="tooltip"
              aria-live="polite"
              style={{
                position: "fixed",
                left,
                top,
                width: tooltipWidth,
                maxWidth: "calc(100vw - 24px)",
                padding: "12px 14px",
                borderRadius: 9,
                border: "1px solid rgba(17, 24, 39, 0.18)",
                background: "#ffffff",
                boxShadow: "0 10px 26px rgba(15, 23, 42, 0.22)",
                color: "#111827",
                zIndex: 2147483647,
                pointerEvents: "none",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: 11,
                    height: 34,
                    borderRadius: 4,
                    background: oggettoLegendInfo.color,
                    border: "1px solid rgba(17, 24, 39, 0.16)",
                    flex: "0 0 auto",
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: "#6b7280",
                      textTransform: "uppercase",
                      letterSpacing: 0.3,
                      marginBottom: 2,
                    }}
                  >
                    STATO PRATICA
                  </div>
                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 800,
                      marginBottom: 6,
                    }}
                  >
                    {oggettoLegendInfo.label}
                  </div>
                  <div style={{ fontSize: 15, lineHeight: 1.45 }}>
                    {oggettoLegendInfo.description}
                  </div>
                  {oggettoLegendInfo.detail && (
                    <div
                      style={{
                        marginTop: 9,
                        paddingTop: 8,
                        borderTop: "1px solid rgba(17, 24, 39, 0.12)",
                        fontSize: 14,
                        lineHeight: 1.4,
                        fontWeight: 600,
                        color: "#374151",
                      }}
                    >
                      {oggettoLegendInfo.detail}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}
      {elencoSidebarReady &&
        (() => {
          const splitterW = 14;
          const splitterLineStyle: React.CSSProperties = {
            position: "absolute",
            top: 0,
            bottom: 0,
            left: "50%",
            transform: "translateX(-50%)",
            width: 2,
            borderRadius: 999,
            background: "#3d77c9",
            zIndex: 2147483646,
          };
          const resetBtnStyle: React.CSSProperties = {
            position: "absolute",
            top: 6,
            right: -25,
            width: 28,
            height: 28,
            borderRadius: 999,
            border: `1px solid ${elencoSidebarDirty ? "#ffd700" : "#aac4e0"}`,
            background: elencoSidebarDirty ? "#ffd700" : "#fff",
            color: elencoSidebarDirty ? "#000" : "#8aa4bf",
            cursor: elencoSidebarDirty ? "pointer" : "default",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 15,
            lineHeight: 1,
            padding: 0,
            opacity: elencoSidebarDirty ? 1 : 0.75,
            zIndex: 2147483647,
            boxShadow: elencoSidebarDirty ? "0 1px 4px rgba(0,0,0,0.20)" : "none",
          };
          const fire = (
            target: EventTarget,
            type: string,
            x: number,
            y: number,
            buttons: number,
          ) => {
            const opts = {
              bubbles: true,
              cancelable: true,
              clientX: x,
              clientY: y,
              screenX: x,
              screenY: y,
              button: 0,
              buttons,
            };
            try {
              target.dispatchEvent(
                new PointerEvent(type, {
                  ...opts,
                  pointerId: 1,
                  pointerType: "mouse",
                  isPrimary: true,
                }),
              );
            } catch {}
            try {
              target.dispatchEvent(
                new MouseEvent(type.replace("pointer", "mouse"), opts),
              );
            } catch {}
          };
          const handleElencoSidebarReset = (e: React.SyntheticEvent): void => {
            e.preventDefault();
            e.stopPropagation();
            if (!elencoSidebarDirty || elencoSidebarAutoResettingRef.current) return;
            const target = giiReadNearestLayoutSidebarDefaultBoundaryX(
              elencoSidebarHostRef.current,
            );
            if (target == null) return;
            elencoSidebarAutoResettingRef.current = true;
            giiMoveNearestLayoutSidebarToX(
              elencoSidebarHostRef.current,
              target,
            );
            window.setTimeout(() => {
              elencoSidebarAutoResettingRef.current = false;
              setElencoSidebarDirty(false);
            }, 450);
          };
          const stopElencoSidebarResetEvent = (e: React.SyntheticEvent): void => {
            e.preventDefault();
            e.stopPropagation();
          };
          return (
            <>
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  right: -18,
                  width: splitterW,
                  cursor: "col-resize",
                  userSelect: "none",
                  touchAction: "none",
                  zIndex: 2147483646,
                }}
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const divider = elencoSidebarDividerRef.current;
                  if (!divider) return;
                  elencoSidebarUserDraggingRef.current = true;
                  document.body.style.cursor = "col-resize";
                  fire(divider, "pointerdown", e.clientX, e.clientY, 1);
                  const onMove = (me: MouseEvent) => {
                    fire(document, "pointermove", me.clientX, me.clientY, 1);
                  };
                  const onUp = (me: MouseEvent) => {
                    fire(document, "pointerup", me.clientX, me.clientY, 0);
                    elencoSidebarUserDraggingRef.current = false;
                    document.body.style.cursor = "";
                    window.removeEventListener("mousemove", onMove);
                    window.removeEventListener("mouseup", onUp);
                    window.setTimeout(() => {
                      const host = elencoSidebarHostRef.current;
                      const target =
                        giiReadNearestLayoutSidebarDefaultBoundaryX(host);
                      const x = giiReadNearestLayoutSidebarBoundaryX(host);
                      if (target != null && x != null) {
                        setElencoSidebarDirty(
                          Math.abs(Number(x) - Number(target)) > 2,
                        );
                      }
                    }, 120);
                  };
                  window.addEventListener("mousemove", onMove);
                  window.addEventListener("mouseup", onUp);
                }}
                title="Ridimensiona pannelli"
              >
                <div style={splitterLineStyle} />
              </div>
              <button
                type="button"
                style={resetBtnStyle}
                onPointerDown={handleElencoSidebarReset}
                onMouseDown={stopElencoSidebarResetEvent}
                onClick={handleElencoSidebarReset}
                aria-disabled={!elencoSidebarDirty}
                title="Ripristina larghezza pannelli"
                aria-label="Ripristina larghezza pannelli"
              >
                ↔
              </button>
            </>
          );
        })()}
    </div>
  );
}

export default function Widget(props: AllWidgetProps<IMConfig>) {
  const readRole = () => { try { const u = (window as any).__giiUserRole; return String(u?.ruoloCod || u?.ruolo_cod || '').trim().toUpperCase() } catch { return '' } }
  const [role,setRole]=React.useState(readRole)
  React.useEffect(()=>{const sync=()=>setRole(readRole());sync();window.addEventListener('gii:userLoaded',sync);return()=>window.removeEventListener('gii:userLoaded',sync)},[])
  if(role==='MON')return null
  return <PracticeListWidget {...props} />
}
