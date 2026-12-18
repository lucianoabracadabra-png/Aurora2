import {sheetAccent, sheetColor} from '../utils/sheetAccent';
import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import '../styles/login-motion.css';
import {
  Sparkles,
  Crown,
  UserPlus,
  Lock,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Orbit,
  Users,
  FolderOpen,
} from 'lucide-react';
import { Campaign, CampaignCharacter } from '../types';
import { GalaxyAuroraBackground } from './GalaxyAuroraBackground';
import { LoginAppActions } from './LoginAppActions';
import { useLoginCarousel } from '../hooks/useLoginCarousel';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { StorageApi } from '../services/storageApi';
import { getSheetLevelUpStatus } from '../utils/expCalculations';
import {
  getCharactersForCampaign,
  getMainCampaign,
  getUnassignedCharacters,
} from '../utils/campaignWorkspace';
import { isWebmMedia, sanitizeAvatarUrl } from '../utils/imageUpload';
import type { RegisteredSheetResult } from './creation/NewSheetRegistrationModal';

import { lazyWithRetry } from '../utils/lazyWithRetry';

const NewSheetRegistrationModal = lazyWithRetry(
  () =>
    import('./creation/NewSheetRegistrationModal').then((m) => ({
      default: m.NewSheetRegistrationModal,
    })),
  '/src/components/creation/NewSheetRegistrationModal.tsx',
  'NewSheetRegistrationModal'
);

const DEFAULT_PORTRAIT = '/assets/images/character_portrait_1789770891084.jpg';

interface CampaignLoginScreenProps {
  characters: CampaignCharacter[];
  campaigns: Campaign[];
  isLoading: boolean;
  onLoginSuccess: (
    session: { role: 'player' | 'gamemaster'; username: string; name: string; color?: string },
    characterData?: any,
    options?: { startCreationWizard?: boolean; revision?: string }
  ) => void;
}

