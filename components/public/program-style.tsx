import {
  Compass,
  GraduationCap,
  HandHeart,
  HeartPulse,
  Sprout,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ProgramColor } from "@/content/site";

export const PROGRAM_ICONS: Record<string, LucideIcon> = {
  education: GraduationCap,
  health: HeartPulse,
  "youth-development": Users,
  "leadership-development": Compass,
  "sustainable-development": Sprout,
  "community-development": HandHeart,
};

/** Logo colours per program. Full class strings so Tailwind can see them. */
export const PROGRAM_COLOR_CLASSES: Record<ProgramColor, { soft: string; text: string; bar: string }> = {
  blue: { soft: "bg-bfdo-blue/10", text: "text-bfdo-blue", bar: "bg-bfdo-blue" },
  green: { soft: "bg-bfdo-green/15", text: "text-[oklch(0.5_0.14_132)]", bar: "bg-bfdo-green" },
  coral: { soft: "bg-bfdo-coral/10", text: "text-bfdo-coral-deep", bar: "bg-bfdo-coral" },
  magenta: { soft: "bg-bfdo-magenta/10", text: "text-bfdo-magenta", bar: "bg-bfdo-magenta" },
  navy: { soft: "bg-bfdo-navy/10", text: "text-bfdo-navy", bar: "bg-bfdo-navy" },
};
