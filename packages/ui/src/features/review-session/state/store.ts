import { createStore } from "zustand";

import { createScopedStore } from "@/shared/state/create-scoped-store";

export type ReviewSessionStore = {
  activePath: string | null;
  setActivePath: (path: string | null) => void;
};

type ReviewSessionStoreOptions = {
  activePath?: string | null;
};

export const createReviewSessionStore = (
  options: ReviewSessionStoreOptions = {},
) =>
  createStore<ReviewSessionStore>((set) => ({
    activePath: options.activePath ?? null,
    setActivePath: (activePath) => set(() => ({ activePath })),
  }));

export type ReviewSessionStoreApi = ReturnType<typeof createReviewSessionStore>;

const scopedReviewSessionStore = createScopedStore<
  ReviewSessionStore,
  ReviewSessionStoreOptions
>({
  name: "ReviewSession",
  createStore: createReviewSessionStore,
});

export const ReviewSessionStoreProvider = scopedReviewSessionStore.StoreProvider;
export const useReviewSessionStore = scopedReviewSessionStore.useStore;
