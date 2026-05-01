import { createStore } from "zustand";

import { Comment } from "@diff/core";

import { createScopedStore } from "@/shared/state/create-scoped-store";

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

type CommentStoreOptions = {
  comments?: Comment[];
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

export const createCommentStore = ({ comments = [] }: CommentStoreOptions = {}) =>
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

const scopedCommentStore = createScopedStore<CommentStore, CommentStoreOptions>({
  name: "Comment",
  createStore: createCommentStore,
});

export const CommentProvider = scopedCommentStore.StoreProvider;
export const useCommentStore = scopedCommentStore.useStore;
