import type { BaseDiffOptions } from "@pierre/diffs";
import { createStore } from "zustand";

import { createScopedStore } from "@/shared/state/create-scoped-store";

export type DiffStyle = NonNullable<BaseDiffOptions["diffStyle"]>;

export type ChangesStore = {
  collapsedByPath: Record<string, boolean>;
  viewedByPath: Record<string, boolean>;
  diffStyle: DiffStyle;
  setCollapsed: (path: string, collapsed: boolean) => void;
  setCollapsedForPaths: (paths: string[], collapsed: boolean) => void;
  setViewed: (path: string, viewed: boolean) => void;
  setDiffStyle: (style: DiffStyle) => void;
};

export const createChangesStore = () =>
  createStore<ChangesStore>((set) => ({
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

export type ChangesStoreApi = ReturnType<typeof createChangesStore>;

const scopedChangesStore = createScopedStore<ChangesStore, object>({
  name: "Changes",
  createStore: createChangesStore,
});

export const ChangesStoreProvider = scopedChangesStore.StoreProvider;
export const useChangesStore = scopedChangesStore.useStore;
