import { HiOutlineArrowDownTray } from 'react-icons/hi2';
import { usePageMeta } from '../../hooks/usePageMeta';
import SectionTitle from '../../components/sectionTitle/SectionTitle';
import './ResumeLayout.css';

function ResumeLayout() {
  usePageMeta('Resume — Musab Moahmed');

  return (
    <main className="resume-layout container">
      <SectionTitle as="h1">Resume</SectionTitle>
      <p className="resume-description">A snapshot of what I have built and where I have worked.</p>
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
