import { useEffect, useState } from 'react';

export function useResource(api, path, revision = 0, keepData = false) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    api(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setResult({ path, revision, data });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ path, revision, error: error.message });
      });
    return () => controller.abort();
  }, [api, path, revision]);

  if (!path) return {};
  if (result?.path !== path) return { loading: true };
  if (result.revision !== revision) {
    return keepData && result.data ? { data: result.data, refreshing: true } : { loading: true };
  }
  return result;
}
