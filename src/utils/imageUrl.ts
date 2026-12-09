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

