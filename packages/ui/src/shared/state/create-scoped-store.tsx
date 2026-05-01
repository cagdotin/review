import {
  createContext,
  createElement,
  useContext,
  useRef,
  type ReactNode,
} from "react";
import { useStore } from "zustand";
import type { StoreApi } from "zustand";

interface ScopedStoreConfig<TState, TOptions extends object> {
  name: string;
  createStore: (options: TOptions) => StoreApi<TState>;
}

type ScopedStoreProviderProps<TOptions extends object> = TOptions & {
  children: ReactNode;
  scopeKey?: string | number;
};

export function createScopedStore<TState, TOptions extends object = object>({
  name,
  createStore,
}: ScopedStoreConfig<TState, TOptions>) {
  const StoreContext = createContext<StoreApi<TState> | null>(null);
  const identity = (state: TState) => state;

  function ScopedStoreProvider({
    children,
    scopeKey,
    ...options
  }: ScopedStoreProviderProps<TOptions>) {
    const storeRef = useRef<{
      scopeKey?: string | number;
      store: StoreApi<TState>;
    } | null>(null);

    if (storeRef.current == null || storeRef.current.scopeKey !== scopeKey) {
      storeRef.current = {
        scopeKey,
        store: createStore(options as TOptions),
      };
    }

    return createElement(
      StoreContext.Provider,
      { value: storeRef.current.store },
      children,
    );
  }

  function useScopedStore(): TState;
  function useScopedStore<TSelected>(selector: (state: TState) => TSelected): TSelected;
  function useScopedStore<TSelected>(selector?: (state: TState) => TSelected) {
    const store = useContext(StoreContext);

    if (store == null) {
      throw new Error(`use${name}Store must be used inside ${name}StoreProvider`);
    }

    return useStore(
      store,
      (selector ?? identity) as (state: TState) => TSelected | TState,
    );
  }

  return {
    StoreProvider: ScopedStoreProvider,
    useStore: useScopedStore,
  };
}
