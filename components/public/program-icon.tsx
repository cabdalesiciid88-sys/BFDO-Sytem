import { PROGRAMS } from "@/content/site";
import { PROGRAM_COLOR_CLASSES, PROGRAM_ICONS } from "@/components/public/program-style";

/** A program's icon in a soft circle of its logo colour. */
export function ProgramIcon({ slug, size = "md" }: { slug: string; size?: "sm" | "md" }) {
  const Icon = PROGRAM_ICONS[slug];
  const program = PROGRAMS.find((p) => p.slug === slug);
  if (!Icon || !program) return null;
  const c = PROGRAM_COLOR_CLASSES[program.color];
  const box = size === "md" ? "size-14" : "size-10";
  const icon = size === "md" ? "size-7" : "size-5";
  return (
    <span className={`flex ${box} shrink-0 items-center justify-center rounded-full ${c.soft} ${c.text}`}>
      <Icon className={icon} aria-hidden />
    </span>
  );
}
