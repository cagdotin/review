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
  fileTreeOpen: boolean;
  commentsPanelOpen: boolean;
  setSelectedPath: (path: string | null) => void;
  setFileTreeOpen: (open: boolean) => void;
  setCommentsPanelOpen: (open: boolean) => void;
};

type LayoutStoreOptions = {
  selectedPath?: string | null;
  fileTreeOpen?: boolean;
  commentsPanelOpen?: boolean;
};

export const createLayoutStore = (
  options: LayoutStoreOptions = {},
) =>
  createStore<LayoutStore>((set) => ({
    selectedPath: options.selectedPath ?? null,
    fileTreeOpen: options.fileTreeOpen ?? false,
    commentsPanelOpen: options.commentsPanelOpen ?? false,
    setSelectedPath: (selectedPath) => set(() => ({ selectedPath })),
    setFileTreeOpen: (fileTreeOpen) => set(() => ({ fileTreeOpen })),
    setCommentsPanelOpen: (commentsPanelOpen) =>
      set(() => ({ commentsPanelOpen })),
  }));

export type LayoutStoreApi = ReturnType<typeof createLayoutStore>;

const LayoutStoreContext = createContext<LayoutStoreApi | null>(null);
const identity = (state: LayoutStore) => state;

interface LayoutStoreProviderProps {
  children: ReactNode;
  defaultSelectedPath?: string | null;
  defaultFileTreeOpen?: boolean;
  defaultCommentsPanelOpen?: boolean;
}

export function LayoutStoreProvider({
  children,
  defaultSelectedPath,
  defaultFileTreeOpen,
  defaultCommentsPanelOpen,
}: LayoutStoreProviderProps) {
  const storeRef = useRef<LayoutStoreApi | null>(null);

  if (storeRef.current == null) {
    storeRef.current = createLayoutStore({
      selectedPath: defaultSelectedPath,
      fileTreeOpen: defaultFileTreeOpen,
      commentsPanelOpen: defaultCommentsPanelOpen,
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
