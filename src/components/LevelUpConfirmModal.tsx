import React from 'react';
import { ArrowUp, Compass, Flame, Sparkles, Target } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import type { LevelUpCandidate, LevelUpTargetKind } from '../utils/expCalculations';
import type { FocusLevel } from '../types';

export interface LevelUpConfirmModalProps {
  candidate: LevelUpCandidate | null;
  remainingExp: number;
  onClose: () => void;
  onConfirm: (candidate: LevelUpCandidate) => void;
}

const KIND_LABELS: Record<LevelUpTargetKind, string> = {
  attribute: 'Atributo',
  skill: 'Perícia',
  customSkill: 'Perícia Personalizada',
  domain: 'Domínio Elemental',
  personality: 'Personalidade',
  spiritus: 'Spiritus',
};

function renderFocusPill(focus: FocusLevel) {
  if (focus === 'FE') {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300">
        <Flame size={10} className="text-amber-400" />
        <span>FE</span>
      </span>
    );
  }
  if (focus === 'F1') {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300">
        <Target size={10} className="text-emerald-400" />
        <span>F1</span>
      </span>
    );
  }
  if (focus === 'F2') {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-300">
        <Compass size={10} className="text-cyan-400" />
        <span>F2</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white/10 border border-white/20 text-white/75">
      SF
    </span>
  );
}

export const LevelUpConfirmModal: React.FC<LevelUpConfirmModalProps> = ({
  candidate,
  remainingExp,
  onClose,
  onConfirm,
}) => {
  if (!candidate) return null;

  const afterRemaining = remainingExp - candidate.cost;
  const canConfirm = candidate.canAfford && remainingExp >= candidate.cost;

  return (
    <Modal
      isOpen={Boolean(candidate)}
      onClose={onClose}
      title="Confirmar Evolução"
      subtitle={`${KIND_LABELS[candidate.kind]} • Evolução via Modo Level Up`}
      icon={<ArrowUp size={18} className="stroke-[2.5]" />}
      theme="amber"
      maxWidth="sm"
      footer={
        <>
          <Button variant="ghost" theme="amber" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            theme="amber"
            size="sm"
            icon={<ArrowUp size={14} className="stroke-[2.5]" />}
            disabled={!canConfirm}
            onClick={() => onConfirm(candidate)}
          >
            Evoluir (+1)
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3.5">
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/35 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] uppercase font-bold tracking-wider text-amber-300/80 block">
              {KIND_LABELS[candidate.kind]}
            </span>
            <h4 className="text-base font-extrabold text-white truncate">
              {candidate.label}
            </h4>
            {candidate.focusNote && (
              <span className="text-[10px] text-white/55">{candidate.focusNote}</span>
            )}
          </div>
          <div className="shrink-0">{renderFocusPill(candidate.focus)}</div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-2xl bg-black/50 border border-white/10 flex flex-col gap-1 items-center text-center">
            <span className="text-[10px] uppercase font-bold text-white/50 tracking-wider">
              Nível
            </span>
            <div className="flex items-center gap-1.5 font-mono text-base font-extrabold">
              <span className="text-white/60">{candidate.currentLevel}</span>
              <span className="text-white/30">➔</span>
              <span className="text-amber-300 flex items-center gap-0.5">
                {candidate.nextLevel}
                <ArrowUp size={13} className="stroke-[3] text-amber-400" />
              </span>
            </div>
            <span className="text-[10px] text-white/40 font-mono">
              Máx {candidate.maxLevel}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-black/50 border border-white/10 flex flex-col gap-1 items-center text-center">
            <span className="text-[10px] uppercase font-bold text-white/50 tracking-wider">
              Custo
            </span>
            <span className="font-mono text-base font-extrabold text-amber-300">
              {candidate.cost} EXP
            </span>
            <span className="text-[10px] text-white/40 flex items-center gap-1">
              <Sparkles size={10} className="text-amber-400" />
              <span>Tabela {candidate.focus}</span>
            </span>
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-black/50 border border-white/10 flex items-center justify-between gap-2 text-xs">
          <span className="text-white/60 font-semibold">Saldo Restante</span>
          <div className="font-mono font-extrabold flex items-center gap-1.5">
            <span className={remainingExp < 0 ? 'text-rose-400' : 'text-white/70'}>
              {remainingExp >= 0 ? `+${remainingExp}` : remainingExp}
            </span>
            <span className="text-white/30">➔</span>
            <span className={afterRemaining < 0 ? 'text-rose-400' : 'text-emerald-400'}>
              {afterRemaining >= 0 ? `+${afterRemaining}` : afterRemaining} EXP
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
};
