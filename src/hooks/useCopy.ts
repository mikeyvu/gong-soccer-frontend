import { useEffect, useState } from "react";

/** Copy text to the clipboard; `copied` stays true for 2 seconds after. */
export function useCopy() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard blocked (e.g. insecure context): leave the code visible to copy by hand.
    }
  }
  return { copied, copy };
}
