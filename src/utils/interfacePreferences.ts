import {useSyncExternalStore} from 'react';

type Preference = 'snap' | 'parallax';
const key = (name:Preference) => 'aurora.interface.'+name;
const session = new Map<Preference,boolean>();
const listeners = new Set<() => void>();
function subscribe(listener:()=>void) {
  listeners.add(listener);
  window.addEventListener('storage',listener);
  return () => { listeners.delete(listener); window.removeEventListener('storage',listener); };
}
export function enabled(name:Preference) {
  if (session.has(name)) return !!session.get(name);
  try { return localStorage.getItem(key(name)) !== 'off'; } catch { return true; }
}
export function usePreference(name:Preference) {
  const value = useSyncExternalStore(subscribe,()=>enabled(name),()=>true);
  function toggle() {
    const next = !enabled(name);
    try { localStorage.setItem(key(name),next ? 'on' : 'off'); session.delete(name); }
    catch { session.set(name,next); }
    listeners.forEach(listener=>listener());
  }
  return [value,toggle] as const;
}
