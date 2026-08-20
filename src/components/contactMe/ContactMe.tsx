import SectionTitle from '../sectionTitle/SectionTitle';
import { socialLinks } from '../../data/socialLinks';
import './ContactMe.css';

function ContactMe() {
  return (
    <section className="contact-section container">
      <SectionTitle>Get In Touch</SectionTitle>
      <div className="contact-card">
        <h2 className="contact-title">Let's Connect</h2>
        <p className="contact-desc">Feel free to reach out through any of these platforms</p>
        <div className="contact-links">
          {socialLinks.map((link) => (
            <a key={link.name} href={link.url} target="_blank" rel="noreferrer" className="contact-link">
              {link.icon} {link.name}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ContactMe;
