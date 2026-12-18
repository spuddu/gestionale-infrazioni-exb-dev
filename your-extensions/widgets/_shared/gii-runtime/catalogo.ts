export const families=['AT','RU','PR','PF','SL']
export const familyNames: Record<string,string> = {AT:'Attrezzature e trasporti',PR:'Materiali da costruzione',RU:'Risorse umane',SL:'Semilavorati',PF:'Prodotti finiti'}
export const familyDisplay = (f:string) => f+' – '+familyNames[f]
export const previousTitle='Famiglia|Cod. capitolo|Capitolo| |Rif. capitolo|Cod. sottocapitolo|Sottocapitolo'
export const title='Cod. famiglia|Denominazione famiglia|Cod. capitolo|Capitolo| |Rif. capitolo|Cod. sottocapitolo|Sottocapitolo'
const norm=(s:string)=>String(s||'').trim().replace(/\s+/g,' ').toUpperCase()
export const line=(r:any,i:number)=>r.excelRow||i+2
const four=(s:string)=>/^\d{1,4}$/.test(s)&&Number(s)>0?s.padStart(4,'0'):''
export function catalog(rows:string[][]){
  const codes=new Map<string,string>(), names=new Map<string,string>()
  function add(scope:string,n:string,label:string){
    const key=scope+'.'+n, name=scope+'|'+norm(label)
    if(!n||!norm(label)||label.length>200)throw Error('Indicare codice da 0001 a 9999 e denominazione fino a 200 caratteri.')
    if(codes.has(key)&&norm(codes.get(key)!)!==norm(label))throw Error(key+' già assegnato a «'+codes.get(key)+'».')
    if(names.has(name)&&names.get(name)!==key)throw Error(label+' già presente con codice '+names.get(name)+'.')
    codes.set(key,label); names.set(name,key)
  }
  for(const [f,c,l,s,t] of rows){
    if(!families.includes(f)||!four(c)||c!==four(c)||f==='PR'&&Number(c)<7)throw Error('Capitolo non valido o riservato allo storico: '+f+'.'+c)
    add(f,c,l)
    if(s||t)add(f+'.'+c,four(s),t)
  }
  return codes
}
export function fromCodes(m:Map<string,string>){
  const out:string[][]=[]
  for(const [key,label] of m){
    const [f,c,s]=key.split('.')
    if(s)out.push([f,c,m.get(f+'.'+c)!,s,label])
    else if(!Array.from(m.keys()).some(k=>k.startsWith(key+'.')))out.push([f,c,label,'',''])
  }
  return out.sort((a,b)=>a.join('|').localeCompare(b.join('|')))
}
export function sheetRows(rows:string[][]){
  const m=catalog(rows), a:string[][]=[],b:string[][]=[]
  for(const [k,l] of Array.from(m).sort(([x],[y])=>x.localeCompare(y))){
    const [f,c,s]=k.split('.')
    if(s)b.push([f+'.'+c,s,l]);else a.push([f,familyNames[f],c,l])
  }
  return [title.split('|'),...Array.from({length:Math.max(a.length,b.length)},(_,i)=>[...(a[i]||['','','','']),'',...(b[i]||[])])]
}
export function readSheet(input:string[][]){
  const rows:string[][]=[], seen=new Set<string>(), issues:string[]=[]
  const extended=norm(input[0]?.[0])===norm('Cod. famiglia')
  for(const sub of [false,true]){
    let last=''
    let previous=1
    const closed=new Set<string>()
    input.slice(1).forEach((r,i)=>{
      const values=extended?(sub?r.slice(5,8):[r[0],r[2],r[3]]):r.slice(sub?4:0,sub?7:3)
      const [scope,n,label]=values.map(v=>String(v||'').trim())
      if(!scope&&!n&&!label&&(!extended||sub||!r[1]))return
      try{
        if(line(r,i)!==previous+1)throw Error('Eliminare le celle vuote tra i gruppi.')
        previous=line(r,i)
        const [f,c]=scope.split('.'), code=four(n), key=scope+'.'+code
        if(sub? !/^[A-Z]{2}\.\d{4}$/.test(scope):!families.includes(scope))throw Error('Riferimento non valido: '+scope)
        if(!code||!label)throw Error('Codice o denominazione mancante.')
        if(extended&&!sub&&r[1]&&norm(r[1])!==norm(familyNames[f]))throw Error('Denominazione della famiglia non corrispondente a '+f+'.')
        if(seen.has(key))throw Error('Codice duplicato '+key)
        if(scope!==last){closed.add(last);last=scope}
        if(closed.has(scope))throw Error('Raggruppare le righe di '+scope+' senza interruzioni.')
        const parent=sub?rows.find(a=>a[0]===f&&a[1]===c):null
        if(sub&&!parent)throw Error('Capitolo assente: '+scope)
        const entry=sub?[f,c,parent![2],code,label]:[f,code,label,'','']
        catalog([...rows,entry])
        rows.push(entry);seen.add(key)
      }catch(e:any){issues.push('Classificazione, riga '+line(r,i)+': '+e.message)}
    })
  }
  if(issues.length)throw Error(issues.join('\n'))
  return fromCodes(catalog(rows))
}
export function checkArticles(data:string[][],rows:string[][],old:any[],labels:Record<string,string>){
  const m=catalog(rows),issues:string[]=[]
  const legacy=new Map<string,any>()
  for(const a of old)legacy.set(norm(a.codice_articolo),a)
  data.slice(1).forEach((r,i)=>{
    const [id,fam,cap,sub]=r.map(norm),[pref,c,s]=id.split('.'),f=pref.split('_')[1]
    const prev=legacy.get(id), k=f+'.'+c
    let msg=''
    if(!fam||!cap||!sub)msg='Compilare Famiglia (Tipologia), Capitolo e Sottocapitolo.'
    else if(!families.includes(f)||fam!==f&&fam!==norm(labels[f])&&fam!==norm(familyDisplay(f)))msg='Famiglia incompatibile con il codice articolo.'
    else if(prev&&norm(prev.capitolo)===cap&&norm(prev.sottocapitolo)===sub)return
    else if(!prev&&historic[id.slice(0,-5)]?.[0]===cap&&historic[id.slice(0,-5)][1]===sub&&historic[id.slice(0,-5)][2].split(',').includes(id.slice(-4)))return
    else if(norm(m.get(k)||'')!==cap)msg='Capitolo non corrispondente a '+k+'.'
    else if(norm(m.get(k+'.'+s)||'')!==sub)msg='Sottocapitolo non corrispondente a '+k+'.'+s+'.'
    if(msg)issues.push('Articoli, riga '+line(r,i)+' ('+id+'): '+msg)
  })
  if(issues.length)throw Error(issues.join('\n'))
}
export type ClassRecord={key:string;label:string;active:boolean;oid:number}
export function serviceSibling(url:string,name:string){
  const path=url.trim().replace(/\/[^/]+\/FeatureServer(?:\/\d+)?\/?$/i,'/'+name+'/FeatureServer/0')
  if(!/\/FeatureServer\/0$/i.test(path))throw Error('Indirizzo servizio non riconosciuto.')
  return path
}
async function context(url:string,getLayer:any){
  const layer=await getLayer(serviceSibling(url,'GII_PARAMETRI_NOTA_SPESE'))
  await layer.load()
  const fields=(name:string)=>layer.fields.find((f:any)=>f.name.toLowerCase()===name)
  const code=fields('codice_parametro'),desc=fields('descrizione'),active=fields('attivo'),oid=layer.objectIdField
  if(!code||!desc||!active||!oid)throw Error('Campi della tabella parametri non disponibili.')
  const records:ClassRecord[]=[]
  const graphics=new Map<number,any>()
  for(let start=0;;){
    const page=await layer.queryFeatures({where:code.name+" LIKE 'CLS.%'",outFields:[oid,code.name,desc.name,active.name],returnGeometry:false,orderByFields:[oid+' ASC'],start,num:1000})
    for(const graphic of page.features){
      const a=graphic.attributes
      const key=String(a[code.name]).slice(4),label=String(a[desc.name]||'').trim()
      if(!/^(AT|PR|PF|RU|SL)(\.\d{4}){1,2}$/.test(key)||!label||records.some(r=>r.key===key))throw Error('Classificazione non coerente o duplicata: CLS.'+key)
      records.push({key,label,active:Number(a[active.name])===1,oid:Number(a[oid])})
      graphics.set(Number(a[oid]),graphic)
    }
    if(!page.exceededTransferLimit)break
    if(!page.features.length)throw Error('Lettura classificazione incompleta.')
    start+=page.features.length
  }
  const m=new Map(records.map(r=>[r.key,r.label] as const))
  for(const key of m.keys())if(key.length===12&&!m.has(key.slice(0,7)))throw Error('Capitolo assente per '+key)
  catalog(fromCodes(m))
  return {layer,records,code,desc,active,oid,m,graphics}
}
export const effective=(r:ClassRecord,rows:ClassRecord[])=>r.active&&(r.key.length===7||rows.some(p=>p.key===r.key.slice(0,7)&&p.active))
export function activeRows(rows:ClassRecord[],all=false){
  return fromCodes(new Map(rows.filter(r=>all||effective(r,rows)).map(r=>[r.key,r.label] as const)))
}
export async function classRecords(url:string,getLayer:any){return (await context(url,getLayer)).records}
export function nextClass(rows:ClassRecord[],scope:string){
  const used=rows.filter(r=>r.key.slice(0,r.key.lastIndexOf('.'))===scope).map(r=>Number(r.key.slice(-4)))
  const min=scope==='PR'?7:1
  const n=Math.max(min-1,...used)+1
  return n>9999?'':String(n).padStart(4,'0')
}
function assertResult(res:any,field:string,n:number){
  const list=res?.[field]
  if(list?.length!==n||list.some((a:any)=>a.error||a.success===false))throw Error(list?.find((a:any)=>a.error)?.error?.message||'Operazione non confermata dal servizio.')
}
export async function registry(url:string,getLayer:any,extra:string[][]=[],includeInactive=false):Promise<string[][]>{
  const ctx=await context(url,getLayer)
  const {layer,records,code,desc,active,m}=ctx
  const merged=catalog([...fromCodes(m),...extra])
  const adds=Array.from(merged).filter(([k])=>!m.has(k)).map(([k,v])=>{
    if(k.length+4>code.length||v.length>desc.length)throw Error('Codice o denominazione troppo lunghi per i parametri: '+k)
    const parent=records.find(r=>r.key===k.slice(0,7))
    if(k.length===12&&parent&&!parent.active)throw Error('Capitolo disattivato: '+parent.key)
    return {attributes:{[code.name]:'CLS.'+k,[desc.name]:v,[active.name]:active.type==='string'?'1':1}}
  })
  if(adds.length){
    assertResult(await layer.applyEdits({addFeatures:adds},{rollbackOnFailureEnabled:true}),'addFeatureResults',adds.length)
    return registry(url,getLayer,[],includeInactive)
  }
  return activeRows(records,includeInactive)
}
// Preview import against the stored catalogue, including disabled codes for conflict detection.
export async function importCatalog(url:string,getLayer:any,extra:string[][]){
  const rows=await classRecords(url,getLayer),m=new Map(rows.map(r=>[r.key,r.label] as const))
  const merged=catalog([...fromCodes(m),...extra])
  const proposed=[...rows,...Array.from(merged).filter(([k])=>!m.has(k)).map(([key,label])=>({key,label,active:true,oid:0}))]
  for(const r of proposed)if(!r.oid&&!effective(r,proposed))throw Error('Capitolo disattivato: '+r.key.slice(0,7))
  return activeRows(proposed)
}
export async function classificationUsage(url:string,getLayer:any,key:string){
  if(!/^(AT|PR|PF|RU|SL)(\.\d{4}){1,2}$/.test(key))throw Error('Codice non valido.')
  const prefix="LIKE 'CBSM%_"+key+".%'"
  const [articles,notes]=await Promise.all([getLayer(serviceSibling(url,'GII_PREZZARIO_INTERNO_ARTICOLI')),getLayer(serviceSibling(url,'GII_NOTA_SPESE_DETTAGLIO'))])
  const [a,n]=await Promise.all([articles.queryFeatureCount({where:'codice_articolo '+prefix}),notes.queryFeatureCount({where:'codice_voce_snapshot '+prefix})])
  return {articles:a,notes:n}
}
export async function editClass(url:string,getLayer:any,record:ClassRecord,label:string,mode:'rename'|'toggle'|'delete'){
  const ctx=await context(url,getLayer)
  const {layer,records,m,desc,active,oid}=ctx
  const r=records.find(x=>x.key===record.key&&x.oid===record.oid)
  if(!r||r.label!==record.label||r.active!==record.active)throw Error('La classificazione è stata modificata da un altro operatore. Riaprire la scheda Classificazione.')
  if(mode==='delete'){
    if(records.some(x=>x.key.startsWith(r.key+'.')))throw Error('Impossibile eliminare il capitolo perché contiene sottocapitoli. Per eliminarlo occorre prima eliminare tutti i relativi sottocapitoli, se non utilizzati.')
    const u=await classificationUsage(url,getLayer,r.key)
    if(u.articles||u.notes){
      const what=r.key.length===7?'il capitolo':'il sottocapitolo'
      const dependencies=[u.articles?`${u.articles} ${u.articles===1?'voce di prezzario':'voci di prezzario'}`:'',u.notes?`${u.notes} ${u.notes===1?'riga di nota spese':'righe di note spese'}`:''].filter(Boolean).join(' e ')
      throw Error(`Impossibile eliminare ${what} perché utilizzato da ${dependencies}. `+(u.notes?'La classificazione deve essere conservata per garantire la coerenza delle note spese.':'Per eliminare la classificazione occorre prima eliminare le voci di prezzario che la utilizzano, se consentito.'))
    }
    const graphic=ctx.graphics.get(r.oid)
    if(!graphic||typeof graphic.getAttribute!=='function'||Number(graphic.getAttribute(oid))!==r.oid)throw Error('Record non disponibile per l’eliminazione. Riaprire la scheda Classificazione.')
    assertResult(await layer.applyEdits({deleteFeatures:[graphic]},{rollbackOnFailureEnabled:true}),'deleteFeatureResults',1)
  }else{
    const attrs:any={[oid]:r.oid}
    if(mode==='rename'){
      const v=label.trim()
      if(!v||v.length>desc.length)throw Error('Denominazione non valida.')
      m.set(r.key,v);catalog(fromCodes(m));attrs[desc.name]=v
    }else{
      if(!r.active&&r.key.length===12&&!records.some(x=>x.key===r.key.slice(0,7)&&x.active))throw Error('Riattivare prima il capitolo.')
      attrs[active.name]=active.type==='string'?(r.active?'0':'1'):(r.active?0:1)
    }
    assertResult(await layer.applyEdits({updateFeatures:[{attributes:attrs}]},{rollbackOnFailureEnabled:true}),'updateFeatureResults',1)
  }
  return classRecords(url,getLayer)
}
export async function addClass(url:string,getLayer:any,scope:string,label:string){
  const rows=await classRecords(url,getLayer),n=nextClass(rows,scope)
  if(!n)throw Error('Numerazione esaurita.')
  const parent=rows.find(r=>r.key===scope)
  if(!families.includes(scope)&&(!parent||!parent.active))throw Error('Capitolo non disponibile.')
  await registry(url,getLayer,parent?[[scope.slice(0,2),scope.slice(3),parent.label,n,label.trim()]]:[[scope,n,label.trim(),'','']])
  return classRecords(url,getLayer)
}
// Named references keep validation formulas short and compatible with desktop Excel.
export const definitions=`<definedNames>
<definedName name="GiiFam">LEFT(INDEX(Articoli!$B:$B,ROW()),2)</definedName>
<definedName name="GiiStart">MATCH(GiiFam,Classificazione!$A:$A,0)</definedName>
<definedName name="GiiCap">OFFSET(Classificazione!$D$1,GiiStart-1,0,COUNTIF(Classificazione!$A:$A,GiiFam),1)</definedName>
<definedName name="GiiRef">GiiFam&amp;"."&amp;RIGHT("0000"&amp;INDEX(Classificazione!$C:$C,GiiStart-1+MATCH(INDEX(Articoli!$C:$C,ROW()),GiiCap,0)),4)</definedName>
<definedName name="GiiSub">OFFSET(Classificazione!$H$1,MATCH(GiiRef,Classificazione!$F:$F,0)-1,0,COUNTIF(Classificazione!$F:$F,GiiRef),1)</definedName>
</definedNames>`
export function validation(col:string,formula:string){
  return `<dataValidation type="list" allowBlank="0" errorStyle="stop" showErrorMessage="1" errorTitle="Classificazione" error="Selezionare un valore in elenco. Per aggiungere una voce usare il foglio Classificazione." sqref="${col}2:${col}1048576"><formula1>${formula}</formula1></dataValidation>`
}
export const dropdowns='<dataValidations count="3">'+validation('B','"'+families.map(familyDisplay).join(',')+'"')+validation('C','GiiCap')+validation('D','GiiSub')+'</dataValidations>'

