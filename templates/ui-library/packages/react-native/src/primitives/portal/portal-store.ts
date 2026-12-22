import type { ReactNode } from 'react';

type Portals = ReadonlyMap<string, ReactNode>;

let portals: Portals = new Map();
const listeners = new Set<() => void>();

const update = (next: Portals): void => {
  portals = next;
  for (const listener of listeners) {
    listener();
  }
};

export const portalStore = {
  getSnapshot: (): Portals => portals,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  set: (id: string, children: ReactNode): void => update(new Map(portals).set(id, children)),
  remove: (id: string): void => {
    const next = new Map(portals);
    next.delete(id);
    update(next);
  },
};
