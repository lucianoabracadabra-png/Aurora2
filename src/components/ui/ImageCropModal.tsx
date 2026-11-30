import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Crop,
  X,
  Check,
  Maximize2,
  RotateCcw,
  Lock,
  Unlock,
  AlertTriangle,
  Sparkles,
  Upload,
} from 'lucide-react';
import { detectAnimatedOrVideoFile } from '../../utils/imageUpload';
import { useModalLayer } from '../../utils/modalStack';

export type AspectPreset = 'free' | '9:16' | '1:1' | '4:3' | '16:9';

type Props = {
  isOpen: boolean;
  file: File | null;
  sourceUrl?: string | null;
  defaultAspect?: AspectPreset;
  theme?: 'violet' | 'amber';
  title?: string;
  onCancel: () => void;
  onConfirmCropped: (croppedFile: File) => void;
  onSkipCropOriginal?: (originalFile: File) => void;
};

type CropRect = {
  x: number; // normalized 0..1 of natural image width
  y: number; // normalized 0..1 of natural image height
  w: number; // normalized 0..1 of natural image width
  h: number; // normalized 0..1 of natural image height
};

type DragMode =
  | 'move'
  | 'nw'
  | 'ne'
  | 'sw'
  | 'se'
  | 'n'
  | 's'
  | 'w'
  | 'e';

const ASPECT_OPTIONS: { id: AspectPreset; label: string; ratio: number | null }[] = [
  { id: 'free', label: 'Livre', ratio: null },
  { id: '9:16', label: '9:16 Retrato', ratio: 9 / 16 },
  { id: '1:1', label: '1:1 Quadrado', ratio: 1 },
  { id: '4:3', label: '4:3 Clássico', ratio: 4 / 3 },
  { id: '16:9', label: '16:9 Panorâmico', ratio: 16 / 9 },
];

const MIN_CROP_NORM = 0.06;

function computeCenteredCropForRatio(
  naturalW: number,
  naturalH: number,
  targetAspect: number | null
): CropRect {
  if (!targetAspect || naturalW <= 0 || naturalH <= 0) {
    return { x: 0, y: 0, w: 1, h: 1 };
  }
  const imageAspect = naturalW / naturalH;
  if (imageAspect > targetAspect) {
    // Image is wider than target aspect -> full height, narrower width
    const w = Math.min(1, targetAspect / imageAspect);
    return { x: (1 - w) / 2, y: 0, w, h: 1 };
  } else {
    // Image is taller than target aspect -> full width, shorter height
    const h = Math.min(1, imageAspect / targetAspect);
    return { x: 0, y: (1 - h) / 2, w: 1, h };
  }
}

