import { createContext, useContext, type ReactNode } from "react";

import type { UseDiffAnnotations } from "./types";
import { useEmptyDiffAnnotations } from "./types";

const DiffAnnotationsContext = createContext<UseDiffAnnotations>(
  useEmptyDiffAnnotations,
);

interface Props {
  children: ReactNode;
  useDiffAnnotations: UseDiffAnnotations;
}

export function ChangesAnnotationsProvider({
  children,
  useDiffAnnotations,
}: Props) {
  return (
    <DiffAnnotationsContext.Provider value={useDiffAnnotations}>
      {children}
    </DiffAnnotationsContext.Provider>
  );
}

export function useDiffAnnotationsForFile(filePath: string) {
  const useDiffAnnotations = useContext(DiffAnnotationsContext);
  return useDiffAnnotations(filePath);
}
