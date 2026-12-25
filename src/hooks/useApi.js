"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Generic data-fetching hook. Keeps all fetch/loading/error wiring in one place
 * so components stay declarative (and free of fetch() calls).
 *
 * @param {Function} fetchFn  Async function returning the data. Defined in a
 *                            service module (src/lib/*), never inline fetch().
 * @param {Array}    deps     Dependency list that triggers a refetch when changed.
 * @param {Object}   [opts]
 * @param {boolean}  [opts.enabled=true]   Skip fetching when false.
 * @param {*}        [opts.initialData=null]
 * @param {*}        [opts.preloaded]      Data the server already fetched for the first
 *                                         deps; the first request is then skipped.
 * @returns {{ data: *, loading: boolean, error: string|null, refetch: Function }}
 */
export function useApi(fetchFn, deps = [], { enabled = true, initialData = null, preloaded } = {}) {
  const [data, setData] = useState(preloaded ?? initialData);
  const [loading, setLoading] = useState(enabled && preloaded == null);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  const depsKey = JSON.stringify(deps);
  const preloadedFor = useRef(preloaded == null ? null : depsKey);

  const refetch = useCallback(() => setReloadCount((c) => c + 1), []);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    if (reloadCount === 0 && preloadedFor.current === depsKey) return;
    preloadedFor.current = null;

    let active = true;
    setLoading(true);
    setError(null);

    Promise.resolve()
      .then(fetchFn)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (active) {
          console.error(err);
          setError(err?.message || "Something went wrong");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, enabled, reloadCount]);

  return { data, loading, error, refetch };
}