// Exact pre-existing 2026 assignments for restoring an archived workbook.
const historic:Record<string,string[]>={"CBSM26_AT.0001.0001": ["NOLI", "MEZZI – NOLO A FREDDO", "0001,0002,0003,0004,0005,0006,0007"], "CBSM26_AT.0001.0002": ["NOLI", "MEZZI – NOLO A CALDO", "0001,0002,0003,0004,0005,0006"], "CBSM26_AT.0001.0003": ["NOLI", "ATTREZZATURE", "0001,0002,0003,0004,0005,0006,0007"], "CBSM26_AT.0002.0001": ["TRASPORTI", "TRASPORTO E SCARICO DI MATERIALE INERTE", "0001,0002,0003,0004,0005,0006,0007,0008,0009,0010,0011,0012,0013,0014,0015,0016"], "CBSM26_PF.0001.0001": ["INTERVENTI DI RIPRISTINO", "NUOVO SOTTOCAPITOLO: RIPARAZIONI", "0001"], "CBSM26_PF.0001.0002": ["INTERVENTI DI RIPRISTINO", "RIPARAZIONI", "0001"], "CBSM26_PR.0001.0001": ["FERRAMENTA EDILE", "EDILTEAM SRL", "0001,0002,0003,0004,0005,0006,0007,0008,0009,0010,0011,0012,0013,0014,0015,0016,0017,0018,0019,0020,0021,0022,0023,0024,0025,0026,0027,0028,0029,0030,0031,0032,0033,0034,0035,0036,0037,0038,0039,0040,0041,0042,0043,0044,0045,0046,0047,0048,0049,0050,0051,0052,0053,0054,0055,0056,0057,0058,0059,0060,0061,0062,0063,0064,0065,0066,0067,0068,0069,0070,0071,0072,0073,0074,0075,0076,0077,0078,0079,0080,0081,0082,0083,0084,0085,0086,0087,0088,0089,0090,0091,0092,0093,0094,0095,0096,0097,0098,0099,0100,0101,0102,0103,0104,0105,0106,0107,0108,0109,0110,0111,0112,0113,0114,0115,0116,0117,0118,0119,0120,0121,0122,0123,0124,0125,0126,0127,0128,0129,0130,0131,0132,0133,0134,0135,0136,0137,0138,0139,0140,0141,0142,0143,0144,0145,0146,0147,0148,0149,0150,0151,0152,0153,0154,0155,0156,0157,0158,0159,0160,0161,0162,0163,0164,0165,0166,0167,0168,0169,0170,0171,0172,0173,0174,0175,0176,0177,0178,0179,0180,0181,0182,0183,0184,0185,0186,0187,0188,0189,0190,0191,0192,0193,0194,0195,0196,0197,0198,0199,0200,0201,0202,0203,0204,0205,0206,0207,0208,0209,0210,0211,0212,0213,0214,0215,0216,0217,0218,0219,0220,0221,0222,0223,0224,0225,0226,0227,0228,0229,0230,0231,0232,0233,0234,0235,0236,0237,0238,0239,0240"], "CBSM26_PR.0002.0001": ["APPARECCHIATURE IDRAULICHE", "SPLUGA SRL", "0001,0002,0003,0004,0005,0006,0007,0008,0009,0010,0011,0012,0013,0014,0015,0016,0017,0018,0019,0020,0021,0022,0023,0024,0025,0026,0027,0028,0029,0030,0031,0032,0033,0034,0035,0036,0037,0038,0039,0040,0041,0042,0043,0044,0045,0046,0047,0048,0049,0050,0051,0052,0053,0054,0055,0056,0057,0058,0059,0060,0061,0062,0063,0064,0065,0066,0067,0068,0069,0070,0071,0072,0073,0074,0075,0076,0077,0078,0079,0080,0081,0082,0083,0084,0085,0086,0087,0088,0089,0090,0091,0092,0093,0094,0095,0096,0097,0098,0099,0100,0101,0102,0103,0104,0105,0106,0107,0108,0109,0110,0111,0112,0113,0114,0115,0116,0117,0118,0119,0120,0121,0122,0123,0124,0125,0126,0127,0128"], "CBSM26_PR.0002.0002": ["APPARECCHIATURE IDRAULICHE", "TECNIDRO SRL", "0001,0002,0003,0004,0005,0006,0007,0008,0009,0010,0011,0012,0013,0014,0015,0016,0017,0018,0019,0020,0021,0022,0023,0024,0025,0026,0027,0028,0029,0030,0031,0032,0033,0034,0035,0036,0037,0038,0039,0040,0041"], "CBSM26_PR.0003.0001": ["FORNITURA POLIETILENE", "IDROSISTEMI SRL", "0001,0002,0003,0004,0005,0006,0007,0008,0009,0010,0011,0012,0013,0014,0015,0016,0017,0018,0019,0020,0021,0022,0023,0024,0025,0026,0027,0028,0029,0030,0031,0032,0033,0034,0035,0036,0037,0038,0039,0040,0041,0042,0043,0044,0045,0046,0047,0048,0049,0050,0051,0052,0053,0054,0055,0056,0057,0058,0059,0060,0061,0062,0063,0064,0065,0066,0067,0068,0069,0070,0071,0072,0073,0074,0075,0076,0077,0078,0079,0080,0081,0082,0083,0084,0085,0086,0087,0088,0089,0090,0091,0092,0093,0094,0095,0096,0097,0098,0099,0100,0101,0102,0103,0104,0105,0106,0107,0108,0109,0110,0111,0112,0113,0114,0115,0116,0117,0118,0119,0120,0121,0122,0123,0124,0125,0126,0127,0128,0129,0130,0131,0132,0133,0134,0135,0136,0137,0138,0139,0140,0141,0142,0143,0144,0145,0146,0147,0148,0149"], "CBSM26_PR.0004.0001": ["TUBAZIONI", "NOVATI", "0001,0002,0003,0004,0005,0006,0007,0008,0009,0010,0011,0012,0013,0014,0015,0016,0017,0018,0019,0020,0021,0022,0023,0024,0025,0026,0027,0028,0029,0030,0031,0032,0033,0034,0035,0036,0037,0038,0039,0040,0041,0042,0043,0044,0045,0046,0047,0048,0049,0050,0051,0052,0053,0054,0055,0056,0057,0058,0059,0060,0061,0062,0063,0064,0065,0066,0067,0068,0069,0070,0071,0072,0073,0074,0075,0076,0077,0078,0079,0080,0081,0082,0083,0084,0085,0086,0087,0088,0089,0090,0091,0092,0093,0094,0095,0096,0097,0098,0099,0100,0101,0102,0103,0104,0105,0106,0107,0108,0109,0110,0111,0112,0113,0114,0115,0116,0117,0118,0119,0120,0121"], "CBSM26_PR.0005.0001": ["COMPONENTISTICA IDRAULICA", "IDROMED SARDEGNA SRL", "0001,0002,0003,0004,0005,0006,0007,0008,0009,0010,0011,0012,0013,0014,0015,0016,0017,0018,0019,0020,0021,0022,0023,0024,0025,0026,0027,0028,0029,0030,0031,0032,0033,0034,0035,0036,0037,0038,0039,0040,0041,0042,0043,0044,0045,0046,0047,0048,0049,0050,0051,0052,0053,0054,0055,0056,0057,0058"], "CBSM26_PR.0006.0001": ["TUBAZIONI PVC", "SYSTEM GROUP PVC S.R.L.", "0001,0002,0003,0004,0005,0006,0007,0008,0009,0010,0011,0012,0013,0014,0015,0016,0017,0018,0019,0020,0021,0022,0023,0024,0025,0026,0027,0028,0029,0030,0031,0032,0033,0034,0035,0036,0037,0038,0039,0040,0041,0042,0043,0044,0045"], "CBSM26_RU.0001.0001": ["MANODOPERA", "OPERAI", "0001,0002,0003,0004"], "CBSM26_RU.0001.0002": ["MANODOPERA", "PERSONALE TECNICO E DI CONCETTO", "0001,0002,0003,0004"]}
