import React from 'react';
import { ArrowUp } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import type { LevelUpCandidate } from '../utils/expCalculations';
import { summarizeLevelUp } from '../utils/levelUpDraft';

interface Props {
  isOpen: boolean;
  selections: LevelUpCandidate[];
  remainingExp: number;
  cost: number;
  valid: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function LevelUpConfirmModal({ isOpen, selections, remainingExp, cost, valid, onClose, onConfirm }: Props) {
  const groups = summarizeLevelUp(selections);
  return <Modal isOpen={isOpen} onClose={onClose} title="Confirmar Level Up" icon={<ArrowUp size={18}/>} theme="amber" maxWidth="lg"
    footer={<div className="grid grid-cols-2 gap-2 w-full">
      <Button variant="ghost" size="sm" theme="amber" onClick={onClose}>Voltar</Button>
      <Button size="sm" theme="amber" icon={<ArrowUp size={16}/>} disabled={!valid || !selections.length || cost > remainingExp} onClick={onConfirm}>Confirmar</Button>
    </div>}>
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-2 text-center">
        {[['Saldo atual',remainingExp,'text-white'],['Custo',cost,'text-amber-300'],['Saldo final',remainingExp-cost,'text-emerald-300']].map(([label,n,color]) =>
          <div key={label} className="min-w-0 rounded-xl border border-white/10 bg-black/25 p-2.5"><span className="text-[11px] text-white/60 block">{label}</span><strong className={`font-mono text-sm break-words ${color}`}>{n} EXP</strong></div>)}
      </div>
      {!valid && <p role="alert" className="text-sm text-rose-300">A ficha ou o custo mudou. Volte, desfaça a seleção e revise os pontos.</p>}
      <div className="rounded-2xl border border-white/10 bg-black/25 overflow-hidden divide-y divide-white/10">
        {groups.map((item,index) => <div key={index} className="flex items-center justify-between gap-2 p-3 text-sm">
          <div className="min-w-0"><span className="block font-semibold break-words">{item.label}</span><span className="text-xs font-mono text-white/55">{item.currentLevel} → {item.nextLevel} · {item.focus}</span></div>
          <span className="font-mono text-amber-300 text-xs shrink-0">{item.cost} EXP</span>
        </div>)}
      </div>
      <p className="text-xs text-white/55">{selections.length} ponto(s) selecionado(s). A ficha só será atualizada ao confirmar.</p>
    </div>
  </Modal>;
}
