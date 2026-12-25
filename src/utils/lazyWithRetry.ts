import React, { lazy, type ComponentType } from 'react';

const RETRY_DELAYS_MS = [250, 650];

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const RELOAD_GUARD_KEY = 'aurora:vite-dep-reload';

function isOutdatedOptimizeDep(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : '';
  return /Outdated Optimize Dep/i.test(message);
}

function isChunkFetchError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : '';
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Loading chunk [\d]+ failed|Outdated Optimize Dep/i.test(
    message
  );
}

export async function loadModuleWithRetry<P extends object>(
  importer: () => Promise<{ default: ComponentType<P> }>,
  devModulePath?: string,
  exportName?: string,
  delaysMs: readonly number[] = RETRY_DELAYS_MS
): Promise<{ default: ComponentType<P> }> {
  try {
    const mod = await importer();
    if (typeof window !== 'undefined') window.sessionStorage.removeItem(RELOAD_GUARD_KEY);
    return mod;
  } catch (firstError) {
    let lastError: unknown = firstError;

    for (const delay of delaysMs) {
      if (!isChunkFetchError(lastError)) break;
      await wait(delay);
      try {
        // Never cache-bust a single dev module on Outdated Optimize Dep, or React gets loaded twice under two ?v= hashes.
        if (
          !isOutdatedOptimizeDep(lastError) &&
          (import.meta as { env?: { DEV?: boolean } }).env?.DEV &&
          devModulePath
        ) {
          const bust = `retry=${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
          const sep = devModulePath.includes('?') ? '&' : '?';
          const mod = (await import(/* @vite-ignore */ `${devModulePath}${sep}${bust}`)) as Record<
            string,
            unknown
          >;
          const resolved =
            (exportName ? mod[exportName] : undefined) ??
            mod.default ??
            Object.values(mod).find((value) => typeof value === 'function');
          if (resolved) {
            return { default: resolved as ComponentType<P> };
          }
        }
        return await importer();
      } catch (retryError) {
        lastError = retryError;
      }
    }

    if (
      isOutdatedOptimizeDep(lastError) &&
      typeof window !== 'undefined' &&
      !window.sessionStorage.getItem(RELOAD_GUARD_KEY)
    ) {
      window.sessionStorage.setItem(RELOAD_GUARD_KEY, '1');
      window.location.reload();
      await wait(5000);
    }

    throw lastError;
  }
}

/**
 * Wraps React.lazy with automatic retries (plus cache-busting fallback in Vite dev)
 * and resets the lazy wrapper if all attempts fail so future opens/retries recover cleanly.
 */
export function lazyWithRetry<P extends object>(
  importer: () => Promise<{ default: ComponentType<P> }>,
  devModulePath?: string,
  exportName?: string
): React.FC<P> {
  const load = async (): Promise<{ default: ComponentType<P> }> => {
    try {
      return await loadModuleWithRetry(importer, devModulePath, exportName);
    } catch (error) {
      LazyComponent = createLazy();
      throw error;
    }
  };

  const createLazy = () => lazy(load);
  let LazyComponent = createLazy();

  const ResilientLazyWrapper: React.FC<P> = (props) => {
    const Current = LazyComponent;
    return React.createElement(Current, props);
  };

  return ResilientLazyWrapper;
}
