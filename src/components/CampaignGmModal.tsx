import {ProgressiveMedia} from './ui/ProgressiveMedia';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Orbit,
  Clock,
  Plus,
  Trash2,
  Award,
  History,
  Check,
  Users,
  UserPlus,
  UserMinus,
  RotateCcw,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Search,
  UserCog,
  Pencil,
  Crown,
} from 'lucide-react';
import {
  Campaign,
  CampaignCharacter,
  CampaignWorkspaceState,
} from '../types';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { getSheetLevelUpStatus } from '../utils/expCalculations';
import {
  cleanCharacterHandle,
  getCharacterCampaigns,
  getMainCampaign,
  getUnassignedCharacters,
} from '../utils/campaignWorkspace';

export type CampaignGmTab = 'campaigns' | 'distribute' | 'history';

const CAMPAIGN_COLORS = [
  { label: 'Violeta', value: '#a855f7' },
  { label: 'Ciano', value: '#06b6d4' },
  { label: 'Âmbar', value: '#f59e0b' },
  { label: 'Esmeralda', value: '#10b981' },
  { label: 'Rosa', value: '#ec4899' },
  { label: 'Índigo', value: '#6366f1' },
];

const EXP_PRESETS = [25, 50, 100, 150, 200, -50];

interface CampaignGmModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: CampaignGmTab;
  workspace: CampaignWorkspaceState;
  characters: CampaignCharacter[];
  onSaveWorkspace: (next: CampaignWorkspaceState) => Promise<void>;
  onDistributeExp: (params: {
    scope: 'campaign' | 'character' | 'session';
    campaignId?: string;
    campaignName?: string;
    targetUsernames: string[];
    bucket: 'campaign' | 'initial';
    mode: 'delta' | 'set';
    amount: number;
    reason: string;
  }) => Promise<void>;
  onRevertExpEntry: (entryId: string) => Promise<void>;
  onDeleteExpEntry: (entryId: string) => Promise<void>;
  onRequestRenameCharacter: (char: CampaignCharacter) => void;
}

