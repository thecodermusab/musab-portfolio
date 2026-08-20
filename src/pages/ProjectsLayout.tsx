import SectionTitle from '../components/sectionTitle/SectionTitle';
import AllProjects from '../components/projects/AllProjects';

function ProjectsLayout() {
  return (
    <main className="container" style={{ marginTop: 'var(--space-24)' }}>
      <SectionTitle as="h1">All Projects</SectionTitle>
      <AllProjects />
    </main>
  );
}

export default ProjectsLayout;
