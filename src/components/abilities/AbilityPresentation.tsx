import React from 'react';
import {EyeOff, Zap, Plus, Pencil} from 'lucide-react';
import type {Ability} from '../../types';
import {Modal,type ModalProps} from '../ui/Modal';
import {AutoGrowTextarea} from '../ui/AutoGrowTextarea';

// Shared profile and detail presentation. Institutional abilities need neither a character
// grimoire nor personal resource/training fields.
export function AbilityProfileCard({ability,isTraining=false,muted=false,status,editable=false,onOpen,onHide}:{ability:Ability;isTraining?:boolean;muted?:boolean;status?:string;editable?:boolean;onOpen:()=>void;onHide?:()=>void}) {
 const abilityTags = Array.isArray(ability.tags) ? ability.tags.filter(Boolean) : [];
 return (
              <div 
                role="button"
                tabIndex={0}
                onClick={onOpen}
                onKeyDown={e => {if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {e.preventDefault();onOpen();}}}
                title={editable ? 'Clique para editar esta habilidade' : 'Clique para ver detalhes'}
                className={`relative rounded-2xl p-4 flex flex-col gap-1.5 transition-all duration-300 cursor-pointer group shadow-sm ${
                  (isTraining || muted)
                    ? 'bg-neutral-900/40 border border-neutral-700/50 hover:border-neutral-500/60 shadow-[0_0_12px_rgba(0,0,0,0.4)]'
                    : 'bg-white/[0.015] border border-fuchsia-500/20 hover:border-fuchsia-500/50 hover:shadow-[0_0_15px_rgba(232,121,249,0.1)]'
                }`}
              >
                {onHide && (
                  <button
                    type="button"
                    onClick={(e) => { 
                      e.stopPropagation(); 
                      onHide(); 
                    }}
                    className="absolute top-3.5 right-3.5 text-white/30 hover:text-rose-400 transition-colors cursor-pointer p-1"
                    title="Ocultar do perfil"
                  >
                    <EyeOff size={14} />
                  </button>
                )}
                <h4 className={`font-medium text-sm ${onHide ? "pr-8" : ""} tracking-wide transition-colors flex flex-wrap items-center gap-2 ${
                  (isTraining || muted)
                    ? 'text-neutral-300 group-hover:text-neutral-100'
                    : 'text-fuchsia-400 drop-shadow-[0_0_8px_rgba(232,121,249,0.4)] group-hover:text-fuchsia-300'
                }`}>
                  <span>{ability.name}</span>
                  {(isTraining || status) && (
                    <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-semibold">
                      · {status || "Em Treinamento"}
                    </span>
                  )}
                </h4>
                {(ability.cost || abilityTags.length > 0) && (
                  <div className={`text-[10px] font-bold tracking-widest uppercase flex flex-wrap items-center gap-x-2 gap-y-0.5 ${
                    (isTraining || muted) ? 'text-neutral-400 font-mono' : 'text-fuchsia-300/90'
                  }`}>
                    {ability.cost && <span>Custo: {ability.cost}</span>}
                    {ability.cost && abilityTags.length > 0 && (
                      <span className="text-white/25" aria-hidden="true">·</span>
                    )}
                    {abilityTags.length > 0 && (
                      <span className="text-violet-300/80 font-semibold">
                        {abilityTags.join(' · ')}
                      </span>
                    )}
                  </div>
                )}
                {ability.mechanic && (
                  <p className={`text-xs mt-1 leading-relaxed ${(isTraining || muted) ? 'text-neutral-400' : 'text-white/70'}`}>
                    <span className="text-white/40 uppercase tracking-widest text-[10px] mr-2 font-semibold">Mecânica:</span> 
                    {ability.mechanic}
                  </p>
                )}
              </div>
 );
}

export function AbilityDetailModal({ability,isTraining=false,status,onClose,footer,details}:{ability:Ability|null;isTraining?:boolean;status?:string;onClose:()=>void;footer?:React.ReactNode;details?:React.ReactNode}) {
 const subtitle = [status || (isTraining ? 'Habilidade em Treinamento' : ''), ability?.cost ? 'Custo: '+ability.cost : ''].filter(Boolean).join(' • ') || undefined;
 return <Modal isOpen={!!ability} onClose={onClose} title={ability?.name} subtitle={subtitle} icon={<Zap size={20} className={isTraining ? 'text-neutral-400' : 'text-fuchsia-400'}/>} theme={isTraining ? 'violet' : 'amber'} maxWidth="md" footer={footer}>
 {ability && (
          <div className="flex flex-col gap-4">
            {Array.isArray(ability.tags) && ability.tags.length > 0 && (
              <div className="text-[11px] uppercase tracking-wider font-semibold text-violet-300/85">
                {ability.tags.join(' · ')}
              </div>
            )}
            {ability.mechanic && (
              <div className="flex flex-col gap-1.5 p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                <span className="text-[10px] text-amber-400/80 uppercase tracking-widest font-bold">Mecânica de Jogo</span>
                <p className="text-sm text-white/90 leading-relaxed">{ability.mechanic}</p>
              </div>
            )}
            {ability.description && (
              <div className="flex flex-col gap-1.5 p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Detalhes & Lore</span>
                <p className="text-sm text-white/70 font-light leading-relaxed whitespace-pre-wrap">{ability.description}</p>
              </div>
            )}
            {details}
          </div>
 )}
 </Modal>;
}

export function NewAbilityButton({onClick}:{onClick:()=>void}) {
 return <button type="button" onClick={onClick} className="px-3 py-1.5 rounded-xl bg-fuchsia-600/20 hover:bg-fuchsia-600/35 border border-fuchsia-500/40 text-fuchsia-200 font-bold text-[10px] uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_0_12px_rgba(232,121,249,0.15)] active:scale-95"><Plus size={13}/><span>Nova Habilidade</span></button>;
}

export function AbilityEditorModal(props:Pick<ModalProps,'isOpen'|'onClose'|'title'|'subtitle'|'footer'|'children'>) {
 return <Modal {...props} icon={<Pencil size={18} className="text-fuchsia-400"/>} theme="violet" maxWidth="lg"/>;
}

export function AbilityNameField({value,onChange}:{value:string;onChange:(v:string)=>void}) {
 return <label className="flex flex-col gap-1"><span className="text-[10px] uppercase tracking-wider text-white/45 font-semibold">Nome</span><input type="text" placeholder="Nome da habilidade" value={value} onChange={e=>onChange(e.target.value)} className="bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs focus:outline-none focus:border-fuchsia-500 transition-colors placeholder:text-white/25"/></label>;
}

export function AbilityMechanicField({value,onChange}:{value:string;onChange:(v:string)=>void}) {
 return <label className="flex flex-col gap-1"><span className="text-[10px] uppercase tracking-wider text-white/45 font-semibold">Mecânica de Jogo</span><AutoGrowTextarea minRows={3} placeholder="Descreva regras, bônus, alcance, dano e testes..." value={value} onChange={e=>onChange(e.target.value)} className="bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs focus:outline-none focus:border-fuchsia-500 transition-colors placeholder:text-white/25"/></label>;
}
