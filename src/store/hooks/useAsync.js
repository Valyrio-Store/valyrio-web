import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Ejecuta una función async y expone { data, error, loading, reload }.
 * Ignora respuestas que llegan después de desmontar o de un nuevo request.
 */
export function useAsync(fn, deps = []) {
  const [state, setState] = useState({ data: undefined, error: null, loading: true });
  const requestId = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fn, deps);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await run();
      if (id === requestId.current) setState({ data, error: null, loading: false });
    } catch (error) {
      if (id === requestId.current) setState({ data: undefined, error, loading: false });
    }
  }, [run]);

  useEffect(() => {
    load();
    const ref = requestId;
    return () => {
      ref.current++;
    };
  }, [load]);

  return { ...state, reload: load };
}
