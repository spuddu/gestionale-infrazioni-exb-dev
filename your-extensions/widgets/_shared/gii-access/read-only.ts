/** Consultation roles are not workflow actors and never inherit ADMIN. */
export function isGiiReadOnlyRole(value: unknown): boolean {
  const role = String(value ?? '').trim().toUpperCase()
  return role === 'MON' || role === 'SUP'
}
export function readGiiConsultationRole(user: any): 'MON' | 'SUP' | '' {
  const role = String(user?.ruoloCod ?? user?.ruolo_cod ?? user?.profiloCod ?? user?.profilo_cod ?? '').trim().toUpperCase()
  return role === 'MON' || role === 'SUP' ? role : ''
}
export function isGiiConsultationPageAllowed(role: string, pageId: string, mode?: unknown): boolean {
  if (!isGiiReadOnlyRole(role)) return true
  // Home, Dashboard, Report, Map, Regolamento, Guida. SUP may also consult the practices list and its detail.
  const common = ['page_14', 'page_46', 'page_47', 'page_25', 'page_50', 'page_51', 'page_19']
  if (common.includes(pageId)) return true
  if (role !== 'SUP') return false
  if (normalizeGiiAccessMode(mode) === 'SUP_IT' && (pageId === GII_SUP_CREATE_PAGE || pageId === GII_NS_BROWSER_PAGE)) return true
  return pageId === 'page_3' || pageId === supportPageForMode(supportCategoryForAccessMode(mode))
}

export function consultationMapPage(pageId: string): string {
  try {
    const user = (window as any).__giiUserRole
    if (pageId === 'page_44' && readGiiSupportRole(user) === 'IT') return GII_SUP_CREATE_PAGE
    return pageId
  } catch { return pageId }
}

/** Use a query-only log for support accounts; never change the writers. */
export function giiLogReadUrl(operationalUrl: string): string {
  try {
    if (readGiiConsultationRole((window as any).__giiUserRole) === 'SUP') {
      return 'https://services2.arcgis.com/vH5RykSdaAwiEGOJ/arcgis/rest/services/GII_VIEW_LOG_EVENTI_CICLI_RO/FeatureServer/0'
    }
  } catch { }
  return operationalUrl
}

