import { type AppConfig, type extensionSpec } from 'jimu-core'
import esriConfig from 'esri/config'
import { buildReqPointSqlWhereClause } from '../../../_shared/gii-anteprime/req-point'
import { GII_MAP_VIEWS, isOriginalWebMapDataUrl, readGiiMapHint, resolveGiiWebMapData, restrictGiiMapTableConfig } from '../../../_shared/gii-map/consultation-source'

/**
 * Register before native widgets/data sources initialize, using the original
 * WebMap item ID. The server-side WebMap is never changed. The profile hint is
 * synchronized by the header after AGOL authentication; authorization remains
 * exclusively with the signed-in account and the AGOL views.
 */
export default class GiiConsultationMap implements extensionSpec.AppConfigProcessorExtension {
  id = 'gii-consultation-map'
  widgetId: string
  async process(appConfig: AppConfig): Promise<AppConfig> {
    if ((window as any).jimuConfig?.isInBuilder) return appConfig
    const hint = readGiiMapHint()
    ;(window as any).__giiMapBootProfile = hint.profile
    if (hint.profile === 'WORKFLOW') return appConfig
    const route = GII_MAP_VIEWS[hint.profile]
    const profile = hint.profile
    const request = esriConfig.request
    if (!request?.interceptors) throw new Error('Impossibile inizializzare le fonti cartografiche di consultazione.')
    if (!(window as any).__giiConsultationMapRouting) {
      // Preserve ALL of the original WebMap JSON except its existing infractions layer source.
      request.interceptors.unshift({
        urls: /^https:\/\/(?:cbsm-hub\.maps\.arcgis\.com|(?:www\.)?arcgis\.com)\/sharing\/rest\/content\/items\/1627aecea95c40818e6c61ceade8fbae\/data\/?(?:\?.*)?$/i,
        after: (response: any) => {
          if (isOriginalWebMapDataUrl(response?.url) || Array.isArray(response?.data?.operationalLayers)) {
            response.data = resolveGiiWebMapData(response.data, profile, hint.fields)
          }
        }
      })
      // Defensive routing for an already materialized child datasource. No requests
      // to the operational service can be made from the native map in this mode.
      const originalService = /^https:\/\/services2\.arcgis\.com\/vH5RykSdaAwiEGOJ\/arcgis\/rest\/services\/GII_INFRAZIONI_VIEW_ALL\/FeatureServer(?=\/|\?|$)/i
      const targetService = new RegExp('^https://services2\\.arcgis\\.com/vH5RykSdaAwiEGOJ/arcgis/rest/services/GII_VIEW_' + profile + '/FeatureServer(?=/|\\?|$)', 'i')
      // The pre-existing JSON-only/legacy-req-point workaround also applies
      // to the substituted read-only cartographic source.
      const fixQueryFormat = (params: any) => {
        const q = params?.requestOptions?.query
        if (q && typeof q.where === 'string') {
          const computed = buildReqPointSqlWhereClause()
          q.where = q.where.replace(/\breq_point\s*(?:<>|!=)\s*0\b/gi, computed).replace(/\breq_point\s*=\s*1\b/gi, computed)
        }
      }
      const fixMetadata = (response: any) => { if (response?.data?.supportedQueryFormats) response.data.supportedQueryFormats = 'JSON' }
      request.interceptors.unshift({ urls: targetService, after: fixMetadata })
      request.interceptors.unshift({
        urls: originalService,
        before: (params: any) => {
          const url = String(params.url || '')
          // Permit metadata and read-only queries only; do not redirect write operations.
          const suffix = url.replace(originalService, '').split('?')[0]
          if (!/^\/?(?:0\/?(?:query|queryRelatedRecords|queryAttachments|queryTopFeatures|queryBins|queryAnalytic|queryDateBins|attachments(?:\/\d+)?)?\/?)?$/i.test(suffix) && !/^\/(?:query|queryRelatedRecords|queryAttachments)\/?$/i.test(suffix)) {
            throw new Error('Operazione cartografica non disponibile in consultazione.')
          }
          params.url = url.replace(originalService, route.url.replace(/\/0$/, ''))
          fixQueryFormat(params)
        },
        after: fixMetadata
      })
      ;(window as any).__giiConsultationMapRouting = profile
    }
    return (profile === 'MON' ? restrictGiiMapTableConfig(appConfig, hint.fields) : appConfig) as AppConfig
  }
}
