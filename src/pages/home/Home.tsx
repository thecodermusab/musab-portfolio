import HeroSection from '../../components/heroSection/HeroSection';
import SkillSection from '../../components/skillSection/SkillSection';
import Experience from '../../components/experience/Experience';
import Projects from '../../components/projects/Projects';
import UsesSection from '../../components/uses/UsesSection';

function Home() {
  return (
    <main>
      <HeroSection />
      <SkillSection />
      <Experience />
      <Projects />
      <UsesSection />
    </main>
  );
}

export default Home;
