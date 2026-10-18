import { useState } from "react";

import { cleanError } from "./cleanError";

export { cleanError };

export function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  async function run<T>(
    action: () => Promise<T>,
    successMessage?: string,
  ): Promise<T | undefined> {
    setBusy(true);
    setError(null);
    setOk(null);
    try {
      const result = await action();
      if (successMessage) setOk(successMessage);
      return result;
    } catch (err) {
      setError(cleanError(err) || "Something went wrong. Try again.");
      return undefined;
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, ok, run, setError, setOk };
}
