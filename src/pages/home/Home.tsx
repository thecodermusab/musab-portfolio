import { usePageMeta } from '../../hooks/usePageMeta';
import HeroSection from '../../components/heroSection/HeroSection';
import SkillSection from '../../components/skillSection/SkillSection';
import Experience from '../../components/experience/Experience';
import Projects from '../../components/projects/Projects';
import UsesSection from '../../components/uses/UsesSection';
import ContactMe from '../../components/contactMe/ContactMe';

function Home() {
  usePageMeta('Musab Moahmed — Full Stack Developer');

  return (
    <main>
      <HeroSection />
      <SkillSection />
      <Experience />
      <Projects />
      <UsesSection />
      <ContactMe />
    </main>
  );
}

export default Home;
