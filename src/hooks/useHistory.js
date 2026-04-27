import { useState, useCallback, useRef } from 'react';

/**
 * useHistory — manages canvas state snapshots for undo/redo
 * Stores ImageData snapshots (capped to avoid memory issues)
 */
export function useHistory(maxSteps = 30) {
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const historyRef = useRef([]);
  const posRef = useRef(-1);

  const push = useCallback((snapshot) => {
    // Remove any future states if we're not at the end
    historyRef.current = historyRef.current.slice(0, posRef.current + 1);
    historyRef.current.push(snapshot);

    // Cap history length
    if (historyRef.current.length > maxSteps) {
      historyRef.current.shift();
    } else {
      posRef.current++;
    }

    setCanUndo(posRef.current > 0);
    setCanRedo(false);
  }, [maxSteps]);

  const undo = useCallback(() => {
    if (posRef.current <= 0) return null;
    posRef.current--;
    setCanUndo(posRef.current > 0);
    setCanRedo(true);
    return historyRef.current[posRef.current];
  }, []);

  const redo = useCallback(() => {
    if (posRef.current >= historyRef.current.length - 1) return null;
    posRef.current++;
    setCanUndo(true);
    setCanRedo(posRef.current < historyRef.current.length - 1);
    return historyRef.current[posRef.current];
  }, []);

  const clear = useCallback(() => {
    historyRef.current = [];
    posRef.current = -1;
    setCanUndo(false);
    setCanRedo(false);
  }, []);

  return { push, undo, redo, clear, canUndo, canRedo };
}
