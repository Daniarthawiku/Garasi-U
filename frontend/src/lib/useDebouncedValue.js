"use client";

import { useEffect, useState } from "react";

/**
 * Custom hook untuk menunda (debounce) perubahan nilai selama `delay` ms
 * agar operasi filter/pencarian tidak diproses pada setiap ketikan.
 */
export function useDebouncedValue(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
