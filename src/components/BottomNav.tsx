import type {DockTool} from './ui/DockReturn';
import {AppGrid} from './AppGrid';
import type {CalendarAppId} from '../utils/calendarApps';
import {lazyWithRetry} from '../utils/lazyWithRetry';
import type {Environment} from '../utils/navigationContext';
import {HQ_STOPS,type HqNavTab} from '../utils/headquartersNavigation';
import {sheetAccent} from '../utils/sheetAccent';
import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  ScrollText,
  Backpack,
  Sparkles, WandSparkles,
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
  TrendingUp, Settings2, Bell, ArrowLeft,
  Shield,
  HeartPulse, HardDrive,
  LogOut,
  Dices,
  Compass,
  Users, Castle, Building2, CalendarDays, Flame,
} from 'lucide-react';
import { AuthSession } from '../services/storageApi';
const AppFolderGrid=lazyWithRetry(()=>import('./AppFolderGrid'),'/src/components/AppFolderGrid.tsx','AppFolderGrid');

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
      badgeClass: 'bg-[var(--cosmic-modal)]/95 border-violet-400/45 text-violet-200',
    },
    {
      id: 'vantagens',
      label: 'Vantagens & Desvantagens',
      badgeClass: 'bg-[var(--cosmic-modal)]/95 border-violet-400/45 text-violet-200',
    },
    {
      id: 'personalidade',
      label: 'Personalidade',
      badgeClass: 'bg-[var(--cosmic-modal)]/95 border-violet-400/45 text-violet-200',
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
      badgeClass: 'bg-[var(--cosmic-modal)]/95 border-violet-400/50 text-violet-200',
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
      badgeClass: 'bg-[var(--cosmic-modal)]/95 border-violet-400/50 text-violet-200',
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
      badgeClass: 'bg-[var(--cosmic-modal)]/95 border-violet-400/50 text-violet-200',
    },
  ],
});

