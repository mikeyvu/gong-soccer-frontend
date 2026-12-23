import { LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { resolveAssetUrl } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  MemberAvatar,
} from "@/ui";

/**
 * Profile button and menu for the signed-in user, top right on tab roots:
 * Home's header, and ScreenHeader's `action` on Games, Finance and Team.
 * Sub-screens with a back button don't show it.
 */
export default function ProfileMenu() {
  const { auth, logout } = useAuth();
  const name = auth.user?.fullName ?? "";
  const avatarUrl = auth.user?.avatarUrl ? resolveAssetUrl(auth.user.avatarUrl) : undefined;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Profile menu"
        className="flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <MemberAvatar name={name || "?"} src={avatarUrl} className="size-11" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="truncate text-foreground">{name || "Account"}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {/* TODO: Profile and Settings screens don't exist yet */}
        <DropdownMenuItem disabled>Profile</DropdownMenuItem>
        <DropdownMenuItem disabled>Settings</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={logout}>
          <LogOut aria-hidden="true" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
