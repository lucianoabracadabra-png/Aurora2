import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  ScrollText,
  Backpack,
  Sparkles,
  NotebookPen,
  Menu,
  X,
  Moon,
  Calculator,
  HelpCircle,
  FileText,
  Swords,
  Crown,
  Lock,
  Pencil,
  Shield,
  RefreshCw,
  LogOut,
  Dices,
  Compass,
  Users,
} from 'lucide-react';
import { AuthSession } from '../services/storageApi';

export type NavTab = 'profile' | 'stats' | 'inventory' | 'magic';
export type BtNavTab = 'combat' | 'tactical';

export interface BottomNavSteps {
  profile: number;
  stats: number;
  inventory: number;
  magic: number;
  btCombat: number;
  btTactical: number;
}

export interface SheetStopItem {
  id: string;
  fallbackId?: string;
  label: string;
  badgeClass: string;
}

export interface SheetAnchorItem {
  id: string;
  label: string;
  tab: NavTab;
  step: number;
  accentClass: string;
}

export const SHEET_STOPS_BY_TAB: Record<NavTab, SheetStopItem[]> = {
  profile: [
    {
      id: 'identidade',
      label: 'Identidade',
      badgeClass: 'bg-[#090517]/95 border-violet-400/45 text-violet-200',
    },
    {
      id: 'vantagens',
      label: 'Vantagens & Desvantagens',
      badgeClass: 'bg-[#090517]/95 border-violet-400/45 text-violet-200',
    },
    {
      id: 'personalidade',
      label: 'Personalidade',
      badgeClass: 'bg-[#090517]/95 border-violet-400/45 text-violet-200',
    },
    {
      id: 'dominios',
      label: 'Domínios Elementais',
      badgeClass: 'bg-[#18051a]/95 border-fuchsia-400/45 text-fuchsia-200',
    },
    {
      id: 'spiritus',
      label: 'Spiritus',
      badgeClass: 'bg-[#18051a]/95 border-fuchsia-400/45 text-fuchsia-200',
    },
  ],
  stats: [
    {
      id: 'fisico',
      label: 'Físico',
      badgeClass: 'bg-[#17050c]/95 border-rose-400/50 text-rose-200',
    },
    {
      id: 'mental',
      label: 'Mental',
      badgeClass: 'bg-[#04141b]/95 border-cyan-400/50 text-cyan-200',
    },
    {
      id: 'social',
      label: 'Social',
      badgeClass: 'bg-[#041610]/95 border-emerald-400/50 text-emerald-200',
    },
    {
      id: 'natureza',
      label: 'Natureza Elemental',
      badgeClass: 'bg-[#0e061b]/95 border-violet-400/50 text-violet-200',
    },
    {
      id: 'hp',
      label: 'Pontos de Vida',
      badgeClass: 'bg-[#17050c]/95 border-rose-400/50 text-rose-200',
    },
  ],
  inventory: [
    {
      id: 'inv-equipamentos',
      fallbackId: 'equipamentos',
      label: 'Espaços de Equipamento',
      badgeClass: 'bg-[#171104]/95 border-amber-400/50 text-amber-200',
    },
    {
      id: 'inv-riquezas',
      fallbackId: 'equipamentos',
      label: 'Bolsa de Riquezas',
      badgeClass: 'bg-[#171104]/95 border-amber-400/50 text-amber-200',
    },
    {
      id: 'inv-mochila',
      fallbackId: 'equipamentos',
      label: 'Mochila do Aventureiro',
      badgeClass: 'bg-[#171104]/95 border-amber-400/50 text-amber-200',
    },
  ],
  magic: [
    {
      id: 'hab-especiais',
      label: 'Habilidades Especiais',
      badgeClass: 'bg-[#18051a]/95 border-fuchsia-400/50 text-fuchsia-200',
    },
  ],
};

export const SHEET_ANCHORS: SheetAnchorItem[] = [
  ...SHEET_STOPS_BY_TAB.profile.map((stop, step) => ({
    id: stop.id,
    label: stop.label,
    tab: 'profile' as NavTab,
    step,
    accentClass:
      step >= 3
        ? 'text-fuchsia-300 border-fuchsia-500/25 hover:border-fuchsia-400/60'
        : 'text-violet-300 border-violet-500/25 hover:border-violet-400/60',
  })),
  ...SHEET_STOPS_BY_TAB.stats.map((stop, step) => ({
    id: stop.id,
    label: stop.label,
    tab: 'stats' as NavTab,
    step,
    accentClass:
      step === 0 || step === 4
        ? 'text-rose-300 border-rose-500/25 hover:border-rose-400/60'
        : step === 1
        ? 'text-cyan-300 border-cyan-500/25 hover:border-cyan-400/60'
        : step === 2
        ? 'text-emerald-300 border-emerald-500/25 hover:border-emerald-400/60'
        : 'text-violet-300 border-violet-500/25 hover:border-violet-400/60',
  })),
  ...SHEET_STOPS_BY_TAB.inventory.map((stop, step) => ({
    id: stop.id,
    label: stop.label,
    tab: 'inventory' as NavTab,
    step,
    accentClass: 'text-amber-300 border-amber-500/25 hover:border-amber-400/60',
  })),
  ...SHEET_STOPS_BY_TAB.magic.map((stop, step) => ({
    id: stop.id,
    label: stop.label,
    tab: 'magic' as NavTab,
    step,
    accentClass: 'text-fuchsia-300 border-fuchsia-500/25 hover:border-fuchsia-400/60',
  })),
];

