import { useCallback, useEffect, useState } from "react";

// Loads data with load(key) and again whenever the key changes. A null key loads
// nothing. load must be a stable function, such as one from services/.
export const useApiData = (load, key) => {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({});
  const requestId = `${attempt}:${key}`;

  useEffect(() => {
    if (key === null) return undefined;
    let current = true;
    load(key).then(
      (data) => current && setResult({ requestId, data }),
      (error) => current && setResult({ requestId, error })
    );
    return () => {
      current = false;
    };
  }, [load, key, requestId]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  const updateData = useCallback(
    (update) => setResult((old) => ({ ...old, data: update(old.data) })),
    []
  );

  const settled = key !== null && result.requestId === requestId;
  return {
    data: settled ? result.data : undefined,
    error: settled ? result.error : undefined,
    loading: key !== null && !settled,
    reload,
    updateData,
  };
};
