import React from 'react';
import {Lock} from 'lucide-react';
import type {BodyHealth, DamageType} from '../types';
import {Modal} from './ui/Modal';
import {HealthTracker} from './HealthTracker';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  targetName: string;
  targetColor: string;
  targetHealth: BodyHealth;
  canEditHealth?: boolean;
  isGmView?: boolean;
  onUpdate?: (part: keyof BodyHealth, index: number, value: DamageType) => void;
}

export function BodyHealthModal({isOpen,onClose,targetName,targetColor,targetHealth,
  canEditHealth=false,isGmView=false,onUpdate}:Props) {
  const badgeNode = isGmView && canEditHealth ? (
    <span className="text-[9px] uppercase font-bold text-amber-300 bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 rounded-lg">
      GM (Controle Total)
    </span>
  ) : canEditHealth ? (
    <span className="text-[9px] uppercase font-bold text-emerald-300 bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 rounded-lg">
      Sua Ficha
    </span>
  ) : (
    <span className="text-[9px] uppercase font-bold text-amber-300/90 bg-amber-500/10 border border-amber-400/30 px-2 py-0.5 rounded-lg flex items-center gap-1">
      <Lock size={9} />
      Somente Leitura
    </span>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      theme="rose"
      maxWidth="lg"
      placement="center"
      title={
        <span className="flex items-center gap-2 flex-wrap">
          <span>{targetName}</span>
          {badgeNode}
        </span>
      }
      subtitle="Painel de Pontos de Vida (HP Corporal)"
      icon={
        <span
          className="w-full h-full rounded-[10px] border border-white/25 flex items-center justify-center text-white text-xs font-bold"
          style={{ backgroundColor: targetColor }}
        >
          {targetName.slice(0, 1).toUpperCase()}
        </span>
      }
      footer={
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      }
    >
      {!canEditHealth && (
        <div className="mb-3 bg-amber-500/10 border border-amber-400/30 rounded-xl px-3.5 py-2.5 text-[11px] text-amber-200 flex items-center gap-2.5">
          <Lock size={15} className="text-amber-400 shrink-0" />
          <span>
            <strong>Proteção de Permissão:</strong> Apenas o Game Master ou o próprio jogador podem alterar o HP de <em>{targetName}</em>.
          </span>
        </div>
      )}

      <HealthTracker
        data={targetHealth}
        update={(part, index, value) => { if (canEditHealth) onUpdate?.(part,index,value); }}
        readonly={!canEditHealth}
        isGmView={isGmView && canEditHealth}
        isEditing={canEditHealth}
      />
    </Modal>
  );
}
