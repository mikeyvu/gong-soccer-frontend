import { Check, Copy, Share2 } from "lucide-react";
import { Button } from "@/ui";
import { useCopy } from "@/hooks/useCopy";

export function CopyCodeButton({
  code,
  variant = "outline",
  className,
}: {
  code: string;
  variant?: "default" | "outline";
  className?: string;
}) {
  const { copied, copy } = useCopy();
  return (
    <Button size="sm" variant={variant} onClick={() => copy(code)} className={className}>
      {copied ? <Check aria-hidden="true" strokeWidth={3} /> : <Copy aria-hidden="true" />}
      <span aria-live="polite">{copied ? "Copied" : "Copy ID"}</span>
    </Button>
  );
}

/** Opens the phone's share sheet. Renders nothing where sharing isn't supported. */
export function ShareCodeButton({ code, teamName, className }: { code: string; teamName: string; className?: string }) {
  if (typeof navigator === "undefined" || !navigator.share) return null;
  return (
    <Button
      size="sm"
      variant="outline"
      className={className}
      onClick={() =>
        navigator
          .share({ title: `Join ${teamName}`, text: `Join ${teamName} on Gong Soccer with team ID ${code}` })
          .catch(() => {})
      }
    >
      <Share2 aria-hidden="true" />
      Share
    </Button>
  );
}
