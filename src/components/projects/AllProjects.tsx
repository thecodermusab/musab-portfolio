import ProjectCard from './ProjectCard';
import { useContent } from '../../contexts/ContentContext';
import './Projects.css';

function AllProjects() {
  const { projects } = useContent().content;
  const allProjects = [...projects.featured, ...projects.additional];
  return (
    <div className="project-grid">
      {/* Index keys: project names are owner-editable, and this list concatenates
          both arrays, so a project appearing in featured and additional would
          collide on name. The list is re-rendered from a wholesale-replaced
          array and its rows hold no local state, so index is correct here. */}
      {allProjects.map((project, i) => (
        <ProjectCard key={i} {...project} titleAs="h2" />
      ))}
    </div>
  );
}

export default AllProjects;