export const ImageCropModal: React.FC<Props> = ({
  isOpen,
  file,
  sourceUrl,
  defaultAspect = 'free',
  theme = 'violet',
  title = 'Cortar & Dimensionar Imagem',
  onCancel,
  onConfirmCropped,
  onSkipCropOriginal,
}) => {
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [aspectPreset, setAspectPreset] = useState<AspectPreset>(defaultAspect);
  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, w: 1, h: 1 });
  const [outputWidth, setOutputWidth] = useState<number>(800);
  const [outputHeight, setOutputHeight] = useState<number>(800);
  const [lockOutputRatio, setLockOutputRatio] = useState<boolean>(true);
  const [outputFormat, setOutputFormat] = useState<'jpeg' | 'png'>('jpeg');
  const [scalePct, setScalePct] = useState<number>(100);
  const [isAnimatedWarning, setIsAnimatedWarning] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const modalLayer = useModalLayer(isOpen, 90);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isExporting && modalLayer.isTopLayer()) {
        e.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isExporting, onCancel, modalLayer]);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [stageBox, setStageBox] = useState<{ left: number; top: number; width: number; height: number }>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
  });

  const dragStateRef = useRef<{
    mode: DragMode;
    startX: number;
    startY: number;
    startCrop: CropRect;
  } | null>(null);

  // Resolve source URL (ObjectURL for local File, or passed sourceUrl)
  useEffect(() => {
    if (!isOpen) return;
    setExportError(null);
    setNaturalSize({ w: 0, h: 0 });
    setAspectPreset(defaultAspect);
    setLockOutputRatio(true);
    setScalePct(100);
    setIsAnimatedWarning(false);

    let objectUrl: string | null = null;
    if (file) {
      objectUrl = URL.createObjectURL(file);
      setPreviewSrc(objectUrl);
      const lowerName = file.name.toLowerCase();
      setOutputFormat(lowerName.endsWith('.png') || lowerName.endsWith('.webp') ? 'png' : 'jpeg');
      void detectAnimatedOrVideoFile(file).then((info) => {
        setIsAnimatedWarning(info.isAnimated);
      });
    } else if (sourceUrl) {
      setPreviewSrc(sourceUrl);
      const clean = sourceUrl.split('?')[0].toLowerCase();
      setOutputFormat(clean.endsWith('.png') || clean.endsWith('.webp') ? 'png' : 'jpeg');
      setIsAnimatedWarning(clean.endsWith('.gif') || clean.endsWith('.apng'));
    } else {
      setPreviewSrc(null);
    }

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [isOpen, file, sourceUrl, defaultAspect]);

  // Measure rendered image area inside stage
  const measureStageBox = useCallback(() => {
    const stage = stageRef.current;
    if (!stage || naturalSize.w <= 0 || naturalSize.h <= 0) return;
    const rect = stage.getBoundingClientRect();
    const containerW = rect.width;
    const containerH = rect.height;
    if (containerW <= 0 || containerH <= 0) return;

    const imgRatio = naturalSize.w / naturalSize.h;
    const stageRatio = containerW / containerH;
    let drawW = containerW;
    let drawH = containerH;
    if (imgRatio > stageRatio) {
      drawW = containerW;
      drawH = containerW / imgRatio;
    } else {
      drawH = containerH;
      drawW = containerH * imgRatio;
    }
    setStageBox({
      left: (containerW - drawW) / 2,
      top: (containerH - drawH) / 2,
      width: drawW,
      height: drawH,
    });
  }, [naturalSize]);

  useEffect(() => {
    if (!isOpen) return;
    measureStageBox();
    window.addEventListener('resize', measureStageBox);
    return () => window.removeEventListener('resize', measureStageBox);
  }, [isOpen, measureStageBox]);

  const syncOutputFromCrop = useCallback(
    (nextCrop: CropRect, nextScalePct: number, natW: number, natH: number) => {
      if (natW <= 0 || natH <= 0) return;
      const srcW = Math.max(1, Math.round(nextCrop.w * natW));
      const srcH = Math.max(1, Math.round(nextCrop.h * natH));
      const factor = Math.max(0.05, nextScalePct / 100);
      setOutputWidth(Math.max(16, Math.round(srcW * factor)));
      setOutputHeight(Math.max(16, Math.round(srcH * factor)));
    },
    []
  );

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;
    setNaturalSize({ w: natW, h: natH });

    const ratioObj = ASPECT_OPTIONS.find((a) => a.id === defaultAspect);
    const initialCrop = computeCenteredCropForRatio(natW, natH, ratioObj?.ratio ?? null);
    setCrop(initialCrop);
    syncOutputFromCrop(initialCrop, 100, natW, natH);
    requestAnimationFrame(measureStageBox);
  };

  const applyAspectPreset = (preset: AspectPreset) => {
    setAspectPreset(preset);
    const ratioObj = ASPECT_OPTIONS.find((a) => a.id === preset);
    const nextCrop = computeCenteredCropForRatio(naturalSize.w, naturalSize.h, ratioObj?.ratio ?? null);
    setCrop(nextCrop);
    syncOutputFromCrop(nextCrop, scalePct, naturalSize.w, naturalSize.h);
  };

  const currentTargetRatio = ASPECT_OPTIONS.find((a) => a.id === aspectPreset)?.ratio ?? null;

  const startDrag = (mode: DragMode, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragStateRef.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      startCrop: { ...crop },
    };
  };

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag || stageBox.width <= 0 || stageBox.height <= 0 || naturalSize.w <= 0 || naturalSize.h <= 0) {
        return;
      }

      const dx = (e.clientX - drag.startX) / stageBox.width;
      const dy = (e.clientY - drag.startY) / stageBox.height;
      const sc = drag.startCrop;
      let next: CropRect = { ...sc };

      if (drag.mode === 'move') {
        next.x = Math.max(0, Math.min(1 - sc.w, sc.x + dx));
        next.y = Math.max(0, Math.min(1 - sc.h, sc.y + dy));
      } else {
        let left = sc.x;
        let top = sc.y;
        let right = sc.x + sc.w;
        let bottom = sc.y + sc.h;

        if (drag.mode.includes('w')) {
          left = Math.max(0, Math.min(right - MIN_CROP_NORM, sc.x + dx));
        }
        if (drag.mode.includes('e')) {
          right = Math.min(1, Math.max(left + MIN_CROP_NORM, sc.x + sc.w + dx));
        }
        if (drag.mode.includes('n')) {
          top = Math.max(0, Math.min(bottom - MIN_CROP_NORM, sc.y + dy));
        }
        if (drag.mode.includes('s')) {
          bottom = Math.min(1, Math.max(top + MIN_CROP_NORM, sc.y + sc.h + dy));
        }

        let w = right - left;
        let h = bottom - top;

        // Enforce locked aspect ratio in pixel space if preset !== 'free'
        if (currentTargetRatio) {
          const imgAspect = naturalSize.w / naturalSize.h;
          const normRatio = currentTargetRatio / imgAspect; // w / h in normalized units

          if (drag.mode === 'n' || drag.mode === 's') {
            w = h * normRatio;
            if (left + w > 1) {
              w = 1 - left;
              h = w / normRatio;
              if (drag.mode === 'n') top = bottom - h;
            }
          } else {
            h = w / normRatio;
            if (drag.mode.includes('n')) {
              top = bottom - h;
              if (top < 0) {
                top = 0;
                h = bottom;
                w = h * normRatio;
                if (drag.mode.includes('w')) left = right - w;
              }
            } else {
              if (top + h > 1) {
                h = 1 - top;
                w = h * normRatio;
                if (drag.mode.includes('w')) left = right - w;
              }
            }
          }
        }

        next = {
          x: Math.max(0, Math.min(1 - MIN_CROP_NORM, left)),
          y: Math.max(0, Math.min(1 - MIN_CROP_NORM, top)),
          w: Math.max(MIN_CROP_NORM, Math.min(1 - Math.max(0, left), w)),
          h: Math.max(MIN_CROP_NORM, Math.min(1 - Math.max(0, top), h)),
        };
      }

      setCrop(next);
      syncOutputFromCrop(next, scalePct, naturalSize.w, naturalSize.h);
    };

    const handlePointerUp = () => {
      dragStateRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isOpen, stageBox, naturalSize, currentTargetRatio, scalePct, syncOutputFromCrop]);

  if (!isOpen || typeof document === 'undefined') return null;

  const cropSrcW = Math.max(1, Math.round(crop.w * naturalSize.w));
  const cropSrcH = Math.max(1, Math.round(crop.h * naturalSize.h));

  const handleScaleSlider = (pct: number) => {
    const clamped = Math.max(10, Math.min(100, pct));
    setScalePct(clamped);
    syncOutputFromCrop(crop, clamped, naturalSize.w, naturalSize.h);
  };

  const applyMaxDimensionPreset = (maxDim: number) => {
    if (cropSrcW <= 0 || cropSrcH <= 0) return;
    const largest = Math.max(cropSrcW, cropSrcH);
    const factor = Math.min(1, maxDim / largest);
    const pct = Math.max(10, Math.round(factor * 100));
    setScalePct(pct);
    setOutputWidth(Math.max(16, Math.round(cropSrcW * factor)));
    setOutputHeight(Math.max(16, Math.round(cropSrcH * factor)));
  };

  const handleWidthChange = (raw: string) => {
    const num = Math.max(16, Math.min(4096, parseInt(raw || '16', 10) || 16));
    setOutputWidth(num);
    if (lockOutputRatio && cropSrcW > 0 && cropSrcH > 0) {
      const nextH = Math.max(16, Math.min(4096, Math.round((num * cropSrcH) / cropSrcW)));
      setOutputHeight(nextH);
      setScalePct(Math.max(10, Math.min(100, Math.round((num / cropSrcW) * 100))));
    }
  };

  const handleHeightChange = (raw: string) => {
    const num = Math.max(16, Math.min(4096, parseInt(raw || '16', 10) || 16));
    setOutputHeight(num);
    if (lockOutputRatio && cropSrcW > 0 && cropSrcH > 0) {
      const nextW = Math.max(16, Math.min(4096, Math.round((num * cropSrcW) / cropSrcH)));
      setOutputWidth(nextW);
      setScalePct(Math.max(10, Math.min(100, Math.round((num / cropSrcH) * 100))));
    }
  };

  const handleExportCropped = async () => {
    const img = imgRef.current;
    if (!img || naturalSize.w <= 0 || naturalSize.h <= 0) return;

    setExportError(null);
    setIsExporting(true);

    try {
      const sx = Math.max(0, Math.round(crop.x * naturalSize.w));
      const sy = Math.max(0, Math.round(crop.y * naturalSize.h));
      const sw = Math.max(1, Math.min(naturalSize.w - sx, Math.round(crop.w * naturalSize.w)));
      const sh = Math.max(1, Math.min(naturalSize.h - sy, Math.round(crop.h * naturalSize.h)));

      const outW = Math.max(16, Math.min(4096, outputWidth));
      const outH = Math.max(16, Math.min(4096, outputHeight));

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Contexto gráfico indisponível no navegador.');
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      if (outputFormat === 'jpeg') {
        ctx.fillStyle = '#070510';
        ctx.fillRect(0, 0, outW, outH);
      } else {
        ctx.clearRect(0, 0, outW, outH);
      }

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);

      const mime = outputFormat === 'png' ? 'image/png' : 'image/jpeg';
      const ext = outputFormat === 'png' ? 'png' : 'jpg';

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => {
            if (b) resolve(b);
            else reject(new Error('Falha ao gerar arquivo recortado.'));
          },
          mime,
          outputFormat === 'jpeg' ? 0.92 : undefined
        );
      });

      const baseName = (file?.name || 'imagem')
        .replace(/\.[^.]+$/, '')
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .slice(0, 32) || 'imagem';

      const croppedFile = new File([blob], `${baseName}-recorte.${ext}`, { type: mime });
      setIsExporting(false);
      onConfirmCropped(croppedFile);
    } catch (err: any) {
      setIsExporting(false);
      const msg = String(err?.message || '');
      if (msg.toLowerCase().includes('tainted') || msg.toLowerCase().includes('security')) {
        setExportError(
          'Este link externo bloqueia o recorte direto no navegador (CORS). Faça o download da imagem para o seu aparelho e envie como arquivo.'
        );
      } else {
        setExportError(msg || 'Não foi possível exportar a imagem recortada.');
      }
    }
  };

  const accentBorder = theme === 'amber' ? 'border-amber-500/45' : 'border-violet-500/45';
  const accentText = theme === 'amber' ? 'text-amber-300' : 'text-violet-300';
  const accentBtn =
    theme === 'amber'
      ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-[0_0_16px_rgba(245,158,11,0.35)]'
      : 'bg-violet-600 hover:bg-violet-500 text-white shadow-[0_0_16px_rgba(139,92,246,0.4)]';
  const accentActiveChip =
    theme === 'amber'
      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
      : 'bg-violet-500/25 border-violet-400 text-violet-200';
  const cropBorder = theme === 'amber' ? 'border-amber-400' : 'border-violet-400';
  const handleBg = theme === 'amber' ? 'bg-amber-400 border-black' : 'bg-violet-400 border-black';

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-5 bg-black/90 backdrop-blur-md animate-in fade-in duration-150 cosmic-overlay cosmic-legacy-dialog"
      style={{ zIndex: modalLayer.zIndex }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget && !isExporting && modalLayer.isTopLayer()) {
          onCancel();
        }
      }}
    >
      <div
        className={`bg-[#090714] border ${accentBorder} rounded-3xl w-full max-w-3xl max-h-[94vh] flex flex-col overflow-hidden shadow-[0_25px_80px_rgba(0,0,0,0.95)] text-xs animate-in zoom-in-95 duration-150`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="cosmic-dialog-header flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-white/[0.02] shrink-0">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-xl border ${accentBorder} bg-white/5 flex items-center justify-center ${accentText}`}
            >
              <Crop size={16} />
            </div>
            <div>
              <h3 className="cosmic-dialog-title text-sm font-bold text-white leading-tight">{title}</h3>
              <p className="text-[11px] text-white/45">
                Arraste as bordas ou o centro para cortar e defina o tamanho final antes de salvar
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="cosmic-close text-white/40 hover:text-white p-1.5 rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
            title="Cancelar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 flex-1 min-h-0 overflow-y-auto custom-scrollbar flex flex-col gap-4">
          {isAnimatedWarning && (
            <div className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/35 text-amber-200 text-[11px] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle size={14} className="text-amber-400 shrink-0" />
                <span>
                  Arquivo animado detectado: aplicar recorte converte para imagem estática. Use &ldquo;Enviar Original&rdquo; para manter a animação.
                </span>
              </div>
              {file && onSkipCropOriginal && (
                <button
                  type="button"
                  onClick={() => onSkipCropOriginal(file)}
                  className="px-2.5 py-1 rounded-lg bg-amber-500 text-black font-bold text-[10px] shrink-0 cursor-pointer hover:bg-amber-400"
                >
                  Manter Animação
                </button>
              )}
            </div>
          )}

          {/* Aspect Ratio Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] uppercase tracking-wider font-bold text-white/45 mr-1">
                Proporção:
              </span>
              {ASPECT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => applyAspectPreset(opt.id)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${
                    aspectPreset === opt.id
                      ? accentActiveChip
                      : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => applyAspectPreset(aspectPreset)}
              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white text-[11px] flex items-center gap-1 cursor-pointer"
              title="Resetar área de corte"
            >
              <RotateCcw size={12} />
              <span>Resetar</span>
            </button>
          </div>

          {/* Interactive Crop Viewport */}
          <div
            ref={stageRef}
            className="relative w-full h-[280px] sm:h-[340px] rounded-2xl bg-[#040308] border border-white/10 overflow-hidden select-none touch-none flex items-center justify-center"
          >
            {previewSrc && (
              <img
                ref={imgRef}
                src={previewSrc}
                alt="Área de recorte"
                crossOrigin={file ? undefined : 'anonymous'}
                onLoad={handleImageLoad}
                draggable={false}
                className="max-w-full max-h-full object-contain pointer-events-none select-none"
              />
            )}

            {/* Overlay matching the exact rendered image box */}
            {stageBox.width > 0 && stageBox.height > 0 && (
              <div
                className="absolute overflow-hidden"
                style={{
                  left: `${stageBox.left}px`,
                  top: `${stageBox.top}px`,
                  width: `${stageBox.width}px`,
                  height: `${stageBox.height}px`,
                }}
              >
                {/* Interactive Crop Rectangle with dark outer spotlight */}
                <div
                  onPointerDown={(e) => startDrag('move', e)}
                  className={`absolute border-2 ${cropBorder} cursor-move`}
                  style={{
                    left: `${crop.x * 100}%`,
                    top: `${crop.y * 100}%`,
                    width: `${crop.w * 100}%`,
                    height: `${crop.h * 100}%`,
                    boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.68)',
                  }}
                >
                  {/* Subtle Rule of Thirds Guides */}
                  <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 opacity-35">
                    <div className="border-r border-b border-white/40" />
                    <div className="border-r border-b border-white/40" />
                    <div className="border-b border-white/40" />
                    <div className="border-r border-b border-white/40" />
                    <div className="border-r border-b border-white/40" />
                    <div className="border-b border-white/40" />
                    <div className="border-r border-white/40" />
                    <div className="border-r border-white/40" />
                    <div />
                  </div>

                  {/* Corner Handles */}
                  <button
                    type="button"
                    aria-label="Redimensionar canto superior esquerdo"
                    onPointerDown={(e) => startDrag('nw', e)}
                    className={`absolute -top-2 -left-2 w-4 h-4 rounded-full border-2 ${handleBg} cursor-nwse-resize shadow-md`}
                  />
                  <button
                    type="button"
                    aria-label="Redimensionar canto superior direito"
                    onPointerDown={(e) => startDrag('ne', e)}
                    className={`absolute -top-2 -right-2 w-4 h-4 rounded-full border-2 ${handleBg} cursor-nesw-resize shadow-md`}
                  />
                  <button
                    type="button"
                    aria-label="Redimensionar canto inferior esquerdo"
                    onPointerDown={(e) => startDrag('sw', e)}
                    className={`absolute -bottom-2 -left-2 w-4 h-4 rounded-full border-2 ${handleBg} cursor-nesw-resize shadow-md`}
                  />
                  <button
                    type="button"
                    aria-label="Redimensionar canto inferior direito"
                    onPointerDown={(e) => startDrag('se', e)}
                    className={`absolute -bottom-2 -right-2 w-4 h-4 rounded-full border-2 ${handleBg} cursor-nwse-resize shadow-md`}
                  />

                  {/* Edge Mid Handles (only in Free aspect or clean edge adjust) */}
                  <button
                    type="button"
                    aria-label="Ajustar topo"
                    onPointerDown={(e) => startDrag('n', e)}
                    className={`absolute -top-1.5 left-1/2 -translate-x-1/2 w-7 h-2.5 rounded-full border ${handleBg} cursor-ns-resize`}
                  />
                  <button
                    type="button"
                    aria-label="Ajustar base"
                    onPointerDown={(e) => startDrag('s', e)}
                    className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-7 h-2.5 rounded-full border ${handleBg} cursor-ns-resize`}
                  />
                  <button
                    type="button"
                    aria-label="Ajustar esquerda"
                    onPointerDown={(e) => startDrag('w', e)}
                    className={`absolute top-1/2 -left-1.5 -translate-y-1/2 w-2.5 h-7 rounded-full border ${handleBg} cursor-ew-resize`}
                  />
                  <button
                    type="button"
                    aria-label="Ajustar direita"
                    onPointerDown={(e) => startDrag('e', e)}
                    className={`absolute top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-7 rounded-full border ${handleBg} cursor-ew-resize`}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Resize / Dimension Controls */}
          <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-3.5 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Maximize2 size={14} className={accentText} />
                <span className="font-bold text-white uppercase tracking-wider text-[11px]">
                  Dimensionamento Final
                </span>
                {naturalSize.w > 0 && (
                  <span className="text-[11px] font-mono text-white/45 tabular-nums">
                    (Recorte: {cropSrcW} × {cropSrcH} px)
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                {[
                  { label: '100%', action: () => handleScaleSlider(100) },
                  { label: '1080px', action: () => applyMaxDimensionPreset(1080) },
                  { label: '720px', action: () => applyMaxDimensionPreset(720) },
                  { label: '512px', action: () => applyMaxDimensionPreset(512) },
                  { label: '256px', action: () => applyMaxDimensionPreset(256) },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={preset.action}
                    className="px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/15 border border-white/10 text-[10px] font-mono text-white/75 hover:text-white cursor-pointer transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              {/* Width x Height + Lock */}
              <div className="sm:col-span-6 flex items-center gap-2">
                <div className="flex-1 flex flex-col gap-1">
                  <label className="text-[9px] uppercase font-bold text-white/45 tracking-wider">
                    Largura (px)
                  </label>
                  <input
                    type="number"
                    min={16}
                    max={4096}
                    value={outputWidth}
                    onChange={(e) => handleWidthChange(e.target.value)}
                    className="w-full bg-black/50 border border-white/15 focus:border-violet-400 rounded-xl px-2.5 py-1.5 text-center font-mono font-bold text-white text-xs tabular-nums focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setLockOutputRatio(!lockOutputRatio)}
                  className={`mt-4 p-2 rounded-xl border transition-colors cursor-pointer ${
                    lockOutputRatio
                      ? 'bg-white/10 border-white/25 text-white'
                      : 'bg-white/[0.02] border-white/10 text-white/40 hover:text-white'
                  }`}
                  title={lockOutputRatio ? 'Proporção travada' : 'Proporção destravada'}
                >
                  {lockOutputRatio ? <Lock size={13} /> : <Unlock size={13} />}
                </button>

                <div className="flex-1 flex flex-col gap-1">
                  <label className="text-[9px] uppercase font-bold text-white/45 tracking-wider">
                    Altura (px)
                  </label>
                  <input
                    type="number"
                    min={16}
                    max={4096}
                    value={outputHeight}
                    onChange={(e) => handleHeightChange(e.target.value)}
                    className="w-full bg-black/50 border border-white/15 focus:border-violet-400 rounded-xl px-2.5 py-1.5 text-center font-mono font-bold text-white text-xs tabular-nums focus:outline-none"
                  />
                </div>
              </div>

              {/* Scale slider */}
              <div className="sm:col-span-3 flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <label className="text-[9px] uppercase font-bold text-white/45 tracking-wider">
                    Escala
                  </label>
                  <span className="text-[10px] font-mono font-bold text-white/75 tabular-nums">
                    {scalePct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={1}
                  value={scalePct}
                  onChange={(e) => handleScaleSlider(Number(e.target.value))}
                  className="w-full accent-violet-500 cursor-pointer"
                />
              </div>

              {/* Format toggle */}
              <div className="sm:col-span-3 flex flex-col gap-1">
                <label className="text-[9px] uppercase font-bold text-white/45 tracking-wider">
                  Formato de Saída
                </label>
                <div className="grid grid-cols-2 gap-1 p-0.5 bg-black/50 border border-white/10 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setOutputFormat('jpeg')}
                    className={`py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
                      outputFormat === 'jpeg' ? 'bg-white/15 text-white' : 'text-white/45 hover:text-white'
                    }`}
                  >
                    JPG
                  </button>
                  <button
                    type="button"
                    onClick={() => setOutputFormat('png')}
                    className={`py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
                      outputFormat === 'png' ? 'bg-white/15 text-white' : 'text-white/45 hover:text-white'
                    }`}
                  >
                    PNG
                  </button>
                </div>
              </div>
            </div>
          </div>

          {exportError && (
            <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-200 text-xs flex items-start gap-2">
              <AlertTriangle size={15} className="text-rose-400 shrink-0 mt-0.5" />
              <span>{exportError}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="cosmic-dialog-footer flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-t border-white/10 bg-black/45 shrink-0">
          <div>
            {file && onSkipCropOriginal && (
              <button
                type="button"
                disabled={isExporting}
                onClick={() => onSkipCropOriginal(file)}
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/75 hover:text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                <Upload size={13} />
                <span>Enviar Original (sem corte)</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              disabled={isExporting}
              onClick={onCancel}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-semibold text-xs cursor-pointer disabled:opacity-40"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={isExporting || naturalSize.w <= 0}
              onClick={handleExportCropped}
              className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-40 transition-all ${accentBtn}`}
            >
              <Check size={14} />
              <span>{isExporting ? 'Processando...' : `Aplicar (${outputWidth}×${outputHeight})`}</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
