import React, { Suspense, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Identity as IdentityType } from '../types';
import {
  Check,
  X,
  Camera,
  ZoomIn,
  Upload,
  RotateCcw,
  ScrollText,
  BookOpen,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Crop,
  Compass,
  MapPin,
} from 'lucide-react';
import { Modal } from './ui/Modal';
import { AutoGrowTextarea } from './ui/AutoGrowTextarea';
import { ImageCropModal } from './ui/ImageCropModal';
import { LanguageSelector } from './atlas/LanguageSelector';
import { lazyWithRetry } from '../utils/lazyWithRetry';
const AtlasRegionPickerModal = lazyWithRetry(
  () =>
    import('./atlas/AtlasRegionPickerModal').then((m) => ({
      default: m.AtlasRegionPickerModal,
    })),
  '/src/components/atlas/AtlasRegionPickerModal.tsx',
  'AtlasRegionPickerModal'
);

function quickResolveOriginZoneId(origin?: string, originZoneId?: string): string | undefined {
  if (originZoneId && /^(10|[1-9])(?:\.[1-9])?$/.test(originZoneId.trim())) {
    return originZoneId.trim();
  }
  const raw = (origin || '').trim();
  if (!raw) return undefined;
  const codeMatch = raw.match(/\b(10|[1-9])(?:\.([1-9]))?\b/);
  if (codeMatch) return codeMatch[2] ? `${codeMatch[1]}.${codeMatch[2]}` : codeMatch[1];
  const lower = raw.toLowerCase();
  if (lower.includes('mereen')) return '3';
  if (lower.includes('ailaor')) return '1';
  if (lower.includes('kuzde')) return '2';
  if (lower.includes('ari-ka-u') || lower.includes('arikau')) return '4';
  if (lower.includes('kama') || lower.includes('mei-huon')) return '5';
  if (lower.includes('tantum')) return '6';
  if (lower.includes('ma’isha') || lower.includes("ma'isha")) return '7';
  if (lower.includes('tobokata')) return '8';
  if (lower.includes('abudonga')) return '9';
  if (lower.includes('zimun')) return '10';
  return undefined;
}
import {
  ACCEPTED_INPUT_ACCEPT,
  detectAnimatedOrVideoFile,
  formatMediaBytes,
  isWebmMedia,
  sanitizeAvatarUrl,
  uploadCharacterPortraitToSupabase,
} from '../utils/imageUpload';

const defaultPortrait = '/assets/images/character_portrait_1789770891084.jpg';

type Props = {
  data: IdentityType;
  update: (field: keyof IdentityType, value: string | string[]) => void;
  readonly?: boolean;
  onOpenAtlas?: (zoneId?: string) => void;
  showBackground?: boolean;
  showPlayerName?: boolean;
  missingFields?: string[];
  showValidationErrors?: boolean;
  optionalIdealsHint?: boolean;
  accentColor?: string;
};

const InlineInput = ({ 
  label, 
  value, 
  onChange, 
  fullWidth = false, 
  readonly = false,
  placeholder = "Vazio",
  invalid = false,
  optionalHint = false,
  accentColor,
}: { 
  label: string; 
  value: string; 
  onChange: (v: string) => void; 
  fullWidth?: boolean; 
  readonly?: boolean;
  placeholder?: string;
  invalid?: boolean;
  optionalHint?: boolean;
  accentColor?: string;
}) => {
  const [focused, setFocused] = useState(false);

  return (
    <div className={`flex flex-col gap-1 ${fullWidth ? 'col-span-full' : ''} group`}>
      <span
        style={
          !invalid && accentColor
            ? {
                color: focused ? accentColor : `${accentColor}bb`,
                filter: focused ? `drop-shadow(0 0 8px ${accentColor}77)` : undefined,
              }
            : undefined
        }
        className={`text-[10px] tracking-widest uppercase font-medium transition-all flex items-center gap-1.5 ${
          invalid
            ? 'text-rose-300'
            : accentColor
            ? ''
            : 'text-violet-400/60 group-focus-within:text-violet-400 drop-shadow-[0_0_8px_rgba(167,139,250,0)] group-focus-within:drop-shadow-[0_0_8px_rgba(167,139,250,0.5)]'
        }`}
      >
        <span>{label}</span>
        {optionalHint && <span className="text-[9px] lowercase text-white/35 font-normal">(opcional)</span>}
      </span>
      {readonly ? (
        <div className="text-slate-200 text-sm py-1 border-b border-transparent min-w-0">
          {value || <span className="text-white/30 italic">{placeholder}</span>}
        </div>
      ) : (
        <input
          type="text"
          value={value}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => onChange(e.target.value)}
          style={
            !invalid && accentColor && focused
              ? {
                  borderColor: accentColor,
                  boxShadow: `0 1px 10px -2px ${accentColor}88`,
                }
              : !invalid && accentColor
              ? { borderColor: `${accentColor}30` }
              : undefined
          }
          className={`bg-transparent border-b outline-none text-slate-200 text-sm py-1 transition-all w-full min-w-0 placeholder:text-white/25 placeholder:italic ${
            invalid
              ? 'border-rose-400/80 focus:border-rose-400 bg-rose-500/5 px-1.5 rounded-t'
              : accentColor
              ? ''
              : 'border-white/10 focus:border-violet-400 focus:shadow-[0_1px_8px_-2px_rgba(167,139,250,0.5)]'
          }`}
        />
      )}
    </div>
  );
};



