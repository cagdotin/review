import { createContext, useRef } from "react";
import { CommentStoreApi, createCommentStore } from "./store";
import { Comment } from "@diff/core";

export const CommentStoreContext = createContext<CommentStoreApi | null>(null);

interface Props {
  children: React.ReactNode;
  comments?: Comment[];
}

export function CommentProvider({ children, comments }: Props) {
  const store_ref = useRef<CommentStoreApi | null>(null);

  if (!store_ref.current) {
    store_ref.current = createCommentStore(comments);
  }

  return (
    <CommentStoreContext value={store_ref.current}>
      {children}
    </CommentStoreContext>
  );
}
