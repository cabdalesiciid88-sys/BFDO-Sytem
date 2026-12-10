import { Newspaper } from "lucide-react";
import { ComingSoon, PageHero, Section } from "@/components/public/section";

export const metadata = { title: "News and Stories | BFDO" };

export default function NewsPage() {
  return (
    <>
      <PageHero
        image="/images/site/health-2.jpg"
        eyebrow="News and stories"
        title="Updates from BFDO"
        intro="News, announcements, activity and event reports, and stories of change from the communities we work with."
      />
      <Section>
        <ComingSoon
          icon={<Newspaper className="size-6" />}
          title="No stories published yet"
          text="Our first updates will appear here once they're published."
        />
      </Section>
    </>
  );
}
