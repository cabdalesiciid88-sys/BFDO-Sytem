import { FileText, ImageIcon } from "lucide-react";
import { isPublicGalleryEnabled, listPublicGalleryItems } from "@/features/gallery/queries";
import { ComingSoon, PageHero, Section } from "@/components/public/section";

export const metadata = {
  title: "Media Gallery | BFDO",
};

// Approvals change at runtime (admins approve/revoke), so this must never be
// statically prerendered at build time — that also avoids needing a live DB
// connection during `next build`.
export const dynamic = "force-dynamic";

export default async function PublicGalleryPage() {
  const enabled = await isPublicGalleryEnabled();
  const items = enabled ? await listPublicGalleryItems() : [];

  return (
    <>
      <PageHero
        eyebrow="Media gallery"
        title="Moments from our work"
        intro="Photographs and documents BFDO has approved for public sharing, with consent from the people in them."
      />
      <Section>
        {!enabled ? (
          <ComingSoon icon={<ImageIcon className="size-6" />} title="The gallery is temporarily unavailable" text="Please check back later." />
        ) : items.length === 0 ? (
          <ComingSoon icon={<ImageIcon className="size-6" />} title="Nothing published yet" text="Approved photos from our programs will appear here." />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((item) => (
              <a
                key={item.id}
                href={`/api/public/media/${item.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group block overflow-hidden rounded-2xl border border-ink/10 bg-white transition hover:shadow-lg hover:shadow-ink/5"
              >
                <div className="flex aspect-square items-center justify-center bg-brand-mist">
                  {item.category === "PHOTO" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`/api/public/media/${item.id}/thumbnail`}
                      alt={item.caption ?? ""}
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <FileText className="size-10 text-ink/40" />
                  )}
                </div>
                {item.caption ? <p className="truncate px-3 py-2.5 text-sm text-ink/75">{item.caption}</p> : null}
              </a>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