/** Keep workflow multi-role resolution intact; consultation is an independent mode. */
export type GiiSupportMode = 'SUP_TEC' | 'SUP_AMM'
export type GiiSupportRole = 'IT' | 'CS' | 'RIT' | 'DT' | 'IA' | 'RIA'
export type GiiSupportAccessMode = `SUP_${GiiSupportRole}`
export type GiiAccessMode = 'WORKFLOW' | GiiSupportAccessMode | 'MON'
export const GII_SUPPORT_ACCESS_MODES: GiiSupportAccessMode[] = ['SUP_IT', 'SUP_CS', 'SUP_RIT', 'SUP_DT', 'SUP_IA', 'SUP_RIA']
export const GII_ACCESS_MODE_LABELS: Record<GiiAccessMode, string> = {
  WORKFLOW: 'Operativa',
  SUP_IT: 'Supporto tecnico · IT',
  SUP_CS: 'Supporto tecnico · CS',
  SUP_RIT: 'Supporto tecnico · RIT',
  SUP_DT: 'Supporto tecnico · DT',
  SUP_IA: 'Supporto amministrativo · IA',
  SUP_RIA: 'Supporto amministrativo · RIA',
  MON: 'Monitoraggio (sola lettura)'
}
export function normalizeGiiAccessMode(mode: unknown): GiiAccessMode | '' {
  if (mode === 'SUP' || mode === 'SUP_TEC') return 'SUP_IT'
  if (mode === 'SUP_AMM') return 'SUP_IA'
  if (mode === 'WORKFLOW' || mode === 'MON' || GII_SUPPORT_ACCESS_MODES.includes(mode as GiiSupportAccessMode)) return mode as GiiAccessMode
  return ''
}
export function supportCategoryForAccessMode(mode: unknown): GiiSupportMode {
  const normalized = normalizeGiiAccessMode(mode)
  return normalized === 'SUP_IA' || normalized === 'SUP_RIA' ? 'SUP_AMM' : 'SUP_TEC'
}
/** Only the visual reference changes; actual authorization always remains SUP. */
export function readGiiSupportRole(user: any): GiiSupportRole | '' {
  if (readGiiConsultationRole(user) !== 'SUP') return ''
  const mode = normalizeGiiAccessMode(user?.accessMode)
  return GII_SUPPORT_ACCESS_MODES.includes(mode as GiiSupportAccessMode) ? mode.slice(4) as GiiSupportRole : 'IT'
}
export function readGiiSupportMode(user: any): GiiSupportMode | '' {
  return readGiiConsultationRole(user) === 'SUP' ? supportCategoryForAccessMode(user?.accessMode) : ''
}
export function supportPageForMode(mode: GiiSupportMode): string {
  return mode === 'SUP_AMM' ? GII_SUP_AMM_PAGE : GII_SUP_TECH_PAGE
}
const WORKFLOW_ROLES = new Set(['IT', 'CS', 'RIT', 'DT', 'IA', 'RIA', 'DA', 'ADMIN'])
const assignmentRole = (a: any): string => String(a?.ruoloCod ?? a?.ruolo_cod ?? '').trim().toUpperCase()
export const GII_SUP_CREATE_PAGE = 'page_56'
export const GII_NS_BROWSER_PAGE = 'page_38'
export const GII_SUP_TECH_PAGE = 'page_54'
export const GII_SUP_AMM_PAGE = 'page_55'
// SUP usa la stessa vista Query della cartografia operativa. Il ruolo e le
// bozze di simulazione restano separati dalla modalità operativa.
export const GII_SUP_LAYER_URL = 'https://services2.arcgis.com/vH5RykSdaAwiEGOJ/arcgis/rest/services/GII_INFRAZIONI_VIEW_ALL/FeatureServer/0'
export function isGiiSupLayerUrl(value: unknown): boolean {
  return String(value ?? '').trim().replace(/\/+$/, '').toLowerCase() === GII_SUP_LAYER_URL.toLowerCase()
}
export function getGiiAccessModes(assignments: any[]): GiiAccessMode[] {
  const roles = new Set((assignments || []).map(assignmentRole))
  const modes: GiiAccessMode[] = []
  if ([...roles].some(r => WORKFLOW_ROLES.has(r))) modes.push('WORKFLOW')
  if (roles.has('SUP')) modes.push(...GII_SUPPORT_ACCESS_MODES)
  if (roles.has('MON')) modes.push('MON')
  return modes
}
export function projectGiiAccessContext<T extends { assignments: any[]; allAssignments?: any[]; ruoloCod: string; isAdmin: boolean; isWorkflowAdmin: boolean }>(user: T, wantedMode?: unknown): T & { accessMode: GiiAccessMode; allAssignments: any[] } {
  const allAssignments = user.allAssignments || user.assignments
  const modes = getGiiAccessModes(allAssignments)
  // Migrate the former single SUP mode without requiring logout.
  const requestedMode = normalizeGiiAccessMode(wantedMode)
  const accessMode = modes.includes(requestedMode as GiiAccessMode) ? requestedMode as GiiAccessMode : (modes[0] || 'WORKFLOW')
  // Users without consultation keep their exact previous workflow semantics.
  if (!modes.some(m => m !== 'WORKFLOW')) return { ...user, allAssignments, accessMode }
  const assignments = accessMode === 'WORKFLOW'
    ? allAssignments.filter(a => !isGiiReadOnlyRole(assignmentRole(a)))
    : allAssignments.filter(a => assignmentRole(a) === (accessMode === 'MON' ? 'MON' : 'SUP')).slice(0, 1)
  const primary = accessMode === 'WORKFLOW'
    ? assignments.find(a => WORKFLOW_ROLES.has(assignmentRole(a)))
    : assignments[0]
  if (!primary) return { ...user, allAssignments, accessMode }
  const isWorkflowAdmin = accessMode === 'WORKFLOW' && assignmentRole(primary) === 'ADMIN'
  return { ...user, ...primary, allAssignments, assignments, accessMode, isAdmin: isWorkflowAdmin, isWorkflowAdmin }
}
function modeStorageKey(username: string): string {
  return 'GII_ACCESS_MODE:' + String(username || '').trim().toLowerCase()
}
export function readStoredGiiAccessMode(username: string): string {
  try { return window.sessionStorage.getItem(modeStorageKey(username)) || '' } catch { return '' }
}
export function storeGiiAccessMode(username: string, mode: GiiAccessMode): void {
  window.sessionStorage.setItem(modeStorageKey(username), mode)
}
export function clearStoredGiiAccessMode(username: string): void {
  try { window.sessionStorage.removeItem(modeStorageKey(username)) } catch {}
}
