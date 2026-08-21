import { Link } from 'react-router-dom';
import { HiArrowRight } from 'react-icons/hi2';
import SectionTitle from '../sectionTitle/SectionTitle';
import ProjectCard from './ProjectCard';
import { useContent } from '../../contexts/ContentContext';
import './Projects.css';

function Projects() {
  const { projects } = useContent().content;
  return (
    <section className="projects-section container">
      <SectionTitle as="h2">My Projects</SectionTitle>
      <div className="project-grid">
        {/* Index keys: project names are owner-editable and a new project starts
            with an empty name, so name is not unique. The list is re-rendered
            from a wholesale-replaced array and its rows hold no local state, so
            index is a correct key here. */}
        {projects.featured.map((project, i) => (
          <ProjectCard key={i} {...project} />
        ))}
      </div>
      <Link to="/projects" className="projects-view-all">
        More Projects <HiArrowRight />
      </Link>
    </section>
  );
}

export default Projects;
