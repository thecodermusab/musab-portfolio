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
        {projects.featured.map((project) => (
          <ProjectCard key={project.name} {...project} />
        ))}
      </div>
      <Link to="/projects" className="projects-view-all">
        More Projects <HiArrowRight />
      </Link>
    </section>
  );
}

export default Projects;
