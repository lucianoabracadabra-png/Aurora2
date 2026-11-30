import { EXCEL_SHEETS, type ExcelSheetData, type ExcelRow } from './arsenalSpreadsheetData';
import { RPG_BRUXO_RULES_COMPENDIUM } from './auroraRulesCompendium';
export type Section = 'Equipamentos' | 'Forja' | 'Regras' | 'Laboratório' | 'Documentação';
export const SECTIONS: Section[] = ['Equipamentos','Forja','Regras','Laboratório','Documentação'];
export const SHEET_SECTIONS: Record<string,Section> = {
  cac_resumo:'Equipamentos', catalogo_armas:'Equipamentos', perfis_cac:'Equipamentos', lancadores:'Equipamentos',
  armaduras:'Equipamentos', escudos:'Equipamentos', municoes:'Equipamentos', vestuario:'Equipamentos',
  esotericos:'Equipamentos', ferramentas:'Equipamentos', consumiveis:'Equipamentos',
  mapa_regioes:'Regras', protecao_regional:'Regras', regioes:'Regras', tracos:'Regras', materiais_extras:'Forja',
  pa_oficina:'Forja', decisoes:'Documentação'
};
export const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
export const matches = (text: string, query: string) => normalize(query).split(/\s+/).every(term => normalize(text).includes(term));
export type SourceRow = {sheet: ExcelSheetData; row: ExcelRow};
export type Entry = {id:string; name:string; category:string; section:Section; records:SourceRow[]; text:string; ruleText?:string};
const categories:Record<string,string> = {
  cac_resumo:'Armas', catalogo_armas:'Armas', perfis_cac:'Armas', lancadores:'Armas',
  armaduras:'Armaduras', mapa_regioes:'Armaduras', protecao_regional:'Armaduras',
  escudos:'Escudos', municoes:'Munições', vestuario:'Vestuário', esotericos:'Esotéricos',
  ferramentas:'Ferramentas', consumiveis:'Consumíveis', tracos:'Traços', materiais_extras:'Materiais e extras',
  regioes:'Anatomia', pa_oficina:'Custos de PA', decisoes:'Decisões'
};
const primary = ['catalogo_armas','armaduras','escudos','municoes','vestuario','esotericos','ferramentas','consumiveis','tracos','materiais_extras','regioes','pa_oficina','decisoes'];
const order = [...primary,'cac_resumo','perfis_cac','lancadores','mapa_regioes','protecao_regional'];
export const entries: Entry[] = (() => {
  const map = new Map<string,Entry>();
  for(const sheet of [...EXCEL_SHEETS].sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id))){
    for(const row of sheet.rows){
      const category = categories[sheet.id] || sheet.label;
      const name = row.cells[sheet.id==='decisoes'||sheet.id==='regioes'?1:0];
      // Source identifiers, rather than display names, tie attack/region rows to their archetype.
      const sourceId = row.id.slice(sheet.id.length+1).replace(/_\d+$/,'');
      const key = ['Armas','Armaduras'].includes(category)?category+':'+sourceId:category+':'+row.id;
      let entry=map.get(key);
      if(!entry){
        entry={id:key,name,category,section:category==='Armaduras'?'Equipamentos':SHEET_SECTIONS[sheet.id],records:[],text:''};
        map.set(key,entry);
      }
      entry.records.push({sheet,row});
      entry.text += ' '+sheet.label+' '+row.cells.join(' ');
    }
  }
  const labels:Record<string,string>={teste_universal:'Teste universal',iniciativa_ap:'Tempo, AP e iniciativa',defesa:'Defesa oposta',acertos:'Acertos e precisão',cobertura_precisao:'Precisão e cobertura',armaduras:'Armaduras e absorção',dano_ferimentos:'Dano bruto e ferimentos',desgaste:'Desgaste de equipamento',folego:'Fôlego e vigor',pendentes:'Pendências oficiais',hp_dano:'HP e saturação corporal',mana_magia:'Mana e magia'};
  for(const [id,ruleText] of Object.entries(RPG_BRUXO_RULES_COMPENDIUM)){
    const name=labels[id]||id.replace(/_/g,' ');
    map.set('rule:'+id,{id:'rule:'+id,name,category:'Compêndio',section:'Regras',records:[],text:name+' '+ruleText,ruleText});
  }
  return [...map.values()].sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
})();
export const byId = new Map(entries.map(e=>[e.id,e]));
export function getValue(e:Entry,label:string){
  for(const {sheet,row} of e.records){const idx=sheet.columns.findIndex(c=>normalize(c.label)===normalize(label));if(idx>=0&&row.cells[idx]!==''&&row.cells[idx]!=null)return row.cells[idx];}
  return '';
}
export const entryForRow=(sheetId:string,rowId:string)=>entries.find(e=>e.records.some(r=>r.sheet.id===sheetId&&r.row.id===rowId));
export const concepts=entries.filter(e=>['Traços','Materiais e extras','Compêndio','Decisões','Custos de PA'].includes(e.category));
const tokens=(s:string)=>normalize(s).split(/[^a-z0-9]+/).filter(Boolean);
export function mentions(text:string,term:string){
  const hay=' '+tokens(text).join(' ')+' ', needle=' '+tokens(term).join(' ')+' ';
  return needle.trim().length>2&&hay.includes(needle);
}
const ruleTerms:Record<string,string[]>={'rule:cobertura_precisao':['precisão','cobertura'],'rule:iniciativa_ap':['AP','recarga'],'rule:armaduras':['cobertura','proteção','armadura'],'rule:desgaste':['resistência','durabilidade','rompimento'],'rule:acertos':['precisão','acertos'],'rule:defesa':['bloqueio','esquiva'],'rule:dano_ferimentos':['dano','força']};
export function related(e:Entry){
  const references=(x:Entry,y:Entry)=>mentions(x.text,y.name)||(ruleTerms[y.id]||[]).some(t=>mentions(x.text,t));
  return entries.filter(x=>x.id!==e.id&&((e.section==='Equipamentos'&&concepts.includes(x)&&references(e,x))||(concepts.includes(e)&&x.section==='Equipamentos'&&references(x,e))));
}
export const conflicts=[
  {topic:'Resistência +1',a:'PA Oficina: 2 PA (proposta nova).',b:'Gerador V2 / itemRarities: 1 PA.',note:'Não reconciliado; motor preservado.'},
  {topic:'Acertos 7+',a:'Decisões: proposta, acertos − 3.',b:'Compêndio: regra definida, 3 + (acertos − 6).',note:'Mesma fórmula, divergência de status.'},
  {topic:'Defesa',a:'Decisões: piso 2 AP e +1 consecutivo como proposta.',b:'Compêndio: definido/parcial; custo exato pendente.',note:'Não promover automaticamente.'},
  {topic:'Desgaste',a:'Arsenal V2: perda proporcional ao impacto/resistência.',b:'Compêndio: mecânica pendente; manual: escudo perde 1.',note:'Escopo e precedência aguardam decisão.'},
  {topic:'Ponto zero',a:'Manual: cada arquétipo comum tem 0 PA.',b:'Editor: primeiro preset 3★ da categoria.',note:'Divergência de implementação; nenhuma mudança no cálculo.'},
  {topic:'Dice Growth',a:'Gerador anterior: passos de dados simples.',b:'Implementação atual: progressão de 100 níveis.',note:'Documentação histórica preservada.'}
];
