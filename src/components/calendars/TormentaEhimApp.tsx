import React,{useState} from 'react';
import {CalendarCorrespondences} from './CalendarCorrespondences';
import {type CampaignClock,type CalendarDefinition,type GameDate,formatGameDate} from '../../utils/campaignClock';
const panel='rounded-2xl border border-white/10 bg-black/20 p-4 space-y-3';
const btn='min-h-11 rounded-xl border border-white/10 px-3 py-2 text-xs hover:bg-white/10';
const groups=[
 {name:'Água',color:'#78b8df',cards:['Joalheiro','Sapateiro','Lamir, a Caçadora','O Cego','Negociante','Amante','Udechire','Nyumba','Kumbayisie']},
 {name:'Fogo',color:'#e69a72',cards:['Guerreiro','Escudeira','Mago','Louco','Mirha, a Papisa','Pajem','Isqueapaella','Karu Oye','Maalu']},
 {name:'Terra',color:'#a6bd86',cards:['Ferreiro','Preguiçoso','Enxadrista','Cansado','Líder','Mudo','Oiririn','Buku Buuga','Chidra Patu']},
 {name:'Ar',color:'#d4c8ac',cards:['Assassina','Gordo','Sábio','Infante','Místico','Romântico','Mug Rugah','Isibuko','Kêz Aká']},
 {name:'Origens',color:'#e3c58a',cards:['A Estrela','A Lua','O Sol','O Cometa','O Mar','O Olho','O Rio','A Montanha']}
];
const opening=['Babsin','Fogo','Água','Terra','Ar'];
type Props={calendar:CalendarDefinition;date:GameDate|null;clock?:CampaignClock;gm?:boolean};
export function TormentaEhimApp({calendar,date,clock,gm}:Props){
 const stellar=calendar.id==='ehim-erim';
 const [mode,setMode]=useState<'sky'|'year'>('sky'),[plane,setPlane]=useState<'Corpus'|'Spiritus'>('Spiritus'),[region,setRegion]=useState('Todos'),[card,setCard]=useState(''),[slot,setSlot]=useState(0);
 const [year,setYear]=useState<number|null>(null);
 const shownYear=year??date?.year??540;
 const filtered=groups.filter(g=>region==='Todos'||g.name===region);
 return <div data-calendar-app={calendar.id} className="space-y-3">
 <section className={panel} style={{background:stellar?'radial-gradient(ellipse at top,#29213f,#0c101c 70%)':'linear-gradient(145deg,#35281c,#121318)'}}>
 <div className="text-xs uppercase tracking-widest text-amber-200">{stellar?'Baralho de Marfim · Ehim Erim':'Era da Tormenta'}</div>
 <div className="text-2xl text-white">{date?formatGameDate(date,stellar?'stellar':'storm'):'Época não sincronizada'}</div>
 {calendar.provisional&&<div className="text-xs text-amber-200">Referência provisória</div>}
 </section>
 {stellar?<><div className="grid grid-cols-2 gap-2">{(['sky','year'] as const).map(v=><button key={v} className={btn} aria-pressed={mode===v} onClick={()=>setMode(v)}>{v==='sky'?'Atlas celeste':'Ano completo'}</button>)}</div>
 <section className={panel}><div className="grid grid-cols-2 gap-2">{(['Corpus','Spiritus'] as const).map(v=><button key={v} className={btn} aria-pressed={plane===v} onClick={()=>setPlane(v)}>{v}</button>)}</div>
 {mode==='sky'?<><div className="flex flex-wrap gap-1">{['Todos',...groups.map(g=>g.name)].map(g=><button key={g} className={btn} aria-pressed={region===g} onClick={()=>{setRegion(g);setCard('')}}>{g}</button>)}</div>
 <svg viewBox="0 0 320 240" className="w-full rounded-xl bg-[#0b1020]" role="img" aria-label="Cartografia celeste esquemática">{Array.from({length:100},(_,i)=><circle key={i} cx={5+i*73.31%310} cy={5+i*39.17%230} r={i%9===0?1.2:.5} fill="white" opacity=".35"/>)}{filtered.flatMap(g=>g.cards.map((n,i)=>{const j=groups.indexOf(g)*11+i;const x=20+j*67%280,y=20+j*43%200;return <g key={n} transform={'translate('+x+' '+y+')'}><path d={plane==='Spiritus'?'M-7 5 L0 -7 L8 2 L3 10':'M-7 5 L0 -7 L8 2'} fill="none" stroke={g.color}/><circle r="2" fill={g.color}/></g>}))}</svg>
 <p className="text-xs text-slate-400">Posições e formas ilustrativas. Corpus manifesta o céu filtrado do Spiritus.</p>
 {filtered.map(g=><div key={g.name}><h3 className="text-xs font-semibold mb-2" style={{color:g.color}}>{g.name}</h3><div className="grid grid-cols-2 gap-1">{g.cards.map(n=><button key={n} className={btn+' text-left'} aria-pressed={card===n} onClick={()=>setCard(n)}>{n}</button>)}</div></div>)}
 {card&&<div className={panel}><strong>{card}</strong><p className="text-xs text-slate-300">Regência própria. Benefício circunstancial arbitrado pelo mestre; nenhuma aplicação automática.</p></div>}</>:<>
 <div className="grid grid-cols-5 gap-1">{opening.map((n,i)=><button key={n} className={btn+' !px-1'} aria-pressed={slot===i} onClick={()=>setSlot(i)}>{n}</button>)}</div>
 <div className="grid grid-cols-8 gap-1">{Array.from({length:72},(_,i)=><button key={i} className={btn+' !px-0 '+(date?.month===i+1?'border-amber-400':'')} aria-pressed={slot===i+5} onClick={()=>setSlot(i+5)}>{i+1}</button>)}</div>
 <p className="text-sm">{slot<5?opening[slot]:'Regência '+(slot-4)+' · dias '+(6+(slot-5)*5)+'–'+(10+(slot-5)*5)}</p><p className="text-xs text-slate-400">365 dias. Ordem dos contos e correspondência das cartas ainda não ratificadas; quatro cartas não identificadas. Ordem dos cinco dias ilustrativa.</p></>}
 </section></>:<><section className={panel}><div className="flex items-center justify-between gap-2"><button className={btn} disabled={shownYear===0} onClick={()=>setYear(shownYear-1)}>− Ano</button><strong>{shownYear} A.T.</strong><button className={btn} onClick={()=>setYear(shownYear+1)}>+ Ano</button></div><div className="grid grid-cols-2 gap-2">{[{y:0,t:'Fundação da primeira comunidade'},{y:537,t:'Chegada dos personagens'},{y:540,t:'Presente aproximado da campanha'}].map(e=><button key={e.y} className={btn+' text-left'} onClick={()=>setYear(e.y)}><strong>{e.y} A.T.</strong><span className="block text-slate-400">{e.t}</span></button>)}</div><button className={btn+' w-full'} onClick={()=>setYear(null)}>Voltar ao presente</button></section><section className={panel}><h3 className="font-medium">Observações da Tormenta</h3><p className="text-sm text-slate-300">O ritual de Mogammet feriu o Sol e deslocou pessoas do Corpus. As chegadas ao Spiritus são irregulares, cada vez mais raras; não se sabe se terminaram.</p><div className="grid grid-cols-2 gap-2">{['Bruma','Fluxo','Chegadas','Produção anímica'].map(n=><div key={n} className="rounded-xl border border-white/10 p-3 text-xs">{n}<span className="block text-slate-400">Sem observação publicada</span></div>)}</div><p className="text-xs text-slate-400">Sem previsão automática: ciclos regionais ainda não calibrados.</p></section></>}
 <CalendarCorrespondences clock={clock} fromId={calendar.id} date={date} gm={gm}/>
 </div>
}
