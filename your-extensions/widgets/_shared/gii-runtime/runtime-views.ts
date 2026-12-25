export type GiiRuntimeAreaCode = 'AMM' | 'AGR' | 'TEC' | ''

export type GiiRuntimeView = {
  key: string
  viewName: string
  serviceUrl: string
  layerUrl: string
  roles: string[]
  areaCode: GiiRuntimeAreaCode
  settoreCode: string
}

export type GiiRuntimeViewContext = {
  roleCode?: any
  areaCode?: any
  settoreCode?: any
  isAdmin?: boolean
  isWorkflowAdmin?: boolean
}

const SERVICE_ROOT = 'https://services2.arcgis.com/vH5RykSdaAwiEGOJ/arcgis/rest/services'

const SETTORE_FROM_NUMERIC_CODE: Record<number, string> = {
  1: 'CR', 2: 'GI', 3: 'D1', 4: 'D2', 5: 'D3', 6: 'D4', 7: 'D5', 8: 'D6', 9: 'DS', 10: 'D7'
}

function makeRuntimeView (
  key: string,
  viewName: string,
  roles: string[],
  areaCode: GiiRuntimeAreaCode,
  settoreCode = ''
): GiiRuntimeView {
  const serviceUrl = `${SERVICE_ROOT}/${viewName}/FeatureServer`
  return { key, viewName, serviceUrl, layerUrl: `${serviceUrl}/0`, roles, areaCode, settoreCode }
}

/**
 * Catalogo unico delle viste runtime usate da elenco, dashboard e report.
 * GII_VIEW_AMM e GII_VIEW_AMM_ALL espongono soltanto pratiche già entrate
 * nella fase sanzionatoria; per IA resta inoltre obbligatorio il filtro
 * applicativo condiviso sull'assegnatario.
 */
export const GII_RUNTIME_VIEWS: GiiRuntimeView[] = [
  makeRuntimeView('ADMIN', 'GII_VIEW_ADMIN', ['ADMIN'], ''),
  makeRuntimeView('MON', 'GII_VIEW_MON', ['MON'], ''),
  makeRuntimeView('SUP', 'GII_INFRAZIONI_VIEW_ALL', ['SUP'], ''),
  makeRuntimeView('AGR_ALL', 'GII_VIEW_AGR', ['RIT', 'DT'], 'AGR'),
  makeRuntimeView('AGR_D1', 'GII_VIEW_AGR_D1', ['IT', 'CS'], 'AGR', 'D1'),
  makeRuntimeView('AGR_D2', 'GII_VIEW_AGR_D2', ['IT', 'CS'], 'AGR', 'D2'),
  makeRuntimeView('AGR_D3', 'GII_VIEW_AGR_D3', ['IT', 'CS'], 'AGR', 'D3'),
  makeRuntimeView('AGR_D4', 'GII_VIEW_AGR_D4', ['IT', 'CS'], 'AGR', 'D4'),
  makeRuntimeView('AGR_D5', 'GII_VIEW_AGR_D5', ['IT', 'CS'], 'AGR', 'D5'),
  makeRuntimeView('AGR_D6', 'GII_VIEW_AGR_D6', ['IT', 'CS'], 'AGR', 'D6'),
  makeRuntimeView('AGR_D7', 'GII_VIEW_AGR_D7', ['IT', 'CS'], 'AGR', 'D7'),
  makeRuntimeView('AMM_RIA_DA', 'GII_VIEW_AMM', ['DA', 'RIA'], 'AMM'),
  makeRuntimeView('AMM_IA', 'GII_VIEW_AMM_ALL', ['IA'], 'AMM'),
  makeRuntimeView('TEC_ALL', 'GII_VIEW_TEC', ['RIT', 'DT'], 'TEC'),
  makeRuntimeView('TEC_DS', 'GII_VIEW_TEC_DS', ['IT', 'CS'], 'TEC', 'DS')
]

function normalizeTextCode (value: any): string {
  return String(value ?? '').trim().toUpperCase().replace(/[\s-]+/g, '_')
}

export function normalizeGiiRuntimeRole (value: any): string {
  const raw = normalizeTextCode(value)
  if (!raw) return ''
  if (raw === 'RIA') return 'RIA'
  return raw
}

export function normalizeGiiRuntimeArea (value: any): GiiRuntimeAreaCode {
  const raw = normalizeTextCode(value)
  if (raw === '1' || raw === 'AMM') return 'AMM'
  if (raw === '2' || raw === 'AGR') return 'AGR'
  if (raw === '3' || raw === 'TEC') return 'TEC'
  return ''
}

export function normalizeGiiRuntimeSettore (value: any): string {
  const raw = normalizeTextCode(value)
  if (!raw) return ''
  if (/^\d+$/.test(raw)) return SETTORE_FROM_NUMERIC_CODE[Number(raw)] || raw
  return raw
}

export function getEffectiveGiiRuntimeRole (roleCode: any, areaCode: any): string {
  const role = normalizeGiiRuntimeRole(roleCode)
  const area = normalizeGiiRuntimeArea(areaCode)
  return role
}

export function pickGiiRuntimeView (
  context: GiiRuntimeViewContext | null | undefined
): GiiRuntimeView | null {
  if (!context) return null
  const areaCode = normalizeGiiRuntimeArea(context.areaCode)
  const settoreCode = normalizeGiiRuntimeSettore(context.settoreCode)
  const role = getEffectiveGiiRuntimeRole(context.roleCode, areaCode)

  if (role === 'MON' || role === 'SUP') return GII_RUNTIME_VIEWS.find(view => view.key === role) || null

  if (context.isAdmin || context.isWorkflowAdmin || role === 'ADMIN') {
    return GII_RUNTIME_VIEWS.find(view => view.key === 'ADMIN') || null
  }

  const strict = GII_RUNTIME_VIEWS.find(view =>
    view.roles.includes(role) &&
    view.areaCode === areaCode &&
    (view.settoreCode ? view.settoreCode === settoreCode : true)
  )
  if (strict) return strict

  return GII_RUNTIME_VIEWS.find(view =>
    view.roles.includes(role) && view.areaCode === areaCode && !view.settoreCode
  ) || null
}
