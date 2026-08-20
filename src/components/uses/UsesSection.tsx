import { Link } from 'react-router-dom';
import { HiArrowRight } from 'react-icons/hi2';
import SectionTitle from '../sectionTitle/SectionTitle';
import './UsesSection.css';

function UsesSection() {
  return (
    <section className="uses-section container">
      <SectionTitle as="h2">/uses</SectionTitle>
      <div className="uses-teaser-card">
        <p>Curious about my setup? Check out the tools, gear, and software I use daily.</p>
        <Link to="/uses" className="uses-teaser-link">
          See my setup <HiArrowRight />
        </Link>
      </div>
    </section>
  );
}

export default UsesSection;
