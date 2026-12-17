import React from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { X, ArrowUpRight, ArrowDownRight, Wand2, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';
import { GmModifier } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  targetName: string;
  targetType?: string;
  modifier?: GmModifier;
  onOpenGmEditor?: () => void;
  isGmView?: boolean;
}

export const ModifierDetailsModal: React.FC<Props> = ({
  isOpen,
  onClose,
  targetName,
  targetType,
  modifier,
  onOpenGmEditor,
  isGmView = false,
}) => {
  if (!isOpen || typeof document === 'undefined') return null;

  const bonus = modifier?.bonus ?? 0;
  const condition = modifier?.condition ?? 'normal';
  const conditionReason = modifier?.conditionReason || modifier?.reason || '';
  const reasons = modifier?.reasons || [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      theme={condition === 'vantagem' ? 'emerald' : condition === 'desvantagem' ? 'rose' : 'amber'}
      maxWidth="md"
      title={<>{targetName}{targetType && <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-white/60 font-mono">{targetType}</span>}</>}
      subtitle="Efeitos e Modificadores do Mestre"
      icon={condition === 'vantagem' ? <ArrowUpRight size={18} /> : condition === 'desvantagem' ? <ArrowDownRight size={18} /> : <Sparkles size={18} />}
      footer={
        <>
          {isGmView && onOpenGmEditor ? (
            <Button
              type="button"
              onClick={() => {
                onClose();
                onOpenGmEditor();
              }}
              theme="amber" variant="secondary" size="sm" icon={<Wand2 size={13} />}
            >
              Editar como Mestre
            </Button>
          ) : (
            <div />
          )}

          <Button
            type="button"
            onClick={onClose}
            variant="secondary" size="sm"
          >
            Fechar
          </Button>
        </>
      }
    >
                {/* Body */}
        <div className="flex flex-col gap-4">
          {/* Condição de Teste (Vantagem ou Desvantagem) */}
          {condition !== 'normal' ? (
            <div className={`p-3.5 rounded-2xl border flex flex-col gap-2 ${
              condition === 'vantagem'
                ? 'bg-emerald-950/20 border-emerald-400/50 text-emerald-200 shadow-[0_0_15px_rgba(52,211,153,0.15)]'
                : 'bg-rose-950/20 border-rose-400/50 text-rose-200 shadow-[0_0_15px_rgba(244,63,94,0.15)]'
            }`}>
              <div className="flex items-center justify-between">
                <span className="font-bold uppercase tracking-wider text-xs flex items-center gap-1.5">
                  {condition === 'vantagem' ? (
                    <>
                      <ArrowUpRight size={14} className="stroke-[3] text-emerald-400" />
                      <span>Vantagem Ativa</span>
                    </>
                  ) : (
                    <>
                      <ArrowDownRight size={14} className="stroke-[3] text-rose-400" />
                      <span>Desvantagem Ativa</span>
                    </>
                  )}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/40 border border-white/10">
                  {condition === 'vantagem' ? 'Rola 2 dados e pega o Maior' : 'Rola 2 dados e pega o Menor'}
                </span>
              </div>

              {conditionReason ? (
                <div className="bg-black/40 rounded-xl p-2.5 border border-white/10 text-xs">
                  <span className="text-[10px] uppercase font-mono text-white/40 block mb-0.5">Motivo declarado:</span>
                  <p className="text-slate-200 font-medium leading-relaxed">{conditionReason}</p>
                </div>
              ) : (
                <p className="text-[11px] text-white/50 italic">Nenhum motivo específico registrado pelo Mestre.</p>
              )}
            </div>
          ) : (
            <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-3 flex items-center justify-between text-white/60">
              <span>Condição de Rolagem:</span>
              <span className="font-mono font-bold text-white/80">Normal (1 Dado)</span>
            </div>
          )}

          {/* Bônus Fixo */}
          <div className="flex flex-col gap-2.5 bg-black/40 border border-white/10 rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-white/70">
                Bônus Base no Teste
              </span>
              <span className={`text-base font-mono font-bold px-2.5 py-0.5 rounded-lg border ${
                bonus === 0
                  ? 'bg-white/5 border-white/10 text-white/50'
                  : bonus > 0
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : 'bg-rose-500/20 border-rose-400 text-rose-300'
              }`}>
                {bonus > 0 ? `+${bonus}` : bonus}
              </span>
            </div>

            {bonus !== 0 && (
              <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
                <span className="text-[10px] uppercase font-bold text-white/50 tracking-wider">
                  Detalhamento dos Pontos:
                </span>

                <div className="flex flex-col gap-1.5">
                  {reasons.length > 0 ? (
                    reasons.map((reason, idx) => {
                      const stepNumber = bonus > 0 ? `+${idx + 1}` : `-${idx + 1}`;
                      return (
                        <div key={idx} className="flex items-center gap-2 bg-black/50 border border-white/10 rounded-xl p-2">
                          <span className={`px-2 py-0.5 rounded-lg font-mono font-bold text-xs shrink-0 border ${
                            bonus > 0
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                              : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                          }`}>
                            {stepNumber}
                          </span>
                          <span className="text-slate-200 text-xs truncate">
                            {reason.trim() || <span className="text-white/30 italic">Sem declaração</span>}
                          </span>
                        </div>
                      );
                    })
                  ) : modifier?.reason ? (
                    <div className="bg-black/50 border border-white/10 rounded-xl p-2 text-xs text-slate-200">
                      {modifier.reason}
                    </div>
                  ) : (
                    <span className="text-[11px] text-white/40 italic">Sem notas adicionais registradas.</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
    </Modal>
  );
};
