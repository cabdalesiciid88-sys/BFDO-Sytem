import { BookOpen } from "lucide-react";
import { ComingSoon, PageHero, Section } from "@/components/public/section";

export const metadata = { title: "Reports and Publications | BFDO" };

export default function PublicationsPage() {
  return (
    <>
      <PageHero
        image="/images/site/leadership-development.jpg"
        eyebrow="Reports and publications"
        title="Reports, research and publications"
        intro="Approved annual reports, impact reports, research and other publications from BFDO."
      />
      <Section>
        <ComingSoon
          icon={<BookOpen className="size-6" />}
          title="No publications yet"
          text="Approved reports and publications will be available to read and download here."
        />
      </Section>
    </>
  );
}
