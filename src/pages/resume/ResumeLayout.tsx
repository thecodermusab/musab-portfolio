import { HiOutlineArrowDownTray } from 'react-icons/hi2';
import './ResumeLayout.css';

function ResumeLayout() {
  return (
    <main className="resume-layout container">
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