export interface BottomNavProps {
  activeEnvironment: Environment;
  onToggleEnvironment: (env: Environment) => void;
  hqNav?:{tab:HqNavTab;step:number};
  onSelectHqTab?:(tab:HqNavTab)=>void;
  activeTab: NavTab;
  btActiveTab: BtNavTab;
  subSteps: BottomNavSteps;
  onSelectTab: (tab: NavTab) => void;
  onSelectBtTab: (tab: BtNavTab) => void;
  activeToast?: { label: string; badgeClass: string } | null;
  notesCount: number;
  onOpenNotes: () => void;
  onBattleQuick?: (tool: 'sheet' | 'equipment' | 'allies') => void;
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
  onOpenFocusExp: (restore?:()=>void) => void;
  onDockLaunch: (tool:DockTool,restore:()=>void)=>void;
  onOpenGuide: () => void;
  onOpenAtlas?: () => void;
  onOpenPartyViewer?: () => void;
  onOpenHeadquarters?: () => void;
  onOpenCalendar?: (entry:CalendarAppId) => void;
  onOpenAurora: (entry:'gemini'|'groq'|'nlp'|'config')=>void;
  onOpenSettings: () => void;
  onOpenNotifications: () => void;
  unreadCount: number;
  isGmView: boolean;
  onToggleGmView: () => void;
  onOpenRollBucket?: () => void;
  onOpenSpellCalculator?: () => void;
  onOpenRitualCalculator?: () => void;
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
  hqNav={tab:"overview",step:0},onSelectHqTab,
  activeTab,
  btActiveTab,
  subSteps,
  onSelectTab,
  onSelectBtTab,
  activeToast,
  notesCount,
  onOpenNotes, onBattleQuick,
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
  onDockLaunch,
  onOpenGuide,
  onOpenAtlas,
  onOpenPartyViewer,
  onOpenHeadquarters,onOpenCalendar,
  onOpenAurora, onOpenSettings, onOpenNotifications, unreadCount,
  isGmView,
  onToggleGmView,
  onOpenRollBucket,
  onOpenSpellCalculator,
  onOpenRitualCalculator,
}) => {
  const [folder,setFolder] = useState<'aurora'|'calendars'|null>(null);
  const [isMainMenuOpen, setIsMainMenuOpen] = useState(false);
  useEffect(()=>{if (!isMainMenuOpen) setFolder(null)},[isMainMenuOpen]);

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
        if (folder) setFolder(null); else setIsMainMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isMainMenuOpen,folder]);

  const navAccent = accentColor && /^#[0-9a-f]{6}$/i.test(accentColor) ? accentColor : authSession?.role === 'gamemaster' ? '#f59e0b' : '#a855f7';
  const inHQ=activeEnvironment==='headquarters';
  const accountLabel = characterName || authSession?.name || authSession?.username || 'Login';
  const openFolder = () => setFolder('aurora');
  const openCalendarFolder = () => setFolder('calendars');
  const launch = (action: () => void) => { if (action !== openFolder && action !== openCalendarFolder) setIsMainMenuOpen(false); action(); };
  const restoreDock = () => { setFolder(folder); setIsMainMenuOpen(true); };
  const dockApp = (tool:DockTool,action?:()=>void) => action?()=>{onDockLaunch(tool,restoreDock);action()}:undefined;
  const apps = [
    { id: 'edit', label: isEditing ? 'Concluir' : 'Evoluir', name: inHQ ? (isEditing?'Salvar QG':'Editar QG') : isEditing ? 'Encerrar edição' : 'Editar ficha', Icon: TrendingUp, color: isEditing ? 'bg-amber-500/20 border-amber-400/60 text-amber-200' : 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300', run: onToggleEdit, disabled: !canEdit, title: isEditing ? 'Encerrar edição' : 'Travada (clique para editar)' },
    { id: 'exp', label: 'EXP', name: inHQ?'Experiência e melhorias do QG':'Focos e EXP', Icon: Calculator, color: 'bg-violet-500/15 border-violet-500/35 text-violet-300', run: inHQ?()=>onOpenFocusExp(restoreDock):dockApp('exp',onOpenFocusExp) },
    { id: 'rest', label: 'Descanso', Icon: Moon, color: 'bg-cyan-500/15 border-cyan-500/35 text-cyan-300', run: dockApp('rest',onOpenRest) },
    { id: 'dice', label: 'Dados', name: 'Balde de Rolagem', Icon: Dices, color: 'bg-amber-500/15 border-amber-500/35 text-amber-300', run: dockApp('dice',onOpenRollBucket) },
    { id: 'spells', label: 'Magias', name: 'Calculadora de Magias', Icon: WandSparkles, color: 'bg-fuchsia-500/15 border-fuchsia-400/35 text-fuchsia-200', run: dockApp('spells',onOpenSpellCalculator) },
    { id: 'rituals', label: 'Rituais', name: 'Calculadora de Rituais', Icon: Flame, color: 'bg-amber-500/15 border-amber-400/35 text-amber-200', run: dockApp('rituals',onOpenRitualCalculator) },
    { id: 'party', label: 'Grupo', name: 'Companheiros de Campanha', Icon: Users, color: 'bg-violet-500/12 border-violet-400/35 text-violet-200', run: dockApp('party',onOpenPartyViewer) },
    { id: 'headquarters', label: 'QG', name: 'Quartel-general da campanha', Icon: Castle, color: 'bg-amber-500/15 border-amber-400/35 text-amber-200', run: onOpenHeadquarters, disabled:inHQ },
    { id: 'calendar', label: 'Calendários', name:'Pasta de calendários', Icon:CalendarDays, color:'bg-cyan-500/15 border-cyan-400/35 text-cyan-200', run:onOpenCalendar?openCalendarFolder:undefined },
    { id: 'notes', label: 'Notas', name: 'Anotações', Icon: NotebookPen, color: 'bg-violet-500/10 border-violet-400/30 text-slate-300', run: dockApp('notes',onOpenNotes), count: notesCount },
    { id: 'atlas', label: 'Atlas', Icon: Compass, color: 'bg-orange-500/15 border-orange-500/35 text-orange-300', run: dockApp('atlas',onOpenAtlas) },
    { id: 'guide', label: 'Guia', name: 'Guia e Regras', Icon: HelpCircle, color: 'bg-white/[0.06] border-white/20 text-cyan-300', run: dockApp('guide',onOpenGuide) },
    {id:'aurora',label:'Aurora',Icon:Sparkles,color:'bg-fuchsia-500/15 border-fuchsia-500/35 text-fuchsia-300',run:openFolder},
    {id:'environment',label:activeEnvironment === 'sheet' ? 'Combate' : 'Ficha',name:activeEnvironment === 'sheet' ? 'Battle Tracker' : 'Ficha',
      Icon:activeEnvironment === 'sheet' ? Swords : FileText,color:activeEnvironment==='sheet'?'bg-amber-500/15 border-amber-400/35 text-amber-300':'bg-sky-500/15 border-sky-400/35 text-sky-300',
      run:()=>onToggleEnvironment(activeEnvironment==='sheet'?'battleTracker':'sheet')},
    ...(inHQ?[{id:'battle-environment',label:'Combate',name:'Battle Tracker',Icon:Swords,color:'bg-amber-500/15 border-amber-400/35 text-amber-300',run:()=>onToggleEnvironment('battleTracker')}]:[]),
    {id:'notifications',label:'Avisos',name:'Notificações',Icon:Bell,color:'bg-amber-500/15 border-amber-400/35 text-amber-300',run:dockApp('notifications',onOpenNotifications),count:unreadCount},
    {id:'settings',label:'Ajustes',name:'Configurações',Icon:Settings2,color:'bg-white/5 border-white/20 text-slate-200',run:dockApp('settings',onOpenSettings)},
    { id: 'recovery', label: 'Recuperar', name: 'Central de recuperação local', Icon: HardDrive, color: 'bg-amber-500/15 border-amber-500/35 text-amber-300', run: dockApp('recovery',onOpenFormRecovery) },
    ...(authSession?.role === 'gamemaster' ? [{ id: 'gm', label: isGmView ? 'Sair do GM' : 'Mestre', name: 'Modo Mestre', Icon: Crown, color: 'bg-amber-500/15 border-amber-500/35 text-amber-300', run: onToggleGmView }] : []),
  ].filter(app=>!inHQ||!['rest','notes','headquarters','recovery'].includes(app.id));
  const drawerAction = 'size-11 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center shrink-0 cursor-pointer';

  return <>
    {isMainMenuOpen && <div aria-hidden="true" className="fixed inset-0 z-[49] backdrop-blur-[5px] bg-transparent" onClick={() => setIsMainMenuOpen(false)}/>}
    <nav
      ref={navRef} style={sheetAccent(navAccent)}
      className="cosmic-bottom-nav fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 bg-[#030014]/92 backdrop-blur-2xl border border-white/12 rounded-full px-2 py-1.5 z-50 shadow-[0_12px_40px_rgba(0,0,0,0.75)]"
      role="navigation"
      aria-label="Navegação rápida e menu principal"
    >
      {/* Triple-Bar Main Menu Drawer (Migrated Top Bar Actions) */}
      {isMainMenuOpen && (
        <div
          className="cosmic-menu-drawer absolute bottom-[calc(100%+12px)] left-1/2 -translate-x-1/2 w-[min(92vw,360px)] bg-[var(--cosmic-modal)]/95 backdrop-blur-2xl border border-violet-500/30 rounded-3xl p-4 shadow-[0_24px_60px_rgba(0,0,0,0.9),0_0_28px_rgba(167,139,250,0.18)] animate-in fade-in slide-in-from-bottom-2 duration-150 flex flex-col gap-3"
          style={{borderColor:'var(--sheet-edge)',background:'linear-gradient(155deg,var(--sheet-soft),var(--cosmic-modal) 42%)',boxShadow:'0 12px 40px #000b,0 0 28px var(--sheet-glow)'}}
          role="dialog"
          aria-label="Menu principal"
        >
          <div className="flex items-center justify-between">
            {folder ? <button type="button" aria-label="Voltar aos apps" className="flex items-center gap-2 h-11 cursor-pointer font-semibold" onClick={()=>setFolder(null)}><ArrowLeft size={18}/> {folder==='calendars'?'Calendários':'Aurora'}</button>
              : <span className="flex gap-2 items-center font-semibold text-base text-white"><Sparkles size={19} style={{color:'var(--sheet-ink)'}}/>Aurora</span>}
            <button type="button" className="cosmic-close cursor-pointer" onClick={() => setIsMainMenuOpen(false)} aria-label="Fechar menu"><X size={17}/></button>
          </div>
          {!folder && <div className="flex items-center gap-2">
            <button type="button" aria-label="Configurar ficha" title={accountLabel} onClick={() => launch(()=>{onDockLaunch('auth',restoreDock);onOpenAuth()})} className="min-w-0 flex-1 cursor-pointer rounded-full border h-11 flex items-center px-3 gap-2 text-sm font-semibold"
              style={{background:"var(--sheet-fill)",borderColor:"var(--sheet-edge)",color:"white",boxShadow:"0 0 18px var(--sheet-glow)"}}>
              <User size={16} className="shrink-0"/><span className="truncate">{accountLabel}</span>
            </button>
            <button type="button" className={drawerAction+' text-rose-300'} aria-label="Sair da conta" title="Sair da ficha" onClick={() => launch(onLogout)}><LogOut size={17}/></button>
          </div>}
          <div key={folder??'home'} className={folder?'aurora-folder':'aurora-apps'}>
            {folder?<React.Suspense fallback={<div className="h-20 animate-pulse rounded-xl bg-white/5" aria-label="Carregando apps"/>}><AppFolderGrid folder={folder} gm={isGmView} username={authSession?.username} onOpen={onOpenCalendar?entry=>{onDockLaunch('calendar',restoreDock);onOpenCalendar(entry)}:undefined} onOpenAurora={entry=>{onDockLaunch('aurora',restoreDock);onOpenAurora(entry)}} launch={launch}/></React.Suspense>:<AppGrid apps={apps} storageKey={'aurora.apps.v1.'+authSession?.username} launch={launch}/>}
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

      <div className="aurora-dock" data-battle={activeEnvironment === 'battleTracker'}>
        {inHQ ? (
          <>
            {([{tab:'overview',Icon:Castle},{tab:'stats',Icon:ScrollText},{tab:'facilities',Icon:Building2},{tab:'inventory',Icon:Backpack}] as const).map(({tab,Icon})=>{
              const active=hqNav.tab===tab,stops=HQ_STOPS[tab],step=active?hqNav.step:0;
              const color=tab==='stats'?['#fb7185','#22d3ee','#34d399'][step]:'#d6b578';
              return <button key={tab} type="button" title={stops[step]?.label} aria-label={'QG: '+stops[step]?.label} aria-pressed={active} onClick={()=>onSelectHqTab?.(tab)}
                className={'relative size-11 rounded-full flex items-center justify-center transition-all duration-300 active:scale-95 '+(active?'bg-white/10':'text-slate-400 hover:text-slate-200')}
                style={active?{color,boxShadow:'0 0 14px '+color+'35'}:undefined}>
                {active&&<RingOfLight count={stops.length} activeIndex={step} isTabActive strokeColor={color} glowColor={color}/>}
                <Icon size={18}/>
              </button>
            })}
          </>
        ) : activeEnvironment === 'sheet' ? (
          <>
            {/* 1º Switch: Perfil (5 paradas — Identidade -> Vantagens -> Personalidade -> Domínios -> Spiritus) */}
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 ${
                activeTab === 'profile'
                  ? profileTheme.activeClass
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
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
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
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
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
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
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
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
              <WandSparkles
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
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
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
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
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

        {activeEnvironment === 'battleTracker' && <>
            <button type="button" title="Resumo da ficha" aria-label="Resumo da ficha" onClick={() => onBattleQuick?.('sheet')} className="text-slate-400 hover:text-slate-200"><FileText size={19}/></button>
            <button type="button" title="Equipamentos" aria-label="Equipamentos" onClick={() => onBattleQuick?.('equipment')} className="text-slate-400 hover:text-slate-200"><Backpack size={19}/></button>
            <button type="button" title="Saúde do grupo" aria-label="Saúde do grupo" onClick={() => onBattleQuick?.('allies')} className="text-slate-400 hover:text-slate-200"><HeartPulse size={19}/></button>
          </>}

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
          style={{color:"white",borderColor:"var(--sheet-edge)",background:"linear-gradient(135deg,var(--sheet-fill),var(--sheet-soft))",boxShadow:"inset 0 0 10px var(--sheet-glow),0 0 20px var(--sheet-glow)"}}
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
  </>;
};


