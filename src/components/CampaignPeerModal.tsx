import {MiniCharacterSheetModal} from './battle/MiniCharacterSheetModal';
import {extractCombatProfile} from '../utils/combatTrackerHelpers';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Users,
  Orbit,
  Sparkles,
  Scale,
  Theater,
  Eye,
  Heart,
  Shield,
  Award,
  Flame,
  Dumbbell,
  Brain,
  MessageCircle,
} from 'lucide-react';
import { Campaign, CampaignCharacter, DamageType } from '../types';
import { Modal } from './ui/Modal';
import { BentoBox } from './BentoBox';
import { Identity } from './Identity';
import { Alignment } from './Alignment';
import { Personality } from './Personality';
import { Domains } from './Domains';
import { getSheetLevelUpStatus } from '../utils/expCalculations';
import { getCharacterCampaigns } from '../utils/campaignWorkspace';
import { isWebmMedia, sanitizeAvatarUrl } from '../utils/imageUpload';

const DEFAULT_PORTRAIT = '/assets/images/character_portrait_1789770891084.jpg';

const ATTR_LABELS: Record<'physical' | 'mental' | 'social', Record<string, string>> = {
  physical: {
    strength: 'Força',
    dexterity: 'Destreza',
    agility: 'Agilidade',
    constitution: 'Constituição',
  },
  mental: {
    intelligence: 'Inteligência',
    perception: 'Percepção',
    reasoning: 'Raciocínio',
    wisdom: 'Sabedoria',
  },
  social: {
    empathy: 'Empatia',
    manipulation: 'Manipulação',
    expression: 'Expressão',
    resilience: 'Resiliência',
  },
};

const SKILL_LABELS: Record<'physical' | 'mental' | 'social', Record<string, string>> = {
  physical: {
    melee: 'Armas Brancas',
    athletics: 'Atletismo',
    brawl: 'Briga',
    combat: 'Combate',
    driving: 'Condução',
    stealth: 'Furtividade',
    marksmanship: 'Pontaria',
    alertness: 'Prontidão',
  },
  mental: {
    academics: 'Acadêmicos',
    intuition: 'Intuição',
    investigation: 'Investigação',
    mechanisms: 'Mecanismos',
    medicine: 'Medicina',
    occultism: 'Ocultismo',
    security: 'Segurança',
    survival: 'Sobrevivência',
  },
  social: {
    taming: 'Adestramento',
    etiquette: 'Etiqueta',
    intimidation: 'Intimidação',
    leadership: 'Liderança',
    performance: 'Performance',
    persuasion: 'Persuasão',
    sagacity: 'Sagacidade',
    traditions: 'Tradições',
  },
};

const CUSTOM_SKILL_CATEGORY: Record<
  'physical' | 'mental' | 'social',
  'treinamentos' | 'ciencias' | 'artes'
> = {
  physical: 'treinamentos',
  mental: 'ciencias',
  social: 'artes',
};

const BODY_PART_LABELS: {
  key: 'head' | 'torso' | 'leftArm' | 'rightArm' | 'leftLeg' | 'rightLeg';
  label: string;
}[] = [
  { key: 'head', label: 'Cabeça' },
  { key: 'torso', label: 'Tronco' },
  { key: 'leftArm', label: 'Braço Esq.' },
  { key: 'rightArm', label: 'Braço Dir.' },
  { key: 'leftLeg', label: 'Perna Esq.' },
  { key: 'rightLeg', label: 'Perna Dir.' },
];

const NOOP = () => {};

interface CampaignPeerModalProps {
  isOpen: boolean;
  onClose: () => void;
  peers: CampaignCharacter[];
  sharedCampaigns: Campaign[];
  allCampaigns: Campaign[];
  isGmView?: boolean;
}