export const getBtStopsByTab = (isGmView: boolean): Record<BtNavTab, SheetStopItem[]> => ({
  combat: [
    {
      id: 'bt-timeline',
      label: 'Timeline de AP',
      badgeClass: 'bg-[#171104]/95 border-amber-400/50 text-amber-200',
    },
    {
      id: 'bt-queue',
      label: 'Fila de Turnos',
      badgeClass: 'bg-[#171104]/95 border-amber-400/50 text-amber-200',
    },
    {
      id: 'bt-combatants',
      label: 'Combatentes',
      badgeClass: 'bg-[#171104]/95 border-amber-400/50 text-amber-200',
    },
    ...(isGmView
      ? [
          {
            id: 'bt-gm',
            label: 'Painel do Mestre',
            badgeClass: 'bg-[#171104]/95 border-amber-400/50 text-amber-200',
          },
        ]
      : []),
  ],
  tactical: [
    {
      id: 'bt-summary',
      label: 'Turno & Reações',
      badgeClass: 'bg-[#090517]/95 border-violet-400/50 text-violet-200',
    },
    {
      id: 'bt-weapons',
      label: 'Resumo das Armas',
      badgeClass: 'bg-[#171104]/95 border-amber-400/50 text-amber-200',
    },
    {
      id: 'bt-equipment',
      label: 'Equipamentos',
      badgeClass: 'bg-[#04141b]/95 border-cyan-400/50 text-cyan-200',
    },
    {
      id: 'bt-rules',
      label: 'Regras de Combate',
      badgeClass: 'bg-[#090517]/95 border-violet-400/50 text-violet-200',
    },
  ],
});

export interface BottomNavProps {
  activeEnvironment: 'sheet' | 'battleTracker';
  onToggleEnvironment: (env: 'sheet' | 'battleTracker') => void;
  activeTab: NavTab;
  btActiveTab: BtNavTab;
  subSteps: BottomNavSteps;
  onSelectTab: (tab: NavTab) => void;
  onSelectBtTab: (tab: BtNavTab) => void;
  activeToast?: { label: string; badgeClass: string } | null;
  notesCount: number;
  onOpenNotes: () => void;
  // Controls migrated from top HeaderBar into Triple-Bar Main Menu
  syncStatus: 'conectado' | 'carregando' | 'salvando' | 'atualizando' | 'erro';
  onRefreshSync: () => void;
  onOpenFormRecovery?:()=>void;
  authSession: AuthSession | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  characterName: string;
  accentColor?: string;
  activeCharUsername: string;
  canEdit: boolean;
  isEditing: boolean;
  onToggleEdit: () => void;
  onOpenRest: () => void;
  onOpenFocusExp: () => void;
  onOpenGuide: () => void;
  onOpenAtlas?: () => void;
  onOpenPartyViewer?: () => void;
  partyCount?: number;
  isAuroraOpen: boolean;
  onToggleAurora: () => void;
  isGmView: boolean;
  onToggleGmView: () => void;
  rollsCount?: number;
  onOpenRollBucket?: () => void;
}

const PROFILE_STEP_THEMES = [
  {
    label: 'Identidade',
    activeClass:
      'bg-violet-500/20 text-violet-300 shadow-[0_0_15px_rgba(167,139,250,0.4)] border-transparent',
    ringStroke: '#c4b5fd',
    ringGlow: 'rgba(167,139,250,0.9)',
  },
  {
    label: 'Vantagens & Desvantagens',
    activeClass:
      'bg-violet-500/20 text-violet-300 shadow-[0_0_15px_rgba(167,139,250,0.4)] border-transparent',
    ringStroke: '#c4b5fd',
    ringGlow: 'rgba(167,139,250,0.9)',
  },
  {
    label: 'Personalidade',
    activeClass:
      'bg-violet-500/20 text-violet-300 shadow-[0_0_15px_rgba(167,139,250,0.4)] border-transparent',
    ringStroke: '#a78bfa',
    ringGlow: 'rgba(167,139,250,0.9)',
  },
  {
    label: 'Domínios Elementais',
    activeClass:
      'bg-fuchsia-500/20 text-fuchsia-300 shadow-[0_0_15px_rgba(232,121,249,0.4)] border-transparent',
    ringStroke: '#f0abfc',
    ringGlow: 'rgba(232,121,249,0.9)',
  },
  {
    label: 'Spiritus',
    activeClass:
      'bg-fuchsia-500/20 text-fuchsia-300 shadow-[0_0_15px_rgba(232,121,249,0.4)] border-transparent',
    ringStroke: '#e879f9',
    ringGlow: 'rgba(232,121,249,0.9)',
  },
] as const;

