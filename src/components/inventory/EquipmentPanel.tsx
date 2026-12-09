import React from 'react';
import {Shield,Wrench} from 'lucide-react';
import {EQUIPMENT_SLOTS,type SlotDefinition} from '../../utils/inventoryCatalog';
import type {EquipmentSlot} from '../../types';
type Props={equippedBySlot:ReadonlyMap<EquipmentSlot,unknown>;equippedWeightG:number;formatWeight:(g:number)=>string;renderSlotCard:(slot:SlotDefinition)=>React.ReactNode};
export function EquipmentPanel({equippedBySlot,equippedWeightG,formatWeight,renderSlotCard}:Props){
 const pillar1Slots=EQUIPMENT_SLOTS.slice(0,7),pillar2Slots=EQUIPMENT_SLOTS.slice(7,14),etcQuickSlots=EQUIPMENT_SLOTS.slice(14,18);
 return (
<div id="inv-equipamentos" className="scroll-mt-6 snap-start bg-[#050508]/40 backdrop-blur-xl border border-white/10 hover:border-amber-500/30 rounded-[2rem] p-3 sm:p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)] flex flex-col gap-6 relative overflow-hidden transition-all duration-300">
        {/* Glows Místicos de Fundo */}
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-amber-500/10 rounded-full blur-[90px] pointer-events-none" />

        {/* Topo do Painel de Equipamentos */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 relative z-10">
          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-2">
              <Shield size={16} className="text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
              <span className="text-xs uppercase font-bold tracking-[0.2em] text-amber-400">
                Espaços de Equipamento
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-white/50 mt-0.5 font-mono">
              <span>{EQUIPMENT_SLOTS.filter(s => equippedBySlot.has(s.id)).length} / {EQUIPMENT_SLOTS.length} equipados</span>
              <span className="text-white/20">·</span>
              <span>Carga: <strong className="text-amber-300 font-semibold">{formatWeight(equippedWeightG)}</strong></span>
            </div>
          </div>
        </div>

        {/* DOIS PILARES DE SLOTS DE EQUIPAMENTO */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 relative z-10">
          <div className="flex flex-col gap-2.5">
            {pillar1Slots.map(renderSlotCard)}
          </div>
          <div className="flex flex-col gap-2.5">
            {pillar2Slots.map(renderSlotCard)}
          </div>
        </div>

        {/* 4 ESPAÇOS MISC */}
        <div className="pt-4 border-t border-white/10 relative z-10 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase font-bold tracking-wider text-sky-300/90 flex items-center gap-1.5">
              <Wrench size={13} className="text-sky-400" />
              <span>Espaços Misc</span>
            </span>
            <span className="text-[10px] font-mono text-white/40">
              {etcQuickSlots.filter(s => equippedBySlot.has(s.id)).length} / 4 em uso
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            {etcQuickSlots.map(renderSlotCard)}
          </div>
        </div>
      </div>
 );
}
