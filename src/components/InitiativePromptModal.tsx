import React, { useEffect, useState } from 'react';
import { Dices, CheckCircle2, ShieldAlert } from 'lucide-react';
import { InitiativePrompt } from '../types';
import { CombatVelocityProfile } from '../utils/combatTrackerHelpers';
import { InitiativeRollResult, rollInitiativeCheck } from '../utils/diceEngine';
import { Modal } from './ui/Modal';

interface InitiativePromptModalProps {
  isOpen: boolean;
  prompt: InitiativePrompt | null;
  characterName: string;
  combatProfile: CombatVelocityProfile;
  onSubmitRoll: (result: InitiativeRollResult) => void;
  onDismiss: () => void;
}

export const InitiativePromptModal: React.FC<InitiativePromptModalProps> = ({
  isOpen,
  prompt,
  characterName,
  combatProfile,
  onSubmitRoll,
  onDismiss,
}) => {
  const [rollResult, setRollResult] = useState<InitiativeRollResult | null>(null);

  useEffect(() => {
    setRollResult(null);
  }, [prompt?.requestId]);

  if (!isOpen || !prompt) return null;

  const handleRollOnce = () => {
    if (rollResult) return;
    const result = rollInitiativeCheck({
      agility: combatProfile.agility,
      expression: combatProfile.expression,
      reasoning: combatProfile.reasoning,
      alertness: combatProfile.alertness,
    });
    setRollResult(result);
    onSubmitRoll(result);
  };

  const rolledValues = rollResult
    ? [
        ...rollResult.baseDice.filter((d) => !d.discarded).map((d) => d.val),
        ...rollResult.explosionRolls,
      ]
    : [];

  return (
    <Modal
      isOpen={Boolean(isOpen && prompt)}
      onClose={onDismiss}
      theme="cyan"
      maxWidth="md"
      placement="center"
      title="Chamada de Iniciativa"
      subtitle={`Solicitada por ${prompt.requestedBy} · ${characterName}`}
      icon={<ShieldAlert size={18} />}
    >
      <div className="flex flex-col gap-4">
        {prompt.note && (
          <div className="px-3.5 py-2.5 rounded-2xl bg-white/[0.03] border border-white/10 text-xs text-slate-200 leading-relaxed">
            {prompt.note}
          </div>
        )}

        {/* Formula Summary */}
        <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-black/45 border border-white/10 text-center">
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] text-white/45 uppercase tracking-wider">Velocidade</span>
            <span className="font-mono tabular-nums font-bold text-sm text-cyan-300">
              {combatProfile.velocidade}
            </span>
          </div>
          <div className="flex flex-col gap-0.5 border-l border-white/10">
            <span className="text-[10px] text-white/45 uppercase tracking-wider">Base (Integral)</span>
            <span className="font-mono tabular-nums font-bold text-sm text-amber-300">
              {combatProfile.baseInitiative}
            </span>
          </div>
          <div className="flex flex-col gap-0.5 border-l border-white/10">
            <span className="text-[10px] text-white/45 uppercase tracking-wider">Prontidão</span>
            <span className="font-mono tabular-nums font-bold text-sm text-white">
              {combatProfile.alertness}d10
            </span>
          </div>
        </div>

        {rollResult ? (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/35 flex flex-col gap-2.5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 size={15} />
                Iniciativa Registrada
              </span>
              <span className="font-mono tabular-nums font-black text-2xl text-cyan-300">
                {rollResult.totalInitiative}
              </span>
            </div>
            <div className="text-xs text-white/75 font-mono tabular-nums">
              Base {rollResult.baseInit} + 2 × {rollResult.netSuccesses} sucessos líquidos
              {rolledValues.length > 0 && ` · Dados [${rolledValues.join(', ')}]`}
            </div>
            <button
              type="button"
              onClick={onDismiss}
              className="w-full min-h-[48px] mt-1 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm transition-colors cursor-pointer"
            >
              Concluir
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleRollOnce}
              className="w-full min-h-[48px] px-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-amber-400 hover:from-cyan-400 hover:to-amber-300 text-black font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(34,211,238,0.28)] transition-all active:scale-[0.99] cursor-pointer"
            >
              <Dices size={18} />
              <span>Rolar Iniciativa (Única Vez)</span>
            </button>
            <p className="text-[11px] text-center text-white/45">
              Rolagem única por chamada — o resultado entra direto na fila do combate.
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
};