const STATS_STEP_THEMES = [
  {
    label: 'Físico',
    activeClass:
      'bg-rose-500/20 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.4)] border-transparent',
    ringStroke: '#fb7185',
    ringGlow: 'rgba(244,63,94,0.85)',
  },
  {
    label: 'Mental',
    activeClass:
      'bg-cyan-500/20 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.4)] border-transparent',
    ringStroke: '#22d3ee',
    ringGlow: 'rgba(34,211,238,0.85)',
  },
  {
    label: 'Social',
    activeClass:
      'bg-emerald-500/20 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.4)] border-transparent',
    ringStroke: '#34d399',
    ringGlow: 'rgba(16,185,129,0.85)',
  },
  {
    label: 'Natureza Elemental',
    activeClass:
      'bg-violet-500/20 text-violet-300 shadow-[0_0_15px_rgba(167,139,250,0.4)] border-transparent',
    ringStroke: '#a78bfa',
    ringGlow: 'rgba(167,139,250,0.85)',
  },
  {
    label: 'Pontos de Vida',
    activeClass:
      'bg-rose-500/20 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.45)] border-transparent',
    ringStroke: '#fb7185',
    ringGlow: 'rgba(244,63,94,0.9)',
  },
] as const;

const INVENTORY_STEP_LABELS = [
  'Equipamentos',
  'Bolsa de Riquezas',
  'Mochila do Aventureiro',
];

const MAGIC_STEP_LABELS = ['Habilidades Especiais'];

function polarToCartesian(cx: number, cy: number, radius: number, angleInDegrees: number) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: cx + radius * Math.cos(angleInRadians),
    y: cy + radius * Math.sin(angleInRadians),
  };
}

function describeArc(cx: number, cy: number, radius: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return ['M', start.x, start.y, 'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y].join(' ');
}

/**
 * Ring-of-Light segmented border around circular section-switch buttons.
 */
const RingOfLight: React.FC<{
  count: number;
  activeIndex: number;
  isTabActive: boolean;
  strokeColor: string;
  glowColor: string;
}> = ({ count, activeIndex, isTabActive, strokeColor, glowColor }) => {
  const cx = 24;
  const cy = 24;
  const r = 21.25;

  if (count <= 1) {
    return (
      <svg
        viewBox="0 0 48 48"
        className="pointer-events-none absolute -inset-[2px] w-[calc(100%+4px)] h-[calc(100%+4px)] overflow-visible"
        aria-hidden="true"
      >
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={isTabActive ? strokeColor : 'rgba(255,255,255,0.07)'}
          strokeWidth={isTabActive ? 2.75 : 1.75}
          style={
            isTabActive
              ? {
                  filter: `drop-shadow(0 0 4px ${glowColor})`,
                  transition: 'stroke 220ms ease, stroke-width 220ms ease, filter 220ms ease',
                }
              : { transition: 'stroke 220ms ease, stroke-width 220ms ease' }
          }
        />
      </svg>
    );
  }

  const gapDeg = count >= 5 ? 16 : count === 4 ? 22 : count === 3 ? 24 : 28;
  const spanDeg = (360 - count * gapDeg) / count;
  const stepDeg = 360 / count;
  const baseOffset = 360 - stepDeg + gapDeg / 2;

  return (
    <svg
      viewBox="0 0 48 48"
      className="pointer-events-none absolute -inset-[2px] w-[calc(100%+4px)] h-[calc(100%+4px)] overflow-visible"
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, idx) => {
        const startAngle = baseOffset + idx * (spanDeg + gapDeg);
        const endAngle = startAngle + spanDeg;
        const isLit = isTabActive && idx === activeIndex;
        const d = describeArc(cx, cy, r, startAngle, endAngle);

        return (
          <path
            key={idx}
            d={d}
            fill="none"
            stroke={isLit ? strokeColor : isTabActive ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.07)'}
            strokeWidth={isLit ? 2.75 : 1.75}
            strokeLinecap="round"
            style={
              isLit
                ? {
                    filter: `drop-shadow(0 0 4px ${glowColor})`,
                    transition: 'stroke 220ms ease, stroke-width 220ms ease, filter 220ms ease',
                  }
                : { transition: 'stroke 220ms ease, stroke-width 220ms ease' }
            }
          />
        );
      })}
    </svg>
  );
};

