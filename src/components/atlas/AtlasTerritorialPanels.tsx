import React from 'react';
import {ChevronRight,MapPin,Map as MapIcon,Search,BookOpen} from 'lucide-react';
import {ATLAS_CIRCUITS} from '../../data/atlasMereenData';
import {atlasPlaces,childrenOf,levelLabel,macroTerritories,placeKindLabel,placesForTerritory,relatedTerritories,searchPlaces,searchTerritories,territoryById,territoryGaps,type AtlasPlace,type Territory} from '../../data/atlasTerritories';

type NavigationProps={onSelect:(id:string)=>void;onPlace:(id:string)=>void};
const LinkButton=({children,onClick}:{children:React.ReactNode;onClick:()=>void})=><button type="button" className="atlas-link" onClick={onClick}>{children}<ChevronRight size={15}/></button>;
export function AtlasDirectory({query,setQuery,activeId,onSelect,onPlace}:{query:string;setQuery:(s:string)=>void;activeId:string}&NavigationProps){
 const results=query.trim()?searchTerritories(query):macroTerritories;
 const places=query.trim()?searchPlaces(query):atlasPlaces;
 return <section className="atlas-directory" aria-label="Explorar territórios">
 <label className="atlas-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar lugares, povos, ofícios..." aria-label="Busca global do Atlas"/></label>
 <p className="atlas-meta">{query.trim()?`${results.length} territórios · ${places.length} lugares`:'10 macrorregiões · 22 regiões'}</p>
 {results.map(t=><div className="atlas-directory-group" key={t.id}>
 <button type="button" className="atlas-territory-link" aria-current={activeId===t.id?'true':undefined} onClick={()=>onSelect(t.id)}><span className="atlas-code">{t.code}</span><span><strong>{t.name}</strong><small>{levelLabel[t.level]} · {childrenOf(t.id).length?childrenOf(t.id).length+' regiões':t.sourceZone.subtitle.split('·')[0].trim()}</small></span><ChevronRight size={18}/></button>
 {!query.trim()&&childrenOf(t.id).map(c=><button type="button" className="atlas-child-link" key={c.id} onClick={()=>onSelect(c.id)} aria-current={activeId===c.id?'true':undefined}><span className="atlas-code">{c.code}</span>{c.name}<ChevronRight size={15}/></button>)}
 </div>)}
 {places.map(p=><LinkButton key={p.id} onClick={()=>onPlace(p.id)}><MapPin size={16}/>{p.name}<small>{placeKindLabel[p.kind]}</small></LinkButton>)}
 {!results.length&&!places.length&&<p className="cosmic-state">Nenhum resultado documentado.</p>}
 </section>
}
function Section({title,children}:{title:string;children:React.ReactNode}){return <section className="atlas-article-section"><h3>{title}</h3>{children}</section>}
export function TerritoryArticle({territory:t,selectedLanguages,onToggleLanguage,readonly,onSelect,onPlace,onMap,onExplore,hasDetail}:{territory:Territory;selectedLanguages:string[];onToggleLanguage:(s:string)=>void;readonly:boolean;onMap:()=>void;onExplore:()=>void;hasDetail:boolean}&NavigationProps){
 const parent=t.parentId?territoryById.get(t.parentId):null;
 return <article className="atlas-article">
 <div className="atlas-breadcrumb"><span>Mundo conhecido</span>{parent&&<button type="button" onClick={()=>onSelect(parent.id)}>{parent.name}</button>}<span>{t.code}</span></div>
 <p className="atlas-meta">{levelLabel[t.level]} · {t.code}{t.nameStatus==='referencia-editorial'?' · Denominação editorial':''}</p><h2>{t.name}</h2>
 <p className="atlas-lead">{t.geography}</p>
 <div className="atlas-actions"><button type="button" onClick={onMap}><MapIcon size={16}/> Localizar no mapa</button>{hasDetail&&<button type="button" onClick={onExplore}>Explorar mapa regional <ChevronRight size={16}/></button>}</div>
 {childrenOf(t.id).length>0&&<Section title="Regiões"><div className="atlas-relations">{childrenOf(t.id).map(c=><LinkButton key={c.id} onClick={()=>onSelect(c.id)}>{c.code} · {c.name}</LinkButton>)}</div></Section>}
 <Section title="Organização social e geopolítica"><p>{t.society}</p></Section>
 <Section title="Cultura e vida cotidiana"><p>{t.culture}</p></Section>
 <Section title="Ofícios, economia e cultura material"><div className="atlas-tags">{t.materialCulture.map(s=><span key={s}>{s}</span>)}</div></Section>
 <Section title="Circulação e contatos"><p>{t.contacts}</p><div className="atlas-relations">{relatedTerritories(t.id).map(r=><LinkButton key={r.id} onClick={()=>onSelect(r.id)}>{r.code} · {r.name}</LinkButton>)}</div></Section>
 {placesForTerritory(t.id).length>0&&<Section title="Lugares e acidentes geográficos"><div className="atlas-relations">{placesForTerritory(t.id).map(p=><LinkButton key={p.id} onClick={()=>onPlace(p.id)}>{p.name}<small>{placeKindLabel[p.kind]}</small></LinkButton>)}</div></Section>}
 <Section title="Idiomas e dialetos"><p className="atlas-meta">Associações linguísticas, não fronteiras políticas. {!readonly?'Marcar um idioma altera a ficha do personagem.':''}</p><div className="atlas-tags">{t.languages.map(l=><button type="button" key={l} disabled={readonly} aria-pressed={selectedLanguages.includes(l)} onClick={()=>onToggleLanguage(l)}>{selectedLanguages.includes(l)?'✓ ':''}{l}</button>)}</div>{!t.languages.length&&<p>Língua Contemporânea Iakaré (fora dos 24 dialetos).</p>}</Section>
 <Section title="Circuito geocultural"><p>{t.sourceZone.circuitLabel}</p><p className="atlas-meta">{ATLAS_CIRCUITS[t.circuitId].scope}. Circuitos de contato não são soberanias.</p></Section>
 <details className="atlas-editorial"><summary><BookOpen size={15}/> Referências editoriais e limites</summary><p>{t.editorialParallels}</p><p>{t.caveat}</p>{territoryGaps.map(g=><p key={g}>• {g}</p>)}<p className="atlas-meta">Fonte: Atlas Geocultural V2, verbete {t.code}; conteúdo preservado, classificação territorial reorganizada.</p></details>
 </article>
}
export function PlaceArticle({place:p,onSelect,onBack}:{place:AtlasPlace;onSelect:(id:string)=>void;onBack:()=>void}){return <article className="atlas-article"><button className="atlas-link" onClick={onBack}>Voltar ao território</button><p className="atlas-meta">{placeKindLabel[p.kind]} · {p.evidence}</p><h2>{p.name}</h2><p className="atlas-lead">{p.description}</p><Section title="Territórios associados">{p.territoryIds.map(id=><LinkButton key={id} onClick={()=>onSelect(id)}>{territoryById.get(id)?.name||id}</LinkButton>)}</Section><Section title="Cartografia"><p>Sem coordenadas consolidadas. Nenhum marcador fictício foi adicionado.</p></Section><Section title="Fontes"><p>Verbetes {p.sourceZoneIds.join(', ')} do Atlas Geocultural V2.</p></Section></article>}
export const placeById=new Map(atlasPlaces.map(p=>[p.id,p]));
