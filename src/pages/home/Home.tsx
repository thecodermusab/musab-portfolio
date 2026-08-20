import HeroSection from '../../components/heroSection/HeroSection';
import SkillSection from '../../components/skillSection/SkillSection';
import Experience from '../../components/experience/Experience';
import Projects from '../../components/projects/Projects';

function Home() {
  return (
    <main>
      <HeroSection />
      <SkillSection />
      <Experience />
      <Projects />
    </main>
  );
}

export default Home;
