import { supabase } from '../services/storageApi';

export const SUPABASE_IMAGES_BUCKET =
  (import.meta as any).env?.VITE_SUPABASE_IMAGES_BUCKET || 'character-images';

export const MAX_UNCOMPRESSED_BYTES = 10 * 1024 * 1024; // 10 MB
export const TARGET_COMPRESSED_BYTES = 1024 * 1024; // 1 MB
export const HARD_MEMORY_CEILING_BYTES = 80 * 1024 * 1024; // 80 MB safety guard against browser OOM

export const ACCEPTED_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'apng', 'gif', 'webp', 'webm', 'jfif', 'jfiff'] as const;
export const ACCEPTED_INPUT_ACCEPT =
  '.jpg,.jpeg,.png,.apng,.gif,.webp,.webm,.jfif,.jfiff,image/jpeg,image/png,image/apng,image/gif,image/webp,video/webm';

export type ImageUploadResult = {
  success: boolean;
  publicUrl?: string;
  originalBytes: number;
  finalBytes: number;
  wasCompressed: boolean;
  error?: string;
};

type VerifiedKind = 'jpeg' | 'png' | 'apng' | 'gif' | 'webp' | 'webm';

/**
 * Checks whether a URL points to a WebM video clip (rendered via <video>).
 */
export function isWebmMedia(rawUrl: string): boolean {
  const clean = String(rawUrl || '').trim().split('?')[0].split('#')[0].toLowerCase();
  return clean.endsWith('.webm');
}

/**
 * Formats a byte size into a compact human-readable string (B, KB, MB).
 */
export function formatMediaBytes(bytes: number): string {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Sanitizes an image/avatar URL to block XSS schemes (javascript:, data:text/html, vbscript:).
 * Allows only https://, http:// (local/dev), or local app asset paths (/src/assets/, /assets/).
 */
export function sanitizeAvatarUrl(rawUrl: string): string | null {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return null;

  if (trimmed === '/src/assets/images/character_portrait_1789770891084.jpg') {
    return '/assets/images/character_portrait_1789770891084.jpg';
  }

  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    if (trimmed.includes('..')) return null;
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Checks whether a local File is a WebM video or potentially animated image (GIF/APNG/WebP).
 */
export async function detectAnimatedOrVideoFile(file: File): Promise<{ isVideo: boolean; isAnimated: boolean }> {
  const ext = getNormalizedExtension(file.name);
  if (ext === 'webm') return { isVideo: true, isAnimated: true };
  if (ext === 'gif') return { isVideo: false, isAnimated: true };
  if (ext === 'apng' || ext === 'png') {
    const apng = await isAnimatedPng(file).catch(() => false);
    return { isVideo: false, isAnimated: apng };
  }
  return { isVideo: false, isAnimated: false };
}

/**
 * Inspects PNG chunks in the header slice for the 'acTL' animation control chunk
 * so APNG files retain all animation frames instead of being flattened.
 */
async function isAnimatedPng(file: File): Promise<boolean> {
  const slice = file.slice(0, 8192);
  const buffer = await slice.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  for (let i = 8; i + 7 < bytes.length; i++) {
    if (
      bytes[i + 4] === 0x61 && // 'a'
      bytes[i + 5] === 0x63 && // 'c'
      bytes[i + 6] === 0x54 && // 'T'
      bytes[i + 7] === 0x4c    // 'L'
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Inspects file magic bytes (first 12 bytes) to verify true binary signature
 * and prevent MIME-spoofed payloads (e.g. HTML/SVG/JS renamed to .jpg).
 */
async function detectMagicKind(file: File): Promise<VerifiedKind | null> {
  const slice = file.slice(0, 12);
  const buffer = await slice.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // JPEG / JFIF: FF D8 FF
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'jpeg';
  }

  // PNG / APNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    if (await isAnimatedPng(file)) {
      return 'apng';
    }
    return 'png';
  }

  // GIF (GIF87a / GIF89a): 47 49 46 38
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38
  ) {
    return 'gif';
  }

  // WebP (RIFF....WEBP): 52 49 46 46 .... 57 45 42 50
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'webp';
  }

  // WebM (EBML header): 1A 45 DF A3
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x1a &&
    bytes[1] === 0x45 &&
    bytes[2] === 0xdf &&
    bytes[3] === 0xa3
  ) {
    return 'webm';
  }

  return null;
}

function getNormalizedExtension(fileName: string): string {
  const parts = fileName.toLowerCase().trim().split('.');
  if (parts.length < 2) return '';
  return parts[parts.length - 1];
}

function loadHtmlImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Não foi possível decodificar a imagem selecionada.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Falha ao codificar imagem comprimida.'));
      },
      mime,
      quality
    );
  });
}

/**
 * Compresses raster images (> 10 MB) down to <= 1 MB using progressive resolution scaling
 * and JPEG quality reduction on an offscreen canvas (also strips hidden EXIF/polyglot metadata).
 */
async function compressImageUnder1MB(file: File): Promise<Blob> {
  const img = await loadHtmlImageFromFile(file);
  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;

  if (!srcWidth || !srcHeight) {
    throw new Error('Dimensões inválidas na imagem enviada.');
  }

  const maxDims = [1920, 1440, 1152, 900, 720];
  const qualities = [0.84, 0.72, 0.60, 0.48, 0.36, 0.28];

  let smallestBlob: Blob | null = null;

  for (const maxDim of maxDims) {
    const scale = Math.min(1, maxDim / Math.max(srcWidth, srcHeight));
    const targetW = Math.max(1, Math.round(srcWidth * scale));
    const targetH = Math.max(1, Math.round(srcHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Contexto gráfico indisponível no navegador para compressão.');
    }

    ctx.fillStyle = '#050508';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    for (const q of qualities) {
      const candidate = await canvasToBlob(canvas, 'image/jpeg', q);
      if (!smallestBlob || candidate.size < smallestBlob.size) {
        smallestBlob = candidate;
      }
      if (candidate.size <= TARGET_COMPRESSED_BYTES) {
        return candidate;
      }
    }
  }

  if (smallestBlob && smallestBlob.size <= TARGET_COMPRESSED_BYTES) {
    return smallestBlob;
  }

  throw new Error('Não foi possível comprimir esta imagem para menos de 1 MB mantendo qualidade legível.');
}

function generateSafeUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

async function uploadValidatedImageToSupabase(
  file: File,
  folderPrefix: 'portraits' | 'items',
  scope?: string,
  onProgress?: (statusText: string) => void
): Promise<ImageUploadResult> {
  const originalBytes = file.size;

  try {
    if (!file || originalBytes === 0) {
      return { success: false, originalBytes: 0, finalBytes: 0, wasCompressed: false, error: 'Arquivo vazio ou inválido.' };
    }

    if (originalBytes > HARD_MEMORY_CEILING_BYTES) {
      return {
        success: false,
        originalBytes,
        finalBytes: 0,
        wasCompressed: false,
        error: 'Arquivo excede o limite máximo de segurança de 80 MB para processamento no navegador.',
      };
    }

    const ext = getNormalizedExtension(file.name);
    if (!ext || !(ACCEPTED_IMAGE_EXTENSIONS as readonly string[]).includes(ext)) {
      return {
        success: false,
        originalBytes,
        finalBytes: 0,
        wasCompressed: false,
        error: 'Formato não permitido. Aceito apenas: JPG, JPEG, PNG, APNG, GIF, WEBP, JFIF e WEBM.',
      };
    }

    onProgress?.('Verificando assinatura do arquivo...');
    const magicKind = await detectMagicKind(file);
    if (!magicKind) {
      return {
        success: false,
        originalBytes,
        finalBytes: 0,
        wasCompressed: false,
        error: 'Arquivo rejeitado: assinatura binária incompatível com JPG, PNG, APNG, GIF, WEBP, JFIF ou WEBM.',
      };
    }

    // Ensure extension family agrees with binary magic signature
    if (
      (magicKind === 'webm' && ext !== 'webm') ||
      (magicKind === 'gif' && ext !== 'gif') ||
      (magicKind === 'webp' && ext !== 'webp') ||
      (magicKind === 'apng' && !['png', 'apng'].includes(ext)) ||
      (magicKind === 'png' && !['png', 'apng'].includes(ext)) ||
      (magicKind === 'jpeg' && !['jpg', 'jpeg', 'jfif', 'jfiff'].includes(ext))
    ) {
      return {
        success: false,
        originalBytes,
        finalBytes: 0,
        wasCompressed: false,
        error: 'A extensão do arquivo não corresponde ao conteúdo binário real.',
      };
    }

    let uploadBlob: Blob = file;
    let finalMime =
      magicKind === 'png'
        ? 'image/png'
        : magicKind === 'apng'
        ? 'image/apng'
        : magicKind === 'gif'
        ? 'image/gif'
        : magicKind === 'webp'
        ? 'image/webp'
        : magicKind === 'webm'
        ? 'video/webm'
        : 'image/jpeg';
    let finalExt = ext === 'jfiff' ? 'jfif' : ext;
    let wasCompressed = false;

    const isAnimatedPreservedFormat =
      magicKind === 'webm' || magicKind === 'gif' || magicKind === 'webp' || magicKind === 'apng';

    if (originalBytes > MAX_UNCOMPRESSED_BYTES) {
      if (isAnimatedPreservedFormat) {
        return {
          success: false,
          originalBytes,
          finalBytes: 0,
          wasCompressed: false,
          error: 'Animações GIF, WEBP, APNG e WEBM maiores que 10 MB são bloqueadas para preservar os quadros animados. Envie um arquivo de até 10 MB.',
        };
      }

      onProgress?.('Imagem acima de 10 MB — comprimindo para menos de 1 MB...');
      uploadBlob = await compressImageUnder1MB(file);
      finalMime = 'image/jpeg';
      finalExt = 'jpg';
      wasCompressed = true;
    } else if (magicKind !== 'webm') {
      // Verify the image decodes validly in browser before uploading
      onProgress?.('Validando integridade da imagem...');
      await loadHtmlImageFromFile(file);
    }

    if (uploadBlob.size > MAX_UNCOMPRESSED_BYTES) {
      return {
        success: false,
        originalBytes,
        finalBytes: uploadBlob.size,
        wasCompressed,
        error: 'Arquivo final ultrapassou o limite de 10 MB e foi bloqueado.',
      };
    }

    const fallbackScope = folderPrefix === 'items' ? 'item' : 'portrait';
    const safeScope =
      String(scope || fallbackScope)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9_-]/g, '')
        .slice(0, 32) || fallbackScope;

    const objectPath = `${folderPrefix}/${safeScope}/${generateSafeUuid()}.${finalExt}`;

    onProgress?.('Enviando imagem para o Supabase Storage...');
    const { error: uploadError } = await supabase.storage
      .from(SUPABASE_IMAGES_BUCKET)
      .upload(objectPath, uploadBlob, {
        contentType: finalMime,
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      const msg = uploadError.message || 'Erro no upload para o Supabase.';
      if (msg.toLowerCase().includes('bucket') || msg.toLowerCase().includes('not found')) {
        return {
          success: false,
          originalBytes,
          finalBytes: uploadBlob.size,
          wasCompressed,
          error: `Bucket "${SUPABASE_IMAGES_BUCKET}" não encontrado no Supabase Storage. Crie o bucket público e aplique as políticas de Storage recomendadas.`,
        };
      }
      if (msg.toLowerCase().includes('policy') || msg.toLowerCase().includes('row-level') || msg.toLowerCase().includes('unauthorized')) {
        return {
          success: false,
          originalBytes,
          finalBytes: uploadBlob.size,
          wasCompressed,
          error: `Permissão negada pelas políticas RLS do Supabase Storage no bucket "${SUPABASE_IMAGES_BUCKET}". Verifique as Storage Policies.`,
        };
      }
      return {
        success: false,
        originalBytes,
        finalBytes: uploadBlob.size,
        wasCompressed,
        error: msg,
      };
    }

    const { data: urlData } = supabase.storage
      .from(SUPABASE_IMAGES_BUCKET)
      .getPublicUrl(objectPath);

    const safePublicUrl = sanitizeAvatarUrl(urlData?.publicUrl || '');
    if (!safePublicUrl) {
      return {
        success: false,
        originalBytes,
        finalBytes: uploadBlob.size,
        wasCompressed,
        error: 'URL pública retornada pelo Supabase é inválida.',
      };
    }

    return {
      success: true,
      publicUrl: safePublicUrl,
      originalBytes,
      finalBytes: uploadBlob.size,
      wasCompressed,
    };
  } catch (err: any) {
    return {
      success: false,
      originalBytes,
      finalBytes: 0,
      wasCompressed: false,
      error: err?.message || 'Erro inesperado ao processar e enviar imagem.',
    };
  }
}

/**
 * Validates, optionally compresses (>10MB -> <=1MB), and uploads a character image
 * to Supabase Storage cleanly with path sanitization & magic-byte security checks.
 */
export async function uploadCharacterPortraitToSupabase(
  file: File,
  characterScope?: string,
  onProgress?: (statusText: string) => void
): Promise<ImageUploadResult> {
  return uploadValidatedImageToSupabase(file, 'portraits', characterScope, onProgress);
}

/**
 * Validates, optionally compresses (>10MB -> <=1MB), and uploads an inventory item image
 * to Supabase Storage cleanly with path sanitization & magic-byte security checks.
 */
export async function uploadItemImageToSupabase(
  file: File,
  itemScope?: string,
  onProgress?: (statusText: string) => void
): Promise<ImageUploadResult> {
  return uploadValidatedImageToSupabase(file, 'items', itemScope, onProgress);
}
