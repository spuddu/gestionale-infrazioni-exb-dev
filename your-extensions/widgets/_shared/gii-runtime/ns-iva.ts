// Calcolo IVA CBSM sui prezzi netti. Nessuna scrittura nei prezzari.
export type NsIvaSnapshot = {
  prezzo_unitario_netto_snapshot: number
  base_iva_unitaria_snapshot: number
  iva_perc_snapshot: number | null
  importo_iva_snapshot: number
  prezzo_unitario_lordo: number
}
export type IvaArticle = { codice_articolo: string; famiglia: string; prezzo: number }
export type IvaLine = { codice_elemento: string; importo: number; prezzo_unitario: number; quantita: number }
export type IvaData = {
  article: (code: string, year: number, internal: boolean) => Promise<IvaArticle | null>
  lines: (code: string, year: number, internal: boolean) => Promise<IvaLine[]>
  parameters: () => Promise<any[]>
}
type Part = { base: number; tax: number; rates: Set<number> }
const round = (n: number, d = 4) => Math.round((n + Number.EPSILON) * 10 ** d) / 10 ** d
function value(v: any, label: string): number {
  if (v == null || v === '' || !Number.isFinite(Number(v)) || Number(v) < 0) throw new Error(`Valore non valido: ${label}.`)
  return Number(v)
}
function identify(code: string) {
  const match = /^(CBSM|SAR)(\d{2}|\d{4})_(AT|PR|RU|SL|PF)\./i.exec(code)
  if (!match) throw new Error(`Codice non riconosciuto per il calcolo IVA: ${code}.`)
  return { internal: match[1].toUpperCase() === 'CBSM', year: match[2].length === 2 ? 2000 + Number(match[2]) : Number(match[2]), family: match[3].toUpperCase() }
}
function date(v: any, fallback: number): number {
  if (v == null || v === '') return fallback
  const n = typeof v === 'number' ? v : new Date(v).getTime()
  if (!Number.isFinite(n)) throw new Error('Data di validità IVA non valida.')
  return n
}
export function annualRate(rows: any[], year: number): number {
  // Il prezzario è identificato per anno, non per giorno: aliquota vigente
  // a fine annualità, anche se il parametro è stato istituito in corso d'anno.
  const ref = Date.UTC(year, 11, 31, 23, 59, 59, 999)
  const applicable = rows.filter(r => String(r.codice_parametro).toUpperCase() === 'IVA_PERC' && Number(r.attivo) === 1 &&
    Number.isInteger(Number(r.anno_riferimento)) && Number(r.anno_riferimento) > 0 && Number(r.anno_riferimento) <= year &&
    date(r.data_validita_da, -Infinity) <= ref && date(r.data_validita_a, Infinity) >= Date.UTC(year, 11, 31))
    .sort((a,b) => Number(b.anno_riferimento) - Number(a.anno_riferimento) || date(b.data_validita_da,-Infinity)-date(a.data_validita_da,-Infinity))
  const first = applicable[0]
  if (!first) throw new Error(`Aliquota IVA_PERC non configurata per il prezzario ${year}.`)
  const rate = value(first.valore_num, `IVA_PERC ${year}`)
  if (rate > 100) throw new Error(`Aliquota IVA_PERC non valida per il ${year}.`)
  if (applicable.slice(1).some(r => Number(r.anno_riferimento) === Number(first.anno_riferimento) && date(r.data_validita_da,-Infinity) === date(first.data_validita_da,-Infinity) && Number(r.valore_num) !== rate)) throw new Error(`Aliquote IVA discordanti per il ${year}.`)
  return rate
}
export function createNsIvaCalculator(data: IvaData) {
  const articles = new Map<string, Promise<IvaArticle | null>>()
  const analyses = new Map<string, Promise<IvaLine[]>>()
  let parameters: Promise<any[]> | undefined
  const rate = async (year: number) => annualRate(await (parameters ||= data.parameters()), year)
  const cache = <T>(map: Map<string, Promise<T>>, key: string, loader: () => Promise<T>) => {
    if (!map.has(key)) map.set(key, loader())
    return map.get(key)!
  }
  async function expand(code: string, net: number, stack: Set<string>, root = false): Promise<Part> {
    const id = identify(code)
    const key = code.toUpperCase()
    if (stack.has(key)) throw new Error(`Riferimento circolare nell’analisi ${code}.`)
    const article = await cache(articles, key, () => data.article(code,id.year,id.internal))
    if (root && !article) throw new Error(`Voce ${code} non più disponibile. Selezionarla nuovamente.`)
    if (article && String(article.famiglia).toUpperCase() !== id.family) throw new Error(`Famiglia incoerente per ${code}.`)
    if (root && article && Math.abs(value(article.prezzo,code)-net)>0.000051) throw new Error(`Prezzo di ${code} modificato: rimuovere la voce e selezionarla nuovamente.`)
    const lines = article ? await cache(analyses,key,()=>data.lines(code,id.year,id.internal)) : []
    if (!lines.length) {
      // Una componente elementare regionale storicizzata PR/RU resta identificabile dal codice.
      // AT/SL/PF senza sorgente non permettono di escludere un'analisi mista preesistente.
      if (!article && !['PR','RU'].includes(id.family)) throw new Error(`Composizione IVA non disponibile per ${code}: ricaricare il prezzario sorgente.`)
      if (id.family === 'RU') return { base: 0, tax: 0, rates: new Set() }
      if (id.family === 'AT' || id.family === 'PR') {
        const r = await rate(id.year)
        return { base: net, tax: net*r/100, rates: new Set(net > 0 ? [r] : []) }
      }
      throw new Error(`La voce ${code} non ha un’analisi che consenta di distinguere la manodopera.`)
    }
    const next = new Set(stack); next.add(key)
    let sum = 0, base = 0, tax = 0
    const rates = new Set<number>()
    for (const line of lines) {
      const component = String(line.codice_elemento || '').trim()
      // Nei sovrapprezzi regionali si sottraggono le lavorazioni sostituite.
      const sign = !id.internal && Number(line.quantita) < 0 && Number(line.importo) < 0 ? -1 : 1
      const amount = sign * value(sign < 0 ? -Number(line.importo) : line.importo,`importo ${component}`)
      if (amount === 0) continue
      const part = await expand(component,Math.abs(amount),next)
      sum += amount; base += sign*part.base; tax += sign*part.tax
      part.rates.forEach(r=>rates.add(r))
    }
    if (sum < 0 || base < -0.00005 || tax < -0.00005) throw new Error(`Detrazioni non valide per ${code}.`)
    if (!sum && net) throw new Error(`Analisi senza importi per ${code}.`)
    // Allinea le quote al netto acquisito, incluse le differenze di arrotondamento.
    const factor = sum ? net/sum : 0
    return { base: base*factor, tax: tax*factor, rates }
  }
  return async (item: {codice_prezzario:string; codice_voce:string; famiglia:string; prezzo_unitario:number; anno_riferimento:number}): Promise<NsIvaSnapshot | null> => {
    if (item.codice_prezzario === 'ATTREZZATURE' && item.famiglia === 'RA') return null
    const id = identify(item.codice_voce)
    if (id.year !== Number(item.anno_riferimento) || id.family !== item.famiglia || (id.internal ? 'INTERNO':'REGIONALE') !== item.codice_prezzario) throw new Error(`Riferimento al prezzario incoerente per ${item.codice_voce}.`)
    const net = round(value(item.prezzo_unitario,item.codice_voce))
    const part = await expand(item.codice_voce,net,new Set(),true)
    return {
      prezzo_unitario_netto_snapshot: net,
      base_iva_unitaria_snapshot: round(part.base),
      iva_perc_snapshot: part.rates.size === 1 ? [...part.rates][0] : part.rates.size === 0 ? 0 : null,
      importo_iva_snapshot: 0,
      prezzo_unitario_lordo: round(net+part.tax)
    }
  }
}
