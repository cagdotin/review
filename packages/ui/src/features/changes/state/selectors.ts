import { useChangesStore } from "./store";

const EMPTY_VIEWED_BY_PATH: Record<string, boolean> = Object.freeze(
  Object.create(null),
);

export function useViewedByPath() {
  return useChangesStore((state) => state.viewedByPath ?? EMPTY_VIEWED_BY_PATH);
}

export function useViewedForPath(path: string): boolean {
  return useChangesStore((state) => Boolean(state.viewedByPath[path]));
}
