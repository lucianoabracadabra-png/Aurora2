/**
 * Utilitário centralizado para navegação por âncoras suaves
 * em toda a ficha e dentro de modais com rolagem interna.
 */

export interface SmoothScrollOptions {
  fallbackId?: string;
  offset?: number;
  container?: HTMLElement | null;
  highlight?: boolean;
  highlightDurationMs?: number;
  highlightDelayMs?: number;
}

const highlightStartTimers = new WeakMap<HTMLElement, number>();
const highlightEndTimers = new WeakMap<HTMLElement, number>();

export function triggerAnchorHighlight(
  element: HTMLElement | null,
  durationMs: number = 1150,
  delayMs: number = 500
): void {
  if (!element || typeof window === 'undefined') return;

  const existingStartTimer = highlightStartTimers.get(element);
  if (existingStartTimer) {
    window.clearTimeout(existingStartTimer);
    highlightStartTimers.delete(element);
  }

  const existingEndTimer = highlightEndTimers.get(element);
  if (existingEndTimer) {
    window.clearTimeout(existingEndTimer);
    highlightEndTimers.delete(element);
  }

  element.classList.remove('anchor-arrival-highlight');

  const applyHighlight = () => {
    element.classList.remove('anchor-arrival-highlight');
    // Force reflow so repeated jumps to the same anchor retrigger smoothly
    void element.offsetWidth;
    element.classList.add('anchor-arrival-highlight');

    const endTimer = window.setTimeout(() => {
      element.classList.remove('anchor-arrival-highlight');
      highlightEndTimers.delete(element);
    }, durationMs);

    highlightEndTimers.set(element, endTimer);
  };

  if (delayMs > 0) {
    const startTimer = window.setTimeout(() => {
      highlightStartTimers.delete(element);
      applyHighlight();
    }, delayMs);
    highlightStartTimers.set(element, startTimer);
  } else {
    applyHighlight();
  }
}

export function smoothScrollToElement(
  id: string,
  options: SmoothScrollOptions = {}
): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return false;
  }

  const {
    fallbackId,
    offset = 84,
    container = null,
    highlight = true,
    highlightDurationMs = 1150,
    highlightDelayMs = 500,
  } = options;

  const element =
    document.getElementById(id) ||
    (fallbackId ? document.getElementById(fallbackId) : null);

  if (!element) return false;

  if (container) {
    const containerRect = container.getBoundingClientRect();
    const elementRect = element.getBoundingClientRect();
    const targetTop = Math.max(
      0,
      container.scrollTop + (elementRect.top - containerRect.top) - offset
    );

    container.scrollTo({
      top: targetTop,
      behavior: 'smooth',
    });
  } else {
    const bodyRect = document.body.getBoundingClientRect().top;
    const elementRect = element.getBoundingClientRect().top;
    const targetTop = Math.max(0, elementRect - bodyRect - offset);

    window.scrollTo({
      top: targetTop,
      behavior: 'smooth',
    });
  }

  if (highlight) {
    triggerAnchorHighlight(element, highlightDurationMs, highlightDelayMs);
  }

  return true;
}
