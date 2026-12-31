import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { AboutImpact } from "@/components/sections/about-impact";
import { Contact } from "@/components/sections/contact";
import { Hero } from "@/components/sections/hero";
import { LiveTools } from "@/components/sections/live-tools";
import { Marquee } from "@/components/sections/marquee";
import { Process } from "@/components/sections/process";
import { SelectedWork } from "@/components/sections/selected-work";
import { Skills } from "@/components/sections/skills";
import { tools } from "@/constants/tools";
import { getProjects, latestPush } from "@/lib/github";
import { getRepoTools } from "@/lib/live-tools";
import { getTotalProcessed } from "@/lib/stats";

// Counters and GitHub data refresh at most every 5 minutes.
export const revalidate = 300;

export default async function Home() {
  const [projects, processed, repoTools] = await Promise.all([
    getProjects(),
    getTotalProcessed(),
    getRepoTools(),
  ]);
  const hasStars = projects.some((p) => p.stars !== undefined);
  const stars = hasStars ? projects.reduce((n, p) => n + (p.stars ?? 0), 0) : undefined;

  return (
    <>
      <Header />
      <main>
        <Hero lastPush={latestPush(projects)} />
        <Marquee />
        <SelectedWork projects={projects} />
        <AboutImpact
          projects={projects.length}
          tools={tools.length + repoTools.length}
          stars={stars}
          processed={processed}
        />
        <LiveTools repoTools={repoTools} />
        <Process />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </>
  );
}