import {
  createContext,
  createElement,
  useContext,
  useRef,
  type ReactNode,
} from "react";
import type { BaseDiffOptions } from "@pierre/diffs";
import { createStore, useStore } from "zustand";

export type DiffStyle = NonNullable<BaseDiffOptions["diffStyle"]>;

export type DiffStore = {
  collapsedByPath: Record<string, boolean>;
  viewedByPath: Record<string, boolean>;
  diffStyle: DiffStyle;
  setCollapsed: (path: string, collapsed: boolean) => void;
  setCollapsedForPaths: (paths: string[], collapsed: boolean) => void;
  setViewed: (path: string, viewed: boolean) => void;
  setDiffStyle: (style: DiffStyle) => void;
};

export const createDiffStore = () =>
  createStore<DiffStore>((set) => ({
    collapsedByPath: {},
    viewedByPath: {},
    diffStyle: "split",
    setCollapsed: (path, collapsed) =>
      set((state) => ({
        collapsedByPath: {
          ...state.collapsedByPath,
          [path]: collapsed,
        },
      })),
    setCollapsedForPaths: (paths, collapsed) =>
      set((state) => ({
        collapsedByPath: paths.reduce(
          (nextState, path) => {
            nextState[path] = collapsed;
            return nextState;
          },
          { ...state.collapsedByPath },
        ),
      })),
    setViewed: (path, viewed) =>
      set((state) => ({
        viewedByPath: {
          ...state.viewedByPath,
          [path]: viewed,
        },
        ...(viewed
          ? {
              collapsedByPath: {
                ...state.collapsedByPath,
                [path]: true,
              },
            }
          : null),
      })),
    setDiffStyle: (diffStyle) => set(() => ({ diffStyle })),
  }));

export type DiffStoreApi = ReturnType<typeof createDiffStore>;

const DiffStoreContext = createContext<DiffStoreApi | null>(null);
const identity = (state: DiffStore) => state;

interface DiffStoreProviderProps {
  children: ReactNode;
}

export function DiffStoreProvider({ children }: DiffStoreProviderProps) {
  const storeRef = useRef<DiffStoreApi | null>(null);

  if (storeRef.current == null) {
    storeRef.current = createDiffStore();
  }

  return createElement(
    DiffStoreContext.Provider,
    { value: storeRef.current },
    children,
  );
}

export function useDiffStore(): DiffStore;
export function useDiffStore<T>(selector: (state: DiffStore) => T): T;
export function useDiffStore<T>(selector?: (state: DiffStore) => T) {
  const store = useContext(DiffStoreContext);

  if (store == null) {
    throw new Error("useDiffStore must be used inside DiffStoreProvider");
  }

  return useStore(
    store,
    (selector ?? identity) as (state: DiffStore) => T | DiffStore,
  );
}
