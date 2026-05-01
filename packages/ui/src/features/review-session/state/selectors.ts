import { useReviewSessionStore } from "./store";

export function useActivePath(): string | null {
  return useReviewSessionStore((state) => state.activePath);
}

export function useSetActivePath(): (path: string | null) => void {
  return useReviewSessionStore((state) => state.setActivePath);
}