const CharacterPortraitThumb: React.FC<{
  avatarUrl?: string;
  name: string;
  color: string;
}> = ({ avatarUrl, name, color }) => {
  const [imgError, setImgError] = useState(false);
  const sanitized = avatarUrl ? sanitizeAvatarUrl(avatarUrl) : null;
  const src = !imgError && sanitized ? sanitized : DEFAULT_PORTRAIT;
  const isVideo = isWebmMedia(src);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  return (
    <>
      <div
        className="absolute inset-0 opacity-35 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 25%, ${color}44, transparent 70%)`,
        }}
      />
      {isVideo ? (
        <video
          src={src}
          autoPlay
          loop
          muted
          playsInline
          onError={() => setImgError(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover/card:scale-105"
        />
      ) : (
        <img
          src={src}
          alt={name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover/card:scale-105"
        />
      )}
    </>
  );
};

const safeGetTotalExp = (charData: any): number => {
  try {
    if (charData && typeof charData === 'object') {
      const expStatus = getSheetLevelUpStatus(charData);
      if (Number.isFinite(expStatus.totalBudget)) {
        return expStatus.totalBudget;
      }
    }
  } catch {}
  const initial = Number(charData?.expBudget?.initial);
  const campaign = Number(charData?.expBudget?.campaign);
  return (Number.isFinite(initial) ? initial : 1100) + (Number.isFinite(campaign) ? campaign : 0);
};

const LOGIN_REVEAL_MS = 5000;

interface CharacterSelection {
  char: CampaignCharacter;
  origin: { x: number; y: number; width: number; height: number };
}

const CharacterCardContents: React.FC<{
  char: CampaignCharacter;
  displayName: string;
  accent: string;
  totalExp: number;
}> = ({char, displayName, accent, totalExp}) => (
  <>
    {/* Full-Bleed Embedded Portrait */}
    <CharacterPortraitThumb
      avatarUrl={char.avatarUrl || char.data?.identity?.avatarUrl}
      name={displayName}
      color={accent}
    />

    {/* Specular top highlight & character-colored glow aura */}
    <div className="absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none z-10" />
    <div
      className="absolute inset-0 rounded-[1.75rem] opacity-80 group-hover/card:opacity-100 transition-opacity duration-300 pointer-events-none z-10"
      style={{
        boxShadow: `inset 0 0 0 1.5px ${accent}d9, inset 0 0 28px ${accent}38`,
      }}
    />

    {/* Text Overlaid on Image Bottom: Name & Plain EXP */}
    <div style={sheetAccent(accent)} className="sheet-caption relative z-10 w-full px-3.5 pb-4 pt-8 flex flex-col items-center gap-0.5">
      <span className="w-full text-sm sm:text-[15px] font-bold text-white truncate tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
        {displayName}
      </span>
      <span className="text-xs font-mono font-bold tabular-nums text-[color:var(--sheet-ink)] drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
        {totalExp.toLocaleString('pt-BR')} EXP
      </span>
    </div>
  </>
);

// A visual twin of the original card; all login and data handling stays in the screen.
const CharacterSelectionAnimation: React.FC<{
  selection: CharacterSelection;
  onComplete: () => void;
}> = ({selection, onComplete}) => {
  const {char, origin} = selection;
  const displayName = char.data?.identity?.name || char.name || 'Personagem';
  const accent = /^#[0-9a-f]{6}$/i.test(char.color || '') ? char.color! : '#a855f7';
  const style = {
    '--login-card-width': `${origin.width}px`,
    '--login-card-height': `${origin.height}px`,
    '--login-origin-x': `${origin.x}px`,
    '--login-origin-y': `${origin.y}px`,
    '--login-card-accent': accent,
    '--login-reveal-duration': `${LOGIN_REVEAL_MS}ms`,
  } as React.CSSProperties;

  return createPortal(
    <>
      <div className="aurora-login-selection-stage" style={style} aria-hidden="true" data-login-selection-stage>
        <div
          className="aurora-login-selection-travel"
          onAnimationEnd={event => {
            if (event.target === event.currentTarget && event.animationName === 'aurora-login-travel') onComplete();
          }}
        >
          <div className="aurora-login-selection-spin-aura" />
          <div className="aurora-login-selection-halo" />
          <div className="aurora-login-selection-spin">
            <div className="aurora-login-selection-face aurora-login-selection-front group/card rounded-[1.75rem] bg-[#06040f] border overflow-hidden flex flex-col justify-end text-center"
              style={{borderColor: `${accent}70`, boxShadow: `0 18px 46px rgba(0,0,0,0.78), 0 0 24px ${accent}66`}}>
              <CharacterCardContents char={char} displayName={displayName} accent={accent} totalExp={safeGetTotalExp(char.data)} />
            </div>
            <div className="aurora-login-selection-face aurora-login-selection-back">
              <div className="aurora-login-selection-sigil"><Orbit size={52} strokeWidth={1.15} /><Sparkles size={19} strokeWidth={1.5} /></div>
            </div>
          </div>
          <div className="aurora-login-selection-shine" />
        </div>
      </div>
      <span className="sr-only" role="status">Preparando acesso à ficha de {displayName}</span>
    </>,
    document.body
  );
};

export const CampaignLoginScreen: React.FC<CampaignLoginScreenProps> = ({
  characters,
  campaigns,
  isLoading,
  onLoginSuccess,
}) => {
  const safeCharacters = useMemo(() => (Array.isArray(characters) ? characters : []), [characters]);
  const safeCampaigns = useMemo(() => (Array.isArray(campaigns) ? campaigns : []), [campaigns]);
  const mainCampaign = useMemo(() => getMainCampaign(safeCampaigns), [safeCampaigns]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>(
    () => mainCampaign?.id || 'main'
  );

  // Keep selectedCampaignId valid and ensure main campaign is pre-selected initially
  useEffect(() => {
    if (selectedCampaignId === '__unassigned__') return;
    if (!safeCampaigns.some((c) => c.id === selectedCampaignId)) {
      if (mainCampaign) {
        setSelectedCampaignId(mainCampaign.id);
      }
    }
  }, [safeCampaigns, mainCampaign, selectedCampaignId]);

  const unassignedCharacters = useMemo(
    () => getUnassignedCharacters(safeCharacters, safeCampaigns),
    [safeCharacters, safeCampaigns]
  );

  const visibleCharacters = useMemo(
    () => getCharactersForCampaign(selectedCampaignId, safeCharacters, safeCampaigns),
    [selectedCampaignId, safeCharacters, safeCampaigns]
  );

  const activeCampaign = useMemo(
    () => safeCampaigns.find((c) => c.id === selectedCampaignId) || null,
    [safeCampaigns, selectedCampaignId]
  );

  // Modals state
  const [selectedChar, setSelectedChar] = useState<CampaignCharacter | null>(null);
  const [isCharacterPromptOpen, setIsCharacterPromptOpen] = useState(false);
  const [charPassword, setCharPassword] = useState('');
  const [charError, setCharError] = useState<string | null>(null);
  const [charSubmitting, setCharSubmitting] = useState(false);

  const [isGmModalOpen, setIsGmModalOpen] = useState(false);
  const [gmPassword, setGmPassword] = useState('');
  const [gmError, setGmError] = useState<string | null>(null);
  const [gmSubmitting, setGmSubmitting] = useState(false);

  const [isNewSheetModalOpen, setIsNewSheetModalOpen] = useState(false);
  const [isInstallHelpOpen, setIsInstallHelpOpen] = useState(false);
  const [selection, setSelection] = useState<CharacterSelection | null>(null);
  const selectionRef = useRef<CharacterSelection | null>(null);
  const sourceCardRef = useRef<HTMLButtonElement | null>(null);
  const pendingLoginRef = useRef<{ session: Parameters<CampaignLoginScreenProps['onLoginSuccess']>[0]; characterData: any } | null>(null);
  const submittingRef = useRef(false);
  const carouselBlocked = Boolean(selection || selectedChar || isGmModalOpen || isNewSheetModalOpen || isInstallHelpOpen);
  const carousel = useLoginCarousel(visibleCharacters.length > 0, JSON.stringify([selectedCampaignId, ...visibleCharacters.map(char => char.id)]), carouselBlocked);

  const openCharacterPrompt = useCallback((char: CampaignCharacter) => {
    setSelectedChar(char);
    setIsCharacterPromptOpen(true);
    setCharPassword('');
    setCharError(null);
  }, []);

  const restoreCardFocus = useCallback(() => {
    const button = sourceCardRef.current;
    requestAnimationFrame(() => {
      if (!button?.isConnected) return;
      // Repeated visual copies are not keyboard stops. Keep the exact clicked
      // node for the reveal, but restore focus to the canonical card or region.
      if (button.hasAttribute('data-login-character')) button.focus({preventScroll: true});
      else button.closest<HTMLElement>('[data-login-carousel]')?.focus({preventScroll: true});
    });
  }, []);

  const finishSelection = useCallback(() => {
    const login = pendingLoginRef.current;
    if (!login) return;
    // Consume the validated result once, even if the timer and animation end race.
    pendingLoginRef.current = null;
    selectionRef.current = null;
    setSelection(null);
    onLoginSuccess(login.session, login.characterData);
  }, [onLoginSuccess]);

  const beginCharacterSelection = (char: CampaignCharacter, button: HTMLButtonElement) => {
    if (pendingLoginRef.current || selectionRef.current || selectedChar || isGmModalOpen || isNewSheetModalOpen) return;
    carousel.interact();
    sourceCardRef.current = button;
    openCharacterPrompt(char);
  };

  const handleCharacterPromptExited = () => {
    const char = selectedChar;
    if (!char) return;
    const button = sourceCardRef.current;
    setSelectedChar(null);
    if (!pendingLoginRef.current) {
      restoreCardFocus();
      return;
    }
    // The sheet is already authenticated; nothing must prevent access if the
    // motion preference changes or the original card no longer exists.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !button?.isConnected) {
      finishSelection();
      return;
    }
    const rect = button.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      finishSelection();
      return;
    }
    const next = {char, origin: {
      x: rect.left + rect.width / 2 - window.innerWidth / 2,
      y: rect.top + rect.height / 2 - window.innerHeight / 2,
      width: rect.width,
      height: rect.height,
    }};
    selectionRef.current = next;
    setSelection(next);
  };

  useEffect(() => {
    if (!selection) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) finishSelection();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        // Escape skips the visual transition after a successful sign-in.
        finishSelection();
      }
    };
    // animationend owns the exact five-second timeline; this is only a safety net
    // for a suspended tab or an interrupted CSS animation.
    const fallback = window.setTimeout(() => finishSelection(), LOGIN_REVEAL_MS + 100);
    motion.addEventListener('change', onMotionChange);
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(fallback);
      motion.removeEventListener('change', onMotionChange);
      window.removeEventListener('keydown', onKey);
    };
  }, [selection, finishSelection]);

  const closeCharacterPrompt = () => {
    if (charSubmitting || submittingRef.current || pendingLoginRef.current) return;
    setCharPassword('');
    setIsCharacterPromptOpen(false);
  };

  const handleCharacterLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChar || !isCharacterPromptOpen || charSubmitting || submittingRef.current || pendingLoginRef.current) return;
    if (!charPassword) {
      setCharError('Informe a senha desta ficha.');
      return;
    }
    const handle = selectedChar.username || selectedChar.id.replace(/^char-/, '');
    try {
      submittingRef.current = true;
      setCharSubmitting(true);
      setCharError(null);
      const res = await StorageApi.login(handle, charPassword, false);
      pendingLoginRef.current = {
        session: {
          role: 'player',
          username: res.user.username,
          name: res.user.name,
          color: res.color,
        },
        characterData: res.character,
      };
      setCharPassword('');
      // Preserve the prompt contents during its normal exit; the reveal starts
      // only after the shared Modal reports that its layer is gone.
      setIsCharacterPromptOpen(false);
    } catch (err: any) {
      setCharError(err?.message || 'Senha incorreta para esta ficha.');
    } finally {
      submittingRef.current = false;
      setCharSubmitting(false);
    }
  };

  const handleGmLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (gmSubmitting) return;
    if (!gmPassword) {
      setGmError('Informe a senha do Game Master.');
      return;
    }
    try {
      setGmSubmitting(true);
      setGmError(null);
      const res = await StorageApi.loginGm(gmPassword);
      setIsGmModalOpen(false);
      onLoginSuccess({
        role: 'gamemaster',
        username: 'gamemaster',
        name: res.user.name || 'Game Master',
        color: '#f59e0b',
      });
    } catch (err: any) {
      setGmError(err?.message || 'Senha do Game Master incorreta.');
    } finally {
      setGmSubmitting(false);
    }
  };

  const handleNewSheetComplete = (result: RegisteredSheetResult) => {
    setIsNewSheetModalOpen(false);
    onLoginSuccess(result.session, result.characterData, {
      startCreationWizard: true,
      revision: result.revision,
    });
  };

  return (
    <div className="min-h-screen bg-[#02000c] text-slate-100 flex flex-col relative overflow-x-clip font-sans select-none">
      <GalaxyAuroraBackground />

      {/* Ambient Space Nebulae */}
      <div className="fixed top-[-10%] left-1/2 -translate-x-1/2 w-[520px] h-[520px] bg-violet-600/12 rounded-full blur-[110px] pointer-events-none" />
      <div className="fixed bottom-[-12%] right-[12%] w-[420px] h-[420px] bg-cyan-500/10 rounded-full blur-[110px] pointer-events-none" />
      <div className="fixed top-[42%] left-[6%] w-[320px] h-[320px] bg-fuchsia-600/8 rounded-full blur-[100px] pointer-events-none" />

      {/* Main Constellation Workspace */}
      <main inert={Boolean(selection || selectedChar || isInstallHelpOpen)} data-login-phase={selection ? "animating" : selectedChar ? "prompt" : "idle"} className="aurora-login-main relative z-10 flex-1 w-full min-w-0 flex flex-col items-center">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 flex flex-col items-center">
        {/* Title & Subtitle — Logo icon opens GM login */}
        <div className="aurora-login-brand flex flex-col justify-center items-center text-center animate-in fade-in duration-300">
          <button
            type="button"
            onClick={() => {
              setGmError(null);
              setGmPassword('');
              setIsGmModalOpen(true);
            }}
            aria-label="Aurora"
            className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500/30 to-fuchsia-600/15 border border-violet-400/40 hover:border-violet-300/75 flex items-center justify-center text-violet-300 shadow-[0_0_28px_rgba(167,139,250,0.4)] hover:shadow-[0_0_34px_rgba(167,139,250,0.6)] mb-3 animate-space-float-0 cursor-pointer transition-all hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-violet-400"
          >
            <Sparkles size={26} className="text-violet-200 drop-shadow-[0_0_10px_#a855f7]" />
          </button>
          <h1 className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-200 via-white to-cyan-200 tracking-[0.18em] uppercase drop-shadow-[0_4px_24px_rgba(167,139,250,0.35)]">
            Aurora
          </h1>
          <p className="text-sm sm:text-base text-violet-200/80 font-semibold tracking-wider mt-1.5">
            Magnum Opus - O bruxo
          </p>
        </div>

        {/* Floating Campaigns Selector Bar */}
        <section
          aria-label="Campanhas ativas"
          className="aurora-login-campaigns w-full max-w-4xl flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
        >
          {safeCampaigns.map((camp, idx) => {
            const isSelected = selectedCampaignId === camp.id;
            const accent = camp.color || '#a855f7';
            const memberCount = getCharactersForCampaign(camp.id, safeCharacters, safeCampaigns).length;
            return (
              <button
                key={camp.id}
                type="button"
                onClick={() => {carousel.interact();setSelectedCampaignId(camp.id)}}
                aria-pressed={isSelected}
                style={{
                  animationDelay: `-${((idx * 1.4) % 5.4).toFixed(2)}s`,
                  borderColor: isSelected ? `${accent}aa` : 'rgba(255,255,255,0.12)',
                  boxShadow: isSelected
                    ? `0 12px 32px rgba(0,0,0,0.55), 0 0 24px ${accent}38`
                    : '0 10px 26px rgba(0,0,0,0.45)',
                }}
                className={`animate-space-float-pill group relative min-h-[46px] px-4 py-2.5 rounded-2xl backdrop-blur-xl border transition-all duration-300 flex items-center gap-2.5 cursor-pointer ${
                  isSelected
                    ? 'bg-[#0e0824]/90 text-white scale-[1.03]'
                    : 'bg-[#06040f]/75 text-white/75 hover:text-white hover:bg-[#0b071c]/85'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0 transition-transform duration-300 group-hover:scale-125"
                  style={{
                    backgroundColor: accent,
                    boxShadow: isSelected ? `0 0 10px ${accent}` : 'none',
                  }}
                />
                <div className="flex flex-col items-start text-left min-w-0">
                  <span className="text-xs sm:text-sm font-bold tracking-wide leading-tight flex items-center gap-1.5">
                    <Orbit size={13} style={{ color: accent }} className="shrink-0" />
                    <span className="truncate max-w-[200px] sm:max-w-xs">{camp.name}</span>
                  </span>
                  {camp.subtitle && (
                    <span className="text-[10px] text-white/45 leading-tight mt-0.5">
                      {camp.subtitle}
                    </span>
                  )}
                </div>
                <span
                  className={`ml-1 px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold tabular-nums border ${
                    isSelected
                      ? 'bg-white/12 border-white/20 text-white'
                      : 'bg-white/[0.04] border-white/10 text-white/55'
                  }`}
                >
                  {memberCount}
                </span>
              </button>
            );
          })}

          {/* Sem Campanha button */}
          <button
            type="button"
            onClick={() => {carousel.interact();setSelectedCampaignId('__unassigned__')}}
            aria-pressed={selectedCampaignId === '__unassigned__'}
            style={{
              animationDelay: `-${((safeCampaigns.length * 1.4) % 5.4).toFixed(2)}s`,
            }}
            className={`animate-space-float-pill min-h-[46px] px-4 py-2.5 rounded-2xl backdrop-blur-xl border transition-all duration-300 flex items-center gap-2 cursor-pointer ${
              selectedCampaignId === '__unassigned__'
                ? 'bg-[#0d0a1a]/92 border-slate-300/60 text-white shadow-[0_12px_32px_rgba(0,0,0,0.6),0_0_20px_rgba(148,163,184,0.22)] scale-[1.03]'
                : 'bg-[#06040f]/70 border-white/12 text-white/65 hover:text-white hover:border-white/25 shadow-[0_10px_26px_rgba(0,0,0,0.45)]'
            }`}
          >
            <FolderOpen size={14} className="text-slate-300 shrink-0" />
            <span className="text-xs sm:text-sm font-bold tracking-wide">Sem campanha</span>
            <span className="ml-0.5 px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold tabular-nums bg-white/[0.05] border border-white/10 text-white/65">
              {unassignedCharacters.length}
            </span>
          </button>
        </section>



        </div>

        {/* Floating Character Cards Constellation — one continuous circular strip. */}
        {isLoading && safeCharacters.length === 0 ? (
          <div className="flex flex-nowrap justify-center gap-5 sm:gap-6 w-full overflow-hidden">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="shrink-0 w-[162px] sm:w-[190px] aspect-[3/4] rounded-[1.75rem] bg-[#06040f]/60 border border-white/10 motion-safe:animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="aurora-login-cards flex flex-col items-center w-full min-w-0"
            data-login-cards data-selection={selection ? 'animating' : selectedChar ? 'prompt' : 'idle'}>
        {/* Active Campaign Divider Caption */}
        <div className="flex items-center gap-2.5 text-[11px] uppercase tracking-[0.22em] text-white/50 font-semibold max-w-full px-4 text-center">
          <Users size={13} className="text-violet-300/80" />
          <span className="truncate">
            {selectedCampaignId === '__unassigned__'
              ? 'Personagens Sem Campanha'
              : activeCampaign?.name || 'Campanha'}
          </span>
        </div>
            <div ref={carousel.viewportRef}
                className="aurora-login-carousel-viewport"
                data-login-carousel data-loop={visibleCharacters.length>0?'true':'false'}
                role="region" aria-label="Carrossel de personagens da campanha"
                tabIndex={-1}>
                <div className="aurora-login-carousel-track">
                  {(visibleCharacters.length>0?Array.from({length:carousel.copyCount},(_,copy)=>copy):[1]).map(copy=>(
                    <div key={`${selectedCampaignId}-${copy}`}
                      ref={copy===1?carousel.cycleRef:undefined}
                      className="aurora-login-carousel-cycle"
                      data-carousel-loop-copy={copy}
                      aria-hidden={copy!==1?true:undefined}>
                      {/* Creation is the first card of every identical cycle. */}
                      <button
                        type="button"
                        tabIndex={copy!==1?-1:undefined}
                        data-carousel-new-character
                        onClick={()=>{carousel.interact();setIsNewSheetModalOpen(true)}}
                        style={{animationDelay:'0s'}}
                        className="animate-space-float-0 aurora-login-carousel-card group/new relative aspect-[3/4] rounded-[1.75rem] bg-[#06040f]/55 hover:bg-[#0b071b]/80 backdrop-blur-xl border-2 border-dashed border-white/20 hover:border-white/45 overflow-hidden flex flex-col items-center justify-center p-4 text-center cursor-pointer shadow-[0_0_20px_rgba(167,139,250,0.10)] hover:shadow-[0_0_24px_rgba(167,139,250,0.20)] focus-visible:outline-2 focus-visible:outline-white"
                      >
                        <div className="w-16 h-16 rounded-full border border-dashed border-white/25 group-hover/new:border-white/50 bg-white/[0.03] group-hover/new:bg-white/[0.07] flex items-center justify-center text-white/60 group-hover/new:text-white transition-all duration-300 group-hover/new:scale-105 mb-3">
                          <UserPlus size={24} />
                        </div>
                        <span className="text-xs sm:text-sm font-bold text-white/80 group-hover/new:text-white tracking-wide">+ Novo personagem</span>
                        <span className="text-[10px] text-white/40 mt-1">Criar ficha em branco</span>
                      </button>
                      {visibleCharacters.map((char,idx)=>{
                        const displayName = char.data?.identity?.name || char.name || 'Personagem';
                        const accent = sheetColor(char.color);
                        const totalExp = safeGetTotalExp(char.data);
                        const floatClass = `animate-space-float-${(idx+1) % 3}`;
                        const delaySeconds = (((idx+1) * 1.37) % 6).toFixed(2);
                        return (
                          <button
                            key={char.id}
                            type="button"
                            tabIndex={copy!==1?-1:undefined}
                            onClick={(event)=>beginCharacterSelection(char,event.currentTarget)}
                            data-login-character={copy===1?char.id:undefined}
                            data-carousel-character={char.id}
                            data-login-selected={selection?.char.id===char.id?'true':undefined}
                            style={{
                              animationDelay:`-${delaySeconds}s`,
                              borderColor:accent,
                              boxShadow:`0 0 24px ${accent}66`,
                            }}
                            className={`${floatClass} aurora-login-carousel-card group/card relative aspect-[3/4] rounded-[1.75rem] bg-[#06040f] border overflow-hidden flex flex-col justify-end text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-white`}
                          >
                            <CharacterCardContents char={char} displayName={displayName} accent={accent} totalExp={totalExp} />
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

          </div>
        )}
        <LoginAppActions helpOpen={isInstallHelpOpen} onHelpOpenChange={setIsInstallHelpOpen} onInteract={carousel.interact} />
      </main>

      {selection && <CharacterSelectionAnimation selection={selection} onComplete={() => finishSelection()} />}

      {/* Character Card Password Modal (No username shown on landing) */}
      <Modal
        isOpen={isCharacterPromptOpen}
        onClose={closeCharacterPrompt}
        onExited={handleCharacterPromptExited}
        theme="violet"
        accentColor={sheetColor(selectedChar?.color)} className="sheet-login"
        maxWidth="sm"
        icon={<Lock size={18} />}
        title={selectedChar ? selectedChar.data?.identity?.name || selectedChar.name : 'Entrar'}
        subtitle="Digite a senha da ficha para acessar"
      >
        {selectedChar && (
          <form style={sheetAccent(selectedChar.color)} onSubmit={handleCharacterLogin} className="flex flex-col gap-4">
            <div className="sheet-panel flex items-center gap-3.5 p-3 rounded-2xl border">
              <div className="w-14 h-16 rounded-xl overflow-hidden border border-white/15 shrink-0 bg-black">
                {isWebmMedia(selectedChar.avatarUrl || '') ? (
                  <video
                    src={sanitizeAvatarUrl(selectedChar.avatarUrl || '') || DEFAULT_PORTRAIT}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={sanitizeAvatarUrl(selectedChar.avatarUrl || '') || DEFAULT_PORTRAIT}
                    alt={selectedChar.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate">
                  {selectedChar.data?.identity?.name || selectedChar.name}
                </div>
                {selectedChar.data?.identity?.origin && (
                  <div className="text-[11px] text-white/55 truncate mt-0.5">
                    {selectedChar.data.identity.origin}
                  </div>
                )}
                <div className="text-[11px] font-mono font-bold text-[color:var(--sheet-ink)] mt-1 tabular-nums">
                  {safeGetTotalExp(selectedChar.data).toLocaleString('pt-BR')} EXP
                </div>
              </div>
            </div>

            {charError && (
              <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/45 text-xs text-rose-200 flex items-center gap-2">
                <AlertCircle size={15} className="text-rose-400 shrink-0" />
                <span>{charError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1.5">
                Senha da Ficha
              </label>
              <input
                type="password"
                required
                autoFocus
                data-dialog-initial-focus
                placeholder="Digite sua senha..."
                value={charPassword}
                onChange={(e) => setCharPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-black/55 border border-white/15 focus:border-[var(--sheet-edge)] rounded-xl text-white text-sm outline-none transition-colors"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={charSubmitting}
                onClick={closeCharacterPrompt}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                theme="violet" className="sheet-primary"
                size="sm"
                disabled={charSubmitting}
                icon={
                  charSubmitting ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Lock size={14} />
                  )
                }
              >
                {charSubmitting ? 'Entrando...' : 'Abrir Ficha'}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* GM Login Modal */}
      <Modal
        isOpen={isGmModalOpen}
        onClose={() => {
          if (!gmSubmitting) setIsGmModalOpen(false);
        }}
        theme="amber"
        maxWidth="sm"
        icon={<Crown size={18} />}
        title="Acesso do Mestre"
        subtitle="Gerencie campanhas, fichas e distribuição de EXP"
      >
        <form onSubmit={handleGmLogin} className="flex flex-col gap-3.5">
          {gmError && (
            <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/45 text-xs text-rose-200 flex items-center gap-2">
              <AlertCircle size={15} className="text-rose-400 shrink-0" />
              <span>{gmError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-white/80 mb-1.5">
              Senha do Game Master
            </label>
            <input
              type="password"
              required
              autoFocus
              placeholder="Digite a senha do Mestre..."
              value={gmPassword}
              onChange={(e) => setGmPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-black/55 border border-amber-400/35 focus:border-amber-400 rounded-xl text-white text-sm outline-none transition-colors"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={gmSubmitting}
              onClick={() => setIsGmModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              theme="amber"
              size="sm"
              disabled={gmSubmitting}
              icon={
                gmSubmitting ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <ShieldCheck size={14} />
                )
              }
            >
              {gmSubmitting ? 'Verificando...' : 'Entrar como Mestre'}
            </Button>
          </div>
        </form>
      </Modal>

      {isNewSheetModalOpen && (
        <Suspense fallback={null}>
          <NewSheetRegistrationModal
            isOpen={isNewSheetModalOpen}
            onClose={() => setIsNewSheetModalOpen(false)}
            onRegistrationComplete={handleNewSheetComplete}
          />
        </Suspense>
      )}
    </div>
  );
};
