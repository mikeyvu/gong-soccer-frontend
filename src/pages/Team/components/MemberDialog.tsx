import { useEffect, useState } from "react";
import { Cake, EllipsisVertical, Mail, Phone, Wallet } from "lucide-react";
import { formatCurrency } from "@/lib/formatters";
import { formatPlainDate } from "@/lib/payback";
import { getTeamMember } from "@/services/teamService";
import {
  Badge,
  Button,
  DetailsDialogBody,
  DetailsDialogClose,
  DetailsDialogContent,
  DetailsDialogDescription,
  DetailsDialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  MemberAvatar,
  Skeleton,
} from "@/ui";
import DetailRow from "@/pages/Games/components/DetailRow";
import PaybackForm from "./PaybackForm";
import type { Payback, TeamMember } from "@/types";

type Props = {
  userId: number;
  name: string;
  avatarUrl?: string;
  isCaptain: boolean;
  onSavingChange: (saving: boolean) => void;
  onPaidBack: (payback: Payback) => void;
};

/** A member's details, with Pay back in the 3-dot menu. */
export default function MemberDialog({
  onCloseAutoFocus,
  ...props
}: Props & { onCloseAutoFocus: (event: Event) => void }) {
  return (
    <DetailsDialogContent onCloseAutoFocus={onCloseAutoFocus}>
      <MemberContent {...props} />
    </DetailsDialogContent>
  );
}

const money = (n: number) => formatCurrency(n, "USD");
const NotProvided = <span className="font-normal text-muted-foreground">Not provided</span>;

/** Mounted only while the pop-up is open, so each opening loads the member afresh. */
function MemberContent({ userId, name, avatarUrl, isCaptain, onSavingChange, onPaidBack }: Props) {
  const [member, setMember] = useState<TeamMember | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    let off = false;
    getTeamMember(userId)
      .then((m) => { if (!off) setMember(m); })
      .catch(() => { if (!off) setError(true); });
    return () => { off = true; };
  }, [userId, attempt]);

  if (paying && member) {
    return (
      <PaybackForm
        member={member}
        name={name}
        onBack={() => setPaying(false)}
        onSavingChange={onSavingChange}
        onPaidBack={onPaidBack}
      />
    );
  }

  const nothingToPay = member != null && member.balance <= 0;

  return (
    <>
      <div className="flex shrink-0 items-center justify-between gap-3">
        <DetailsDialogTitle>Member details</DetailsDialogTitle>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={`Actions for ${name}`} disabled={!member}>
              <EllipsisVertical aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem disabled={nothingToPay} onSelect={() => setPaying(true)}>
              <Wallet aria-hidden="true" />
              Pay back
            </DropdownMenuItem>
            {nothingToPay && (
              <p className="m-0 px-3 pb-2 text-[13px] text-muted-foreground">There's no balance to pay back.</p>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <DetailsDialogDescription className="sr-only">Contact details and balance.</DetailsDialogDescription>
      <DetailsDialogBody className="gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <MemberAvatar name={name} src={avatarUrl} />
          <span className="min-w-0 break-words text-lg font-semibold">{name}</span>
          {isCaptain && <Badge className="h-[22px] shrink-0 px-2 text-[11px]">Captain</Badge>}
        </div>
        {error ? (
          <div className="flex flex-col items-start gap-3">
            <p role="alert" className="m-0 text-destructive">Couldn't load this member. Please try again.</p>
            <Button variant="outline" size="sm" onClick={() => { setError(false); setAttempt((n) => n + 1); }}>
              Try again
            </Button>
          </div>
        ) : !member ? (
          <div role="status" aria-label="Loading member">
            <Skeleton className="h-[240px] rounded-tile" />
          </div>
        ) : (
          <div>
            <DetailRow
              compact
              icon={<Cake />}
              label="Date of birth"
              value={member.dateOfBirth ? formatPlainDate(member.dateOfBirth) : NotProvided}
            />
            <DetailRow compact icon={<Phone />} label="Phone" value={member.phone || NotProvided} />
            <DetailRow compact icon={<Mail />} label="Email" value={<span className="break-all">{member.email}</span>} />
            <DetailRow
              compact
              icon={<Wallet />}
              label="Balance"
              value={
                <>
                  {money(member.balance)}
                  {member.heldAmount > 0 && (
                    <span className="block text-[13px] font-normal text-muted-foreground">
                      Plus {money(member.heldAmount)} on hold for games
                    </span>
                  )}
                </>
              }
            />
          </div>
        )}
      </DetailsDialogBody>
      <DetailsDialogClose className="w-full shrink-0">Close</DetailsDialogClose>
    </>
  );
}
