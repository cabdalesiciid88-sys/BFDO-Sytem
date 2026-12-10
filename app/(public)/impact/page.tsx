import { FolderOpen } from "lucide-react";
import { ComingSoon, PageHero, Section } from "@/components/public/section";

export const metadata = { title: "Projects and Impact | BFDO" };

export default function ProjectsPage() {
  return (
    <>
      <PageHero
        image="/images/site/community-development.jpg"
        eyebrow="Projects and impact"
        title="Our work in practice"
        intro="Active and completed projects, with their objectives, locations, approved photographs and the outcomes they achieved."
      />
      <Section>
        <ComingSoon
          icon={<FolderOpen className="size-6" />}
          title="Project stories are on their way"
          text="BFDO is preparing its first public project pages. Check back soon, or contact us to learn about current work."
        />
      </Section>
    </>
  );
}
