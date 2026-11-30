import { useId, useLayoutEffect, useState } from 'react';

interface ModalLayerEntry {
  id: string;
  zIndex: number;
}

const modalStack: ModalLayerEntry[] = [];

function syncBodyOverflow() {
  if (typeof document === 'undefined') return;
  document.body.style.overflow = modalStack.length > 0 ? 'hidden' : '';
}

export function pushModalLayer(id: string, minZIndex = 60): number {
  const existing = modalStack.find((entry) => entry.id === id);
  if (existing) {
    return existing.zIndex;
  }
  const topZ = modalStack.length > 0 ? modalStack[modalStack.length - 1].zIndex : minZIndex - 2;
  const allocatedZ = Math.max(minZIndex, topZ + 2);
  modalStack.push({ id, zIndex: allocatedZ });
  syncBodyOverflow();
  return allocatedZ;
}

export function removeModalLayer(id: string): void {
  const idx = modalStack.findIndex((entry) => entry.id === id);
  if (idx !== -1) {
    modalStack.splice(idx, 1);
  }
  syncBodyOverflow();
}

export function isTopModalLayer(id: string): boolean {
  if (modalStack.length === 0) return false;
  return modalStack[modalStack.length - 1].id === id;
}

export function getActiveModalLayerCount(): number {
  return modalStack.length;
}

export function useModalLayer(isOpen: boolean, minZIndex = 60) {
  const layerId = useId();
  const [zIndex, setZIndex] = useState(minZIndex);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const assigned = pushModalLayer(layerId, minZIndex);
    setZIndex(assigned);
    return () => {
      removeModalLayer(layerId);
    };
  }, [isOpen, layerId, minZIndex]);

  return {
    layerId,
    zIndex,
    isTopLayer: () => isTopModalLayer(layerId),
  };
}
