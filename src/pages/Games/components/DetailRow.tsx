import { cn } from "@/lib/utils";
import { IconTile } from "@/ui";

/** Icon, label and value: date, location and fee in Game details and the history pop-up. */
export default function DetailRow({
  icon,
  label,
  value,
  compact,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  /** Less space around it, for the pop-up. */
  compact?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-3.5 border-b border-muted last:border-b-0", compact ? "py-2" : "py-3.5")}>
      <IconTile>{icon}</IconTile>
      <div className="min-w-0">
        <p className="m-0 text-[13px] text-muted-foreground">{label}</p>
        <p className="m-0 mt-0.5 font-semibold">{value}</p>
      </div>
    </div>
  );
}
