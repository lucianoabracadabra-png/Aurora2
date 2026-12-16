import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  Coins,
  Package,
  Scale,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import { SheetNotification, SheetNotificationCategory } from '../../types';
import {
  NOTIFICATION_CATEGORY_META,
  NOTIFICATION_CATEGORY_ORDER,
  countUnreadNotifications,
} from '../../utils/sheetNotifications';

export interface NotificationHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: SheetNotification[];
  onMarkAsRead?: (id: string) => void;
  onMarkAllAsRead?: () => void;
  onDeleteNotification?: (id: string) => void;
  onClearAll?: () => void;
  readonly?: boolean;
  initialCategoryFilter?: SheetNotificationCategory | 'all';
  title?: string;
  subtitle?: string;
  accentColor?: string;
}

const CATEGORY_ICONS: Record<SheetNotificationCategory, React.ElementType> = {
  exp: Sparkles,
  attributes: SlidersHorizontal,
  traits: Scale,
  gold: Coins,
  items: Package,
};

function formatNotificationTime(ts: number): string {
  if (!Number.isFinite(ts) || ts <= 0) return '';
  const date = new Date(ts);
  const now = new Date();
  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const time = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  if (isSameDay) return `hoje, ${time}`;
  const day = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  return `${day} · ${time}`;
}

