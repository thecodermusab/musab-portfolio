import ProjectCard from './ProjectCard';
import { useContent } from '../../contexts/ContentContext';
import './Projects.css';

function AllProjects() {
  const { projects } = useContent().content;
  const allProjects = [...projects.featured, ...projects.additional];
  return (
    <div className="project-grid">
      {allProjects.map((project) => (
        <ProjectCard key={project.name} {...project} titleAs="h2" />
      ))}
    </div>
  );
}

export default AllProjects;
