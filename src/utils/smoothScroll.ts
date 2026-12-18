import {enabled} from './interfacePreferences';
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

export function resolveHighlightTargets(element: HTMLElement | null): HTMLElement[] {
  if (!element) return [];
  const innerCards = Array.from(element.querySelectorAll<HTMLElement>('[data-glow-card="true"]'));
  return innerCards.length > 0 ? innerCards : [element];
}

function triggerSingleHighlight(
  target: HTMLElement,
  durationMs: number,
  delayMs: number
): void {
  const existingStartTimer = highlightStartTimers.get(target);
  if (existingStartTimer) {
    window.clearTimeout(existingStartTimer);
    highlightStartTimers.delete(target);
  }

  const existingEndTimer = highlightEndTimers.get(target);
  if (existingEndTimer) {
    window.clearTimeout(existingEndTimer);
    highlightEndTimers.delete(target);
  }

  target.classList.remove('anchor-arrival-highlight');

  const applyHighlight = () => {
    target.classList.remove('anchor-arrival-highlight');
    // Force reflow so repeated jumps to the same anchor retrigger smoothly
    void target.offsetWidth;
    target.classList.add('anchor-arrival-highlight');

    const endTimer = window.setTimeout(() => {
      target.classList.remove('anchor-arrival-highlight');
      highlightEndTimers.delete(target);
    }, durationMs);

    highlightEndTimers.set(target, endTimer);
  };

  if (delayMs > 0) {
    const startTimer = window.setTimeout(() => {
      highlightStartTimers.delete(target);
      applyHighlight();
    }, delayMs);
    highlightStartTimers.set(target, startTimer);
  } else {
    applyHighlight();
  }
}

