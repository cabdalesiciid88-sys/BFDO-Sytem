import Link from "next/link";
import { FileText } from "lucide-react";
import { isPublicGalleryEnabled, listPublicGalleryItems } from "@/features/gallery/queries";
import { PageHero, Section } from "@/components/public/section";
import { GALLERY_ALBUMS, SITE_PHOTOS } from "@/content/gallery";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Media Gallery | BFDO",
};

// Approvals change at runtime (admins approve/revoke), so this must never be
// statically prerendered at build time — that also avoids needing a live DB
// connection during `next build`.
export const dynamic = "force-dynamic";

async function approvedItems() {
  try {
    return (await isPublicGalleryEnabled()) ? await listPublicGalleryItems() : [];
  } catch {
    return [];
  }
}

export default async function PublicGalleryPage({ searchParams }: { searchParams: Promise<{ album?: string }> }) {
  const { album: albumParam } = await searchParams;
  const album = GALLERY_ALBUMS.includes(albumParam ?? "") ? albumParam! : "All";
  const items = await approvedItems();
  const photos = album === "All" ? SITE_PHOTOS : SITE_PHOTOS.filter((p) => p.album === album);

  return (
    <>
      <PageHero
        eyebrow="Media gallery"
        title="Moments from our work"
        intro="Photographs from BFDO's programs and events, shared with the consent of the people in them."
        image="/images/site/community-development.jpg"
      />
      <Section>
        <nav aria-label="Albums" className="mb-8 flex flex-wrap gap-2">
          {GALLERY_ALBUMS.map((a) => (
            <Link
              key={a}
              href={a === "All" ? "/gallery" : `/gallery?album=${encodeURIComponent(a)}`}
              aria-current={a === album ? "page" : undefined}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-semibold transition",
                a === album ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-ink/10 hover:ring-ink/30",
              )}
            >
              {a}
            </Link>
          ))}
        </nav>

        <div className="grid auto-rows-[220px] grid-cols-2 gap-4 md:grid-cols-3 lg:auto-rows-[260px] lg:grid-cols-4">
          {photos.map((p) => (
            <a
              key={p.src}
              href={p.src}
              target="_blank"
              rel="noopener noreferrer"
              className={cn("group relative overflow-hidden rounded-3xl bg-brand-soft", p.wide && "md:col-span-2")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.src}
                alt={p.caption}
                loading="lazy"
                className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent px-4 pt-10 pb-3 text-sm text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                <span className="block text-xs font-bold tracking-wide text-bfdo-coral uppercase">{p.album}</span>
                {p.caption}
              </span>
            </a>
          ))}
        </div>

        {items.length > 0 ? (
          <div className="mt-16">
            <h2 className="mb-6 text-2xl font-bold tracking-tight text-ink">More from our programs</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((item) => (
                <a
                  key={item.id}
                  href={`/api/public/media/${item.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block overflow-hidden rounded-2xl border border-ink/10 bg-white transition hover:shadow-lg"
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
          </div>
        ) : null}
      </Section>
    </>
  );
}