export const BottomNav: React.FC<BottomNavProps> = ({
  activeEnvironment,
  onToggleEnvironment,
  activeTab,
  btActiveTab,
  subSteps,
  onSelectTab,
  onSelectBtTab,
  activeToast,
  notesCount,
  onOpenNotes,
  syncStatus,
  onRefreshSync,
  onOpenFormRecovery,
  authSession,
  onOpenAuth,
  onLogout,
  characterName,
  accentColor,
  activeCharUsername,
  canEdit,
  isEditing,
  onToggleEdit,
  onOpenRest,
  onOpenFocusExp,
  onOpenGuide,
  onOpenAtlas,
  onOpenPartyViewer,
  partyCount = 0,
  isAuroraOpen,
  onToggleAurora,
  isGmView,
  onToggleGmView,
  rollsCount = 0,
  onOpenRollBucket,
}) => {
  const [isMainMenuOpen, setIsMainMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  const profileIdx = subSteps.profile % PROFILE_STEP_THEMES.length;
  const profileTheme = PROFILE_STEP_THEMES[profileIdx] || PROFILE_STEP_THEMES[0];

  const statsIdx = subSteps.stats % STATS_STEP_THEMES.length;
  const statsTheme = STATS_STEP_THEMES[statsIdx] || STATS_STEP_THEMES[0];

  const inventoryIdx = subSteps.inventory % INVENTORY_STEP_LABELS.length;
  const magicIdx = subSteps.magic % MAGIC_STEP_LABELS.length;

  const btStops = getBtStopsByTab(isGmView);
  const btCombatCount = btStops.combat.length;
  const btTacticalCount = btStops.tactical.length;
  const btCombatIdx = subSteps.btCombat % btCombatCount;
  const btTacticalIdx = subSteps.btTactical % btTacticalCount;

  useEffect(() => {
    if (!isMainMenuOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setIsMainMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMainMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isMainMenuOpen]);

  const syncLabel =
    syncStatus === 'carregando'
      ? 'Carregando...'
      : syncStatus === 'salvando'
      ? 'Salvando...'
      : syncStatus === 'atualizando'
      ? 'Atualizando...'
      : syncStatus === 'erro'
      ? 'Sync não confirmada'
      : 'Conectado';

  const syncDotClass =
    syncStatus === 'carregando'
      ? 'bg-sky-400 animate-pulse'
      : syncStatus === 'salvando'
      ? 'bg-amber-400 animate-ping'
      : syncStatus === 'atualizando'
      ? 'bg-fuchsia-400 animate-pulse shadow-[0_0_8px_#e879f9]'
      : syncStatus === 'erro'
      ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]'
      : 'bg-emerald-400 shadow-[0_0_8px_#34d399]';

  const navAccent = accentColor && /^#[0-9a-f]{6}$/i.test(accentColor) ? accentColor : authSession?.role === 'gamemaster' ? '#f59e0b' : '#a855f7';
  const accountLabel =
    authSession?.role === 'gamemaster'
      ? 'Mestre'
      : characterName || authSession?.name || authSession?.username || 'Login';

  return (
    <nav
      ref={navRef}
      className="cosmic-bottom-nav fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 bg-[#030014]/92 backdrop-blur-2xl border border-white/12 rounded-full px-2 py-1.5 z-50 shadow-[0_12px_40px_rgba(0,0,0,0.75)]"
      role="navigation"
      aria-label="Navegação rápida e menu principal"
    >
      {/* Triple-Bar Main Menu Drawer (Migrated Top Bar Actions) */}
      {isMainMenuOpen && (
        <div
          className="cosmic-menu-drawer absolute bottom-[calc(100%+12px)] left-1/2 -translate-x-1/2 w-[min(92vw,360px)] bg-[#070414]/96 backdrop-blur-2xl border border-violet-500/30 rounded-3xl p-4 shadow-[0_24px_60px_rgba(0,0,0,0.9),0_0_28px_rgba(167,139,250,0.18)] animate-in fade-in slide-in-from-bottom-2 duration-150 flex flex-col gap-3"
          style={{borderColor: `color-mix(in srgb, ${navAccent} 35%, transparent)`, boxShadow: `0 24px 60px rgba(0,0,0,.9), 0 0 28px color-mix(in srgb, ${navAccent} 18%, transparent)`}}
          role="dialog"
          aria-label="Menu principal"
        >
          {/* Drawer Header: Brand + Live Sync Status + Close */}
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-xs font-bold tracking-[0.22em] uppercase text-transparent bg-clip-text bg-gradient-to-r from-violet-300 via-fuchsia-200 to-cyan-300 select-none">
                Aurora
              </span>

              <button
                type="button"
                onClick={onRefreshSync}
                className="min-h-[32px] flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-[11px] font-medium text-white/80 transition-colors cursor-pointer active:scale-95 whitespace-nowrap"
                title="Sincronizar dados agora"
              >
                <span className={`w-2 h-2 rounded-full shrink-0 ${syncDotClass}`} />
                <span aria-live="polite">{syncLabel}</span>
                <RefreshCw size={11} className="text-white/45 ml-0.5 shrink-0" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsMainMenuOpen(false)}
              className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 text-white/60 hover:text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
              aria-label="Fechar menu"
            >
              <X size={16} />
            </button>
          </div>

          {onOpenFormRecovery&&<button type="button" className="min-h-[36px] px-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs font-medium text-left" onClick={()=>{setIsMainMenuOpen(false);onOpenFormRecovery()}}>Central de recuperação local</button>}
          {/* Environment Switcher: Ficha / Battle Tracker */}
          <div
            className="grid grid-cols-2 gap-1.5 p-1 bg-[#04020d] border border-white/10 rounded-2xl"
            role="group"
            aria-label="Alternar entre Ficha e Battle Tracker"
          >
            <button
              type="button"
              onClick={() => {
                setIsMainMenuOpen(false);
                onToggleEnvironment('sheet');
              }}
              className={`min-h-[44px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] whitespace-nowrap ${
                activeEnvironment === 'sheet'
                  ? 'bg-violet-600 text-white shadow-[0_0_16px_rgba(168,85,247,0.45)] border border-violet-400/50'
                  : 'text-white/55 hover:text-white hover:bg-white/[0.04] border border-transparent'
              }`}
            >
              <FileText size={15} />
              <span>Ficha</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsMainMenuOpen(false);
                onToggleEnvironment('battleTracker');
              }}
              className={`min-h-[44px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] whitespace-nowrap ${
                activeEnvironment === 'battleTracker'
                  ? 'bg-amber-500 text-black shadow-[0_0_16px_rgba(245,158,11,0.5)] border border-amber-300'
                  : 'text-amber-300/65 hover:text-amber-200 hover:bg-white/[0.04] border border-transparent'
              }`}
            >
              <Swords size={15} />
              <span>Battle Tracker</span>
            </button>
          </div>

          {/* Account, Party Viewer ("cabecinhas"), Edit Lock & Logout (single clean row) + GM View ONLY when GM login */}
          <div className="flex flex-col gap-1.5">
            <div
              className={`grid gap-1.5 items-stretch ${
                onOpenPartyViewer
                  ? 'grid-cols-[minmax(0,1fr)_auto_auto_auto]'
                  : 'grid-cols-[minmax(0,1fr)_auto_auto]'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setIsMainMenuOpen(false);
                  onOpenAuth();
                }}
                className={`min-h-[44px] px-3 rounded-2xl border flex items-center gap-2 text-xs font-semibold cursor-pointer transition-all active:scale-[0.99] min-w-0 ${
                  authSession?.role === 'gamemaster'
                    ? 'bg-amber-500/15 border-amber-400/40 text-amber-200 hover:bg-amber-500/20'
                    : 'bg-violet-500/12 border-violet-400/35 text-violet-200 hover:bg-violet-500/20'
                }`}
                style={{color: navAccent, borderColor: `color-mix(in srgb, ${navAccent} 40%, transparent)`, backgroundColor: `color-mix(in srgb, ${navAccent} 14%, transparent)`}}
                title="Trocar de conta"
              >
                {authSession?.role === 'gamemaster' ? (
                  <Crown size={14} className="shrink-0" />
                ) : (
                  <User size={14} className="shrink-0" />
                )}
                <span className="truncate">{accountLabel}</span>
              </button>

              {onOpenPartyViewer && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMainMenuOpen(false);
                    onOpenPartyViewer();
                  }}
                  className="w-11 h-11 rounded-full border bg-violet-500/12 hover:bg-violet-500/22 border-violet-400/35 text-violet-200 flex items-center justify-center transition-all cursor-pointer active:scale-95 shrink-0 relative"
                  title="Companheiros de Campanha (Modo Reduzido)"
                  aria-label="Companheiros de Campanha"
                >
                  <Users size={16} className="shrink-0" />
                  {partyCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-violet-500 border border-[#070415] text-[9px] font-mono font-black text-white flex items-center justify-center shadow-sm">
                      {partyCount}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={onToggleEdit}
                disabled={!canEdit}
                className={`w-11 h-11 rounded-full border flex items-center justify-center transition-all shrink-0 ${
                  !canEdit
                    ? 'bg-amber-500/10 border-amber-400/25 text-amber-300/70 cursor-not-allowed'
                    : isEditing
                    ? 'bg-amber-500/20 border-amber-400/60 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.28)] cursor-pointer active:scale-95'
                    : 'bg-white/[0.03] hover:bg-emerald-500/15 border-emerald-400/35 text-emerald-300 cursor-pointer active:scale-95'
                }`}
                title={
                  !canEdit
                    ? `Ficha de @${activeCharUsername} protegida`
                    : isEditing
                    ? 'Editando & Level Up ativos (clique para travar)'
                    : 'Editar ficha e evoluir'
                }
                aria-label={
                  !canEdit
                    ? `Ficha de @${activeCharUsername} protegida`
                    : isEditing
                    ? 'Encerrar edição'
                    : 'Editar ficha'
                }
              >
                {!canEdit ? (
                  <Lock size={16} className="shrink-0" />
                ) : (
                  <Pencil size={16} className="shrink-0" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMainMenuOpen(false);
                  onLogout();
                }}
                className="w-11 h-11 rounded-full border bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/35 text-rose-300 flex items-center justify-center transition-all cursor-pointer active:scale-95 shrink-0"
                title="Sair da conta"
                aria-label="Sair da conta"
              >
                <LogOut size={16} className="shrink-0" />
              </button>
            </div>

            {authSession?.role === 'gamemaster' && (
              <button
                type="button"
                onClick={() => {
                  setIsMainMenuOpen(false);
                  onToggleGmView();
                }}
                className={`w-full min-h-[44px] px-3 rounded-2xl border flex items-center justify-center gap-2 text-xs font-semibold transition-all cursor-pointer active:scale-[0.98] whitespace-nowrap ${
                  isGmView
                    ? 'bg-amber-500/20 border-amber-400/60 text-amber-200 shadow-[0_0_14px_rgba(245,158,11,0.2)]'
                    : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/10 text-white/70 hover:text-white'
                }`}
              >
                <Crown
                  size={14}
                  className={isGmView ? 'text-amber-400 shrink-0' : 'text-white/45 shrink-0'}
                />
                <span>{isGmView ? 'Modo Mestre (Ativo)' : 'Modo Mestre'}</span>
              </button>
            )}
          </div>

          {/* Utility Modals */}
          <div className="pt-2.5 border-t border-white/10 flex flex-col gap-2">
            <span className="text-[10px] uppercase tracking-widest font-semibold text-white/40 px-0.5">
              Ferramentas
            </span>
            <div className="flex items-center justify-between gap-1.5">
              {/* 1. Descanso */}
              <button
                type="button"
                onClick={() => {
                  setIsMainMenuOpen(false);
                  onOpenRest();
                }}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-300 flex items-center justify-center cursor-pointer transition-all active:scale-95 shrink-0"
                title="Descanso"
                aria-label="Descanso"
              >
                <Moon size={18} className="translate-x-[1px] -translate-y-[0.5px]" />
              </button>

              {/* 2. EXP */}
              <button
                type="button"
                onClick={() => {
                  setIsMainMenuOpen(false);
                  onOpenFocusExp();
                }}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/35 text-violet-300 flex items-center justify-center cursor-pointer transition-all active:scale-95 shrink-0"
                title="Focos & EXP"
                aria-label="Focos e EXP"
              >
                <Calculator size={18} />
              </button>

              {/* 3. Balde de Rolagem */}
              {onOpenRollBucket && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMainMenuOpen(false);
                    onOpenRollBucket();
                  }}
                  className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-300 flex items-center justify-center cursor-pointer transition-all active:scale-95 shrink-0"
                  title="Balde de Rolagem"
                  aria-label="Balde de Rolagem"
                >
                  <Dices size={18} />
                  {rollsCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-amber-400 text-black font-extrabold font-mono tabular-nums text-[9px] flex items-center justify-center shadow-[0_0_8px_rgba(245,158,11,0.55)]">
                      {rollsCount > 9 ? '9+' : rollsCount}
                    </span>
                  )}
                </button>
              )}

              {/* 4. Atlas */}
              {onOpenAtlas && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMainMenuOpen(false);
                    onOpenAtlas();
                  }}
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-orange-500/15 hover:bg-orange-500/25 border border-orange-400/35 text-orange-300 flex items-center justify-center cursor-pointer transition-all active:scale-95 shrink-0"
                  title="Atlas"
                  aria-label="Atlas"
                >
                  <Compass size={18} />
                </button>
              )}

              {/* 5. Guia */}
              <button
                type="button"
                onClick={() => {
                  setIsMainMenuOpen(false);
                  onOpenGuide();
                }}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/20 text-cyan-300 flex items-center justify-center cursor-pointer transition-all active:scale-95 shrink-0"
                title="Guia & Regras"
                aria-label="Guia e Regras"
              >
                <HelpCircle size={18} />
              </button>

              {/* 6. Aurora */}
              <button
                type="button"
                onClick={() => {
                  setIsMainMenuOpen(false);
                  onToggleAurora();
                }}
                className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full border flex items-center justify-center cursor-pointer transition-all active:scale-95 shrink-0 ${
                  isAuroraOpen
                    ? 'bg-cyan-500/25 border-cyan-400/60 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.35)]'
                    : 'bg-fuchsia-500/15 hover:bg-fuchsia-500/25 border-fuchsia-500/35 text-fuchsia-300'
                }`}
                title="Aurora"
                aria-label="Aurora"
              >
                <Sparkles size={18} className="translate-x-[0.5px]" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Arrival Label Toast */}
      {activeToast && !isMainMenuOpen && (
        <div
          className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full border backdrop-blur-xl text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shadow-lg animate-in fade-in slide-in-from-bottom-1 duration-150 ${activeToast.badgeClass}`}
        >
          {activeToast.label}
        </div>
      )}

      <div className="flex items-center gap-1 sm:gap-1.5">
        {activeEnvironment === 'sheet' ? (
          <>
            {/* 1º Switch: Perfil (5 paradas — Identidade -> Vantagens -> Personalidade -> Domínios -> Spiritus) */}
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 ${
                activeTab === 'profile'
                  ? profileTheme.activeClass
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
              }`}
              title={`Perfil (${profileIdx + 1}/5): ${profileTheme.label}`}
              aria-label={`Perfil: ${profileTheme.label}`}
            >
              {activeTab === 'profile' && (
                <RingOfLight
                  count={PROFILE_STEP_THEMES.length}
                  activeIndex={profileIdx}
                  isTabActive={true}
                  strokeColor={profileTheme.ringStroke}
                  glowColor={profileTheme.ringGlow}
                />
              )}
              <User
                size={18}
                className={`${activeTab === 'profile' ? 'drop-shadow-[0_0_8px_currentColor]' : ''} transition-transform`}
              />
            </button>

            {/* 2º Switch: Atributos & Vida (5 paradas — Físico -> Mental -> Social -> Natureza -> Pontos de Vida) */}
            <button
              type="button"
              onClick={() => onSelectTab('stats')}
              className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 ${
                activeTab === 'stats'
                  ? statsTheme.activeClass
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
              }`}
              title={`Atributos & PV (${statsIdx + 1}/5): ${statsTheme.label}`}
              aria-label={`Atributos e Vida: ${statsTheme.label}`}
            >
              {activeTab === 'stats' && (
                <RingOfLight
                  count={STATS_STEP_THEMES.length}
                  activeIndex={statsIdx}
                  isTabActive={true}
                  strokeColor={statsTheme.ringStroke}
                  glowColor={statsTheme.ringGlow}
                />
              )}
              <ScrollText
                size={18}
                className={`translate-x-[0.5px] -translate-y-[0.5px] ${activeTab === 'stats' ? 'drop-shadow-[0_0_8px_currentColor]' : ''} transition-transform`}
              />
            </button>

            {/* 3º Switch: Inventário & Mochila (3 paradas — Equipamentos -> Bolsa -> Mochila) */}
            <button
              type="button"
              onClick={() => onSelectTab('inventory')}
              className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 ${
                activeTab === 'inventory'
                  ? 'bg-amber-500/20 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.35)]'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
              }`}
              title={`Inventário (${inventoryIdx + 1}/3): ${INVENTORY_STEP_LABELS[inventoryIdx]}`}
              aria-label={`Inventário: ${INVENTORY_STEP_LABELS[inventoryIdx]}`}
            >
              {activeTab === 'inventory' && (
                <RingOfLight
                  count={INVENTORY_STEP_LABELS.length}
                  activeIndex={inventoryIdx}
                  isTabActive={true}
                  strokeColor="#fcd34d"
                  glowColor="rgba(245,158,11,0.9)"
                />
              )}
              <Backpack
                size={18}
                className={`${activeTab === 'inventory' ? 'drop-shadow-[0_0_8px_currentColor]' : ''} transition-transform`}
              />
            </button>

            {/* 4º Switch: Habilidades Especiais (1 parada) */}
            <button
              type="button"
              onClick={() => onSelectTab('magic')}
              className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 ${
                activeTab === 'magic'
                  ? 'bg-fuchsia-500/20 text-fuchsia-300 shadow-[0_0_15px_rgba(232,121,249,0.4)]'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
              }`}
              title={`Habilidades Especiais (${MAGIC_STEP_LABELS[magicIdx]})`}
              aria-label={`Habilidades: ${MAGIC_STEP_LABELS[magicIdx]}`}
            >
              {activeTab === 'magic' && (
                <RingOfLight
                  count={MAGIC_STEP_LABELS.length}
                  activeIndex={magicIdx}
                  isTabActive={true}
                  strokeColor="#f0abfc"
                  glowColor="rgba(232,121,249,0.9)"
                />
              )}
              <Sparkles
                size={18}
                className={activeTab === 'magic' ? 'drop-shadow-[0_0_8px_currentColor]' : ''}
              />
            </button>
          </>
        ) : (
          <>
            {/* Battle Tracker Switch 1: Combate (Timeline -> Fila -> Combatentes [-> GM]) */}
            <button
              type="button"
              onClick={() => onSelectBtTab('combat')}
              className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 ${
                btActiveTab === 'combat'
                  ? 'bg-amber-500/20 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.4)]'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
              }`}
              title={`Combate (${btCombatIdx + 1}/${btCombatCount}): ${btStops.combat[btCombatIdx]?.label}`}
              aria-label="Blocos de Combate"
            >
              {btActiveTab === 'combat' && (
                <RingOfLight
                  count={btCombatCount}
                  activeIndex={btCombatIdx}
                  isTabActive={true}
                  strokeColor="#fbbf24"
                  glowColor="rgba(245,158,11,0.9)"
                />
              )}
              <Swords
                size={18}
                className={btActiveTab === 'combat' ? 'drop-shadow-[0_0_8px_currentColor]' : ''}
              />
            </button>

            {/* Battle Tracker Switch 2: Painel Tático (Resumo -> Armas -> Equipamentos -> Regras) */}
            <button
              type="button"
              onClick={() => onSelectBtTab('tactical')}
              className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 ${
                btActiveTab === 'tactical'
                  ? 'bg-violet-500/20 text-violet-300 shadow-[0_0_15px_rgba(167,139,250,0.4)]'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
              }`}
              title={`Tático (${btTacticalIdx + 1}/${btTacticalCount}): ${btStops.tactical[btTacticalIdx]?.label}`}
              aria-label="Painel Tático do Jogador"
            >
              {btActiveTab === 'tactical' && (
                <RingOfLight
                  count={btTacticalCount}
                  activeIndex={btTacticalIdx}
                  isTabActive={true}
                  strokeColor="#c4b5fd"
                  glowColor="rgba(167,139,250,0.9)"
                />
              )}
              <Shield
                size={18}
                className={btActiveTab === 'tactical' ? 'drop-shadow-[0_0_8px_currentColor]' : ''}
              />
            </button>
          </>
        )}

        <div className="w-px h-5 bg-white/10 mx-0.5" aria-hidden="true" />

        {/* Caderno de Anotações */}
        <button
          type="button"
          onClick={onOpenNotes}
          className="flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 text-slate-400 hover:text-violet-300 hover:bg-violet-500/15 relative group cursor-pointer active:scale-95"
          title="Caderno de Anotações"
          aria-label="Anotações"
        >
          <NotebookPen size={18} className="group-hover:scale-105 transition-transform" />
          {notesCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-violet-500 text-black font-extrabold font-mono tabular-nums text-[10px] flex items-center justify-center shadow-[0_0_8px_rgba(167,139,250,0.6)]">
              {notesCount > 9 ? '9+' : notesCount}
            </span>
          )}
        </button>

        {/* Menu Principal (Triplo Risco — substitui o antigo menu superior & âncoras) */}
        <button
          type="button"
          onClick={() => setIsMainMenuOpen((prev) => !prev)}
          className={`flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 border relative ${
            isMainMenuOpen
              ? 'bg-violet-500/25 text-white border-violet-400/60 shadow-[0_0_14px_rgba(167,139,250,0.4)]'
              : isEditing || isGmView
              ? 'text-amber-300 hover:bg-amber-500/15 border-amber-400/35'
              : 'text-slate-300 hover:text-white hover:bg-white/10 border-transparent'
          }`}
          style={{color: navAccent, borderColor: `color-mix(in srgb, ${navAccent} ${isMainMenuOpen ? 60 : 30}%, transparent)`, backgroundColor: `color-mix(in srgb, ${navAccent} ${isMainMenuOpen ? 22 : 8}%, transparent)`, boxShadow: isMainMenuOpen ? `0 0 14px color-mix(in srgb, ${navAccent} 35%, transparent)` : undefined}}
          title="Menu principal"
          aria-label="Menu principal"
          aria-expanded={isMainMenuOpen}
        >
          {isMainMenuOpen ? <X size={18} /> : <Menu size={18} />}
          {syncStatus === 'erro' && !isMainMenuOpen && (
            <span
              className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_6px_#f43f5e]"
              aria-hidden="true"
            />
          )}
        </button>
      </div>
    </nav>
  );
};