export const NotificationHistoryModal: React.FC<NotificationHistoryModalProps> = ({
  isOpen,
  onClose,
  notifications = [],
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteNotification,
  onClearAll,
  readonly = false,
  initialCategoryFilter = 'all',
  title = 'Notificações da Ficha',
  subtitle = 'Registro de alterações externas realizadas pelo Mestre',
  accentColor,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<SheetNotificationCategory | 'all'>(
    initialCategoryFilter
  );
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedCategory(initialCategoryFilter);
      setConfirmClear(false);
    }
  }, [isOpen, initialCategoryFilter]);

  const sortedNotifications = useMemo(
    () => [...notifications].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
    [notifications]
  );

  const unreadCount = useMemo(
    () => countUnreadNotifications(sortedNotifications),
    [sortedNotifications]
  );

  const countsByCategory = useMemo(() => {
    const counts: Record<SheetNotificationCategory, number> = {
      exp: 0,
      attributes: 0,
      traits: 0,
      gold: 0,
      items: 0,
    };
    for (const n of sortedNotifications) {
      if (counts[n.category] !== undefined) counts[n.category]++;
    }
    return counts;
  }, [sortedNotifications]);

  const visibleNotifications = useMemo(() => {
    if (selectedCategory === 'all') return sortedNotifications;
    return sortedNotifications.filter((n) => n.category === selectedCategory);
  }, [sortedNotifications, selectedCategory]);

  const footerContent =
    sortedNotifications.length > 0 && !readonly ? (
      <div className="w-full flex flex-wrap items-center justify-between gap-2">
        <div className="text-[11px] font-mono tabular-nums text-white/45">
          {unreadCount > 0 ? `${unreadCount} não lida${unreadCount === 1 ? '' : 's'}` : 'Tudo lido'} ·{' '}
          {sortedNotifications.length} {sortedNotifications.length === 1 ? 'registro' : 'registros'}
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && onMarkAllAsRead && (
            <button
              type="button"
              onClick={onMarkAllAsRead}
              className="px-3 py-1.5 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-400/35 text-violet-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <CheckCheck size={14} />
              <span>Marcar tudo lido</span>
            </button>
          )}

          {onClearAll &&
            (confirmClear ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/25 hover:bg-rose-500/35 border border-rose-400/50 text-rose-100 text-xs font-bold cursor-pointer transition-colors"
                >
                  Confirmar limpeza
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white text-xs cursor-pointer transition-colors"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Trash2 size={13} />
                <span>Limpar lista</span>
              </button>
            ))}
        </div>
      </div>
    ) : undefined;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      theme="violet"
      maxWidth="xl"
      placement="center"
      icon={<Bell size={18} style={accentColor ? { color: accentColor } : undefined} />}
      title={title}
      subtitle={subtitle}
      footer={footerContent}
    >
      <div className="flex flex-col gap-3.5">
        {/* Filter Categories */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            aria-pressed={selectedCategory === 'all'}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
              selectedCategory === 'all'
                ? 'bg-violet-500/25 border-violet-400/60 text-violet-100'
                : 'bg-white/[0.04] border-white/10 text-white/55 hover:text-white hover:bg-white/[0.08]'
            }`}
          >
            <span>Todas</span>
            <span className="font-mono tabular-nums text-[10px] opacity-75">
              {sortedNotifications.length}
            </span>
          </button>

          {NOTIFICATION_CATEGORY_ORDER.map((cat) => {
            const meta = NOTIFICATION_CATEGORY_META[cat];
            const IconComp = CATEGORY_ICONS[cat];
            const isSelected = selectedCategory === cat;
            const count = countsByCategory[cat];

            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                aria-pressed={isSelected}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  isSelected
                    ? meta.activeClass
                    : 'bg-white/[0.04] border-white/10 text-white/55 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                <IconComp size={13} />
                <span>{meta.shortLabel}</span>
                {count > 0 && (
                  <span className="font-mono tabular-nums text-[10px] opacity-80">{count}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Notifications List */}
        {visibleNotifications.length === 0 ? (
          <div className="py-12 px-4 text-center flex flex-col items-center justify-center gap-2.5 border border-dashed border-white/10 rounded-2xl bg-white/[0.02]">
            <Bell size={28} className="text-white/25" />
            <p className="text-sm font-semibold text-white/70">
              {selectedCategory === 'all'
                ? 'Nenhuma notificação externa registrada'
                : `Nenhuma notificação de ${NOTIFICATION_CATEGORY_META[selectedCategory].shortLabel}`}
            </p>
            <p className="text-xs text-white/40 max-w-sm leading-relaxed">
              Alterações feitas diretamente por você na própria ficha não geram notificações. Apenas
              interações externas aparecem aqui.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {visibleNotifications.map((notif) => {
              const meta = NOTIFICATION_CATEGORY_META[notif.category] || NOTIFICATION_CATEGORY_META.exp;
              const IconComp = CATEGORY_ICONS[notif.category] || Sparkles;
              const isUnread = !notif.read;

              return (
                <div
                  key={notif.id}
                  onClick={() => {
                    if (isUnread && !readonly && onMarkAsRead) {
                      onMarkAsRead(notif.id);
                    }
                  }}
                  className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
                    isUnread
                      ? `${meta.bgClass} ${meta.borderClass} ${!readonly && onMarkAsRead ? 'cursor-pointer hover:border-white/35' : ''}`
                      : 'bg-white/[0.02] border-white/10 opacity-85 hover:opacity-100'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${meta.bgClass} ${meta.borderClass} ${meta.textClass}`}
                  >
                    <IconComp size={16} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {isUnread && (
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: meta.accentColor }}
                            aria-label="Não lida"
                          />
                        )}
                        <h4 className={`text-sm font-bold truncate ${isUnread ? 'text-white' : 'text-white/85'}`}>
                          {notif.title}
                        </h4>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {isUnread && !readonly && onMarkAsRead && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onMarkAsRead(notif.id);
                            }}
                            className="p-1.5 rounded-lg text-white/45 hover:text-emerald-300 hover:bg-white/5 cursor-pointer transition-colors"
                            title="Marcar como lida"
                            aria-label="Marcar como lida"
                          >
                            <Check size={13} />
                          </button>
                        )}
                        {!readonly && onDeleteNotification && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteNotification(notif.id);
                            }}
                            className="p-1.5 rounded-lg text-white/35 hover:text-rose-300 hover:bg-rose-500/10 cursor-pointer transition-colors"
                            title="Remover notificação"
                            aria-label="Remover notificação"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-200/90 mt-1 leading-relaxed break-words">
                      {notif.message}
                    </p>

                    {notif.detail && (
                      <p className="text-[11px] text-white/55 mt-1.5 whitespace-pre-line leading-relaxed border-t border-white/5 pt-1.5">
                        {notif.detail}
                      </p>
                    )}

                    <div className="mt-2 text-[10px] text-white/45 font-mono tabular-nums flex flex-wrap items-center gap-1.5">
                      <span className={meta.textClass}>{meta.label}</span>
                      <span>·</span>
                      <span>{notif.actor || 'Game Master'}</span>
                      <span>·</span>
                      <span>{formatNotificationTime(notif.createdAt)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
};
