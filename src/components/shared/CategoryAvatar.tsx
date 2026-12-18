import {
  CarFront,
  CircleEllipsis,
  Clapperboard,
  House,
  Lightbulb,
  Plane,
  ShoppingBag,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import { DEFAULT_EXPENSE_CATEGORIES } from "@/constants/expense";
import { cn } from "cn";

type CategoryStyle = {
  icon: LucideIcon;
  className: string;
};

export const EXPENSE_CATEGORY_AVATARS = {
  "Food & Drink": { icon: Utensils, className: "bg-orange-500/15 text-orange-500" },
  Transport: { icon: CarFront, className: "bg-sky-500/15 text-sky-500" },
  Housing: { icon: House, className: "bg-violet-500/15 text-violet-500" },
  Entertainment: { icon: Clapperboard, className: "bg-pink-500/15 text-pink-500" },
  Utilities: { icon: Lightbulb, className: "bg-amber-500/15 text-amber-500" },
  Shopping: { icon: ShoppingBag, className: "bg-emerald-500/15 text-emerald-500" },
  Travel: { icon: Plane, className: "bg-blue-500/15 text-blue-500" },
  Other: { icon: CircleEllipsis, className: "bg-slate-500/15 text-slate-500" },
} satisfies Record<(typeof DEFAULT_EXPENSE_CATEGORIES)[number], CategoryStyle>;

type CategoryAvatarProps = {
  category?: string | null;
  className?: string;
};

export function CategoryAvatar({ category, className }: CategoryAvatarProps) {
  const style = EXPENSE_CATEGORY_AVATARS[category as keyof typeof EXPENSE_CATEGORY_AVATARS]
    ?? EXPENSE_CATEGORY_AVATARS.Other;
  const Icon = style.icon;

  return (
    <span
      aria-label={`${category || "Other"} category`}
      role="img"
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full", style.className, className)}
    >
      <Icon className="size-1/2" strokeWidth={2} aria-hidden="true" />
    </span>
  );
}
