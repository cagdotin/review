import {
  createContext,
  createElement,
  useContext,
  useRef,
  type ReactNode,
} from "react";
import { createStore, useStore } from "zustand";

export type LayoutStore = {
  selectedPath: string | null;
  setSelectedPath: (path: string | null) => void;
};

type LayoutStoreOptions = {
  selectedPath?: string | null;
};

export const createLayoutStore = (options: LayoutStoreOptions = {}) =>
  createStore<LayoutStore>((set) => ({
    selectedPath: options.selectedPath ?? null,
    setSelectedPath: (selectedPath) => set(() => ({ selectedPath })),
  }));

export type LayoutStoreApi = ReturnType<typeof createLayoutStore>;

const LayoutStoreContext = createContext<LayoutStoreApi | null>(null);
const identity = (state: LayoutStore) => state;

interface LayoutStoreProviderProps {
  children: ReactNode;
  defaultSelectedPath?: string | null;
}

export function LayoutStoreProvider({
  children,
  defaultSelectedPath,
}: LayoutStoreProviderProps) {
  const storeRef = useRef<LayoutStoreApi | null>(null);

  if (storeRef.current == null) {
    storeRef.current = createLayoutStore({
      selectedPath: defaultSelectedPath,
    });
  }

  return createElement(
    LayoutStoreContext.Provider,
    { value: storeRef.current },
    children,
  );
}

export function useLayoutStore(): LayoutStore;
export function useLayoutStore<T>(selector: (state: LayoutStore) => T): T;
export function useLayoutStore<T>(selector?: (state: LayoutStore) => T) {
  const store = useContext(LayoutStoreContext);

  if (store == null) {
    throw new Error("useLayoutStore must be used inside LayoutStoreProvider");
  }

  return useStore(
    store,
    (selector ?? identity) as (state: LayoutStore) => T | LayoutStore,
  );
}
