import { useCallback, useRef, useState } from "react";

/**
 * Small in-memory history for editor state.
 * Each user edit becomes one undo step; history is bounded to avoid unbounded memory use.
 */
export function useEditorHistory(initialValue, limit = 80) {
  const [value, setValue] = useState(initialValue);
  const past = useRef([]);
  const future = useRef([]);

  const update = useCallback((next) => {
    setValue((current) => {
      const resolved = typeof next === "function" ? next(current) : next;
      if (resolved === current) return current;
      past.current = [...past.current, current].slice(-limit);
      future.current = [];
      return resolved;
    });
  }, [limit]);

  const undo = useCallback(() => {
    if (!past.current.length) return;
    setValue((current) => {
      const previous = past.current[past.current.length - 1];
      past.current = past.current.slice(0, -1);
      future.current = [current, ...future.current].slice(0, limit);
      return previous;
    });
  }, [limit]);

  const redo = useCallback(() => {
    if (!future.current.length) return;
    setValue((current) => {
      const next = future.current[0];
      future.current = future.current.slice(1);
      past.current = [...past.current, current].slice(-limit);
      return next;
    });
  }, [limit]);

  return {
    value,
    setValue: update,
    undo,
    redo,
    canUndo: past.current.length > 0,
    canRedo: future.current.length > 0
  };
}
