import {MEREEN_MAP_BY_PLACE} from './mereenCartography';
import {mereenProposedRegionFor} from './mereenRegionalReview';
import {MEREEN_HISTORICAL_CITIES,MEREEN_ADDITIONAL_PLACES,mereenHistoryById,mereenAdditionalById} from './mereenHistoricalData';
import {ATLAS_ZONES, ATLAS_CIRCUITS, ATLAS_LANGUAGE_FAMILIES, LANGUAGE_TOOLTIPS, type AtlasMapZone} from './atlasMereenData';

export type TerritoryLevel = 'macrorregiao'|'regiao'|'microrregiao'|'localidade';
export type PlaceKind = 'posto'|'mar'|'deserto'|'cidade'|'porto'|'localidade'|'rio'|'cordilheira'|'planalto'|'formacao'|'rota'|'ilha'|'entreposto';
export type Evidence = 'documentado'|'aproximado'|'indefinido';
export interface Territory {
  id:string; code:string; name:string; level:TerritoryLevel; parentId:string|null;
  nameStatus:'documentado'|'referencia-editorial'; geography:string; society:string; culture:string;
  materialCulture:readonly string[]; contacts:string; editorialParallels:string; caveat:string;
  languages:readonly string[]; circuitId:AtlasMapZone['circuitId']; sourceZone:AtlasMapZone;
}
export interface AtlasPlace {
  id:string; name:string; kind:PlaceKind; territoryIds:readonly string[]; description:string;
  evidence:Evidence; locationStatus:'sem-coordenadas'; sourceZoneIds:readonly string[];
}
export const territories:Territory[]=ATLAS_ZONES.map(z=>({
  id:z.id, code:z.code, name:z.name,level:z.id===z.macrorregionId?'macrorregiao':'regiao',
  parentId:z.id===z.macrorregionId?null:z.macrorregionId,
  nameStatus:/^3\.[1-5]$/.test(z.id)?'referencia-editorial':'documentado',
  geography:z.territorio,society:z.organizacaoSocial,culture:z.vidaCotidiana,materialCulture:z.saberes,
  contacts:z.lugaresContatos,editorialParallels:z.culturalParallels,caveat:z.notaDelimitacao,
  languages:[...(z.languageRoot?[z.languageRoot]:[]),...z.dialects],circuitId:z.circuitId,sourceZone:z
}));
export const territoryById=new Map(territories.map(t=>[t.id,t]));
export const macroTerritories=territories.filter(t=>t.level==='macrorregiao');
export const childrenOf=(id:string)=>territories.filter(t=>t.parentId===id);
export const levelLabel:Record<TerritoryLevel,string>={macrorregiao:'Macrorregião',regiao:'Região',microrregiao:'Microrregião',localidade:'Localidade'};
export const placeKindLabel:Record<PlaceKind,string>={posto:'Posto',mar:'Mar',deserto:'Deserto',cidade:'Cidade',porto:'Porto',localidade:'Localidade',rio:'Rio',cordilheira:'Cordilheira',planalto:'Planalto',formacao:'Formação geográfica',rota:'Eixo de circulação',ilha:'Ilha',entreposto:'Entreposto'};
const place=(id:string,name:string,kind:PlaceKind,territoryIds:string[],description:string,sourceZoneIds=territoryIds):AtlasPlace=>({id,name,kind,territoryIds,description,evidence:'documentado',locationStatus:'sem-coordenadas',sourceZoneIds});
export const atlasPlaces:AtlasPlace[]=[
  ...MEREEN_HISTORICAL_CITIES.map(r=>place(r.id,r.name,r.kind,r.currentRegionId?[r.currentRegionId]:['3'],r.id==='kana'?'Polo de imprensa, comunicação e comércio; não é capital universal de Mereen. '+r.notes:[r.geography,r.extra,r.notes].filter(Boolean).join('. ')||'Localidade registrada na planilha antiga; situação atual indefinida.',r.id==='kana'?['3','3.1','3.3']:['3'])),
  ...MEREEN_ADDITIONAL_PLACES.map(r=>place(r.id,r.name,r.kind,['3'],r.notes,['3'])),
  place('iluilu-cidade','Iluilu','cidade',['7.5'],'Metrópole insular de mediação diplomática e mercantil da Federação Austral.',['7','7.4','7.5']),
  place('iluilu-ilha','Ilha de Iluilu','ilha',['7.5'],'Ilha própria ao largo da costa oriental de Ma’isha, diante de Nairóbi e Bag’Batè.',['7.5']),
  place('ost-orien','Ost-Orien','localidade',['2.1'],'Localidade nomeada no verbete de Orieth; função e estatuto urbano não definidos.'),
  place('karak-iseon','Karak-Iseon','localidade',['2.2'],'Localidade mencionada nos contatos de Iseon; estatuto político não definido.'),
  place('kama-puri','Kama-Puri','localidade',['5.1'],'Localidade mencionada no verbete de Ra’Kama.'),
  place('porto-meihuon','Porto Mei-Huon','porto',['5.2'],'Porto nomeado no verbete de Mei-Huon.'),
  place('porto-tobata','Porto Tobata','porto',['8.1'],'Porto associado às ligas autônomas de navegadores.'),
  place('dongi-aba','Dongi-Aba','localidade',['9.1'],'Ponto de contato externo de Abudonga, não capital universal.',['9','9.1']),
  place('men-aj','Fendas de Men-Aj','formacao',['7.2'],'Formação geográfica dos desertos de Bag’Batè.'),
  place('amuth','Planaltos de Amuth','planalto',['7.2'],'Planaltos ligados à memória histórica dos exilados de Zimun.',['7.2','10']),
  place('kuzdine','Montes Kuzdine','cordilheira',['2','5'],'Cordilheira que separa ambientes e serve de referência territorial entre Kuzde e o conjunto oriental.',['2','2.2','5']),
  place('kama','Cordilheira de Kama','cordilheira',['5.1'],'Cordilheira e vales de Ra’Kama.',['5','5.1']),
  place('corredor-verde','Corredor Verde','rota',['2.2','5.1'],'Eixo de circulação citado entre as estepes e as terras orientais; traçado não documentado.',['2.2','5','5.1']),
  place('volga-kuz','Rio Volga-Kuz','rio',['2.1'],'Rio nomeado no território de Orieth.'),
  place('deserto-dongi','Deserto Dongi','deserto',['9.1'],'Interior desértico de Abudonga.',['9','9.1']),
  place('mar-interior','Mar Interior','mar',['3'],'Mar em torno do qual se articulam as costas e portos de Mereen.',['3','3.1','3.3','3.5']),
  ...['Katan','Elbar','Basu','Nairóbi'].map(n=>place('entreposto-'+n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),'Entrepostos '+n,'entreposto',['8'],'Presença mercantil mencionada em Tobokata; número e posições não definidos.',['8']))
];
export const normalizeAtlas=(v:string)=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").toLocaleLowerCase('pt-BR');
export const atlasMatches=(text:string,query:string)=>normalizeAtlas(query).trim().split(/\s+/).every(q=>normalizeAtlas(text).includes(q));
export function territorySearchText(t:Territory){return [t.code,t.name,t.sourceZone.subtitle,t.geography,t.society,t.culture,...t.materialCulture,t.contacts,t.editorialParallels,t.caveat,...t.languages,ATLAS_CIRCUITS[t.circuitId].name].join(' ')}
export function searchTerritories(query:string){return territories.filter(t=>atlasMatches(territorySearchText(t),query))}
export function searchPlaces(query:string){return atlasPlaces.filter(p=>{const h=mereenHistoryById.get(p.id);const extra=mereenAdditionalById.get(p.id);return atlasMatches([p.name,placeKindLabel[p.kind],p.description,h?.historicalName,...(h?.aliases||[]),MEREEN_MAP_BY_PLACE.get(p.id)?.proposedName,mereenProposedRegionFor(p.id)?.name,h?.politicalGroup,h?.geography,h?.extra,h?.notes,extra?.notes,...(extra?.aliases||[]),...p.territoryIds.map(id=>territoryById.get(id)?.name||id)].filter(Boolean).join(' '),query)})}
export function placesForTerritory(id:string){const ids=new Set([id,...childrenOf(id).map(t=>t.id)]);return atlasPlaces.filter(p=>p.territoryIds.some(x=>ids.has(x))||p.sourceZoneIds.some(x=>ids.has(x)))}
export function relatedTerritories(id:string){const t=territoryById.get(id);if(!t)return [];const contactIds=new Set((t.contacts.match(/\b(?:10|[1-9])(?:\.[1-9])?\b/g)||[]));return territories.filter(x=>x.id!==id&&(contactIds.has(x.id)||x.id===t.parentId||x.parentId===id||placesForTerritory(id).some(p=>p.territoryIds.includes(x.id))))}
export const languageEntities=ATLAS_LANGUAGE_FAMILIES.flatMap(f=>[f.root,...f.dialects].map(name=>({name,root:f.root,kind:name===f.root?'tronco':'dialeto',territoryIds:territories.filter(t=>t.languages.includes(name)).map(t=>t.id),reference:LANGUAGE_TOOLTIPS[name]})));
export const territoryGaps=['População e extensão quantitativas não consolidadas.','Soberanias, capitais e limites administrativos específicos não presumidos.','Microrregiões e coordenadas de localidades ainda não consolidadas.','Contornos cartográficos internos são aproximações editáveis, não fronteiras políticas.'];