const PeerAvatarChip: React.FC<{
  avatarUrl?: string;
  name: string;
  color: string;
  active: boolean;
}> = ({ avatarUrl, name, color, active }) => {
  const [imgError, setImgError] = useState(false);
  const sanitized = avatarUrl ? sanitizeAvatarUrl(avatarUrl) : null;
  const src = !imgError && sanitized ? sanitized : DEFAULT_PORTRAIT;
  const isVideo = isWebmMedia(src);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  return (
    <div
      className={`w-10 h-10 rounded-full overflow-hidden shrink-0 border-2 transition-all ${
        active
          ? 'border-violet-400 shadow-[0_0_12px_rgba(167,139,250,0.6)] scale-105'
          : 'border-white/15 opacity-80'
      }`}
      style={{ backgroundColor: `${color}22` }}
    >
      {isVideo ? (
        <video
          src={src}
          autoPlay
          loop
          muted
          playsInline
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <img
          src={src}
          alt={name}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      )}
    </div>
  );
};

function renderHealthBarDot(status: DamageType, idx: number) {
  let colorClass = 'bg-white/10 border-white/15';
  let title = 'Íntegro';
  if (status === 'simple') {
    colorClass = 'bg-blue-500 border-blue-300 shadow-[0_0_5px_rgba(59,130,246,0.6)]';
    title = 'Dano Simples';
  } else if (status === 'lethal') {
    colorClass = 'bg-orange-500 border-orange-300 shadow-[0_0_5px_rgba(249,115,22,0.6)]';
    title = 'Dano Letal';
  } else if (status === 'aggravated') {
    colorClass = 'bg-red-600 border-red-400 shadow-[0_0_5px_rgba(220,38,38,0.7)]';
    title = 'Dano Agravado';
  }
  return <span key={idx} title={title} className={`w-2.5 h-2.5 rounded-[3px] border ${colorClass}`} />;
}

