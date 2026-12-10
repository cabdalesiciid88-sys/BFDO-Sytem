/**
 * BFDO's own photos shown on the public website and in the Media Gallery.
 * Captions describe only what is visible; edit them with the real event
 * names, places and dates. Photos approved through the dashboard's Gallery
 * Review are shown alongside these automatically.
 *
 * Consent: only list photos BFDO has permission to publish, especially any
 * showing children or vulnerable people.
 */
export type SitePhoto = { src: string; caption: string; album: string; wide?: boolean };

export const SITE_PHOTOS: SitePhoto[] = [
  { src: "/images/site/hero.jpg", caption: "BFDO volunteers at a community outreach day", album: "Our team", wide: true },
  { src: "/images/site/health.jpg", caption: "Health screening with BFDO volunteers", album: "Health" },
  { src: "/images/site/community-development.jpg", caption: "Community members registering at a BFDO event", album: "Community", wide: true },
  { src: "/images/site/youth-development.jpg", caption: "Young people with a BFDO volunteer", album: "Youth" },
  { src: "/images/site/education.jpg", caption: "A workshop session with community members", album: "Education" },
  { src: "/images/site/health-2.jpg", caption: "Volunteers supporting a health day", album: "Health", wide: true },
  { src: "/images/site/leadership-development.jpg", caption: "BFDO team members and partners", album: "Our team" },
  { src: "/images/site/get-involved.jpg", caption: "BFDO volunteers", album: "Our team", wide: true },
  { src: "/images/site/sustainable-development.jpg", caption: "The BFDO team with community partners", album: "Our team" },
  { src: "/images/site/team.jpg", caption: "BFDO team members", album: "Our team" },
  { src: "/images/site/about.jpg", caption: "At the BFDO office", album: "Our team", wide: true },
];

export const GALLERY_ALBUMS = ["All", ...Array.from(new Set(SITE_PHOTOS.map((p) => p.album)))];
