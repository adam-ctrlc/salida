"use client";

import { useEffect, useSyncExternalStore } from "react";

// Lets a page tell the breadcrumbs its name when the address alone doesn't say it.
let pageName = null;
const listeners = new Set();

function setPageName(name) {
  pageName = name;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const usePageName = () => useSyncExternalStore(subscribe, () => pageName, () => null);

export function PageName({ name }) {
  useEffect(() => {
    setPageName(name);
    return () => setPageName(null);
  }, [name]);
  return null;
}
