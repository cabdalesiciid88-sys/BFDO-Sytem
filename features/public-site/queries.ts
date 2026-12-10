import "server-only";
import { prisma } from "@/lib/db/client";

/**
 * Contact details shown on the public site. Read-only and cheap: it never
 * writes (unlike getOrgSettings), since it runs on every public page view.
 * Only fields an admin has deliberately set are returned.
 */
export async function getPublicContact(): Promise<{ email: string | null }> {
  try {
    const settings = await prisma.orgSettings.findUnique({
      where: { id: "singleton" },
      select: { supportEmail: true },
    });
    return { email: settings?.supportEmail ?? null };
  } catch {
    // The public site must still render if the database is briefly
    // unreachable; contact details are simply omitted.
    return { email: null };
  }
}