export const IdentityBackgroundSection: React.FC<{
  data: IdentityType;
  update: (field: keyof IdentityType, value: string | string[]) => void;
  readonly?: boolean;
  expanded?: boolean;
  accentColor?: string;
}> = ({ data, update, readonly = false, expanded = true, accentColor }) => {
  const [isBackgroundModalOpen, setIsBackgroundModalOpen] = useState(false);
  const bgRaw = data.background || '';
  const isLong = bgRaw.length > 180;
  const previewText = isLong ? `${bgRaw.slice(0, 180).trim()}...` : bgRaw;

  return (
    <>
      <div
        className={`grid transition-all duration-500 ease-in-out ${
          expanded ? 'grid-rows-[1fr] opacity-100 mt-4 pt-4 border-t border-white/5' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="overflow-hidden flex flex-col gap-2 w-full">
          <div className="flex items-center justify-between">
            <span
              style={accentColor ? { color: accentColor, filter: `drop-shadow(0 0 8px ${accentColor}44)` } : undefined}
              className={`text-[10px] tracking-widest uppercase font-bold flex items-center gap-1.5 ${
                accentColor ? '' : 'text-violet-400/80 drop-shadow-[0_0_8px_rgba(167,139,250,0.3)]'
              }`}
            >
              <ScrollText size={13} style={accentColor ? { color: accentColor } : undefined} className={accentColor ? '' : 'text-violet-400'} />
              Background & História
            </span>
          </div>

          <div
            onClick={() => setIsBackgroundModalOpen(true)}
            style={accentColor ? { borderColor: `${accentColor}2e` } : undefined}
            className="text-slate-200 text-sm py-2.5 px-3.5 bg-white/[0.015] hover:bg-white/[0.035] border border-white/10 rounded-2xl cursor-pointer transition-all flex flex-col gap-1.5 group/bg select-none shadow-xs"
            title="Clique para abrir a história em detalhes"
          >
            {previewText.trim() ? (
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere] font-normal">
                {previewText}
              </p>
            ) : (
              <span className="text-white/30 italic text-xs py-1">
                {readonly
                  ? 'Nenhum background registrado para este personagem.'
                  : 'Nenhum background registrado. Clique aqui para escrever a história do personagem...'}
              </span>
            )}

            {isLong && (
              <span
                style={accentColor ? { color: accentColor } : undefined}
                className={`text-[10px] uppercase font-bold tracking-wider transition-colors flex items-center gap-1 mt-0.5 ${
                  accentColor ? '' : 'text-violet-400 group-hover/bg:text-violet-300'
                }`}
              >
                <span>Continuar lendo</span>
                <span>→</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {isBackgroundModalOpen && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={(e) => {
            e.stopPropagation();
            setIsBackgroundModalOpen(false);
          }}
        >
          <div
            className="bg-[#070512] border border-violet-500/25 rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-[0_20px_70px_rgba(0,0,0,0.95)] overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 sm:p-6 border-b border-white/10 bg-gradient-to-r from-violet-950/40 via-purple-900/10 to-transparent flex items-center justify-between relative shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-300 shadow-[0_0_15px_rgba(139,92,246,0.25)]">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-base sm:text-lg text-white flex items-center gap-2">
                    Background & História
                  </h3>
                  <span className="text-xs text-white/50 tracking-wide block font-medium">
                    {data.name || 'Personagem'} {data.origin ? `• ${data.origin}` : ''}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsBackgroundModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title="Fechar"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 sm:p-7 overflow-y-auto flex-1 custom-scrollbar flex flex-col">
              {readonly ? (
                <div className="text-slate-100 text-sm sm:text-base leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere] font-sans selection:bg-violet-500/30">
                  {data.background?.trim() ? (
                    data.background
                  ) : (
                    <span className="text-white/30 italic">Nenhum background registrado para este personagem.</span>
                  )}
                </div>
              ) : (
                <AutoGrowTextarea
                  minRows={14}
                  value={data.background || ''}
                  onChange={(e) => update('background', e.target.value)}
                  placeholder={`Era uma vez nas terras místicas...\n\nEscreva aqui a crônica, antecedentes, traumas, motivações, vínculos, juramentos e os segredos do seu personagem com liberdade para parágrafos longos...`}
                  className="w-full min-h-[340px] sm:min-h-[420px] bg-transparent border-none outline-none text-slate-100 text-sm sm:text-base leading-relaxed placeholder:text-white/20 placeholder:italic font-sans whitespace-pre-wrap break-words [overflow-wrap:anywhere]"
                  autoFocus
                />
              )}
            </div>

            <div className="p-4 sm:p-5 border-t border-white/10 bg-black/40 flex items-center justify-between gap-3 shrink-0">
              <span className="text-[11px] text-white/40 tracking-wide hidden sm:inline">
                {readonly ? 'Ambiente de leitura de crônica.' : 'Edição em tempo real • Quebras de linha e parágrafos preservados.'}
              </span>
              <button
                type="button"
                onClick={() => setIsBackgroundModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs tracking-wider uppercase transition-all shadow-[0_0_15px_rgba(139,92,246,0.35)] cursor-pointer ml-auto"
              >
                {readonly ? 'Fechar' : 'Concluir Edição'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export const Identity: React.FC<Props & { expanded?: boolean }> = ({
  data,
  update,
  readonly = false,
  expanded = true,
  onOpenAtlas,
  showBackground = true,
  showPlayerName = false,
  missingFields,
  showValidationErrors = false,
  optionalIdealsHint = false,
  accentColor,
}) => {
  const isInvalid = (key: string) =>
    Boolean(showValidationErrors && missingFields?.includes(key));
  const [showLightbox, setShowLightbox] = useState(false);
  const [isOriginPickerOpen, setIsOriginPickerOpen] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [avatarUrlInput, setAvatarUrlInput] = useState('');
  const [imgError, setImgError] = useState(false);
  const [isMediaLoaded, setIsMediaLoaded] = useState(false);
  const [isUploadingPortrait, setIsUploadingPortrait] = useState(false);
  const [uploadStatusText, setUploadStatusText] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadStatsBadge, setUploadStatsBadge] = useState<string | null>(null);
  const [pendingCropFile, setPendingCropFile] = useState<File | null>(null);
  const [cropPreviewUrl, setCropPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const sanitizedCurrentUrl = data.avatarUrl ? sanitizeAvatarUrl(data.avatarUrl) : null;
  const imageSrc = !imgError && sanitizedCurrentUrl ? sanitizedCurrentUrl : defaultPortrait;
  const isVideoPortrait = isWebmMedia(imageSrc);

  React.useEffect(() => {
    setImgError(false);
    setIsMediaLoaded(false);
  }, [imageSrc]);

  const uploadPortraitDirectly = async (file: File) => {
    setUploadError(null);
    setUploadStatsBadge(null);
    setIsUploadingPortrait(true);
    setUploadStatusText('Analisando imagem...');

    const res = await uploadCharacterPortraitToSupabase(
      file,
      data.name || 'personagem',
      (status) => setUploadStatusText(status)
    );

    setIsUploadingPortrait(false);
    setUploadStatusText('');

    if (!res.success || !res.publicUrl) {
      setUploadError(res.error || 'Falha no envio da imagem.');
      return;
    }

    setAvatarUrlInput(res.publicUrl);
    update('avatarUrl', res.publicUrl);
    if (res.wasCompressed) {
      setUploadStatsBadge(
        `Comprimido de ${formatMediaBytes(res.originalBytes)} → ${formatMediaBytes(res.finalBytes)}`
      );
    } else {
      setUploadStatsBadge(`Enviado (${formatMediaBytes(res.finalBytes)})`);
    }
  };

  const handlePortraitFileSelect = async (file: File | undefined | null) => {
    if (!file) return;
    setUploadError(null);
    setUploadStatsBadge(null);
    const kind = await detectAnimatedOrVideoFile(file);
    if (kind.isVideo) {
      await uploadPortraitDirectly(file);
      return;
    }
    setCropPreviewUrl(null);
    setPendingCropFile(file);
  };

  return (
    <div className="relative">

      <div className="flex flex-col sm:flex-row gap-4 sm:gap-5 items-center sm:items-start">
        {/* Retrato 16:9 Vertical com skeleton preservado */}
        <div className="identity-image-container flex flex-col items-center shrink-0">
          <div 
            id="character-portrait-card"
            style={
              accentColor
                ? {
                    borderColor: `${accentColor}55`,
                    boxShadow: `0 12px 32px rgba(0,0,0,0.7), 0 0 22px ${accentColor}28`,
                  }
                : undefined
            }
            className={`relative aspect-[9/16] rounded-2xl overflow-hidden border border-white/10 bg-[#0b0714] shadow-[0_12px_32px_rgba(0,0,0,0.7)] group/portrait cursor-pointer select-none transition-[width,border-color,box-shadow] duration-300 ease-out hover:border-violet-400/40 hover:shadow-[0_12px_32px_rgba(139,92,246,0.25)] ${
              expanded 
                ? 'w-36 sm:w-40 md:w-44' 
                : 'w-14 sm:w-16'
            }`}
            onClick={(e) => {
              e.stopPropagation();
              setShowLightbox(true);
            }}
            title={readonly ? "Clique para ver em tela cheia (16:9 vertical)" : "Retrato do Personagem (16:9 vertical)"}
          >
            {!isMediaLoaded && (
              <div className="absolute inset-0 overflow-hidden bg-violet-950/20 pointer-events-none">
                <div
                  className="absolute inset-y-0 w-1/2 animate-atlas-shimmer opacity-35"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent, rgba(167, 139, 250, 0.16), transparent)',
                  }}
                />
              </div>
            )}
            {isVideoPortrait ? (
              <video
                src={imageSrc}
                autoPlay
                loop
                muted
                playsInline
                onLoadedData={() => setIsMediaLoaded(true)}
                onError={() => setImgError(true)}
                className={`w-full h-full object-cover transition-[transform,opacity] duration-300 group-hover/portrait:scale-105 ${
                  isMediaLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ) : (
              <img 
                ref={(el) => {
                  if (el && el.complete && el.naturalWidth > 0 && !isMediaLoaded) {
                    setIsMediaLoaded(true);
                  }
                }}
                src={imageSrc} 
                alt={data.name || 'Retrato do Personagem'} 
                decoding="async"
                referrerPolicy="no-referrer"
                onLoad={() => setIsMediaLoaded(true)}
                onError={() => setImgError(true)}
                className={`w-full h-full object-cover transition-[transform,opacity] duration-300 group-hover/portrait:scale-105 ${
                  isMediaLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}
            
            {/* Degradê superior e inferior */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/30 pointer-events-none" />

            {/* Ícone de zoom para abrir lightbox */}
            <div className="absolute top-2 right-2 p-1.5 rounded-md bg-black/50 backdrop-blur-md border border-white/10 text-white/70 opacity-0 group-hover/portrait:opacity-100 transition-opacity">
              <ZoomIn size={12} />
            </div>

            {/* Nome do personagem no rodapé do retrato (apenas expandido) */}
            {expanded && (
              <div className="absolute bottom-2.5 inset-x-2 text-center pointer-events-none transition-opacity duration-300">
                <span
                  style={accentColor ? { color: accentColor } : undefined}
                  className={`text-[10px] uppercase font-bold tracking-widest drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] truncate block ${
                    accentColor ? '' : 'text-violet-200'
                  }`}
                >
                  {data.name || 'Personagem'}
                </span>
              </div>
            )}

            {/* Botão de edição sobre a imagem quando não readonly e expandido */}
            {!readonly && expanded && (
              <div 
                className="absolute inset-0 bg-black/60 backdrop-blur-[2px] opacity-0 group-hover/portrait:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2 cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  setAvatarUrlInput(data.avatarUrl || '');
                  setIsAvatarModalOpen(true);
                }}
              >
                <div
                  style={
                    accentColor
                      ? { backgroundColor: accentColor, boxShadow: `0 0 18px ${accentColor}99` }
                      : undefined
                  }
                  className={`p-2.5 rounded-full text-white ${
                    accentColor ? '' : 'bg-violet-500/90 shadow-[0_0_15px_rgba(139,92,246,0.6)]'
                  }`}
                >
                  <Camera size={18} />
                </div>
                <span className="text-[10px] text-white font-semibold uppercase tracking-wider text-center">
                  Trocar Foto
                </span>
              </div>
            )}
          </div>

          {/* Ações da imagem no modo edição com animação de expansão */}
          {!readonly && (
            <div className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${expanded ? 'grid-rows-[1fr] opacity-100 mt-2' : 'grid-rows-[0fr] opacity-0 pointer-events-none'}`}>
              <div className="overflow-hidden flex items-center gap-1.5 w-full justify-center">
                <button
                  id="btn-url-portrait"
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAvatarUrlInput(data.avatarUrl || '');
                    setUploadError(null);
                    setUploadStatsBadge(null);
                    setIsAvatarModalOpen(true);
                  }}
                  className="text-[10px] py-1 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
                  title="Enviar imagem ou colar URL"
                >
                  <Upload size={10} />
                  <span>Trocar Foto</span>
                </button>

                {data.avatarUrl && data.avatarUrl !== defaultPortrait && (
                  <button
                    id="btn-reset-portrait"
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      update('avatarUrl', defaultPortrait);
                    }}
                    className="text-[10px] p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 hover:text-rose-300 border border-white/10 text-white/50 transition-colors cursor-pointer"
                    title="Restaurar imagem padrão"
                  >
                    <RotateCcw size={11} />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Campos de Identidade com transição suave */}
        <div className="flex-1 min-w-0 w-full flex flex-col gap-2.5 transition-all duration-500 ease-in-out">
          {/* Linha principal: Nome sempre visível; Jogador (criação) e Arquétipo exibidos quando expandido */}
          <div className={`w-full grid gap-3 ${expanded ? (showPlayerName ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2') : 'grid-cols-1'}`}>
            <InlineInput label="Nome" value={data.name} onChange={(v) => update('name', v)} readonly={readonly} placeholder="Nome" invalid={isInvalid('name')} accentColor={accentColor} />
            {expanded && showPlayerName && (
              <InlineInput label="Jogador" value={data.playerName || ''} onChange={(v) => update('playerName', v)} readonly={readonly} placeholder="Jogador" invalid={isInvalid('playerName')} accentColor={accentColor} />
            )}
            {expanded && (
              <InlineInput label="Arquétipo" value={data.archetype || ''} onChange={(v) => update('archetype', v)} readonly={readonly} placeholder="Arquétipo" invalid={isInvalid('archetype')} accentColor={accentColor} />
            )}
          </div>

          {/* Campos intermediários expansíveis: Altura, Peso, Cabelo, Olhos, Pele, Idade */}
          <div className={`grid transition-all duration-500 ease-in-out ${
            expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
          }`}>
            <div className="overflow-hidden grid grid-cols-2 gap-x-4 gap-y-3 pt-1">
              <InlineInput label="Altura" value={data.height} onChange={(v) => update('height', v)} readonly={readonly} invalid={isInvalid('height')} accentColor={accentColor} />
              <InlineInput label="Peso" value={data.weight} onChange={(v) => update('weight', v)} readonly={readonly} invalid={isInvalid('weight')} accentColor={accentColor} />
              <InlineInput label="Cabelo" value={data.hair} onChange={(v) => update('hair', v)} readonly={readonly} invalid={isInvalid('hair')} accentColor={accentColor} />
              <InlineInput label="Olhos" value={data.eyes} onChange={(v) => update('eyes', v)} readonly={readonly} invalid={isInvalid('eyes')} accentColor={accentColor} />
              <InlineInput label="Pele" value={data.skin} onChange={(v) => update('skin', v)} readonly={readonly} invalid={isInvalid('skin')} accentColor={accentColor} />
              <InlineInput label="Idade" value={data.age} onChange={(v) => update('age', v)} readonly={readonly} invalid={isInvalid('age')} accentColor={accentColor} />
            </div>
          </div>

          {/* Ideais: Sempre visível */}
          <div className="w-full">
            <InlineInput fullWidth label="Ideais" value={data.ideals} onChange={(v) => update('ideals', v)} readonly={readonly} optionalHint={optionalIdealsHint} accentColor={accentColor} />
          </div>

          {/* Origem: Apenas no modo expandido */}
          <div className={`grid transition-all duration-500 ease-in-out ${
            expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
          }`}>
            <div className="overflow-hidden w-full pt-1 flex flex-col gap-1 group">
              <div className="flex items-center justify-between gap-2">
                {!readonly ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsOriginPickerOpen(true);
                    }}
                    style={accentColor ? { color: `${accentColor}dd` } : undefined}
                    className={`text-[10px] tracking-widest uppercase font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                      accentColor ? '' : 'text-amber-300/80 hover:text-amber-200'
                    }`}
                    title="Clique para escolher uma região do Atlas"
                  >
                    <Compass size={11} style={accentColor ? { color: accentColor } : undefined} className={accentColor ? '' : 'text-amber-400'} />
                    <span>Origem (Escolher Região)</span>
                  </button>
                ) : (
                  <span
                    style={accentColor ? { color: `${accentColor}bb` } : undefined}
                    className={`text-[10px] tracking-widest uppercase font-medium ${
                      accentColor ? '' : 'text-violet-400/60'
                    }`}
                  >
                    Origem
                  </span>
                )}
              </div>

              {(() => {
                const resolvedZone = quickResolveOriginZoneId(data.origin, data.originZoneId);
                return (
                  <div
                    style={!isInvalid('origin') && accentColor ? { borderColor: `${accentColor}30` } : undefined}
                    className={`flex items-center gap-2 border-b py-1 transition-colors ${
                      isInvalid('origin') ? 'border-rose-400/80 bg-rose-500/5 px-1.5 rounded-t' : 'border-white/10'
                    }`}
                  >
                    {data.origin ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (resolvedZone && onOpenAtlas) {
                            onOpenAtlas(resolvedZone);
                          } else if (!readonly) {
                            setIsOriginPickerOpen(true);
                          } else if (onOpenAtlas) {
                            onOpenAtlas('3');
                          }
                        }}
                        className="text-left text-slate-200 hover:text-white text-sm flex items-center gap-1.5 min-w-0 flex-1 transition-colors cursor-pointer"
                        title={resolvedZone ? 'Abrir esta região no Atlas' : !readonly ? 'Escolher região de origem' : 'Abrir Atlas'}
                      >
                        <MapPin size={13} style={accentColor ? { color: accentColor } : undefined} className={`${accentColor ? '' : 'text-amber-400'} shrink-0`} />
                        <span className="truncate">{data.origin}</span>
                      </button>
                    ) : readonly ? (
                      <span className="text-white/30 italic text-sm">Vazio</span>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsOriginPickerOpen(true);
                        }}
                        className="text-left text-white/30 hover:text-white/75 italic text-sm flex-1 py-0.5 cursor-pointer transition-colors"
                      >
                        Clique para escolher região de origem...
                      </button>
                    )}

                    {!readonly && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsOriginPickerOpen(true);
                        }}
                        style={
                          accentColor
                            ? {
                                backgroundColor: `${accentColor}22`,
                                borderColor: `${accentColor}55`,
                                color: accentColor,
                              }
                            : undefined
                        }
                        className={`text-[10px] px-2 py-0.5 rounded-lg border font-semibold shrink-0 cursor-pointer transition-colors ${
                          accentColor ? '' : 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-400/35 text-amber-200'
                        }`}
                      >
                        {data.origin ? 'Trocar' : 'Escolher'}
                      </button>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Seletor de Idiomas: Sempre visível */}
          <div className={`w-full rounded-xl transition-colors ${isInvalid('languages') ? 'ring-1 ring-rose-400/75 bg-rose-500/5 p-1' : ''}`}>
            <LanguageSelector
              selectedLanguages={data.languages || []}
              onChange={(v) => update('languages', v)}
              readonly={readonly}
              showAtlasShortcut={false}
              onOpenAtlas={(id) => onOpenAtlas?.(id)}
              accentColor={accentColor}
            />
          </div>
        </div>
      </div>

      {showBackground && (
        <IdentityBackgroundSection
          data={data}
          update={update}
          readonly={readonly}
          expanded={expanded}
          accentColor={accentColor}
        />
      )}

      {isOriginPickerOpen && (
        <Suspense fallback={null}>
          <AtlasRegionPickerModal
            isOpen={isOriginPickerOpen}
            onClose={() => setIsOriginPickerOpen(false)}
            selectedZoneId={data.originZoneId}
            currentOriginText={data.origin}
            onSelectRegion={({ originText, originZoneId, suggestedLanguages }) => {
              update('origin', originText);
              update('originZoneId', originZoneId);
              if (suggestedLanguages && suggestedLanguages.length > 0 && (!data.languages || data.languages.length === 0)) {
                update('languages', suggestedLanguages.slice(0, 2));
              }
            }}
            onOpenAtlasAt={(zoneId) => {
              setIsOriginPickerOpen(false);
              onOpenAtlas?.(zoneId);
            }}
          />
        </Suspense>
      )}

      {/* Lightbox / Visualização em tela cheia do retrato */}
      {showLightbox && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={(e) => {
            e.stopPropagation();
            setShowLightbox(false);
          }}
        >
          <div 
            className="relative flex flex-col items-center max-h-[92vh] max-w-sm w-full animate-in fade-in zoom-in-95 duration-200 ease-out"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              id="close-portrait-lightbox"
              onClick={() => setShowLightbox(false)}
              className="absolute -top-11 right-0 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              title="Fechar"
            >
              <X size={18} />
            </button>

            <div className="flex justify-center w-full">
              <div className="relative inline-block max-w-full rounded-2xl overflow-hidden border border-violet-500/30 shadow-[0_0_50px_rgba(139,92,246,0.3)] bg-black">
                {isVideoPortrait ? (
                  <video
                    src={imageSrc}
                    autoPlay
                    loop
                    muted
                    playsInline
                    onError={() => setImgError(true)}
                    className="block w-auto max-w-full h-auto max-h-[80dvh]"
                  />
                ) : (
                  <img 
                    src={imageSrc} 
                    alt={data.name || 'Retrato'} 
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="block w-auto max-w-full h-auto max-h-[80dvh]" 
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />
              <div className="absolute bottom-4 inset-x-4 text-center">
                <h4 className="text-sm uppercase font-bold tracking-widest text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                  {data.name || 'Personagem'}
                </h4>
                {data.archetype && (
                  <p className="text-[11px] text-fuchsia-300 tracking-wider font-semibold">
                    {data.archetype}
                  </p>
                )}
                {data.origin && (
                  <p className="text-[10px] text-white/60 tracking-wider mt-0.5">
                    {data.origin}
                  </p>
                )}
              </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Modal para Trocar Foto / Upload Supabase / URL do Retrato */}
      <Modal
        isOpen={isAvatarModalOpen}
        onClose={() => {
          if (!isUploadingPortrait) setIsAvatarModalOpen(false);
        }}
        title="Retrato do Personagem"
        subtitle="Envie uma imagem (até 10 MB; maiores são comprimidas para < 1 MB) ou cole a URL"
        icon={<Camera size={18} />}
        theme="violet"
        maxWidth="md"
        footer={
          <div className="flex items-center justify-between w-full gap-2">
            <button
              type="button"
              disabled={isUploadingPortrait}
              onClick={() => {
                update('avatarUrl', defaultPortrait);
                setIsAvatarModalOpen(false);
              }}
              className="px-3 py-2 text-xs font-semibold rounded-xl text-white/60 hover:text-white hover:bg-white/5 border border-white/10 transition-colors cursor-pointer disabled:opacity-40"
            >
              Usar Padrão
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isUploadingPortrait}
                onClick={() => setIsAvatarModalOpen(false)}
                className="px-3.5 py-2 text-xs font-semibold rounded-xl text-white/60 hover:text-white transition-colors cursor-pointer disabled:opacity-40"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isUploadingPortrait}
                onClick={() => {
                  const trimmed = avatarUrlInput.trim();
                  if (trimmed) {
                    const clean = sanitizeAvatarUrl(trimmed);
                    if (!clean) {
                      setUploadError('URL inválida. Utilize apenas endereços seguros https:// ou caminhos de assets válidos.');
                      return;
                    }
                    update('avatarUrl', clean);
                  }
                  setIsAvatarModalOpen(false);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-violet-600 hover:bg-violet-500 text-white shadow-[0_0_15px_rgba(167,139,250,0.3)] transition-all cursor-pointer disabled:opacity-40"
              >
                Salvar Foto
              </button>
            </div>
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          {/* Upload direto para Supabase Storage */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold tracking-wider uppercase text-violet-300/80 flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-emerald-400" />
                <span>Upload Seguro (Supabase Storage)</span>
              </label>
              <span className="text-[10px] font-mono text-white/40">
                JPG · JPEG · PNG · APNG · GIF · WEBP · JFIF · WEBM
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_INPUT_ACCEPT}
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                handlePortraitFileSelect(f);
              }}
            />

            <button
              type="button"
              disabled={isUploadingPortrait}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (!isUploadingPortrait) {
                  handlePortraitFileSelect(e.dataTransfer.files?.[0]);
                }
              }}
              className="w-full py-5 px-4 rounded-2xl border border-dashed border-violet-400/40 bg-violet-500/[0.06] hover:bg-violet-500/10 hover:border-violet-400/70 transition-all flex flex-col items-center justify-center gap-2 text-center cursor-pointer disabled:opacity-60 disabled:cursor-wait"
            >
              {isUploadingPortrait ? (
                <>
                  <Loader2 size={22} className="text-violet-300 animate-spin" />
                  <span className="text-xs font-semibold text-violet-200">{uploadStatusText || 'Processando...'}</span>
                </>
              ) : (
                <>
                  <Upload size={20} className="text-violet-300" />
                  <span className="text-xs font-bold text-white">Clique ou arraste um arquivo aqui</span>
                  <span className="text-[10px] text-white/50">
                    Limite: 10 MB · Imagens acima de 10 MB são reduzidas automaticamente para &le; 1 MB
                  </span>
                </>
              )}
            </button>

            {uploadError && (
              <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-200 text-xs flex items-start gap-2">
                <AlertCircle size={15} className="text-rose-400 shrink-0 mt-0.5" />
                <span>{uploadError}</span>
              </div>
            )}

            {uploadStatsBadge && (
              <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 text-xs flex items-center gap-2">
                <Check size={14} className="text-emerald-400 shrink-0" />
                <span>{uploadStatsBadge}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/25">
            <div className="h-px flex-1 bg-white/10" />
            <span>ou cole uma URL externa</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold tracking-wider uppercase text-violet-300/80">
              URL da Imagem
            </label>
            <input
              type="url"
              value={avatarUrlInput}
              onChange={(e) => {
                setUploadError(null);
                setAvatarUrlInput(e.target.value);
              }}
              placeholder="https://exemplo.com/minha-imagem.jpg"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 focus:border-violet-400 focus:outline-none text-sm text-white placeholder:text-white/20 transition-all"
            />
          </div>

          {avatarUrlInput.trim() && sanitizeAvatarUrl(avatarUrlInput.trim()) && (
            <div className="flex flex-col items-center gap-2 pt-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-white/40">Pré-visualização</span>
              <div className="relative inline-block max-w-[180px] rounded-xl overflow-hidden border border-white/10 bg-black/40">
                {isWebmMedia(avatarUrlInput.trim()) ? (
                  <video
                    src={sanitizeAvatarUrl(avatarUrlInput.trim())!}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="block w-auto max-w-full h-auto max-h-48"
                  />
                ) : (
                  <img
                    src={sanitizeAvatarUrl(avatarUrlInput.trim())!}
                    alt="Pré-visualização"
                    referrerPolicy="no-referrer"
                    className="block w-auto max-w-full h-auto max-h-48"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                )}
              </div>
              {!isWebmMedia(avatarUrlInput.trim()) && (
                <button
                  type="button"
                  disabled={isUploadingPortrait}
                  onClick={() => {
                    setPendingCropFile(null);
                    setCropPreviewUrl(sanitizeAvatarUrl(avatarUrlInput.trim())!);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/35 text-violet-200 text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-40"
                >
                  <Crop size={13} />
                  <span>Cortar / Dimensionar Imagem</span>
                </button>
              )}
            </div>
          )}
        </div>
      </Modal>

      <ImageCropModal
        isOpen={Boolean(pendingCropFile || cropPreviewUrl)}
        file={pendingCropFile}
        sourceUrl={cropPreviewUrl}
        defaultAspect="9:16"
        theme="violet"
        title="Cortar & Dimensionar Retrato"
        onCancel={() => {
          setPendingCropFile(null);
          setCropPreviewUrl(null);
        }}
        onConfirmCropped={(croppedFile) => {
          setPendingCropFile(null);
          setCropPreviewUrl(null);
          void uploadPortraitDirectly(croppedFile);
        }}
        onSkipCropOriginal={
          pendingCropFile
            ? (originalFile) => {
                setPendingCropFile(null);
                setCropPreviewUrl(null);
                void uploadPortraitDirectly(originalFile);
              }
            : undefined
        }
      />
    </div>
  );
};
