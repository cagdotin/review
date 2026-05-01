import { useContext } from "react";
import { createStore, useStore } from "zustand";

import { Comment } from "@diff/core";

import { CommentStoreContext } from "./provider";
import { FileSelection } from "./types";

export type CommentStore = {
  comments: Comment[];
  commentsByFilePath: Record<string, Comment[]>;
  commentCountsByFilePath: Record<string, number>;

  selection: FileSelection | null;
  setSelection: (selection: FileSelection | null) => void;

  getComment: (id: string) => Comment | undefined;
  createComment: (comment: Comment) => void;
  updateComment: (id: string, body: string) => void;
  deleteComment: (id: string) => void;
};

function indexComments(comments: Comment[]) {
  const commentsByFilePath: Record<string, Comment[]> = Object.create(null);
  const commentCountsByFilePath: Record<string, number> = Object.create(null);

  for (const comment of comments) {
    commentsByFilePath[comment.filePath] ??= [];
    commentsByFilePath[comment.filePath]!.push(comment);
    commentCountsByFilePath[comment.filePath] =
      (commentCountsByFilePath[comment.filePath] ?? 0) + 1;
  }

  return { commentsByFilePath, commentCountsByFilePath };
}

function withCommentIndexes(comments: Comment[]) {
  return {
    comments,
    ...indexComments(comments),
  };
}

export const createCommentStore = (comments: Comment[] = []) =>
  createStore<CommentStore>((set, get) => ({
    ...withCommentIndexes(comments),
    selection: null,
    setSelection: (selection) => set(() => ({ selection })),

    createComment: (comment) =>
      set((state) => ({
        ...withCommentIndexes([...state.comments, comment]),
        selection: null,
      })),

    getComment: (id) => get().comments.find((comment) => comment.id === id),

    updateComment: (id, body) =>
      set((state) =>
        withCommentIndexes(
          state.comments.map((comment) =>
            comment.id === id ? { ...comment, body } : comment,
          ),
        ),
      ),

    deleteComment: (id) =>
      set((state) =>
        withCommentIndexes(
          state.comments.filter((comment) => comment.id !== id),
        ),
      ),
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
