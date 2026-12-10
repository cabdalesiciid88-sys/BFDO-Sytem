/**
 * Public website copy, kept in one place so it's easy to review and edit.
 *
 * DRAFT NOTICE: the mission, vision, values and program descriptions below
 * are first drafts written from BFDO's six program areas, for BFDO to
 * review and replace with its own approved wording. They deliberately make
 * no factual claims (no numbers, places, names or dates). Leadership,
 * history, office address and social links are intentionally absent until
 * BFDO provides them: the pages hide those sections rather than inventing
 * them. In a later phase this content moves into the website CMS so staff
 * can edit it from the dashboard.
 */

export const SITE = {
  name: "Bright Future Development Organisation",
  shortName: "BFDO",
  tagline: "Building brighter futures, together.",
  intro:
    "Bright Future Development Organisation (BFDO) works alongside communities to widen access to education and health, and to help young people grow into confident leaders who shape their own future.",
};

export const MISSION =
  "To empower individuals and communities through education, health, youth and leadership development, and sustainable, community-led programs.";

export const VISION =
  "Communities where every person, especially every young person, has the knowledge, health and opportunity to build a bright future.";

export const VALUES: { title: string; text: string }[] = [
  { title: "Community first", text: "We work with communities, not for them. Local voices guide what we do." },
  { title: "Integrity", text: "We are honest and accountable in how we work and how we report our work." },
  { title: "Dignity and safety", text: "We protect the dignity, privacy and safety of everyone we work with, especially children." },
  { title: "Inclusion", text: "We make room for women, young people and those most often left out." },
  { title: "Lasting change", text: "We favour programs that communities can carry forward themselves." },
];

export type ProgramColor = "blue" | "green" | "coral" | "magenta" | "navy";

export type Program = {
  slug: string;
  name: string;
  color: ProgramColor;
  summary: string;
  focus: string[];
};

export const PROGRAMS: Program[] = [
  {
    slug: "education",
    name: "Education",
    color: "blue",
    summary: "Helping children and young people access learning, stay in school and gain skills for life.",
    focus: ["Access to schooling", "Learning support and materials", "Skills for life and work"],
  },
  {
    slug: "health",
    name: "Health",
    color: "green",
    summary: "Promoting healthier families through awareness, prevention and links to health services.",
    focus: ["Health awareness", "Prevention and hygiene", "Connecting families to services"],
  },
  {
    slug: "youth-development",
    name: "Youth Development",
    color: "coral",
    summary: "Creating spaces where young people learn, connect and take an active part in their communities.",
    focus: ["Mentoring", "Youth participation", "Volunteering opportunities"],
  },
  {
    slug: "leadership-development",
    name: "Leadership Development",
    color: "magenta",
    summary: "Building the confidence and skills of emerging leaders, with a focus on young people and women.",
    focus: ["Leadership training", "Civic participation", "Peer networks"],
  },
  {
    slug: "sustainable-development",
    name: "Sustainable Development",
    color: "green",
    summary: "Supporting initiatives that protect the environment and strengthen livelihoods for the long term.",
    focus: ["Environmental awareness", "Sustainable livelihoods", "Community resilience"],
  },
  {
    slug: "community-development",
    name: "Community Development",
    color: "navy",
    summary: "Working with local groups to identify priorities and lead their own development.",
    focus: ["Community-led projects", "Local partnerships", "Strengthening local groups"],
  },
];

export const PUBLIC_NAV: { label: string; href: string }[] = [
  { label: "About", href: "/about" },
  { label: "Programs", href: "/programs" },
  { label: "Projects", href: "/impact" },
  { label: "News", href: "/news" },
  { label: "Gallery", href: "/gallery" },
  { label: "Publications", href: "/publications" },
  { label: "Contact", href: "/contact" },
];
