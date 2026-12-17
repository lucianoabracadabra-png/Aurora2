/** Capture the browser installation offer before the lazy login screen mounts.
 * No service worker or data cache: the installed app uses the live website. */
interface InstallOffer extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{outcome: 'accepted' | 'dismissed'; platform: string}>;
}

let offer: InstallOffer | null = null;
let snapshot = {canPrompt: false, installedHere: false};
const listeners = new Set<() => void>();
const publish = (canPrompt: boolean, installedHere = snapshot.installedHere) => {
  snapshot = {canPrompt, installedHere};
  listeners.forEach(listener => listener());
};

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', event => {
    const candidate = event as InstallOffer;
    if (typeof candidate.prompt !== 'function') return;
    event.preventDefault();
    offer = candidate;
    publish(true);
  });
  window.addEventListener('appinstalled', () => {
    offer = null;
    publish(false, true);
  });
}

export const subscribeInstallOffer = (listener: () => void) => {
  listeners.add(listener);
  return () => {listeners.delete(listener)};
};
export const getInstallSnapshot = () => snapshot;

/** prompt() is invoked directly from the user's click, not from an effect. */
export async function promptAuroraInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  const pending = offer;
  if (!pending) return 'unavailable';
  offer = null;
  publish(false);
  try {
    await pending.prompt();
    return (await pending.userChoice).outcome;
  } catch {
    return 'unavailable';
  }
}

export function isAppleMobile(nav: Pick<Navigator, 'userAgent' | 'platform' | 'maxTouchPoints'>) {
  return /iPad|iPhone|iPod/i.test(nav.userAgent) ||
    (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
}
