/** Use the original AGOL WebMap unchanged. Only its infractions source is
 * resolved in memory against the restricted Query-only view for MON. SUP uses the original source. */
export type GiiMapProfile = 'WORKFLOW' | 'MON'
export const GII_ORIGINAL_WEBMAP_ID = '1627aecea95c40818e6c61ceade8fbae'
const SERVICE_ROOT = 'https://services2.arcgis.com/vH5RykSdaAwiEGOJ/arcgis/rest/services/'
const BASE_SERVICE = 'GII_INFRAZIONI_VIEW_ALL'
const MAP_HINT_KEY = 'GII_MAP_PROFILE_165'
export const GII_MAP_VIEWS = {
  MON: { url: SERVICE_ROOT + 'GII_VIEW_MON/FeatureServer/0', itemId: '697538ff1a00413a9284b1b8751bc181' }
} as const
export type GiiMapHint = { profile: GiiMapProfile; username: string; fields: string[] }

export function toGiiMapProfile(mode: unknown): GiiMapProfile {
  const s = String(mode || '').trim().toUpperCase()
  if (s === 'MON') return 'MON'
  return 'WORKFLOW'
}
export function readGiiMapHint(): GiiMapHint {
  try {
    const o = JSON.parse(window.sessionStorage.getItem(MAP_HINT_KEY) || 'null')
    if (o && ['MON', 'SUP', 'WORKFLOW'].includes(o.profile)) {
      // Migrazione della precedente indicazione cartografica SUP, senza
      // cambiare la modalità di accesso/il ruolo effettivo dell'account.
      const profile = toGiiMapProfile(o.profile)
      return { profile, username: String(o.username || ''), fields: profile === 'MON' && Array.isArray(o.fields) ? o.fields.filter((x: any) => typeof x === 'string') : [] }
    }
  } catch {}
  return { profile: 'WORKFLOW', username: '', fields: [] }
}
export function writeGiiMapHint(hint: GiiMapHint): void {
  window.sessionStorage.setItem(MAP_HINT_KEY, JSON.stringify(hint))
}
export function clearGiiMapHint(): void {
  try { window.sessionStorage.removeItem(MAP_HINT_KEY) } catch {}
}
/** Only the exact feature service and exact existing layer (0), never other URLs. */
export function isGiiOriginalMapService(url: unknown): boolean {
  const raw = String(url || '').trim()
  return new RegExp('^https://services2\\.arcgis\\.com/vH5RykSdaAwiEGOJ/arcgis/rest/services/' + BASE_SERVICE + '/FeatureServer(?:/0)?/?(?:[?#].*)?$', 'i').test(raw)
}
export function isGiiConsultationMapService(url: unknown): boolean {
  return /^https:\/\/services2\.arcgis\.com\/vH5RykSdaAwiEGOJ\/arcgis\/rest\/services\/GII_VIEW_MON\/FeatureServer(?:\/0)?\/?(?:[?#].*)?$/i.test(String(url || '').trim())
}
export function giiMapServiceForProfile(url: string, profile: GiiMapProfile): string {
  if (profile === 'WORKFLOW' || !isGiiOriginalMapService(url)) return url
  return GII_MAP_VIEWS.MON.url
}
export function isOriginalWebMapDataUrl(url: unknown): boolean {
  return /^https:\/\/(?:cbsm-hub\.maps\.arcgis\.com|(?:www\.)?arcgis\.com)\/sharing\/rest\/content\/items\/1627aecea95c40818e6c61ceade8fbae\/data\/?(?:\?.*)?$/i.test(String(url || ''))
}
/** Never save the result to AGOL. Preserve layer IDs (used by the native map,
 * legend, table, queries), nesting, title, layer order, symbols, and map tools. */
export function resolveGiiWebMapData(data: any, profile: GiiMapProfile, allowedFields: string[] = []): any {
  if (profile === 'WORKFLOW' || !data || !Array.isArray(data.operationalLayers)) return data
  const allowed = new Set(allowedFields.map(f => f.toLowerCase()))
  const hasField = (f: any) => !allowed.size || allowed.has(String(f || '').toLowerCase())
  const target = GII_MAP_VIEWS.MON
  const rewrite = (layer: any): any => {
    if (!layer || typeof layer !== 'object') return layer
    let l = layer
    if (Array.isArray(layer.layers)) l = { ...l, layers: layer.layers.map(rewrite) }
    if (!isGiiOriginalMapService(layer.url)) return l
    l = { ...l, url: target.url, itemId: target.itemId }
    // Never inherit a persisted editing flag on a consultation view.
    if ('showAttachments' in l && profile === 'MON') l.showAttachments = false
    if ('disableEditing' in l) l.disableEditing = true
    if ('editingEnabled' in l) l.editingEnabled = false
    if (l.layerDefinition) {
      const ld = { ...l.layerDefinition }
      if ('capabilities' in ld) ld.capabilities = 'Query'
      if (profile === 'MON' && Array.isArray(ld.fields) && allowed.size) ld.fields = ld.fields.filter((f: any) => hasField(f?.name))
      // Keep the original drawingInfo, labeling expression and display settings.
      l.layerDefinition = ld
    }
    if (profile === 'MON' && allowed.size && l.popupInfo) {
      const pi = { ...l.popupInfo }
      if (Array.isArray(pi.fieldInfos)) pi.fieldInfos = pi.fieldInfos.filter((f: any) => hasField(f?.fieldName))
      if (Array.isArray(pi.popupElements)) pi.popupElements = pi.popupElements.map((element: any) => {
        if (element?.type === 'fields' && Array.isArray(element.fieldInfos)) return { ...element, fieldInfos: element.fieldInfos.filter((f: any) => hasField(f?.fieldName)) }
        return element
      })
      pi.showAttachments = false
      l.popupInfo = pi
    }
    return l
  }
  return { ...data, operationalLayers: data.operationalLayers.map(rewrite) }
}

/** Limit the native table's selectable field list to the existing MON schema.
 * No table layout, styles, or configured column order are changed. */
export function restrictGiiMapTableConfig(config: any, fields: string[]): any {
  if (!fields.length || !config?.widgets?.widget_1446) return config
  const allowed = new Set(fields.map(f => f.toLowerCase()))
  const fieldOk = (v: any) => allowed.has(String(typeof v === 'string' ? v : v?.name || v?.jimuName || v?.fieldName || '').toLowerCase())
  const table = config.widgets.widget_1446
  const tableCopy = JSON.parse(JSON.stringify(table))
  for (const ds of tableCopy.useDataSources || []) {
    if (String(ds?.dataSourceId || '').startsWith('dataSource_45-19f8376cb53-layer-23') && Array.isArray(ds.fields)) ds.fields = ds.fields.filter(fieldOk)
  }
  const visit = (obj: any) => {
    if (!obj || typeof obj !== 'object') return
    for (const k of Object.keys(obj)) {
      if (['allFields','availableFields','tableFields'].includes(k) && Array.isArray(obj[k])) obj[k] = obj[k].filter(fieldOk)
      else if (k === 'fields' && Array.isArray(obj[k]) && String(obj.dataSourceId || '').startsWith('dataSource_45-19f8376cb53-layer-23')) obj[k] = obj[k].filter(fieldOk)
      else if (obj[k] && typeof obj[k] === 'object') visit(obj[k])
    }
  }
  visit(tableCopy.config)
  return { ...config, widgets: { ...config.widgets, widget_1446: tableCopy } }
}
