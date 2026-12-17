import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  Check,
  Crop,
  Image as ImageIcon,
  Link2,
  Loader2,
  Upload,
  X,
} from 'lucide-react';
import {
  ACCEPTED_INPUT_ACCEPT,
  detectAnimatedOrVideoFile,
  formatMediaBytes,
  isWebmMedia,
  sanitizeAvatarUrl,
  uploadItemImageToSupabase,
} from '../../utils/imageUpload';
import { ImageCropModal } from '../ui/ImageCropModal';
import { useModalLayer } from '../../utils/modalStack';

export interface ItemImageConfigModalProps {
  isOpen: boolean;
  initialUrl?: string;
  scopeName: string;
  onClose: () => void;
  onConfirm: (nextUrl: string | undefined) => void;
}

export const ItemImageConfigModal: React.FC<ItemImageConfigModalProps> = ({
  isOpen,
  initialUrl = '',
  scopeName,
  onClose,
  onConfirm,
}) => {
  const [urlDraft, setUrlDraft] = useState(initialUrl);
  const [uploading, setUploading] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [statsBadge, setStatsBadge] = useState<string | null>(null);
  const [pendingCropFile, setPendingCropFile] = useState<File | null>(null);
  const [cropSourceUrl, setCropSourceUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const modalLayer = useModalLayer(isOpen, 85);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !uploading && modalLayer.isTopLayer()) {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, uploading, onClose, modalLayer]);

  useEffect(() => {
    if (isOpen) {
      setUrlDraft(initialUrl || '');
      setUploading(false);
      setStatusText('');
      setError(null);
      setStatsBadge(null);
      setPendingCropFile(null);
      setCropSourceUrl(null);
    }
  }, [isOpen, initialUrl]);

  if (!isOpen || typeof document === 'undefined') return null;

  const uploadDirectly = async (file: File) => {
    setError(null);
    setStatsBadge(null);
    setUploading(true);
    setStatusText('Analisando arquivo...');

    const res = await uploadItemImageToSupabase(file, scopeName || 'item', (status) =>
      setStatusText(status)
    );

    setUploading(false);
    setStatusText('');

    if (!res.success || !res.publicUrl) {
      setError(res.error || 'Falha no envio da imagem.');
      return;
    }

    setUrlDraft(res.publicUrl);
    if (res.wasCompressed) {
      setStatsBadge(
        `Comprimido de ${formatMediaBytes(res.originalBytes)} → ${formatMediaBytes(res.finalBytes)}`
      );
    } else {
      setStatsBadge(`Enviado (${formatMediaBytes(res.finalBytes)})`);
    }
  };

  const handleFileSelect = async (file: File | undefined | null) => {
    if (!file) return;
    setError(null);
    setStatsBadge(null);
    const kind = await detectAnimatedOrVideoFile(file);
    if (kind.isVideo) {
      await uploadDirectly(file);
      return;
    }
    setCropSourceUrl(null);
    setPendingCropFile(file);
  };

  const handleConfirm = () => {
    const trimmed = urlDraft.trim();
    let nextUrl: string | undefined = undefined;
    if (trimmed) {
      const safe = sanitizeAvatarUrl(trimmed);
      if (!safe) {
        setError('URL inválida. Utilize apenas endereços seguros https:// ou caminhos de assets válidos.');
        return;
      }
      nextUrl = safe;
    }
    onConfirm(nextUrl);
    onClose();
  };

  const safeDraft = urlDraft.trim() ? sanitizeAvatarUrl(urlDraft.trim()) : null;

  return (
    <>
      {createPortal(
        <div
          className="cosmic-overlay fixed inset-0 z-[85] flex items-center justify-center p-3 sm:p-5"
          data-cosmic-theme="amber"
          style={{ zIndex: modalLayer.zIndex }}
          onClick={(e) => {
            e.stopPropagation();
            if (e.target === e.currentTarget && !uploading && modalLayer.isTopLayer()) {
              onClose();
            }
          }}
        >
          <div
            className="cosmic-dialog-panel border max-w-md w-full max-h-[90dvh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cosmic-dialog-header flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <div className="cosmic-dialog-icon cosmic-theme-icon border flex items-center justify-center"><ImageIcon size={18} /></div>
                <span className="cosmic-dialog-title text-slate-100">Configurar Imagem do Item</span>
              </div>
              <button
                type="button"
                disabled={uploading}
                onClick={onClose}
                className="cosmic-close disabled:opacity-30 cursor-pointer" aria-label="Fechar"
              >
                <X size={18} />
              </button>
            </div>

            <div className="cosmic-dialog-body cosmic-dialog-body-standard flex-1 min-h-0 overflow-y-auto flex flex-col gap-4">
              {/* Prévia e Área de Upload / Drag-and-Drop */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (!uploading) {
                    const f = e.dataTransfer.files?.[0];
                    if (f) void handleFileSelect(f);
                  }
                }}
                onClick={() => {
                  if (!uploading) fileInputRef.current?.click();
                }}
                className={`relative w-full rounded-2xl border-2 border-dashed transition-all overflow-hidden flex flex-col items-center justify-center cursor-pointer group ${
                  safeDraft && !uploading ? 'p-3 min-h-[10rem]' : 'h-48'
                } ${
                  uploading
                    ? 'border-amber-400/60 bg-amber-500/10'
                    : 'border-white/15 hover:border-amber-400/60 bg-black/50 hover:bg-black/70'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ACCEPTED_INPUT_ACCEPT}
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) void handleFileSelect(f);
                  }}
                />

                {uploading ? (
                  <div className="flex flex-col items-center gap-2 text-amber-300">
                    <Loader2 size={28} className="animate-spin" />
                    <span className="text-xs font-semibold">{statusText || 'Enviando...'}</span>
                  </div>
                ) : safeDraft ? (
                  <div className="relative inline-block max-w-full overflow-hidden rounded-xl border border-amber-500/35 bg-[#06040d]">
                    {isWebmMedia(safeDraft) ? (
                      <video
                        src={safeDraft}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="block w-auto max-w-full h-auto max-h-60"
                      />
                    ) : (
                      <img
                        src={safeDraft}
                        alt="Prévia da imagem do item"
                        referrerPolicy="no-referrer"
                        className="block w-auto max-w-full h-auto max-h-60"
                      />
                    )}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 text-amber-200 px-3 text-center">
                      <Upload size={22} />
                      <span className="text-xs font-bold">Clique ou arraste para substituir</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-center px-4">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-300 group-hover:scale-105 transition-transform">
                      <Upload size={20} />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs font-bold text-slate-200">
                        Clique ou arraste um arquivo aqui
                      </span>
                      <span className="text-[10px] text-white/45">
                        JPG, PNG, JFIF ou WebM animado (compressão automática)
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {statsBadge && (
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-2">
                  <Check size={13} className="shrink-0" />
                  <span>{statsBadge}</span>
                </div>
              )}

              {error && (
                <div className="flex items-center gap-1.5 text-[11px] text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
                  <AlertCircle size={13} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Campo de Link Direto */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-white/70 flex items-center gap-1.5">
                  <Link2 size={12} className="text-amber-400" />
                  <span>Ou cole o Link (URL) da Imagem</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type="url"
                    value={urlDraft}
                    onChange={(e) => {
                      setUrlDraft(e.target.value);
                      setError(null);
                    }}
                    placeholder="https://exemplo.com/espada.png"
                    className="w-full bg-black/50 border border-white/15 focus:border-amber-400/60 rounded-xl pl-3 pr-8 py-2.5 text-slate-200 text-xs focus:outline-none"
                  />
                  {urlDraft && (
                    <button
                      type="button"
                      onClick={() => {
                        setUrlDraft('');
                        setError(null);
                        setStatsBadge(null);
                      }}
                      className="absolute right-2.5 text-white/40 hover:text-white cursor-pointer"
                      title="Limpar link"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 px-5 py-3.5 border-t border-white/10 bg-black/40">
              <div className="flex items-center gap-2">
                {urlDraft.trim() && (
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => {
                      setUrlDraft('');
                      setError(null);
                      setStatsBadge(null);
                    }}
                    className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 font-bold text-[11px] cursor-pointer disabled:opacity-40"
                  >
                    Remover Imagem
                  </button>
                )}
                {safeDraft && !isWebmMedia(safeDraft) && (
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => {
                      setPendingCropFile(null);
                      setCropSourceUrl(safeDraft);
                    }}
                    className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-200 font-bold text-[11px] flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                  >
                    <Crop size={13} />
                    <span>Cortar / Dimensionar</span>
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer disabled:opacity-40"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={handleConfirm}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-black font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40 shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                >
                  <Check size={14} />
                  <span>Confirmar Imagem</span>
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      <ImageCropModal
        isOpen={Boolean(pendingCropFile || cropSourceUrl)}
        file={pendingCropFile}
        sourceUrl={cropSourceUrl}
        defaultAspect="1:1"
        theme="amber"
        title="Cortar & Dimensionar Imagem do Item"
        onCancel={() => {
          setPendingCropFile(null);
          setCropSourceUrl(null);
        }}
        onConfirmCropped={(croppedFile) => {
          setPendingCropFile(null);
          setCropSourceUrl(null);
          void uploadDirectly(croppedFile);
        }}
        onSkipCropOriginal={
          pendingCropFile
            ? (originalFile) => {
                setPendingCropFile(null);
                setCropSourceUrl(null);
                void uploadDirectly(originalFile);
              }
            : undefined
        }
      />
    </>
  );
};
