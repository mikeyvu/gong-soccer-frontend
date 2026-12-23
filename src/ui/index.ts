// Gong Soccer UI. Screens import everything from "@/ui".
//
// Two layers:
//  1. shadcn/ui primitives in src/components/ui, themed to Gong Soccer
//     (re-exported here so screens have one import path).
//  2. Gong patterns built from those primitives (this folder).
//
// Guidelines: src/ui/README.md. Live preview (dev only): /ui

// shadcn/ui primitives
export { Button, buttonVariants } from "@/components/ui/button"
export { Input } from "@/components/ui/input"
export { Label } from "@/components/ui/label"
export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, cardVariants } from "@/components/ui/card"
export { Badge, badgeVariants } from "@/components/ui/badge"
export { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
export { Progress } from "@/components/ui/progress"
export { Separator } from "@/components/ui/separator"
export { Skeleton } from "@/components/ui/skeleton"
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
export { Toggle, toggleVariants } from "@/components/ui/toggle"
export { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog"

// Gong patterns
export { Display, Eyebrow, displayVariants, type DisplayProps } from "./Typography"
export { Field, type FieldProps } from "./Field"
export { ParticipantStatusBadge, CountBadge, MemberAvatar, initials } from "./Status"
export { ListRow, IconTile, type ListRowProps } from "./ListRow"
export { AlertDialogContent, AlertDialogBody } from "./Dialog"
export {
  DetailsDialog,
  DetailsDialogTrigger,
  DetailsDialogContent,
  DetailsDialogBody,
  DetailsDialogTitle,
  DetailsDialogDescription,
  DetailsDialogClose,
} from "./DetailsDialog"
export { ExpandableSection } from "./ExpandableSection"
export { AppScreen, ScreenHeader, BottomNav, type NavItem } from "./Layout"
export { StatTile, Amount, Segmented, type SegmentedOption } from "./Data"
export { BrandMark, AuthScreen, FormMessage } from "./Brand"
export { ComingSoon } from "./ComingSoon"
export { UnavailableButton } from "./UnavailableButton"
