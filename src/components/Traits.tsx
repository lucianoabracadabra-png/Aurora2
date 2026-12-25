import React, { useState } from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Trait } from '../types';
import { Plus, X, Sparkles, AlertTriangle, ShieldCheck, Trash2, Edit3, Check } from 'lucide-react';
import { ConfirmModal } from './ui/ConfirmModal';
import { NumericInput } from './ui/NumericInput';
import { AutoGrowTextarea } from './ui/AutoGrowTextarea';

export type TraitPresentation = {
  onOpen?: (trait: Trait | null) => void;
  editor?: (context: {id?: string; type: Trait['type']; setTitle: (value: string) => void; setDescription: (value: string) => void}) => React.ReactNode;
  details?: (trait: Trait) => React.ReactNode;
  status?: (trait: Trait) => string | undefined;
  valid?: (name: string, description: string, id?: string) => boolean;
};

type Props = {
  data: Trait[];
  add: (trait: Omit<Trait, 'id'>) => void;
  update?: (trait: Trait) => void;
  remove: (id: string) => void;
  readonly?: boolean;
  headquarters?: TraitPresentation;
};

export const Traits: React.FC<Props> = ({ data, add, update, remove, readonly = false, headquarters }) => {
  const advantage = headquarters ? "Qualidade" : "Vantagem";
  const disadvantage = headquarters ? "Defeito" : "Desvantagem";
  const showPoints = !headquarters;
  // Modal de Detalhes / Edição de Traço
  const [selectedTrait, setSelectedTrait] = useState<Trait | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingValue, setEditingValue] = useState<number>(1);
  const [editingDesc, setEditingDesc] = useState('');
  const [editingType, setEditingType] = useState<'advantage' | 'disadvantage'>('advantage');

  // Modal de Criação de Novo Traço
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newValue, setNewValue] = useState<number>(1);
  const [newDesc, setNewDesc] = useState('');
  const [newType, setNewType] = useState<'advantage' | 'disadvantage'>('advantage');
  const [confirmDeleteTrait, setConfirmDeleteTrait] = useState<Trait | null>(null);

  const advantages = data.filter(t => t.type === 'advantage');
  const disadvantages = data.filter(t => t.type === 'disadvantage');

  const totalAdvantagePoints = advantages.reduce((acc, t) => acc + (Number(t.value) || 0), 0);
  const totalDisadvantagePoints = disadvantages.reduce((acc, t) => acc + (Number(t.value) || 0), 0);
  const pointsBalance = totalAdvantagePoints - totalDisadvantagePoints;

  const handleOpenDetailModal = (trait: Trait) => {
    headquarters?.onOpen?.(trait);
    setSelectedTrait(trait);
    setEditingTitle(trait.name);
    setEditingValue(trait.value);
    setEditingDesc(trait.description || '');
    setEditingType(trait.type);
  };

  const handleCloseDetailModal = () => {
    setSelectedTrait(null);
  };

  const handleSaveTraitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrait || !editingTitle.trim() || headquarters?.valid?.(editingTitle, editingDesc, selectedTrait.id) === false) return;

    if (update) {
      update({
        ...selectedTrait,
        name: editingTitle.trim(),
        value: Number(editingValue) || 1,
        description: editingDesc.trim(),
        type: editingType
      });
    }
    handleCloseDetailModal();
  };

  const handleDeleteFromModal = () => {
    if (!selectedTrait) return;
    setConfirmDeleteTrait(selectedTrait);
  };

  const handleCreateNewTrait = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || headquarters?.valid?.(newTitle, newDesc) === false) return;

    add({
      name: newTitle.trim(),
      type: newType,
      value: Math.max(1, Number(newValue) || 1),
      description: newDesc.trim()
    });

    setNewTitle('');
    setNewValue(1);
    setNewDesc('');
    setIsCreating(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4 min-w-0">
        {/* Coluna de Vantagens */}
        <div className="flex flex-col gap-2.5 min-w-0">
          <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2">
            <h3 className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest drop-shadow-[0_0_8px_currentColor]">
              {headquarters ? "Qualidades" : "Vantagens"}
            </h3>
            {showPoints && <span className="text-[9px] font-mono text-emerald-300 font-bold bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-500/30 shadow-[0_0_8px_rgba(52,211,153,0.2)]">
              +{totalAdvantagePoints} pts
            </span>}
          </div>

          <div className="flex flex-col gap-2">
            {advantages.map((trait) => (
              <div
                key={trait.id}
                onClick={() => handleOpenDetailModal(trait)}
                className={`group flex items-center justify-between p-2.5 sm:p-3 rounded-2xl bg-white/[0.015] border border-emerald-500/20 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all duration-200 cursor-pointer shadow-sm active:scale-[0.98] select-none ${headquarters?.status?.(trait) ? 'opacity-60' : ''}`}
                role="button"
                tabIndex={0}
                onKeyDown={e => {if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); handleOpenDetailModal(trait); }}}
                title="Clique para ver os detalhes completos"
              >
                <div className="flex flex-col min-w-0 pr-2">
                  <span className="font-semibold tracking-wide text-xs text-emerald-300 group-hover:text-emerald-200 transition-colors" style={{overflowWrap: headquarters ? "anywhere" : undefined, whiteSpace: headquarters ? "normal" : "nowrap", overflow: "hidden", textOverflow: "ellipsis"}}>
                    {trait.name}
                  </span>
                  {headquarters?.status?.(trait) && <span className="text-[10px] text-amber-300/80">{headquarters.status(trait)}</span>}
                  {trait.description && (
                    <span className="text-[10px] text-white/40 truncate font-light mt-0.5">
                      {trait.description}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {showPoints && <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-950/60 px-2 py-0.5 rounded-lg border border-emerald-500/30">
                    +{trait.value}
                  </span>}
                  {!readonly && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteTrait(trait);
                      }}
                      className="text-white/20 hover:text-rose-400 transition-colors p-1 rounded hover:bg-white/5 cursor-pointer"
                      title="Excluir"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              </div>
            ))}

            {advantages.length === 0 && (
              <p className="text-center text-[10px] uppercase tracking-widest text-white/20 py-4 bg-white/[0.01] rounded-2xl border border-white/5">
                Nenhuma
              </p>
            )}
          </div>
        </div>

        {/* Coluna de Desvantagens */}
        <div className="flex flex-col gap-2.5 min-w-0">
          <div className="flex items-center justify-between border-b border-rose-500/20 pb-2">
            <h3 className="text-[10px] text-rose-400 font-bold uppercase tracking-widest drop-shadow-[0_0_8px_currentColor]">
              {headquarters ? "Defeitos" : "Desvantagens"}
            </h3>
            {showPoints && <span className="text-[9px] font-mono text-rose-300 font-bold bg-rose-500/15 px-2 py-0.5 rounded-full border border-rose-500/30 shadow-[0_0_8px_rgba(244,63,94,0.2)]">
              -{totalDisadvantagePoints} pts
            </span>}
          </div>

          <div className="flex flex-col gap-2">
            {disadvantages.map((trait) => (
              <div
                key={trait.id}
                onClick={() => handleOpenDetailModal(trait)}
                className={`group flex items-center justify-between p-2.5 sm:p-3 rounded-2xl bg-white/[0.015] border border-rose-500/20 hover:border-rose-500/50 hover:bg-rose-500/5 transition-all duration-200 cursor-pointer shadow-sm active:scale-[0.98] select-none ${headquarters?.status?.(trait) ? 'opacity-60' : ''}`}
                role="button"
                tabIndex={0}
                onKeyDown={e => {if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); handleOpenDetailModal(trait); }}}
                title="Clique para ver os detalhes completos"
              >
                <div className="flex flex-col min-w-0 pr-2">
                  <span className="font-semibold tracking-wide text-xs text-rose-300 group-hover:text-rose-200 transition-colors" style={{overflowWrap: headquarters ? "anywhere" : undefined, whiteSpace: headquarters ? "normal" : "nowrap", overflow: "hidden", textOverflow: "ellipsis"}}>
                    {trait.name}
                  </span>
                  {headquarters?.status?.(trait) && <span className="text-[10px] text-amber-300/80">{headquarters.status(trait)}</span>}
                  {trait.description && (
                    <span className="text-[10px] text-white/40 truncate font-light mt-0.5">
                      {trait.description}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {showPoints && <span className="text-xs font-mono font-bold text-rose-300 bg-rose-950/60 px-2 py-0.5 rounded-lg border border-rose-500/30">
                    -{trait.value}
                  </span>}
                  {!readonly && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteTrait(trait);
                      }}
                      className="text-white/20 hover:text-rose-400 transition-colors p-1 rounded hover:bg-white/5 cursor-pointer"
                      title="Excluir"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              </div>
            ))}

            {disadvantages.length === 0 && (
              <p className="text-center text-[10px] uppercase tracking-widest text-white/20 py-4 bg-white/[0.01] rounded-2xl border border-white/5">
                Nenhuma
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Botão para Criar Novo Traço */}
      {!readonly && (
        <button
          type="button"
          onClick={() => {
            headquarters?.onOpen?.(null);
            setNewTitle('');
            setNewValue(1);
            setNewDesc('');
            setNewType('advantage');
            setIsCreating(true);
          }}
          className="w-full flex items-center justify-center gap-2 bg-white/[0.02] border border-white/10 border-dashed rounded-2xl py-3.5 text-violet-400/60 hover:text-violet-300 hover:border-violet-400/50 hover:bg-violet-500/5 transition-all duration-300 text-xs uppercase font-bold tracking-widest cursor-pointer shadow-sm"
        >
          <Plus size={15} />
          <span>{headquarters ? "Nova qualidade ou defeito" : "Novo Traço (Vantagem ou Desvantagem)"}</span>
        </button>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: DETALHES / VISUALIZAÇÃO / EDIÇÃO DO TRAÇO SELECIONADO            */}
      {/* ========================================================================= */}
      <Modal
        isOpen={Boolean(selectedTrait)}
        onClose={handleCloseDetailModal}
        title="Detalhes do Traço"
        subtitle={editingType === 'advantage' ? advantage : disadvantage}
        icon={editingType === 'advantage' ? <Sparkles size={18} /> : <AlertTriangle size={18} />}
        theme={editingType === 'advantage' ? 'emerald' : 'rose'}
        maxWidth="lg"
      >
            {/* Corpo do Modal: Título, Valor e Caixa de Detalhes */}
            {!readonly ? (
              /* MODO EDIÇÃO */
              <form onSubmit={handleSaveTraitEdit} className="flex flex-col gap-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingType('advantage')}
                    aria-pressed={editingType === 'advantage'}
                    className={`cosmic-dialog-choice flex-1 py-2 border cursor-pointer ${
                      editingType === 'advantage'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-[0_0_10px_rgba(52,211,153,0.3)]'
                        : 'bg-white/5 text-white/40 border-white/10'
                    }`}
                  >
                    {advantage}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingType('disadvantage')}
                    aria-pressed={editingType === 'disadvantage'}
                    className={`cosmic-dialog-choice flex-1 py-2 border cursor-pointer ${
                      editingType === 'disadvantage'
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-[0_0_10px_rgba(244,63,94,0.3)]'
                        : 'bg-white/5 text-white/40 border-white/10'
                    }`}
                  >
                    {disadvantage}
                  </button>
                </div>

                {headquarters?.editor?.({id: selectedTrait?.id, type: editingType, setTitle: setEditingTitle, setDescription: setEditingDesc})}
                <div className={showPoints ? "grid grid-cols-3 gap-3" : "grid grid-cols-1 gap-3"}>
                  <div className={(showPoints ? "col-span-2 " : "") + "flex flex-col gap-1"}>
                    <label className="cosmic-dialog-label uppercase tracking-wider">
                      {headquarters ? "Título *" : "Título do Traço *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      placeholder="Vazio"
                      className="cosmic-dialog-field bg-black/50 border border-white/10 p-2.5 text-slate-100 text-xs focus:outline-none focus:border-violet-500/60"
                    />
                  </div>

                  {showPoints && <div className="flex flex-col gap-1">
                    <label className="cosmic-dialog-label uppercase tracking-wider">
                      Valor (Pontos)
                    </label>
                    <NumericInput
                      min={1}
                      fallbackValue={1}
                      value={editingValue}
                      onChange={(val) => setEditingValue(Math.max(1, val))}
                      className="cosmic-dialog-field bg-black/50 border border-white/10 p-2.5 text-center font-mono font-bold text-xs text-amber-300 focus:outline-none focus:border-violet-500/60"
                    />
                  </div>}
                </div>

                <div className="flex flex-col gap-1">
                  <label className="cosmic-dialog-label uppercase tracking-wider">
                    Caixa de Detalhes / Regras / Descrição
                  </label>
                  <AutoGrowTextarea
                    minRows={4}
                    value={editingDesc}
                    onChange={(e) => setEditingDesc(e.target.value)}
                    placeholder="Vazio"
                    className="cosmic-dialog-field bg-black/50 border border-white/10 p-3 text-slate-200 text-xs focus:outline-none focus:border-violet-500/60 leading-relaxed"
                  />
                </div>

                <div className="cosmic-dialog-actions cosmic-divider justify-between pt-3 border-t">
                  <Button
                    type="button"
                    onClick={handleDeleteFromModal}
                    theme="rose" variant="secondary" size="sm" icon={<Trash2 size={13} />}
                  >
                    Excluir
                  </Button>

                  <div className="cosmic-dialog-actions">
                    <Button
                      type="button"
                      onClick={handleCloseDetailModal}
                      variant="ghost" size="sm"
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="submit"
                      disabled={headquarters?.valid?.(editingTitle, editingDesc, selectedTrait?.id) === false}
                      size="sm"
                    >
                      Salvar Alterações
                    </Button>
                  </div>
                </div>
              </form>
            ) : (
              /* MODO LEITURA (GAME MODE) */
              <div className="flex flex-col gap-4">
                <div className="cosmic-section-c border p-4 flex items-center justify-between shadow-inner">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-white/40">Título:</span>
                    <h3 className={`text-base font-bold mt-0.5 ${
                      editingType === 'advantage' ? 'text-emerald-300 drop-shadow-[0_0_8px_rgba(52,211,153,0.4)]' : 'text-rose-300 drop-shadow-[0_0_8px_rgba(244,63,94,0.4)]'
                    }`}>
                      {editingTitle}
                    </h3>
                  </div>

                  {showPoints && <div className="flex flex-col items-end">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-white/40">Valor:</span>
                    <span className={`text-sm font-mono font-bold px-2.5 py-0.5 rounded-lg border mt-0.5 ${
                      editingType === 'advantage'
                        ? 'text-emerald-300 bg-emerald-950/60 border-emerald-500/30'
                        : 'text-rose-300 bg-rose-950/60 border-rose-500/30'
                    }`}>
                      {editingType === 'advantage' ? `+${editingValue}` : `-${editingValue}`}
                    </span>
                  </div>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] uppercase font-bold text-white/50 tracking-wider">
                    Caixa de Detalhes:
                  </span>
                  <div className="cosmic-section-c border p-4 text-xs text-slate-200 leading-relaxed font-light whitespace-pre-wrap min-h-[90px] shadow-inner">
                    {editingDesc ? editingDesc : <span className="text-white/30 italic">{headquarters ? "Sem descrição adicional registrada." : "Sem descrição adicional registrada para este traço."}</span>}
                  </div>
                </div>

                {selectedTrait && headquarters?.details?.(selectedTrait)}
                <div className="cosmic-dialog-actions cosmic-divider justify-end pt-2 border-t">
                  <Button
                    type="button"
                    onClick={handleCloseDetailModal}
                    variant="secondary" size="sm"
                  >
                    Fechar
                  </Button>
                </div>
              </div>
            )}
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL 2: CRIAR NOVO TRAÇO (VANTAGEM OU DESVANTAGEM)                       */}
      {/* ========================================================================= */}
      <Modal
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
        title={headquarters ? "Adicionar qualidade ou defeito" : "Adicionar Vantagem ou Desvantagem"}
        subtitle="Novo Registro"
        icon={<Plus size={18} />}
        theme="violet"
        maxWidth="lg"
      >
            <form onSubmit={handleCreateNewTrait} className="flex flex-col gap-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setNewType('advantage')}
                    aria-pressed={newType === 'advantage'}
                  className={`cosmic-dialog-choice flex-1 py-2 border cursor-pointer ${
                    newType === 'advantage'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-[0_0_10px_rgba(52,211,153,0.3)]'
                      : 'bg-white/5 text-white/40 border-white/10'
                  }`}
                >
                  {advantage}
                </button>
                <button
                  type="button"
                  onClick={() => setNewType('disadvantage')}
                    aria-pressed={newType === 'disadvantage'}
                  className={`cosmic-dialog-choice flex-1 py-2 border cursor-pointer ${
                    newType === 'disadvantage'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-[0_0_10px_rgba(244,63,94,0.3)]'
                      : 'bg-white/5 text-white/40 border-white/10'
                  }`}
                >
                  {disadvantage}
                </button>
              </div>

              {headquarters?.editor?.({type: newType, setTitle: setNewTitle, setDescription: setNewDesc})}
              <div className={showPoints ? "grid grid-cols-3 gap-3" : "grid grid-cols-1 gap-3"}>
                <div className={(showPoints ? "col-span-2 " : "") + "flex flex-col gap-1"}>
                  <label className="cosmic-dialog-label uppercase tracking-wider">
                    {headquarters ? "Título *" : "Título do Traço *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Vazio"
                    className="cosmic-dialog-field bg-black/50 border border-white/10 p-2.5 text-slate-100 text-xs focus:outline-none focus:border-violet-500/60"
                  />
                </div>

                {showPoints && <div className="flex flex-col gap-1">
                  <label className="cosmic-dialog-label uppercase tracking-wider">
                    Valor (Pontos)
                  </label>
                  <NumericInput
                    min={1}
                    fallbackValue={1}
                    value={newValue}
                    onChange={(val) => setNewValue(Math.max(1, val))}
                    className="cosmic-dialog-field bg-black/50 border border-white/10 p-2.5 text-center font-mono font-bold text-xs text-amber-300 focus:outline-none focus:border-violet-500/60"
                  />
                </div>}
              </div>

              <div className="flex flex-col gap-1">
                <label className="cosmic-dialog-label uppercase tracking-wider">
                  Caixa de Detalhes / Regras / Descrição
                </label>
                <AutoGrowTextarea
                  minRows={4}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Vazio"
                  className="cosmic-dialog-field bg-black/50 border border-white/10 p-3 text-slate-200 text-xs focus:outline-none focus:border-violet-500/60 leading-relaxed"
                />
              </div>

              <div className="cosmic-dialog-actions cosmic-divider justify-end pt-3 border-t">
                <Button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  variant="ghost" size="sm"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={headquarters?.valid?.(newTitle, newDesc) === false}
                  size="sm"
                >
                  {headquarters ? (newType === 'advantage' ? 'Adicionar Qualidade' : 'Adicionar Defeito') : 'Criar Traço'}
                </Button>
              </div>
            </form>
      </Modal>

      <ConfirmModal
        isOpen={!!confirmDeleteTrait}
        onClose={() => setConfirmDeleteTrait(null)}
        onConfirm={() => {
          if (!confirmDeleteTrait) return;
          remove(confirmDeleteTrait.id);
          if (selectedTrait?.id === confirmDeleteTrait.id) {
            handleCloseDetailModal();
          }
          setConfirmDeleteTrait(null);
        }}
        title={'Excluir ' + (confirmDeleteTrait?.type === 'disadvantage' ? disadvantage : advantage)}
        itemName={confirmDeleteTrait?.name}
        message="Tem certeza que deseja excluir este traço da ficha? Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
      />
    </div>
  );
};

