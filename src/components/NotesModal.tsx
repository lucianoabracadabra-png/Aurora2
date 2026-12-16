import React, { useState, useMemo, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { 
  X, 
  Plus, 
  Search, 
  Pin, 
  Trash2, 
  Copy, 
  Check, 
  NotebookPen, 
  FileText,
  Compass,
  Sparkles,
  Package,
  Users,
  Eye,
  Layers,
  ArrowLeft,
  Bell,
  ChevronRight
} from 'lucide-react';
import { CharacterNote, SheetNotification } from '../types';
import { ConfirmModal } from './ui/ConfirmModal';
import { AutoGrowTextarea } from './ui/AutoGrowTextarea';
import { useModalLayer } from '../utils/modalStack';
import {
  clearNotifications,
  countUnreadNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  removeNotification,
} from '../utils/sheetNotifications';

import { lazyWithRetry } from '../utils/lazyWithRetry';

const NotificationHistoryModal = lazyWithRetry(
  () =>
    import('./modals/NotificationHistoryModal').then((m) => ({
      default: m.NotificationHistoryModal,
    })),
  '/src/components/modals/NotificationHistoryModal.tsx',
  'NotificationHistoryModal'
);

interface Props {
  isOpen: boolean;
  onClose: () => void;
  notes: CharacterNote[];
  onUpdateNotes: (notes: CharacterNote[]) => void;
  notifications?: SheetNotification[];
  onUpdateNotifications?: (notifications: SheetNotification[]) => void;
  accentColor?: string;
  readonly?: boolean;
  pinnedOnScreenNoteId?: string | null;
  onTogglePinOnScreen?: (noteId: string) => void;
  initialNoteId?: string | null;
}

const CATEGORY_LIST = ['Geral', 'Missão', 'Pistas', 'Magia', 'Itens', 'NPCs', 'Segredos'] as const;

const CATEGORY_MAP: Record<string, { icon: React.ElementType; label: string }> = {
  all: { icon: Layers, label: 'Todas' },
  Geral: { icon: FileText, label: 'Geral' },
  Missão: { icon: Compass, label: 'Missão' },
  Pistas: { icon: Search, label: 'Pistas' },
  Magia: { icon: Sparkles, label: 'Magia' },
  Itens: { icon: Package, label: 'Itens' },
  NPCs: { icon: Users, label: 'NPCs' },
  Segredos: { icon: Eye, label: 'Segredos' },
};

const COLOR_MAP: Record<string, { 
  border: string; 
  borderSoft: string;
  bg: string; 
  text: string; 
  badge: string; 
  glow: string; 
  dot: string;
  modalTint: string;
  ambientGlow: string;
}> = {
  amber: {
    border: 'border-amber-500/40',
    borderSoft: 'border-amber-500/20',
    bg: 'bg-amber-500/10',
    text: 'text-amber-300',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    glow: 'shadow-[0_0_12px_rgba(245,158,11,0.25)]',
    dot: 'bg-amber-400',
    modalTint: 'bg-amber-950/25',
    ambientGlow: 'from-amber-500/15 via-amber-950/15 to-transparent',
  },
  cyan: {
    border: 'border-cyan-500/40',
    borderSoft: 'border-cyan-500/20',
    bg: 'bg-cyan-500/10',
    text: 'text-cyan-300',
    badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    glow: 'shadow-[0_0_12px_rgba(34,211,238,0.25)]',
    dot: 'bg-cyan-400',
    modalTint: 'bg-cyan-950/25',
    ambientGlow: 'from-cyan-500/15 via-cyan-950/15 to-transparent',
  },
  rose: {
    border: 'border-rose-500/40',
    borderSoft: 'border-rose-500/20',
    bg: 'bg-rose-500/10',
    text: 'text-rose-300',
    badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    glow: 'shadow-[0_0_12px_rgba(244,63,94,0.25)]',
    dot: 'bg-rose-400',
    modalTint: 'bg-rose-950/25',
    ambientGlow: 'from-rose-500/15 via-rose-950/15 to-transparent',
  },
  emerald: {
    border: 'border-emerald-500/40',
    borderSoft: 'border-emerald-400/20',
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-300',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    glow: 'shadow-[0_0_12px_rgba(52,211,153,0.25)]',
    dot: 'bg-emerald-400',
    modalTint: 'bg-emerald-950/25',
    ambientGlow: 'from-emerald-500/15 via-emerald-950/15 to-transparent',
  },
  violet: {
    border: 'border-violet-500/40',
    borderSoft: 'border-violet-500/20',
    bg: 'bg-violet-500/10',
    text: 'text-violet-300',
    badge: 'bg-violet-500/20 text-violet-300 border-violet-500/40',
    glow: 'shadow-[0_0_12px_rgba(167,139,250,0.25)]',
    dot: 'bg-violet-400',
    modalTint: 'bg-violet-950/25',
    ambientGlow: 'from-violet-500/15 via-violet-950/15 to-transparent',
  },
  slate: {
    border: 'border-white/20',
    borderSoft: 'border-white/10',
    bg: 'bg-white/5',
    text: 'text-slate-300',
    badge: 'bg-white/10 text-white/70 border-white/20',
    glow: 'shadow-[0_0_12px_rgba(255,255,255,0.1)]',
    dot: 'bg-slate-300',
    modalTint: 'bg-slate-900/30',
    ambientGlow: 'from-white/10 via-slate-900/15 to-transparent',
  },
};

export const NotesModal: React.FC<Props> = ({
  isOpen,
  onClose,
  notes = [],
  onUpdateNotes,
  notifications = [],
  onUpdateNotifications,
  accentColor,
  readonly = false,
  pinnedOnScreenNoteId,
  onTogglePinOnScreen,
  initialNoteId,
}) => {
  const [editingNoteId, setEditingNoteId] = useState<string | null>(initialNoteId || null);
  const [isNotificationsModalOpen, setIsNotificationsModalOpen] = useState(false);

  React.useEffect(() => {
    if (initialNoteId !== undefined) {
      setEditingNoteId(initialNoteId);
    }
  }, [initialNoteId]);

  React.useEffect(() => {
    if (!isOpen) {
      setIsNotificationsModalOpen(false);
    }
  }, [isOpen]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteNote, setConfirmDeleteNote] = useState<CharacterNote | null>(null);
  const modalLayer = useModalLayer(isOpen, 80);

  const sortedNotifications = useMemo(
    () => [...notifications].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
    [notifications]
  );
  const unreadNotificationsCount = useMemo(
    () => countUnreadNotifications(sortedNotifications),
    [sortedNotifications]
  );
  const latestNotification = sortedNotifications[0] || null;
  const showNotificationsEntry = useMemo(() => {
    if (selectedCategoryFilter !== 'all') return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      'notificações notificacoes exp mestre atributos vantagens ouro itens'.includes(q) ||
      sortedNotifications.some(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.message.toLowerCase().includes(q)
      )
    );
  }, [selectedCategoryFilter, searchQuery, sortedNotifications]);

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalLayer.isTopLayer()) {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, modalLayer]);

  // Active note currently being edited in Modal 2
  const activeNote = useMemo(() => {
    if (!editingNoteId) return null;
    return notes.find(n => n.id === editingNoteId) || null;
  }, [notes, editingNoteId]);

  // Filtered notes list for Modal 1
  const filteredNotes = useMemo(() => {
    let list = [...notes];

    if (selectedCategoryFilter !== 'all') {
      list = list.filter(n => (n.category || 'Geral') === selectedCategoryFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(n => 
        (n.title && n.title.toLowerCase().includes(q)) || 
        (n.content && n.content.toLowerCase().includes(q)) ||
        (n.category && n.category.toLowerCase().includes(q))
      );
    }

    return list.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
  }, [notes, searchQuery, selectedCategoryFilter]);

  if (!isOpen || typeof document === 'undefined') return null;

  // Create note and directly open Modal 2 (Editor da Nota)
  const handleCreateNewNote = () => {
    const newNote: CharacterNote = {
      id: `note_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      title: '',
      content: '',
      category: 'Geral',
      color: 'amber',
      pinned: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    onUpdateNotes([newNote, ...notes]);
    setEditingNoteId(newNote.id);
  };

  const handleUpdateActiveNote = (updates: Partial<CharacterNote>) => {
    if (!activeNote) return;
    const updated = notes.map(n => {
      if (n.id === activeNote.id) {
        return {
          ...n,
          ...updates,
          updatedAt: Date.now(),
        };
      }
      return n;
    });
    onUpdateNotes(updated);
  };

  const handleDeleteNote = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = notes.filter(n => n.id !== id);
    onUpdateNotes(updated);
    if (editingNoteId === id) {
      setEditingNoteId(null);
    }
  };

  const handleTogglePin = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = notes.map(n => {
      if (n.id === id) {
        return { ...n, pinned: !n.pinned, updatedAt: Date.now() };
      }
      return n;
    });
    onUpdateNotes(updated);
  };

  const handleCopyContent = (content: string, id: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const requestDeleteNote = (note: CharacterNote, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setConfirmDeleteNote(note);
  };

  return (
    <>
      {activeNote
        ? (() => {
            const activeColor = COLOR_MAP[activeNote.color || 'amber'] || COLOR_MAP.amber;

            return createPortal(
      <div 
        className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 cosmic-overlay cosmic-legacy-dialog"
        style={{ zIndex: modalLayer.zIndex }}
        onClick={(e) => {
          e.stopPropagation();
          if (e.target === e.currentTarget && modalLayer.isTopLayer()) {
            onClose();
          }
        }}
      >
        <div 
          className={`relative bg-[#0a0715] ${activeColor.modalTint} border ${activeColor.border} rounded-3xl max-w-2xl w-full h-[85vh] max-h-[740px] shadow-2xl flex flex-col overflow-hidden text-xs animate-in zoom-in-95 duration-200 ease-out transition-all duration-300`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Luz e preenchimento de cor sutil interna do modal */}
          <div className={`absolute inset-0 pointer-events-none bg-gradient-to-b ${activeColor.ambientGlow} opacity-60 transition-all duration-500`} />

          {/* Top Header: Voltar para lista & Fechar */}
          <div className="cosmic-dialog-header relative z-10 flex items-center justify-between border-b border-white/10 px-5 py-3.5 bg-black/30 backdrop-blur-xs shrink-0">
            <button
              type="button"
              onClick={() => setEditingNoteId(null)}
              className="flex items-center gap-1.5 text-white/70 hover:text-white px-2.5 py-1.5 rounded-xl hover:bg-white/5 transition-colors cursor-pointer text-xs font-semibold"
            >
              <ArrowLeft size={16} />
              <span>Anotações</span>
            </button>

            <div className="flex items-center gap-2">
              <button 
                type="button" 
                onClick={onClose} 
                className="cosmic-close text-white/40 hover:text-white p-1.5 rounded-lg cursor-pointer transition-colors"
                title="Fechar"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Editor Body: com scroll para quando o teclado móvel sobe, a caixa de texto não recua */}
          <div className="relative z-10 flex-1 flex flex-col p-4 sm:p-6 overflow-y-auto overflow-x-hidden gap-3.5 custom-scrollbar min-h-0">
            {/* 1. TÍTULO DA NOTA */}
            <div className="shrink-0 border-b border-white/10 pb-2">
              <input
                type="text"
                disabled={readonly}
                value={activeNote.title}
                onChange={(e) => handleUpdateActiveNote({ title: e.target.value })}
                placeholder="Título da anotação..."
                className={`bg-transparent text-lg sm:text-xl font-bold w-full focus:outline-none placeholder:text-white/20 transition-colors ${activeColor.text}`}
              />
            </div>

            {/* 2. CAMPO DE TEXTO - Altura mínima garantida para não recuar no teclado mobile */}
            <div className="flex-1 flex flex-col min-h-[160px] sm:min-h-[220px]">
              <AutoGrowTextarea
                minRows={7}
                disabled={readonly}
                value={activeNote.content}
                onChange={(e) => handleUpdateActiveNote({ content: e.target.value })}
                placeholder="Escreva sua anotação aqui..."
                className="w-full min-h-[150px] sm:min-h-[200px] bg-black/40 border border-white/10 focus:border-white/25 rounded-2xl p-4 text-slate-100 text-xs sm:text-sm font-sans leading-relaxed focus:outline-none placeholder:text-white/20 transition-all"
              />
            </div>

            {/* 3. CONFIGURAÇÕES (Cor, Categoria, Copiar, Pin, Excluir) */}
            <div className={`shrink-0 ${activeColor.bg} border ${activeColor.borderSoft} rounded-2xl p-3.5 flex flex-col gap-3 transition-all duration-300`}>
              {/* Seleção de Cor */}
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider mr-1">Cor:</span>
                {(['amber', 'cyan', 'rose', 'emerald', 'violet', 'slate'] as const).map(color => {
                  const cStyle = COLOR_MAP[color];
                  const isSelected = activeNote.color === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => handleUpdateActiveNote({ color })}
                      className={`w-5 h-5 rounded-full transition-all cursor-pointer ${cStyle.dot} ${
                        isSelected ? 'ring-2 ring-white scale-110 shadow-[0_0_8px_rgba(255,255,255,0.6)]' : 'opacity-60 hover:opacity-100'
                      }`}
                      title={`Cor ${color}`}
                    />
                  );
                })}
              </div>

              {/* Linha de Categoria e Ações (Copiar, Pin Pequeno, Excluir) */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-2 border-t border-white/5">
                {/* Seletor de Categoria com Ícones */}
                <div className="flex items-center gap-1 overflow-x-auto pb-0.5 custom-scrollbar">
                  <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider mr-1 shrink-0">Categoria:</span>
                  {CATEGORY_LIST.map(cat => {
                    const catConfig = CATEGORY_MAP[cat];
                    const IconComp = catConfig.icon;
                    const isCatSelected = (activeNote.category || 'Geral') === cat;

                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleUpdateActiveNote({ category: cat })}
                        className={`p-1.5 rounded-lg border transition-all cursor-pointer shrink-0 ${
                          isCatSelected
                            ? 'bg-violet-500/25 border-violet-400 text-violet-200 shadow-[0_0_8px_rgba(167,139,250,0.3)]'
                            : 'bg-white/5 border-white/10 text-white/40 hover:text-white hover:bg-white/10'
                        }`}
                        title={cat}
                      >
                        <IconComp size={13} />
                      </button>
                    );
                  })}
                </div>

                {/* Ações: Copiar, Pin Pequeno e Excluir (em ambiente reduzido, vão para a linha abaixo da categoria) */}
                <div className="flex items-center gap-2 justify-end shrink-0 pt-1.5 sm:pt-0 border-t border-white/5 sm:border-t-0">
                  <button
                    type="button"
                    onClick={() => handleCopyContent(activeNote.content, activeNote.id)}
                    className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-all cursor-pointer flex items-center gap-1.5 text-xs"
                    title="Copiar texto"
                  >
                    {copiedId === activeNote.id ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                    <span>{copiedId === activeNote.id ? 'Copiado' : 'Copiar'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTogglePin(activeNote.id)}
                    className={`p-1.5 rounded-xl border transition-all cursor-pointer ${
                      activeNote.pinned 
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 shadow-[0_0_8px_rgba(245,158,11,0.3)]' 
                        : 'bg-white/5 border-white/10 text-white/40 hover:text-white hover:bg-white/10'
                    }`}
                    title={activeNote.pinned ? "Desafixar do topo" : "Fixar no topo"}
                  >
                    <Pin size={13} className={activeNote.pinned ? "fill-amber-400 text-amber-400" : ""} />
                  </button>

                  {!readonly && (
                    <button
                      type="button"
                      onClick={() => requestDeleteNote(activeNote)}
                      className="p-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition-all cursor-pointer"
                      title="Excluir nota"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>,
      document.body
            );
          })()
        : createPortal(
    <div 
      className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 cosmic-overlay cosmic-legacy-dialog"
      style={{ zIndex: modalLayer.zIndex }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget && modalLayer.isTopLayer()) {
          onClose();
        }
      }}
    >
      <div 
        className="bg-[#0a0715] border border-violet-500/40 rounded-3xl max-w-xl w-full h-[85vh] max-h-[720px] shadow-2xl flex flex-col overflow-hidden text-xs animate-in zoom-in-95 duration-200 ease-out"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header: Título sem contador + Nova Nota */}
        <div className="cosmic-dialog-header flex items-center justify-between border-b border-white/10 px-5 py-4 bg-white/[0.02] shrink-0">
          <div className="flex items-center gap-2.5 text-violet-400 font-bold text-sm">
            <NotebookPen size={18} className="text-violet-400 drop-shadow-[0_0_8px_rgba(167,139,250,0.5)]" />
            <span className="cosmic-dialog-title uppercase tracking-wider">Anotações</span>
          </div>

          <div className="flex items-center gap-2">
            {!readonly && (
              <button
                type="button"
                onClick={handleCreateNewNote}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-black font-bold transition-all shadow-[0_0_12px_rgba(167,139,250,0.3)] cursor-pointer text-xs active:scale-95"
              >
                <Plus size={15} className="stroke-[2.5]" />
                <span>Nova Nota</span>
              </button>
            )}
            <button 
              type="button" 
              onClick={onClose} 
              className="cosmic-close text-white/40 hover:text-white p-1 rounded-lg cursor-pointer transition-colors" aria-label="Fechar"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Barra de Pesquisa e Filtro de Categorias por Ícones (Sem Contadores) */}
        <div className="p-3.5 border-b border-white/5 flex flex-col gap-2.5 bg-black/20 shrink-0">
          {/* Campo de Busca */}
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              placeholder="Pesquisar anotações..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/60 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-slate-200 text-xs placeholder:text-white/30 focus:outline-none focus:border-violet-500/50"
            />
          </div>

          {/* Categorias apenas por Ícones (sem contadores) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 custom-scrollbar">
            {(['all', ...CATEGORY_LIST] as const).map(catKey => {
              const catConfig = CATEGORY_MAP[catKey];
              const IconComp = catConfig.icon;
              const isSelected = selectedCategoryFilter === catKey;

              return (
                <button
                  key={catKey}
                  type="button"
                  onClick={() => setSelectedCategoryFilter(catKey)}
                  className={`p-2 rounded-xl border transition-all cursor-pointer shrink-0 flex items-center justify-center ${
                    isSelected
                      ? 'bg-violet-500/25 border-violet-400 text-violet-200 shadow-[0_0_10px_rgba(167,139,250,0.3)]'
                      : 'bg-white/5 border-white/10 text-white/40 hover:text-white hover:bg-white/10'
                  }`}
                  title={catConfig.label}
                >
                  <IconComp size={14} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Lista de Notas (Clicar abre o Modal 2) */}
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2 custom-scrollbar">
          {showNotificationsEntry && (
            <button
              type="button"
              onClick={() => setIsNotificationsModalOpen(true)}
              className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col gap-2 text-left relative group ${
                unreadNotificationsCount > 0
                  ? 'bg-amber-500/10 border-amber-400/45 hover:border-amber-300/75 shadow-[0_0_16px_rgba(245,158,11,0.12)]'
                  : 'bg-violet-500/8 border-violet-400/30 hover:border-violet-300/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-xl border flex items-center justify-center shrink-0 ${
                      unreadNotificationsCount > 0
                        ? 'bg-amber-500/20 border-amber-400/45 text-amber-300'
                        : 'bg-violet-500/15 border-violet-400/35 text-violet-300'
                    }`}
                  >
                    <Bell size={14} />
                  </div>
                  <span className="font-bold truncate text-sm text-white">
                    Notificações da Ficha
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`font-mono tabular-nums text-[10px] font-bold ${
                      unreadNotificationsCount > 0 ? 'text-amber-300' : 'text-white/45'
                    }`}
                  >
                    {unreadNotificationsCount > 0
                      ? `${unreadNotificationsCount} nova${unreadNotificationsCount === 1 ? '' : 's'}`
                      : sortedNotifications.length > 0
                      ? `${sortedNotifications.length} reg.`
                      : 'Vazio'}
                  </span>
                  <ChevronRight size={14} className="text-white/40 group-hover:text-white transition-colors" />
                </div>
              </div>

              <p className="text-[11px] text-white/60 line-clamp-2 leading-relaxed font-sans">
                {latestNotification
                  ? `${latestNotification.title} · ${latestNotification.message}`
                  : 'EXP recebida, alterações do mestre, vantagens/desvantagens, ouro e itens aparecerão aqui.'}
              </p>
            </button>
          )}

          {filteredNotes.length === 0 && !showNotificationsEntry ? (
            <div className="cosmic-state p-10 text-center text-white/40 italic flex flex-col items-center justify-center gap-3">
              <FileText size={32} className="opacity-30" />
              <span>Nenhuma anotação encontrada.</span>
              {!readonly && (
                <button
                  type="button"
                  onClick={handleCreateNewNote}
                  className="mt-1 text-violet-400 hover:text-violet-300 underline font-medium cursor-pointer"
                >
                  Criar a primeira nota
                </button>
              )}
            </div>
          ) : (
            filteredNotes.map(note => {
              const noteStyle = COLOR_MAP[note.color || 'amber'] || COLOR_MAP.amber;
              const catConfig = CATEGORY_MAP[note.category || 'Geral'] || CATEGORY_MAP.Geral;
              const CatIcon = catConfig.icon;
              const isPinnedOnScreen = pinnedOnScreenNoteId === note.id;

              return (
                <div
                  key={note.id}
                  onClick={() => setEditingNoteId(note.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col gap-2 text-left relative group ${noteStyle.bg} ${noteStyle.border} hover:border-white/40 hover:shadow-lg`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 truncate">
                      {note.pinned && (
                        <Pin size={12} className="text-amber-400 fill-amber-400 shrink-0" />
                      )}
                      <span className={`font-bold truncate text-sm ${noteStyle.text}`}>
                        {note.title.trim() || 'Sem título'}
                      </span>
                    </div>

                    {/* Ações rápidas no hover */}
                    <div className="flex items-center gap-1 shrink-0">
                      {isPinnedOnScreen && (
                        <span className="p-1 text-amber-400" title="Fixado na tela">
                          <Pin size={12} className="fill-amber-400" />
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => handleTogglePin(note.id, e)}
                        className="p-1 rounded text-white/30 hover:text-amber-400 cursor-pointer transition-colors"
                        title={note.pinned ? "Desafixar" : "Fixar no topo"}
                      >
                        <Pin size={12} className={note.pinned ? "fill-amber-400 text-amber-400" : ""} />
                      </button>
                      {!readonly && (
                        <button
                          type="button"
                          onClick={(e) => requestDeleteNote(note, e)}
                          className="p-1 rounded text-white/30 hover:text-rose-400 cursor-pointer transition-colors"
                          title="Excluir nota"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Snippet do conteúdo */}
                  <p className="text-[11px] text-white/50 line-clamp-2 leading-relaxed font-sans">
                    {note.content.trim() || <span className="italic text-white/20">Nota vazia...</span>}
                  </p>

                  <div className="flex items-center justify-between pt-1 border-t border-white/5 text-[10px] text-white/40">
                    <span className="flex items-center gap-1 font-mono">
                      <CatIcon size={11} className={noteStyle.text} />
                      <span>{note.category || 'Geral'}</span>
                    </span>
                    <span>
                      {new Date(note.updatedAt || note.createdAt).toLocaleDateString([], { day: '2-digit', month: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          </div>
        </div>
      </div>,
      document.body
    )}

      <ConfirmModal
        isOpen={!!confirmDeleteNote}
        onClose={() => setConfirmDeleteNote(null)}
        onConfirm={() => {
          if (!confirmDeleteNote) return;
          handleDeleteNote(confirmDeleteNote.id);
          setConfirmDeleteNote(null);
        }}
        title="Excluir Anotação"
        itemName={confirmDeleteNote?.title?.trim() || 'Nota sem título'}
        message="Tem certeza que deseja excluir esta anotação permanentemente?"
        confirmLabel="Excluir"
      />

      {isNotificationsModalOpen && (
        <Suspense fallback={null}>
          <NotificationHistoryModal
            isOpen={isNotificationsModalOpen}
            onClose={() => setIsNotificationsModalOpen(false)}
            notifications={sortedNotifications}
            readonly={readonly || !onUpdateNotifications}
            accentColor={accentColor}
            onMarkAsRead={(id) => {
              onUpdateNotifications?.(markNotificationRead(notifications, id));
            }}
            onMarkAllAsRead={() => {
              onUpdateNotifications?.(markAllNotificationsRead(notifications));
            }}
            onDeleteNotification={(id) => {
              onUpdateNotifications?.(removeNotification(notifications, id));
            }}
            onClearAll={() => {
              onUpdateNotifications?.(clearNotifications());
            }}
          />
        </Suspense>
      )}
    </>
  );
};
