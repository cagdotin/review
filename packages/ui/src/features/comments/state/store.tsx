import { createStore, useStore } from "zustand";

import { Comment } from "@diff/core";
import { CommentStoreContext } from "./provider";
import { useContext } from "react";
import { FileSelection } from "./types";

export type CommentStore = {
  comments: Comment[];

  selection: FileSelection | null;
  setSelection: (selection: FileSelection | null) => void;

  getComment: (id: string) => Comment | undefined;
  createComment: (comment: Comment) => void;
  updateComment: (id: string, body: string) => void;
  deleteComment: (id: string) => void;
};

export const createCommentStore = (comments: Comment[] = []) =>
  createStore<CommentStore>((set, get) => ({
    comments,
    selection: null,
    setSelection: (selection) => set(() => ({ selection })),

    createComment: (comment) =>
      set((state) => {
        return {
          selection: null,
          comments: [...state.comments, comment],
        };
      }),

    getComment: (id) => get().comments.find((comment) => comment.id === id),

    updateComment: (id, body) =>
      set((state) => {
        return {
          comments: state.comments.map((comment) =>
            comment.id === id ? { ...comment, body } : comment,
          ),
        };
      }),

    deleteComment: (id) =>
      set((state) => ({
        comments: state.comments.filter((comment) => comment.id !== id),
      })),
  }));

export type CommentStoreApi = ReturnType<typeof createCommentStore>;

const identity = (state: CommentStore) => state;

export function useCommentStore(): CommentStore;
export function useCommentStore<T>(selector: (state: CommentStore) => T): T;
export function useCommentStore<T>(selector?: (state: CommentStore) => T) {
  const store = useContext(CommentStoreContext);

  if (!store) {
    throw new Error("useCommentStore must be used inside CommentStoreProvider");
  }

  const fn = selector ?? identity;

  return useStore(store, fn as (state: CommentStore) => T | CommentStore);
}