export function triggerAnchorHighlight(
  element: HTMLElement | null,
  durationMs: number = 1150,
  delayMs: number = 500
): void {
  if (!element || typeof window === 'undefined') return;
  const targets = resolveHighlightTargets(element);
  for (const target of targets) {
    triggerSingleHighlight(target, durationMs, delayMs);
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

export interface SnapHighlightObserverOptions {
  blockIds: readonly string[];
  expectedTopPx?: number;
  tolerancePx?: number;
  highlightDelayMs?: number;
  magneticSnap?: boolean;
  magneticRangePx?: number;
  shouldIgnore?: () => boolean;
  onSnapBlock?: (blockId: string) => void;
}

export interface SnapHighlightObserverHandle {
  markHandled: (blockId: string | null) => void;
  cleanup: () => void;
}

/**
 * Observa a rolagem manual (mouse/touch) e ativa o brilho na borda do bloco
 * ~0.5s após o término da rolagem quando um bloco principal está encaixado ou em foco na tela.
 */
export function observeSnapArrivalHighlights(
  options: SnapHighlightObserverOptions
): SnapHighlightObserverHandle {
  const emptyHandle: SnapHighlightObserverHandle = {
    markHandled: () => {},
    cleanup: () => {},
  };
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return emptyHandle;
  }

  const {
    blockIds,
    expectedTopPx = 82,
    tolerancePx = 64,
    highlightDelayMs = 500,
    magneticSnap = true,
    magneticRangePx = 140,
    shouldIgnore,
    onSnapBlock,
  } = options;

  let settleTimer: number | null = null;
  let glowTimer: number | null = null;
  let lastHighlightedId: string | null = blockIds[0] ?? null;
  let lastMagneticSnapId: string | null = blockIds[0] ?? null;
  let magneticIgnoreUntil = 0;

  const clearTimers = () => {
    if (settleTimer !== null) {
      window.clearTimeout(settleTimer);
      settleTimer = null;
    }
    if (glowTimer !== null) {
      window.clearTimeout(glowTimer);
      glowTimer = null;
    }
  };

  const findActiveBlock = (): { id: string; el: HTMLElement } | null => {
    const scrollY = window.scrollY;
    const viewportH = window.innerHeight || document.documentElement.clientHeight;
    const docH = document.documentElement.scrollHeight;

    if (scrollY <= 16 && blockIds[0]) {
      const firstEl = document.getElementById(blockIds[0]);
      if (firstEl) return { id: blockIds[0], el: firstEl };
    }

    if (scrollY + viewportH >= docH - 20) {
      for (let i = blockIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(blockIds[i]);
        if (el) return { id: blockIds[i], el };
      }
    }

    // 1. Prefer a block whose top edge snapped near expectedTopPx
    let bestSnap: { id: string; el: HTMLElement; dist: number } | null = null;
    for (const id of blockIds) {
      const el = document.getElementById(id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.bottom <= expectedTopPx + 12 || rect.top >= viewportH - 40) continue;
      const dist = Math.abs(rect.top - expectedTopPx);
      if (dist <= tolerancePx && (!bestSnap || dist < bestSnap.dist)) {
        bestSnap = { id, el, dist };
      }
    }
    if (bestSnap) {
      return { id: bestSnap.id, el: bestSnap.el };
    }

    // 2. Otherwise pick the main block occupying the upper focal reading zone
    const focalY = expectedTopPx + Math.min(viewportH * 0.24, 175);
    let bestFocal: { id: string; el: HTMLElement; score: number } | null = null;

    for (const id of blockIds) {
      const el = document.getElementById(id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const visibleTop = Math.max(rect.top, expectedTopPx - 16);
      const visibleBottom = Math.min(rect.bottom, viewportH - 64);
      const visibleHeight = visibleBottom - visibleTop;
      if (visibleHeight <= 40) continue;

      const containsFocalLine = rect.top <= focalY && rect.bottom >= focalY;
      const topBias = Math.abs(rect.top - expectedTopPx);
      const score = (containsFocalLine ? 1000 : 0) + visibleHeight - topBias * 0.45;

      if (!bestFocal || score > bestFocal.score) {
        bestFocal = { id, el, score };
      }
    }

    return bestFocal ? { id: bestFocal.id, el: bestFocal.el } : null;
  };

  const scheduleHighlight = (active: { id: string; el: HTMLElement }, delayMs: number) => {
    if (glowTimer !== null) {
      window.clearTimeout(glowTimer);
    }
    glowTimer = window.setTimeout(() => {
      glowTimer = null;
      if (shouldIgnore?.()) return;
      const rechecked = findActiveBlock();
      const target = rechecked || active;
      if (target.id === lastHighlightedId) return;
      lastHighlightedId = target.id;
      triggerAnchorHighlight(target.el, 1150, 0);
      onSnapBlock?.(target.id);
    }, delayMs);
  };

  const evaluateSnap = (fromScrollEnd: boolean) => {
    if (settleTimer !== null) {
      window.clearTimeout(settleTimer);
      settleTimer = null;
    }
    if (shouldIgnore?.()) return;

    const active = findActiveBlock();
    if (!active) return;

    // Gentle magnetic alignment if user stopped close to a block start (not at very top/bottom)
    const scrollY = window.scrollY;
    const viewportH = window.innerHeight || document.documentElement.clientHeight;
    const docH = document.documentElement.scrollHeight;
    // Keep the roster and notices above the first section freely accessible.
    const first = document.getElementById(blockIds[0]);
    const inHeader = document.getElementById('page-start') && first && first.getBoundingClientRect().top > expectedTopPx;
    const atTopOrBottom = inHeader || scrollY <= 16 || scrollY + viewportH >= docH - 20;

    if (
      magneticSnap && enabled("snap") &&
      !atTopOrBottom &&
      Date.now() >= magneticIgnoreUntil &&
      active.id !== lastMagneticSnapId
    ) {
      const delta = active.el.getBoundingClientRect().top - expectedTopPx;
      if (Math.abs(delta) > 12 && Math.abs(delta) <= magneticRangePx) {
        lastMagneticSnapId = active.id;
        magneticIgnoreUntil = Date.now() + 450;
        const targetScrollY = Math.max(0, scrollY + delta);
        window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
        if (active.id !== lastHighlightedId) {
          scheduleHighlight(active, Math.max(highlightDelayMs, 500));
        }
        return;
      }
    }

    if (active.id === lastHighlightedId) return;

    const remainingDelay = fromScrollEnd
      ? highlightDelayMs
      : Math.max(0, highlightDelayMs - 140);

    scheduleHighlight(active, remainingDelay);
  };

  const handleScroll = () => {
    if (shouldIgnore?.()) return;
    if (Date.now() < magneticIgnoreUntil) return;

    if (glowTimer !== null) {
      window.clearTimeout(glowTimer);
      glowTimer = null;
    }

    const active = findActiveBlock();
    if (lastHighlightedId && active && active.id !== lastHighlightedId) {
      lastHighlightedId = null;
    }
    if (lastMagneticSnapId && active && active.id !== lastMagneticSnapId) {
      lastMagneticSnapId = null;
    }

    if (settleTimer !== null) {
      window.clearTimeout(settleTimer);
    }
    settleTimer = window.setTimeout(() => evaluateSnap(false), 140);
  };

  const handleScrollEnd = () => {
    if (Date.now() < magneticIgnoreUntil) return;
    evaluateSnap(true);
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  const supportsScrollEnd = 'onscrollend' in window;
  if (supportsScrollEnd) {
    window.addEventListener('scrollend', handleScrollEnd, { passive: true });
  }

  return {
    markHandled: (blockId: string | null) => {
      clearTimers();
      lastHighlightedId = blockId;
      lastMagneticSnapId = blockId;
    },
    cleanup: () => {
      window.removeEventListener('scroll', handleScroll);
      if (supportsScrollEnd) {
        window.removeEventListener('scrollend', handleScrollEnd);
      }
      clearTimers();
    },
  };
}
