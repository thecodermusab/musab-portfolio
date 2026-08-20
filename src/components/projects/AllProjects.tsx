import ProjectCard from './ProjectCard';
import { allProjects } from '../../data/projects';
import './Projects.css';

function AllProjects() {
  return (
    <div className="project-grid">
      {allProjects.map((project) => (
        <ProjectCard key={project.name} {...project} titleAs="h2" />
      ))}
    </div>
  );
}

export default AllProjects;
