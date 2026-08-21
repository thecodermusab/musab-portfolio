import { Link } from 'react-router-dom';
import { HiOutlineArrowLeft, HiOutlineArrowRight } from 'react-icons/hi2';
import { usePageMeta } from '../hooks/usePageMeta';
import SectionTitle from '../components/sectionTitle/SectionTitle';
import AllProjects from '../components/projects/AllProjects';

function ProjectsLayout() {
  usePageMeta('Projects — Musab Moahmed');

  return (
    <main className="container" style={{ marginTop: 'var(--section-gap)' }}>
      <SectionTitle as="h1">All Projects</SectionTitle>
      <AllProjects />

      {/* The negative top margin is the spec's: it pulls this row back over the
          last card's 24px bottom margin. */}
      <nav className="view-all-projects" aria-label="Page navigation">
        <Link className="projects-view-all" to="/">
          <HiOutlineArrowLeft aria-hidden="true" /> Back to Home
        </Link>
        <Link className="projects-view-all" to="/uses">
          View Uses <HiOutlineArrowRight aria-hidden="true" />
        </Link>
      </nav>
    </main>
  );
}

export default ProjectsLayout;