export const CampaignGmModal: React.FC<CampaignGmModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'campaigns',
  workspace,
  characters,
  onSaveWorkspace,
  onDistributeExp,
  onRevertExpEntry,
  onDeleteExpEntry,
  onRequestRenameCharacter,
}) => {
  const [tab, setTab] = useState<CampaignGmTab>(initialTab);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>(
    () => getMainCampaign(workspace.campaigns)?.id || 'main'
  );

  // Create campaign state
  const [isCreatingCampaign, setIsCreatingCampaign] = useState(false);
  const [newCampName, setNewCampName] = useState('');
  const [newCampSubtitle, setNewCampSubtitle] = useState('');
  const [newCampColor, setNewCampColor] = useState('#06b6d4');

  // Edit campaign metadata state
  const [isEditingCampaign, setIsEditingCampaign] = useState(false);
  const [editCampName, setEditCampName] = useState('');
  const [editCampSubtitle, setEditCampSubtitle] = useState('');
  const [editCampColor, setEditCampColor] = useState('#a855f7');

  // EXP Distribution state
  const [expScope, setExpScope] = useState<'campaign' | 'session' | 'character'>('campaign');
  const [expSelectedSessions, setExpSelectedSessions] = useState<string[]>(['Sessão Atual']);
  const [expCampaignId, setExpCampaignId] = useState<string>(
    () => getMainCampaign(workspace.campaigns)?.id || 'main'
  );
  const [expSelectedUsers, setExpSelectedUsers] = useState<string[]>([]);
  const [expBucket, setExpBucket] = useState<'campaign' | 'initial'>('campaign');
  const [expMode, setExpMode] = useState<'delta' | 'set'>('delta');
  const [expAmount, setExpAmount] = useState<string>('100');
  const [expReason, setExpReason] = useState<string>('');

  // History filter
  const [historySearch, setHistorySearch] = useState('');

  // Shared status
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setError(null);
      setSuccessMsg(null);
      const mainId = getMainCampaign(workspace.campaigns)?.id || workspace.campaigns[0]?.id || 'main';
      if (!workspace.campaigns.some((c) => c.id === selectedCampaignId)) {
        setSelectedCampaignId(mainId);
      }
      if (!workspace.campaigns.some((c) => c.id === expCampaignId)) {
        setExpCampaignId(mainId);
      }
    } else {
      setIsCreatingCampaign(false);
      setIsEditingCampaign(false);
    }
  }, [isOpen, initialTab]);

  const activeCampaign = useMemo(
    () => workspace.campaigns.find((c) => c.id === selectedCampaignId) || workspace.campaigns[0],
    [workspace.campaigns, selectedCampaignId]
  );

  const unassignedChars = useMemo(
    () => getUnassignedCharacters(characters, workspace.campaigns),
    [characters, workspace.campaigns]
  );

  useEffect(() => {
    if (activeCampaign) {
      setEditCampName(activeCampaign.name);
      setEditCampSubtitle(activeCampaign.subtitle || '');
      setEditCampColor(activeCampaign.color || '#a855f7');
    }
  }, [activeCampaign?.id]);

  // Sync selected target users when switching to campaign mode
  const expCampaign = useMemo(
    () => workspace.campaigns.find((c) => c.id === expCampaignId),
    [workspace.campaigns, expCampaignId]
  );

  const effectiveExpTargets = useMemo(() => {
    if (expScope === 'campaign' || expScope === 'session') {
      const members = new Set((expCampaign?.characterUsernames || []).map(cleanCharacterHandle));
      return characters.filter((c) =>
        members.has(cleanCharacterHandle(c.username || c.id.replace(/^char-/, '')))
      );
    }
    const selectedSet = new Set(expSelectedUsers.map(cleanCharacterHandle));
    return characters.filter((c) =>
      selectedSet.has(cleanCharacterHandle(c.username || c.id.replace(/^char-/, '')))
    );
  }, [expScope, expCampaign, expSelectedUsers, expSelectedSessions, characters]);

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return workspace.expHistory || [];
    return (workspace.expHistory || []).filter((entry) => {
      if ((entry.reason || '').toLowerCase().includes(q)) return true;
      if ((entry.campaignName || '').toLowerCase().includes(q)) return true;
      return entry.targets.some(
        (t) =>
          t.name.toLowerCase().includes(q) || t.username.toLowerCase().includes(q)
      );
    });
  }, [workspace.expHistory, historySearch]);

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCampName.trim() || busy) return;
    setError(null);
    setSuccessMsg(null);
    const now = new Date().toISOString();
    const idBase = cleanCharacterHandle(newCampName) || `camp_${Date.now()}`;
    const uniqueId = workspace.campaigns.some((c) => c.id === idBase)
      ? `${idBase}_${Date.now().toString(36).slice(-4)}`
      : idBase;

    const newCampaign: Campaign = {
      id: uniqueId,
      name: newCampName.trim(),
      subtitle: newCampSubtitle.trim() || undefined,
      color: newCampColor,
      isMain: false,
      characterUsernames: [],
      createdAt: now,
      updatedAt: now,
    };

    try {
      setBusy(true);
      await onSaveWorkspace({
        ...workspace,
        campaigns: [...workspace.campaigns, newCampaign],
        updatedAt: now,
      });
      setSelectedCampaignId(uniqueId);
      setNewCampName('');
      setNewCampSubtitle('');
      setIsCreatingCampaign(false);
      setSuccessMsg(`Campanha "${newCampaign.name}" criada.`);
    } catch (err: any) {
      setError(err?.message || 'Erro ao criar campanha.');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateCampaignMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCampaign || !editCampName.trim() || busy) return;
    setError(null);
    setSuccessMsg(null);
    const now = new Date().toISOString();
    try {
      setBusy(true);
      await onSaveWorkspace({
        ...workspace,
        campaigns: workspace.campaigns.map((c) =>
          c.id === activeCampaign.id
            ? {
                ...c,
                name: editCampName.trim(),
                subtitle: editCampSubtitle.trim() || undefined,
                color: editCampColor,
                updatedAt: now,
              }
            : c
        ),
        updatedAt: now,
      });
      setIsEditingCampaign(false);
      setSuccessMsg(`Campanha "${editCampName.trim()}" atualizada.`);
    } catch (err: any) {
      setError(err?.message || 'Erro ao salvar campanha.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCampaign = async (camp: Campaign) => {
    if (camp.isMain || busy) return;
    setError(null);
    setSuccessMsg(null);
    const now = new Date().toISOString();
    try {
      setBusy(true);
      const remaining = workspace.campaigns.filter((c) => c.id !== camp.id);
      await onSaveWorkspace({
        ...workspace,
        campaigns: remaining,
        updatedAt: now,
      });
      setSelectedCampaignId(getMainCampaign(remaining)?.id || 'main');
      setSuccessMsg(`Campanha "${camp.name}" removida. Os personagens agora ficam disponíveis.`);
    } catch (err: any) {
      setError(err?.message || 'Erro ao excluir campanha.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleCharacterInCampaign = async (username: string) => {
    if (!activeCampaign || busy) return;
    const handle = cleanCharacterHandle(username);
    if (!handle) return;
    setError(null);
    setSuccessMsg(null);
    const now = new Date().toISOString();
    const isMember = activeCampaign.characterUsernames.includes(handle);
    const nextMembers = isMember
      ? activeCampaign.characterUsernames.filter((u) => u !== handle)
      : [...activeCampaign.characterUsernames, handle];

    try {
      setBusy(true);
      await onSaveWorkspace({
        ...workspace,
        campaigns: workspace.campaigns.map((c) =>
          c.id === activeCampaign.id
            ? { ...c, characterUsernames: nextMembers, updatedAt: now }
            : c
        ),
        updatedAt: now,
      });
    } catch (err: any) {
      setError(err?.message || 'Erro ao atualizar membros da campanha.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitDistributeExp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setSuccessMsg(null);

    const parsedAmount = Math.round(Number(expAmount));
    if (!Number.isFinite(parsedAmount) || (expMode === 'delta' && parsedAmount === 0)) {
      setError('Informe uma quantidade válida de EXP.');
      return;
    }

    const targetHandles = effectiveExpTargets
      .map((c) => cleanCharacterHandle(c.username || c.id.replace(/^char-/, '')))
      .filter(Boolean);

    if (targetHandles.length === 0) {
      setError('Nenhum personagem selecionado para receber EXP.');
      return;
    }

    try {
      setBusy(true);
      await onDistributeExp({
        scope: expScope,
        campaignId: expScope === 'campaign' ? expCampaign?.id : undefined,
        campaignName: expScope === 'campaign' ? expCampaign?.name : undefined,
        targetUsernames: targetHandles,
        bucket: expBucket,
        mode: expMode,
        amount: parsedAmount,
        reason: expReason.trim() || 'Sessão de Campanha',
      });
      setExpReason('');
      setSuccessMsg(
        `EXP aplicado para ${targetHandles.length} personagem${targetHandles.length > 1 ? 'ns' : ''} e salvo no histórico!`
      );
    } catch (err: any) {
      setError(err?.message || 'Falha ao distribuir EXP.');
    } finally {
      setBusy(false);
    }
  };

  const handleRevertEntry = async (entryId: string) => {
    if (busy) return;
    setError(null);
    setSuccessMsg(null);
    try {
      setBusy(true);
      await onRevertExpEntry(entryId);
      setSuccessMsg('Distribuição de EXP revertida com sucesso.');
    } catch (err: any) {
      setError(err?.message || 'Erro ao reverter lançamento.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteEntry = async (entryId: string) => {
    if (busy) return;
    setError(null);
    setSuccessMsg(null);
    try {
      setBusy(true);
      await onDeleteExpEntry(entryId);
    } catch (err: any) {
      setError(err?.message || 'Erro ao remover registro.');
    } finally {
      setBusy(false);
    }
  };

  const numericAmountPreview = Number.isFinite(Number(expAmount)) ? Math.round(Number(expAmount)) : 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      theme="amber"
      maxWidth="4xl"
      icon={<Orbit size={18} />}
      title="Campanhas & Distribuição de EXP"
      subtitle="Gerencie grupos de personagens, contas e histórico de experiência"
    >
      <div className="flex flex-col gap-4">
        {/* Top Segmented Tabs */}
        <div
          role="tablist"
          aria-label="Seções de gestão de campanha"
          className="cosmic-segmented grid grid-cols-3 p-1 bg-black/50 border border-white/10"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'campaigns'}
            onClick={() => {
              setTab('campaigns');
              setError(null);
              setSuccessMsg(null);
            }}
            className={`cosmic-dialog-choice min-w-0 px-1.5 sm:px-3 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-center cursor-pointer ${
              tab === 'campaigns'
                ? 'bg-amber-500 text-black shadow-[0_0_16px_rgba(245,158,11,0.4)]'
                : 'text-white/65 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <Users size={15} />
            <span>Campanhas ({workspace.campaigns.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'distribute'}
            onClick={() => {
              setTab('distribute');
              setError(null);
              setSuccessMsg(null);
            }}
            className={`cosmic-dialog-choice min-w-0 px-1.5 sm:px-3 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-center cursor-pointer ${
              tab === 'distribute'
                ? 'bg-amber-500 text-black shadow-[0_0_16px_rgba(245,158,11,0.4)]'
                : 'text-white/65 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <Award size={15} />
            <span>Distribuir EXP</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'history'}
            onClick={() => {
              setTab('history');
              setError(null);
              setSuccessMsg(null);
            }}
            className={`cosmic-dialog-choice min-w-0 px-1.5 sm:px-3 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-center cursor-pointer ${
              tab === 'history'
                ? 'bg-amber-500 text-black shadow-[0_0_16px_rgba(245,158,11,0.4)]'
                : 'text-white/65 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <History size={15} />
            <span>Histórico ({workspace.expHistory?.length || 0})</span>
          </button>
        </div>

        {successMsg && (
          <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-xs text-emerald-200 flex items-center gap-2">
            <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {error && (
          <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/45 text-xs text-rose-200 flex items-center gap-2">
            <AlertCircle size={16} className="text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* TAB 1: CAMPANHAS */}
        {tab === 'campaigns' && (
          <div className="flex flex-col gap-4">
            {/* Campaign Pills + Create New */}
            <div className="flex flex-wrap items-center gap-2">
              {workspace.campaigns.map((camp) => {
                const isSelected = activeCampaign?.id === camp.id;
                const accent = camp.color || '#a855f7';
                return (
                  <button
                    key={camp.id}
                    type="button"
                    onClick={() => {
                      setSelectedCampaignId(camp.id);
                      setIsEditingCampaign(false);
                    }}
                    style={{
                      borderColor: isSelected ? `${accent}` : 'rgba(255,255,255,0.14)',
                      backgroundColor: isSelected ? `${accent}22` : 'rgba(255,255,255,0.03)',
                    }}
                    className="px-3.5 py-2 rounded-xl border text-xs font-bold text-white flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: accent }}
                    />
                    <span>{camp.name}</span>
                    {camp.isMain && (
                      <Crown size={12} className="text-amber-300 shrink-0" aria-label="Principal" />
                    )}
                    <span className="px-1.5 py-0.5 rounded bg-black/40 text-[10px] font-mono tabular-nums text-white/70">
                      {camp.characterUsernames.length}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setIsCreatingCampaign((prev) => !prev)}
                className="px-3.5 py-2 rounded-xl border border-dashed border-amber-400/50 hover:border-amber-300 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus size={14} />
                <span>Nova Campanha</span>
              </button>
            </div>

            {/* New Campaign Inline Form */}
            {isCreatingCampaign && (
              <form
                onSubmit={handleCreateCampaign}
                className="p-4 rounded-2xl bg-white/[0.03] border border-amber-400/35 flex flex-col gap-3 animate-in fade-in duration-150"
              >
                <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                  Criar Novo Grupo / Campanha
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-white/75 mb-1">
                      Nome da Campanha
                    </label>
                    <input
                      type="text"
                      required
                      autoFocus
                      placeholder="Ex: Crônicas de Mereen"
                      value={newCampName}
                      onChange={(e) => setNewCampName(e.target.value)}
                      className="cosmic-dialog-field w-full px-3 py-2 bg-black/50 border border-white/15 focus:border-amber-400 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-white/75 mb-1">
                      Subtítulo (opcional)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Arco II · Terra Nova"
                      value={newCampSubtitle}
                      onChange={(e) => setNewCampSubtitle(e.target.value)}
                      className="cosmic-dialog-field w-full px-3 py-2 bg-black/50 border border-white/15 focus:border-amber-400 text-white"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-white/60 font-semibold">Cor:</span>
                    {CAMPAIGN_COLORS.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setNewCampColor(c.value)}
                        className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                          newCampColor === c.value ? 'scale-125 ring-2 ring-white' : 'opacity-70 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: c.value }}
                        title={c.label}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsCreatingCampaign(false)}
                    >
                      Cancelar
                    </Button>
                    <Button type="submit" theme="amber" size="sm" disabled={busy}>
                      Criar Campanha
                    </Button>
                  </div>
                </div>
              </form>
            )}

            {/* Selected Campaign Details & Member Toggle */}
            {activeCampaign && (
              <div className="cosmic-section-c border p-4 flex flex-col gap-4">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-white/10">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: activeCampaign.color || '#a855f7' }}
                      />
                      <h4 className="text-sm sm:text-base font-bold text-white">
                        {activeCampaign.name}
                      </h4>
                      {activeCampaign.isMain && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[10px] font-bold uppercase tracking-wider">
                          Principal (Pré-selecionada)
                        </span>
                      )}
                    </div>
                    {activeCampaign.subtitle && (
                      <p className="text-xs text-white/55 mt-0.5">{activeCampaign.subtitle}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingCampaign((v) => !v)}
                      className="cosmic-dialog-action cosmic-action-neutral px-2.5 py-1.5 cursor-pointer"
                    >
                      <Pencil size={12} />
                      <span>Editar</span>
                    </button>
                    {!activeCampaign.isMain && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCampaign(activeCampaign)}
                        disabled={busy}
                        className="cosmic-dialog-action px-2.5 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 cursor-pointer"
                      >
                        <Trash2 size={12} />
                        <span>Excluir</span>
                      </button>
                    )}
                  </div>
                </div>

                {isEditingCampaign && (
                  <form
                    onSubmit={handleUpdateCampaignMeta}
                    className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex flex-col gap-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        value={editCampName}
                        onChange={(e) => setEditCampName(e.target.value)}
                        placeholder="Nome da campanha"
                        className="cosmic-dialog-field px-3 py-2 bg-black/50 border border-white/15 focus:border-amber-400 text-white"
                      />
                      <input
                        type="text"
                        value={editCampSubtitle}
                        onChange={(e) => setEditCampSubtitle(e.target.value)}
                        placeholder="Subtítulo (opcional)"
                        className="cosmic-dialog-field px-3 py-2 bg-black/50 border border-white/15 focus:border-amber-400 text-white"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {CAMPAIGN_COLORS.map((c) => (
                          <button
                            key={c.value}
                            type="button"
                            onClick={() => setEditCampColor(c.value)}
                            className={`w-5 h-5 rounded-full cursor-pointer ${
                              editCampColor === c.value ? 'scale-125 ring-2 ring-white' : 'opacity-65'
                            }`}
                            style={{ backgroundColor: c.value }}
                            title={c.label}
                          />
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setIsEditingCampaign(false)}
                        >
                          Cancelar
                        </Button>
                        <Button type="submit" theme="amber" size="sm" disabled={busy}>
                          Salvar
                        </Button>
                      </div>
                    </div>
                  </form>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[11px] uppercase tracking-wider font-bold text-white/60">
                      Personagens (Clique para inserir ou remover desta campanha)
                    </span>
                    <span className="text-[11px] font-mono text-white/45">
                      Sem campanha: {unassignedChars.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {characters.map((char) => {
                      const handle = cleanCharacterHandle(
                        char.username || char.id.replace(/^char-/, '')
                      );
                      const isMember = activeCampaign.characterUsernames.includes(handle);
                      const memberOf = getCharacterCampaigns(handle, workspace.campaigns);
                      const expInfo = getSheetLevelUpStatus(char.data);

                      return (
                        <div
                          key={char.id}
                          className={`p-3 rounded-xl border flex items-center justify-between gap-2.5 transition-all ${
                            isMember
                              ? 'bg-amber-500/10 border-amber-400/45'
                              : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className="relative w-9 h-9 rounded-full border border-white/20 shrink-0 overflow-hidden flex items-center justify-center text-xs font-bold text-white"
                              style={{ backgroundColor: char.avatarUrl ? 'transparent' : char.color || '#a855f7' }}
                            >
                              {char.avatarUrl ? (
                                <ProgressiveMedia src={char.avatarUrl} alt={char.name || handle} color={char.color} className="w-full h-full object-cover"/>
                              ) : (
                                (char.name || handle).charAt(0).toUpperCase()
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                                <span className="truncate">{char.data?.identity?.name || char.name}</span>
                                <span className="text-[10px] font-mono text-white/40">@{handle}</span>
                              </div>
                              <div className="text-[10px] text-white/50 flex items-center gap-2 mt-0.5">
                                <span className="font-mono tabular-nums text-violet-300">
                                  {expInfo.totalBudget} EXP
                                </span>
                                <span>•</span>
                                <span className="truncate">
                                  {memberOf.length === 0
                                    ? 'Sem campanha'
                                    : memberOf.map((m) => m.name).join(', ')}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => onRequestRenameCharacter(char)}
                              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-white/65 hover:text-amber-300 flex items-center justify-center cursor-pointer transition-colors"
                              title="Alterar Nome / Login da conta"
                              aria-label={`Renomear ${char.name}`}
                            >
                              <UserCog size={14} />
                            </button>

                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleToggleCharacterInCampaign(handle)}
                              className={`px-2.5 h-8 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
                                isMember
                                  ? 'bg-rose-500/15 hover:bg-rose-500/25 border-rose-400/40 text-rose-200'
                                  : 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-400/40 text-emerald-200'
                              }`}
                            >
                              {isMember ? (
                                <>
                                  <UserMinus size={13} />
                                  <span>Remover</span>
                                </>
                              ) : (
                                <>
                                  <UserPlus size={13} />
                                  <span>Inserir</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: DISTRIBUIR EXP */}
        {tab === 'distribute' && (
          <form onSubmit={handleSubmitDistributeExp} className="flex flex-col gap-4">
            {/* Scope Toggle */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setExpScope('campaign')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  expScope === 'campaign'
                    ? 'bg-amber-500/15 border-amber-400/60 text-white'
                    : 'bg-white/[0.02] border-white/10 text-white/65 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <Orbit size={14} className="text-amber-300" />
                  <span>Por Campanha</span>
                </div>
                <p className="text-[11px] text-white/50 mt-0.5">
                  Grupo vinculado.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setExpScope('session')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  expScope === 'session'
                    ? 'bg-amber-500/15 border-amber-400/60 text-white'
                    : 'bg-white/[0.02] border-white/10 text-white/65 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <Clock size={14} className="text-amber-300" />
                  <span>Por Sessão</span>
                </div>
                <p className="text-[11px] text-white/50 mt-0.5">
                  Sessões específicas.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setExpScope('character')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  expScope === 'character'
                    ? 'bg-amber-500/15 border-amber-400/60 text-white'
                    : 'bg-white/[0.02] border-white/10 text-white/65 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <Users size={14} className="text-amber-300" />
                  <span>Por Personagem</span>
                </div>
                <p className="text-[11px] text-white/50 mt-0.5">
                  Seleção manual.
                </p>
              </button>
            </div>

            {/* Target Picker */}
            {expScope === 'campaign' ? (
              <div className="cosmic-section-c border p-3.5 flex flex-col gap-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-white/70">
                  Campanha Alvo
                </label>
                <div className="flex flex-wrap gap-2">
                  {workspace.campaigns.map((camp) => (
                    <button
                      key={camp.id}
                      type="button"
                      onClick={() => setExpCampaignId(camp.id)}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
                        expCampaignId === camp.id
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                          : 'bg-white/[0.03] border-white/10 text-white/70 hover:text-white'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: camp.color || '#a855f7' }}
                      />
                      <span>{camp.name}</span>
                      <span className="text-[10px] font-mono text-white/50">
                        ({camp.characterUsernames.length})
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : expScope === 'session' ? (
              <div className="cosmic-section-c border p-3.5 flex flex-col gap-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-white/70">
                  Selecionar Sessões ({expSelectedSessions.length})
                </label>
                <div className="flex flex-wrap gap-2">
                  {['Sessão Atual', 'Sessão Anterior', 'Sessão de Aventura', 'Marco Histórico'].map((sessionName) => {
                    const checked = expSelectedSessions.includes(sessionName);
                    return (
                      <button
                        key={sessionName}
                        type="button"
                        onClick={() =>
                          setExpSelectedSessions((prev) =>
                            checked ? prev.filter((s) => s !== sessionName) : [...prev, sessionName]
                          )
                        }
                        className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
                          checked
                            ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                            : 'bg-white/[0.03] border-white/10 text-white/70 hover:text-white'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center border ${
                            checked
                              ? 'bg-amber-400 border-amber-300 text-black'
                              : 'border-white/25'
                          }`}
                        >
                          {checked && <Check size={11} className="stroke-[3]" />}
                        </span>
                        <span>{sessionName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="cosmic-section-c border p-3.5 flex flex-col gap-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-white/70">
                  Selecionar Personagens ({expSelectedUsers.length})
                </label>
                <div className="flex flex-wrap gap-2">
                  {characters.map((char) => {
                    const handle = cleanCharacterHandle(
                      char.username || char.id.replace(/^char-/, '')
                    );
                    const checked = expSelectedUsers.includes(handle);
                    return (
                      <button
                        key={char.id}
                        type="button"
                        onClick={() =>
                          setExpSelectedUsers((prev) =>
                            checked ? prev.filter((u) => u !== handle) : [...prev, handle]
                          )
                        }
                        className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
                          checked
                            ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                            : 'bg-white/[0.03] border-white/10 text-white/70 hover:text-white'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center border ${
                            checked
                              ? 'bg-amber-400 border-amber-300 text-black'
                              : 'border-white/25'
                          }`}
                        >
                          {checked && <Check size={11} className="stroke-[3]" />}
                        </span>
                        <span>{char.data?.identity?.name || char.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Bucket, Mode & Amount */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="cosmic-section-c border p-3 flex flex-col gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-white/55">
                  Banco de EXP
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setExpBucket('campaign')}
                    className={`py-2 px-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      expBucket === 'campaign'
                        ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                        : 'bg-white/[0.03] border-white/10 text-white/60'
                    }`}
                  >
                    Campanha
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpBucket('initial')}
                    className={`py-2 px-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      expBucket === 'initial'
                        ? 'bg-violet-500/20 border-violet-400/60 text-violet-200'
                        : 'bg-white/[0.03] border-white/10 text-white/60'
                    }`}
                  >
                    Criação
                  </button>
                </div>
              </div>

              <div className="cosmic-section-c border p-3 flex flex-col gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-white/55">
                  Operação
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setExpMode('delta')}
                    className={`py-2 px-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      expMode === 'delta'
                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                        : 'bg-white/[0.03] border-white/10 text-white/60'
                    }`}
                  >
                    Somar (+/-)
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpMode('set')}
                    className={`py-2 px-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      expMode === 'set'
                        ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                        : 'bg-white/[0.03] border-white/10 text-white/60'
                    }`}
                  >
                    Definir Fixo
                  </button>
                </div>
              </div>

              <div className="cosmic-section-c border p-3 flex flex-col gap-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-white/55">
                  Quantidade de EXP
                </label>
                <input
                  type="number"
                  required
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  className="w-full px-3 py-1.5 bg-black/60 border border-white/15 focus:border-amber-400 rounded-lg text-white font-mono tabular-nums text-sm outline-none"
                />
              </div>
            </div>

            {expMode === 'delta' && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-white/50 mr-1">Atalhos:</span>
                {EXP_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setExpAmount(String(preset))}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold cursor-pointer transition-colors ${
                      preset > 0
                        ? 'bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-400/30 text-emerald-300'
                        : 'bg-rose-500/10 hover:bg-rose-500/20 border-rose-400/30 text-rose-300'
                    }`}
                  >
                    {preset > 0 ? `+${preset}` : preset}
                  </button>
                ))}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">
                Motivo / Registro da Sessão
              </label>
              <input
                type="text"
                placeholder="Ex: Sessão 08 — Confronto na Cidadela de Mereen"
                value={expReason}
                onChange={(e) => setExpReason(e.target.value)}
                className="cosmic-dialog-field w-full px-3.5 py-2.5 bg-black/50 border border-white/15 focus:border-amber-400 text-white"
              />
            </div>

            {/* Live Preview */}
            <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/10">
              <div className="text-[11px] font-bold uppercase tracking-wider text-white/60 mb-2">
                Prévia de Aplicação ({effectiveExpTargets.length} personagem
                {effectiveExpTargets.length !== 1 ? 'ns' : ''})
              </div>
              {effectiveExpTargets.length === 0 ? (
                <p className="text-xs text-white/45 italic">
                  Nenhum personagem selecionado.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto custom-scrollbar pr-1">
                  {effectiveExpTargets.map((c) => {
                    const currentStatus = getSheetLevelUpStatus(c.data);
                    const curBucketVal =
                      expBucket === 'campaign'
                        ? currentStatus.campaignExp
                        : currentStatus.initialExp;
                    const nextBucketVal =
                      expMode === 'delta'
                        ? Math.max(0, curBucketVal + numericAmountPreview)
                        : Math.max(0, numericAmountPreview);
                    const diff = nextBucketVal - curBucketVal;
                    const nextTotal = currentStatus.totalBudget + diff;

                    return (
                      <div
                        key={c.id}
                        className="px-3 py-2 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between text-xs"
                      >
                        <span className="font-semibold text-white truncate">
                          {c.data?.identity?.name || c.name}
                        </span>
                        <span className="font-mono tabular-nums text-[11px] text-white/75 shrink-0">
                          {currentStatus.totalBudget} →{' '}
                          <strong
                            className={
                              diff >= 0 ? 'text-emerald-300' : 'text-rose-300'
                            }
                          >
                            {nextTotal} EXP
                          </strong>
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
              <Button type="button" variant="ghost" size="sm" onClick={onClose}>
                Fechar
              </Button>
              <Button
                type="submit"
                theme="amber"
                size="sm"
                disabled={busy || effectiveExpTargets.length === 0}
                icon={
                  busy ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Award size={14} />
                  )
                }
              >
                {busy ? 'Distribuindo...' : 'Confirmar Distribuição de EXP'}
              </Button>
            </div>
          </form>
        )}

        {/* TAB 3: HISTÓRICO DE EXP */}
        {tab === 'history' && (
          <div className="flex flex-col gap-3">
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none"
              />
              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Buscar por personagem, campanha ou motivo..."
                className="cosmic-dialog-field w-full pl-9 pr-3.5 py-2.5 bg-black/50 border border-white/15 focus:border-amber-400 text-white"
              />
            </div>

            {filteredHistory.length === 0 ? (
              <div className="p-8 rounded-2xl bg-black/35 border border-white/10 text-center text-xs text-white/50">
                Nenhum lançamento de EXP registrado ainda.
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 max-h-[52vh] overflow-y-auto custom-scrollbar pr-1">
                {filteredHistory.map((entry) => {
                  const dateLabel = new Date(entry.timestamp).toLocaleString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  return (
                    <div
                      key={entry.id}
                      className={`p-3.5 rounded-2xl border flex flex-col gap-2.5 transition-all ${
                        entry.reverted
                          ? 'bg-white/[0.015] border-white/10 opacity-65'
                          : 'bg-black/45 border-white/12'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                                entry.scope === 'campaign'
                                  ? 'bg-amber-500/15 border-amber-400/35 text-amber-200'
                                  : 'bg-violet-500/15 border-violet-400/35 text-violet-200'
                              }`}
                            >
                              {entry.scope === 'campaign'
                                ? `Campanha: ${entry.campaignName || 'Grupo'}`
                                : 'Personagens'}
                            </span>

                            <span className="px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/10 text-[10px] font-mono text-white/65">
                              {entry.bucket === 'campaign' ? 'EXP Campanha' : 'EXP Criação'}
                            </span>

                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold tabular-nums border ${
                                entry.mode === 'set'
                                  ? 'bg-cyan-500/15 border-cyan-400/35 text-cyan-200'
                                  : entry.amount >= 0
                                  ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                                  : 'bg-rose-500/15 border-rose-400/35 text-rose-200'
                              }`}
                            >
                              {entry.mode === 'set'
                                ? `= ${entry.amount} EXP`
                                : `${entry.amount >= 0 ? '+' : ''}${entry.amount} EXP`}
                            </span>

                            {entry.reverted && (
                              <span className="px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-400/40 text-[10px] font-bold uppercase text-rose-200">
                                Revertido
                              </span>
                            )}
                          </div>

                          <p className="text-xs font-semibold text-white mt-1.5">
                            {entry.reason || 'Distribuição do Mestre'}
                          </p>
                          <p className="text-[10px] text-white/45 font-mono mt-0.5">
                            {dateLabel} • por {entry.grantedBy}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {!entry.reverted && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleRevertEntry(entry.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-amber-500/12 hover:bg-amber-500/25 border border-amber-400/35 text-amber-200 text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                              title="Reverter EXP concedido nesta entrada"
                            >
                              <RotateCcw size={12} />
                              <span>Reverter</span>
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDeleteEntry(entry.id)}
                            className="w-7 h-7 rounded-lg bg-white/5 hover:bg-rose-500/20 border border-white/10 text-white/50 hover:text-rose-300 flex items-center justify-center cursor-pointer transition-colors"
                            title="Remover do histórico"
                            aria-label="Remover do histórico"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>

                      {/* Affected characters breakdown */}
                      <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/8">
                        {entry.targets.map((t) => (
                          <span
                            key={t.username}
                            className="px-2 py-1 rounded-lg bg-white/[0.03] border border-white/10 text-[11px] text-white/80 font-mono tabular-nums"
                          >
                            <strong className="font-sans text-white">{t.name}</strong>:{' '}
                            {t.previousBudget[entry.bucket]} →{' '}
                            <span
                              className={
                                t.delta >= 0 ? 'text-emerald-300' : 'text-rose-300'
                              }
                            >
                              {t.newBudget[entry.bucket]}
                            </span>{' '}
                            ({t.delta >= 0 ? '+' : ''}
                            {t.delta})
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};
