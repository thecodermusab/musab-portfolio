import { HiOutlineArrowDownTray } from 'react-icons/hi2';
import SectionTitle from '../../components/sectionTitle/SectionTitle';
import './ResumeLayout.css';

function ResumeLayout() {
  return (
    <main className="resume-layout container">
      <SectionTitle as="h1">Resume</SectionTitle>
      <div className="resume-toolbar">
        <a className="resume-download" href="/resume/resume.pdf" download>
          <HiOutlineArrowDownTray /> Download
        </a>
      </div>
      <iframe className="resume-frame" src="/resume/resume.pdf" title="Resume" />
    </main>
  );
}

export default ResumeLayout;
