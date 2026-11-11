"use client";

import { useSyncExternalStore } from "react";

// `false` during SSR and the hydration render, `true` once React has hydrated.
// This keeps protected strings out of the server HTML without setting state
// inside an effect.
const subscribe = () => () => {};

export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
