import React from 'react';
import {
  FileText,
  Swords,
  User,
  Crown,
  Lock,
  Pencil,
  Moon,
  Calculator,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import { AuthSession } from '../services/storageApi';

export interface HeaderBarProps {
  syncStatus: 'conectado' | 'carregando' | 'salvando' | 'atualizando' | 'erro';
  onRefreshSync: () => void;
  activeEnvironment: 'sheet' | 'battleTracker';
  onToggleEnvironment: (env: 'sheet' | 'battleTracker') => void;
  authSession: AuthSession | null;
  onOpenAuth: () => void;
  characterName: string;
  activeCharUsername: string;
  canEdit: boolean;
  isEditing: boolean;
  onToggleEdit: () => void;
  onOpenRest: () => void;
  onOpenFocusExp: () => void;
  onOpenGuide: () => void;
  isAuroraOpen: boolean;
  onToggleAurora: () => void;
  isGmView: boolean;
  onToggleGmView: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  syncStatus,
  onRefreshSync,
  activeEnvironment,
  onToggleEnvironment,
  authSession,
  onOpenAuth,
  characterName,
  activeCharUsername,
  canEdit,
  isEditing,
  onToggleEdit,
  onOpenRest,
  onOpenFocusExp,
  onOpenGuide,
  isAuroraOpen,
  onToggleAurora,
  isGmView,
  onToggleGmView,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#030014]/85 backdrop-blur-2xl border-b border-white/5 px-3 sm:px-6 py-2.5 sm:py-3 transition-all shadow-[0_4px_25px_rgba(0,0,0,0.5)]">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Brand & Connection Indicator */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 shrink-0">
          <span className="text-xs sm:text-sm font-semibold tracking-[0.25em] uppercase text-transparent bg-clip-text bg-gradient-to-r from-violet-300 via-fuchsia-200 to-cyan-300 drop-shadow-[0_0_12px_rgba(167,139,250,0.45)] select-none">
            Aurora
          </span>

          <button
            type="button"
            onClick={onRefreshSync}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-xs shadow-inner min-w-0 transition-colors cursor-pointer active:scale-95"
            title={
              syncStatus === 'carregando'
                ? 'Carregando dados...'
                : syncStatus === 'salvando'
                ? 'Salvando alterações...'
                : syncStatus === 'atualizando'
                ? 'Atualizando dados em tempo real...'
                : syncStatus === 'erro'
                ? 'Erro de sincronização (clique para sincronizar)'
                : 'Conectado (clique para sincronizar)'
            }
          >
            <span
              className={`w-2 h-2 rounded-full transition-all shrink-0 ${
                syncStatus === 'carregando'
                  ? 'bg-sky-400 animate-pulse'
                  : syncStatus === 'salvando'
                  ? 'bg-amber-400 animate-ping'
                  : syncStatus === 'atualizando'
                  ? 'bg-fuchsia-400 animate-pulse shadow-[0_0_8px_#e879f9]'
                  : syncStatus === 'erro'
                  ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]'
                  : 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
              }`}
            />
            <span className="hidden sm:inline text-[11px] font-medium text-white/80">
              {syncStatus === 'carregando' && 'Carregando...'}
              {syncStatus === 'salvando' && 'Salvando...'}
              {syncStatus === 'atualizando' && 'Atualizando...'}
              {syncStatus === 'conectado' && 'Conectado'}
              {syncStatus === 'erro' && 'Não salvo'}
            </span>
          </button>
        </div>

        {/* Action Controls & Navigation Modules */}
        <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-none py-0.5">
          {/* Environment Switcher: Ficha / Battle Tracker */}
          <div
            className="flex items-center p-0.5 bg-[#060212] border border-white/10 rounded-full shadow-inner gap-0.5 shrink-0"
            role="group"
            aria-label="Alternar entre Ficha e Battle Tracker"
          >
            <button
              type="button"
              onClick={() => onToggleEnvironment('sheet')}
              className={`min-w-[36px] h-8 px-2 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                activeEnvironment === 'sheet'
                  ? 'bg-violet-600 text-white shadow-[0_0_14px_rgba(168,85,247,0.6)] border border-violet-400/50'
                  : 'text-white/40 hover:text-white/80 hover:bg-white/5 border border-transparent'
              }`}
              title="Ficha do Personagem"
              aria-label="Ficha do Personagem"
            >
              <FileText size={15} className={activeEnvironment === 'sheet' ? 'drop-shadow-[0_0_6px_rgba(255,255,255,0.7)]' : ''} />
            </button>

            <button
              type="button"
              onClick={() => onToggleEnvironment('battleTracker')}
              className={`min-w-[36px] h-8 px-2 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                activeEnvironment === 'battleTracker'
                  ? 'bg-amber-500 text-black shadow-[0_0_14px_rgba(245,158,11,0.65)] font-bold border border-amber-300'
                  : 'text-amber-300/40 hover:text-amber-200 hover:bg-white/5 border border-transparent'
              }`}
              title="Battle Tracker"
              aria-label="Battle Tracker"
            >
              <Swords size={15} className={activeEnvironment === 'battleTracker' ? 'drop-shadow-[0_0_6px_rgba(0,0,0,0.5)]' : ''} />
            </button>
          </div>

          {/* User Session Profile Button */}
          <button
            type="button"
            onClick={onOpenAuth}
            className={`min-w-[40px] h-8 px-2.5 rounded-full border flex items-center gap-1.5 text-xs font-semibold cursor-pointer transition-all shadow-sm active:scale-95 ${
              authSession?.role === 'gamemaster'
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.25)]'
                : 'bg-violet-500/15 border-violet-400/40 text-violet-300 shadow-[0_0_12px_rgba(168,85,247,0.2)]'
            }`}
            title={
              authSession
                ? `Conectado como ${authSession.name || authSession.username}`
                : 'Fazer Login / Criar Conta'
            }
          >
            {authSession?.role === 'gamemaster' ? (
              <Crown size={13} className="text-amber-400 shrink-0" />
            ) : (
              <User size={13} className="text-violet-400 shrink-0" />
            )}
            <span className="hidden sm:inline max-w-[90px] truncate text-[11px]">
              {authSession?.role === 'gamemaster' ? 'Mestre' : characterName || authSession?.name || authSession?.username || 'Login'}
            </span>
          </button>

          <div className="w-px h-5 bg-white/10 mx-0.5 hidden sm:block" />

          {/* Lock / Edit Sheet Mode */}
          <button
            type="button"
            onClick={onToggleEdit}
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer active:scale-95 shrink-0 ${
              !canEdit
                ? 'bg-amber-500/10 border-amber-400/30 text-amber-300/80 cursor-not-allowed shadow-none'
                : isEditing
                ? 'bg-amber-500/20 border-amber-400/60 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.35)] ring-1 ring-amber-400/40'
                : 'bg-white/[0.03] hover:bg-emerald-500/20 border-emerald-400/30 text-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.15)]'
            }`}
            title={
              !canEdit
                ? `Ficha de @${activeCharUsername} protegida`
                : isEditing
                ? 'Editando (clique para travar)'
                : 'Travada (clique para editar)'
            }
            aria-label={isEditing ? 'Travar edição' : 'Permitir edição'}
          >
            {!canEdit ? (
              <Lock size={14} className="text-amber-400/80" />
            ) : isEditing ? (
              <Lock size={14} />
            ) : (
              <Pencil size={14} />
            )}
          </button>

          {/* Rest / Camp Button */}
          <button
            type="button"
            onClick={onOpenRest}
            className="w-8 h-8 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 active:scale-95 border border-cyan-400/40 hover:border-cyan-400 text-cyan-300 transition-all shadow-[0_0_12px_rgba(34,211,238,0.25)] cursor-pointer flex items-center justify-center shrink-0"
            title="Descanso & Acampamento"
            aria-label="Descanso"
          >
            <Moon size={15} className="fill-cyan-400/20 text-cyan-400 drop-shadow-[0_0_6px_rgba(34,211,238,0.6)]" />
          </button>

          {/* EXP Calculator Button */}
          <button
            type="button"
            onClick={onOpenFocusExp}
            className="w-8 h-8 rounded-full bg-white/[0.03] hover:bg-violet-500/20 active:scale-95 border border-violet-400/30 hover:border-violet-400/60 flex items-center justify-center text-violet-300 transition-all shadow-[0_0_15px_rgba(167,139,250,0.2)] cursor-pointer shrink-0"
            title="Focos & Calculadora de EXP"
            aria-label="Calculadora de EXP"
          >
            <Calculator size={15} className="text-violet-400 drop-shadow-[0_0_6px_rgba(167,139,250,0.6)]" />
          </button>

          {/* Help & Guide Button */}
          <button
            type="button"
            onClick={onOpenGuide}
            className="w-8 h-8 rounded-full bg-white/[0.03] hover:bg-cyan-500/15 active:scale-95 border border-cyan-400/30 hover:border-cyan-400/60 flex items-center justify-center text-cyan-300 transition-all shadow-[0_0_15px_rgba(34,211,238,0.2)] cursor-pointer shrink-0"
            title="Guia do Sistema e Atalhos"
            aria-label="Guia do Sistema"
          >
            <HelpCircle size={15} className="text-cyan-400 drop-shadow-[0_0_6px_rgba(34,211,238,0.6)]" />
          </button>

          {/* Aurora Assistant AI Toggle */}
          <button
            type="button"
            onClick={onToggleAurora}
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer relative active:scale-95 shrink-0 ${
              isAuroraOpen
                ? 'bg-gradient-to-br from-violet-600/40 via-indigo-600/40 to-cyan-500/40 border-cyan-400 text-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.45)] ring-1 ring-cyan-400/50 scale-105'
                : 'bg-white/[0.03] hover:bg-violet-500/20 border-violet-400/35 hover:border-violet-400/60 text-violet-300 hover:text-white shadow-[0_0_15px_rgba(167,139,250,0.2)]'
            }`}
            title={isAuroraOpen ? 'Fechar Aurora' : 'Aurora: Assistente Arcana'}
            aria-label="Aurora Assistente"
          >
            <Sparkles
              size={14}
              className={`text-violet-400 drop-shadow-[0_0_6px_currentColor] transition-transform ${
                isAuroraOpen ? 'text-cyan-300 rotate-12 scale-110' : ''
              }`}
            />
            {!isAuroraOpen && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_5px_#22d3ee] animate-pulse" />
            )}
          </button>

          {/* GM View Crown Toggle */}
          <button
            type="button"
            onClick={onToggleGmView}
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95 shrink-0 ${
              isGmView
                ? 'bg-amber-500/25 border-amber-400/70 text-amber-300 shadow-[0_0_18px_rgba(245,158,11,0.5)] ring-1 ring-amber-400/50'
                : 'bg-white/[0.02] border-white/10 hover:border-white/25 text-white/35 hover:text-white/60'
            }`}
            title={
              isGmView
                ? 'Visão do Mestre ativa (clique para alternar para Jogador)'
                : 'Visão do Jogador (clique para autenticar como Mestre)'
            }
            aria-label="Visão do Mestre"
          >
            <Crown
              size={14}
              className={
                isGmView
                  ? 'text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.8)] scale-110'
                  : 'text-neutral-400'
              }
            />
          </button>
        </div>
      </div>
    </header>
  );
};