export const CampaignPeerModal: React.FC<CampaignPeerModalProps> = ({
  isOpen,
  onClose,
  peers,
  sharedCampaigns,
  allCampaigns,
  isGmView = false,
}) => {
  const [showSummary,setShowSummary] = useState(false);
  const [selectedPeerId, setSelectedPeerId] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    if (peers.length === 0) {
      setSelectedPeerId('');
      return;
    }
    if (!peers.some((p) => p.id === selectedPeerId)) {
      setSelectedPeerId(peers[0].id);
    }
  }, [isOpen, peers, selectedPeerId]);

  const selectedPeer = useMemo(
    () => peers.find((p) => p.id === selectedPeerId) || peers[0] || null,
    [peers, selectedPeerId]
  );

  const peerCampaigns = useMemo(() => {
    if (!selectedPeer) return [];
    const handle = selectedPeer.username || selectedPeer.id.replace(/^char-/, '');
    return getCharacterCampaigns(handle, allCampaigns);
  }, [selectedPeer, allCampaigns]);

  const peerExpStatus = useMemo(
    () => (selectedPeer ? getSheetLevelUpStatus(selectedPeer.data) : null),
    [selectedPeer]
  );

  const subtitle = isGmView
    ? `${peers.length} ficha${peers.length !== 1 ? 's' : ''} no servidor em modo reduzido`
    : sharedCampaigns.length > 0
    ? sharedCampaigns.map((c) => c.name).join(' • ')
    : 'Nenhuma campanha ativa compartilhada';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      theme="violet"
      maxWidth="3xl"
      icon={<Users size={18} />}
      title="Companheiros de Campanha"
      subtitle={subtitle}
    >
      {peers.length === 0 ? (
        <div className="py-12 px-4 text-center flex flex-col items-center gap-3 rounded-3xl border border-white/10 bg-white/[0.02]">
          <div className="w-12 h-12 rounded-2xl bg-violet-500/15 border border-violet-400/30 flex items-center justify-center text-violet-300">
            <Orbit size={22} />
          </div>
          <div className="text-sm font-bold text-white">
            {sharedCampaigns.length === 0
              ? 'Personagem ainda não vinculado a uma campanha'
              : 'Nenhum outro companheiro nesta campanha'}
          </div>
          <p className="text-xs text-white/50 max-w-md leading-relaxed">
            {sharedCampaigns.length === 0
              ? 'Peça ao Game Master para incluir sua ficha em uma campanha para visualizar os cards reduzidos dos aliados do grupo.'
              : 'Assim que o Mestre vincular outros personagens à sua campanha, você poderá inspecionar suas fichas resumidas por aqui.'}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {/* Peer Selector Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none">
            {peers.map((peer) => {
              const isSelected = peer.id === selectedPeer?.id;
              const charName = peer.data?.identity?.name || peer.name || 'Personagem';
              const origin = peer.data?.identity?.origin || 'Aventureiro';
              const totalExp = getSheetLevelUpStatus(peer.data).totalBudget;

              return (
                <button
                  key={peer.id}
                  type="button"
                  onClick={() => setSelectedPeerId(peer.id)}
                  aria-pressed={isSelected}
                  className={`cosmic-dialog-choice flex items-center gap-2.5 px-3 py-2 border cursor-pointer shrink-0 text-left ${
                    isSelected
                      ? 'bg-violet-500/18 border-violet-400/55 shadow-[0_0_16px_rgba(139,92,246,0.28)]'
                      : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07] hover:border-white/20'
                  }`}
                >
                  <PeerAvatarChip
                    avatarUrl={peer.data?.identity?.avatarUrl || peer.avatarUrl}
                    name={charName}
                    color={peer.color || '#a855f7'}
                    active={isSelected}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate max-w-[130px]">
                      {charName}
                    </div>
                    <div className="text-[10px] text-white/50 truncate max-w-[130px]">
                      {origin}
                    </div>
                    <div className="text-[10px] font-mono tabular-nums text-violet-300 font-semibold">
                      {totalExp} EXP
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedPeer && peerExpStatus && (
            <div className="flex flex-col gap-5">
              <button type="button" onClick={() => setShowSummary(true)}
                className="cosmic-dialog-action min-h-11 border border-violet-400/35 bg-violet-500/15 text-violet-200 cursor-pointer">
                <Eye size={16}/> Resumo da ficha
              </button>
              {showSummary && <MiniCharacterSheetModal
                isOpen={isOpen}
                onClose={() => setShowSummary(false)}
                characterName={selectedPeer.data.identity.name || selectedPeer.name}
                characterAvatar={selectedPeer.data.identity.avatarUrl || selectedPeer.avatarUrl}
                characterData={selectedPeer.data}
                combatProfile={extractCombatProfile(selectedPeer.data)}
                playerEntity={null}
              />}
              {/* Peer Campaigns & EXP Ribbon */}
              <div className="cosmic-section-c flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-white/45 mr-1">
                    Campanhas:
                  </span>
                  {peerCampaigns.length > 0 ? (
                    peerCampaigns.map((camp) => (
                      <span
                        key={camp.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/15 text-[11px] font-semibold text-white/85"
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: camp.color || '#a855f7' }}
                        />
                        {camp.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-[11px] text-white/40 italic">Sem campanha</span>
                  )}
                </div>

                <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 font-bold">
                    <Award size={12} className="text-emerald-300" />
                    {peerExpStatus.totalBudget} EXP
                  </span>
                  <span className="text-white/45">
                    Restante: <strong className="text-white/80">{peerExpStatus.remainingExp}</strong>
                  </span>
                </div>
              </div>

              {/* Reduced Identity + Alignment */}
              <BentoBox
                title="Identidade & Alinhamento (Modo Reduzido)"
                accentColor={selectedPeer.color || '#a855f7'}
                icon={<Users size={15} />}
              >
                <Identity
                  data={selectedPeer.data.identity}
                  update={NOOP}
                  readonly={true}
                  expanded={false}
                  showBackground={false}
                  accentColor={selectedPeer.color || '#a855f7'}
                />

                <div className="mt-3.5 pt-3.5 border-t border-white/5">
                  <h3
                    style={{ color: `${selectedPeer.color || '#a855f7'}99` }}
                    className="cosmic-section-b tracking-widest uppercase font-medium text-[9px] mb-2"
                  >
                    Alinhamento
                  </h3>
                  <Alignment
                    data={selectedPeer.data.alignment}
                    update={NOOP}
                    readonly={true}
                    expanded={false}
                  />
                </div>
              </BentoBox>

              {/* Traits Summary */}
              {(selectedPeer.data.traits || []).length > 0 && (
                <BentoBox
                  title="Vantagens & Desvantagens"
                  titleClassName="text-violet-400"
                  icon={<Scale size={15} className="text-violet-400" />}
                >
                  <div className="flex flex-wrap gap-2">
                    {selectedPeer.data.traits.map((trait) => (
                      <div
                        key={trait.id}
                        className={`px-3 py-1.5 rounded-xl border text-xs flex items-center gap-2 ${
                          trait.type === 'advantage'
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                            : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                        }`}
                        title={trait.description || undefined}
                      >
                        <span className="font-semibold">{trait.name}</span>
                        <span className="font-mono text-[11px] opacity-80">
                          {trait.type === 'advantage' ? `+${trait.value}` : `-${trait.value}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </BentoBox>
              )}

              {/* Personality */}
              <BentoBox
                title="Personalidade"
                titleClassName="text-violet-400"
                icon={<Theater size={15} className="text-violet-400" />}
              >
                <Personality
                  data={selectedPeer.data.personality}
                  update={NOOP}
                  readonly={true}
                />
              </BentoBox>

              {/* Domains */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-fuchsia-400 font-bold text-[11px] tracking-[0.25em] uppercase px-1">
                  <Eye size={15} className="text-fuchsia-400" />
                  <span>Domínios Elementais</span>
                </div>
                <Domains
                  data={selectedPeer.data.domains}
                  update={NOOP}
                  readonly={true}
                />
              </div>

              {/* Readonly Spiritus Summary */}
              {selectedPeer.data.spiritus && (
                <BentoBox
                  title="Spiritus"
                  titleClassName="text-amber-300"
                  icon={<Flame size={15} className="text-amber-400" />}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-2xl bg-black/40 border border-amber-500/20 p-3 flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-widest font-bold text-amber-300/80">
                        Fluxo
                      </span>
                      <span className="text-2xl font-mono tabular-nums font-light text-amber-300">
                        {selectedPeer.data.spiritus.fluxo ?? 0}
                      </span>
                    </div>
                    <div className="rounded-2xl bg-black/40 border border-amber-500/20 p-3 flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-widest font-bold text-amber-300/80">
                        Patrono
                      </span>
                      <span className="text-2xl font-mono tabular-nums font-light text-amber-300">
                        {selectedPeer.data.spiritus.patrono ?? 0}
                      </span>
                    </div>
                    <div className="rounded-2xl bg-black/40 border border-amber-500/20 p-3 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-widest font-bold text-amber-300/80">
                          Rachadura
                        </span>
                        <span className="text-[10px] font-mono text-white/50">
                          {(selectedPeer.data.spiritus.rachadura || []).filter(Boolean).length}/10
                        </span>
                      </div>
                      <div className="grid grid-cols-10 gap-1">
                        {Array.from({ length: 10 }).map((_, idx) => {
                          const active = Boolean(selectedPeer.data.spiritus?.rachadura?.[idx]);
                          return (
                            <span
                              key={idx}
                              className={`aspect-square rounded border ${
                                active
                                  ? 'bg-amber-400 border-amber-300 shadow-[0_0_6px_rgba(245,158,11,0.65)]'
                                  : 'bg-white/[0.03] border-white/15'
                              }`}
                            />
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </BentoBox>
              )}

              {/* Compact Attributes & Trained Skills */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {(['physical', 'mental', 'social'] as const).map((group) => {
                  const groupMeta =
                    group === 'physical'
                      ? { label: 'Físico', color: 'text-rose-300', border: 'border-rose-500/25', icon: Dumbbell }
                      : group === 'mental'
                      ? { label: 'Mental', color: 'text-cyan-300', border: 'border-cyan-500/25', icon: Brain }
                      : { label: 'Social', color: 'text-emerald-300', border: 'border-emerald-500/25', icon: MessageCircle };
                  const GroupIcon = groupMeta.icon;
                  const attrs = (selectedPeer.data.attributes?.[group] || {}) as Record<string, number>;
                  const skills = (selectedPeer.data.skills?.[group] || {}) as Record<string, number>;
                  const customKey = CUSTOM_SKILL_CATEGORY[group];
                  const customList = selectedPeer.data.customSkills?.[customKey] || [];

                  const activeSkills = [
                    ...Object.entries(skills)
                      .filter(([, val]) => Number(val) > 0)
                      .map(([k, val]) => ({
                        id: k,
                        label: SKILL_LABELS[group]?.[k] || k,
                        val: Number(val),
                      })),
                    ...customList
                      .filter((cs) => Number(cs.value) > 0)
                      .map((cs) => ({
                        id: cs.id,
                        label: cs.name,
                        val: Number(cs.value),
                      })),
                  ];

                  return (
                    <div
                      key={group}
                      className={`rounded-2xl bg-[#070412]/90 border ${groupMeta.border} p-3.5 flex flex-col gap-3`}
                    >
                      <div className={`flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest ${groupMeta.color}`}>
                        <GroupIcon size={13} />
                        <span>{groupMeta.label}</span>
                      </div>

                      <div className="flex flex-col gap-1">
                        {Object.entries(attrs).map(([attrKey, attrVal]) => (
                          <div
                            key={attrKey}
                            className="flex items-center justify-between text-xs py-1 border-b border-white/5 last:border-b-0"
                          >
                            <span className="text-white/75">{ATTR_LABELS[group]?.[attrKey] || attrKey}</span>
                            <span className="font-mono tabular-nums font-bold text-white">
                              {Number(attrVal) || 0}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-white/10">
                        <div className="text-[9px] uppercase tracking-wider font-bold text-white/40 mb-1.5">
                          Perícias Treinadas
                        </div>
                        {activeSkills.length === 0 ? (
                          <div className="text-[11px] text-white/30 italic">Nenhuma perícia &gt; 0</div>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {activeSkills.map((sk) => (
                              <span
                                key={sk.id}
                                className="px-2 py-0.5 rounded-lg bg-white/[0.04] border border-white/10 text-[10px] text-slate-200 flex items-center gap-1"
                              >
                                <span className="truncate max-w-[110px]">{sk.label}</span>
                                <strong className={`font-mono ${groupMeta.color}`}>{sk.val}</strong>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Health Integrity Summary */}
              {selectedPeer.data.health && (
                <BentoBox
                  title="Integridade Física"
                  titleClassName="text-rose-400"
                  icon={<Heart size={15} className="text-rose-400" />}
                >
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {BODY_PART_LABELS.map(({ key, label }) => {
                      const boxes = selectedPeer.data.health[key] || [];
                      const healthyCount = boxes.filter((s) => s === 'none').length;
                      return (
                        <div
                          key={key}
                          className="cosmic-section-c border p-3 flex flex-col gap-2"
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold text-white/80">{label}</span>
                            <span className="font-mono text-[10px] text-white/50">
                              {healthyCount}/{boxes.length}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {boxes.map((st, idx) => renderHealthBarDot(st, idx))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </BentoBox>
              )}

              {/* Footer Read-only Indicator */}
              <div className="flex items-center justify-between text-[11px] text-white/40 pt-1">
                <span className="flex items-center gap-1.5">
                  <Shield size={12} className="text-violet-400/70" />
                  Visualização reduzida de campanha (somente leitura)
                </span>
                <span className="flex items-center gap-1 text-violet-300/70">
                  <Sparkles size={11} />
                  Aurora
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
};
