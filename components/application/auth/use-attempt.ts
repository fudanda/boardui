"use client";

import { useEffect, useRef, useState } from "react";

export type Outcome = { error: string } | void;
export type Submit<T> = (value: T, signal: AbortSignal) => Promise<Outcome>;

// A cancelled or superseded request cannot commit its result, even if the host ignores abort.
export function useAttempt() {
  const active = useRef<AbortController | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => () => {
    active.current?.abort();
    active.current = null;
  }, []);

  function cancel() {
    active.current?.abort();
    active.current = null;
    setPending(false);
    setError("");
  }

  async function run<T>(request: (signal: AbortSignal) => Promise<T>, receive: (result: T) => void,
    fallback: string, settled?: () => void) {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setPending(true);
    setError("");
    try {
      const value = await request(controller.signal);
      if (!controller.signal.aborted) receive(value);
    } catch {
      if (!controller.signal.aborted) setError(fallback);
    } finally {
      if (active.current === controller) {
        active.current = null;
        setPending(false);
        settled?.();
      }
    }
  }

  return { pending, error, setError, run, cancel };
}
