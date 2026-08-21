import { Link } from 'react-router-dom';
import { HiOutlineDocumentText } from 'react-icons/hi2';
import { useContent } from '../../contexts/ContentContext';
import { resolveIcon } from '../../data/iconRegistry';
import './ContactMe.css';

function ContactMe() {
  const { socialLinks } = useContent().content;
  return (
    <section className="contact-section container">
      <div className="contact-card">
        <h2 className="contact-title">Let's Connect</h2>
        <p className="contact-desc">Feel free to reach out through any of these platforms</p>
        <div className="contact-links">
          {/* Index key: link names are owner-editable and a new link starts with
              an empty name, so name is not unique. Re-rendered from a replaced
              array with no per-row state. */}
          {socialLinks.items.map((link, i) => {
            const isExternal = !link.url.startsWith('mailto:');
            const Icon = resolveIcon(link.icon);
            return (
              <a
                key={i}
                href={link.url}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noreferrer' : undefined}
                className="contact-link"
              >
                <Icon /> {link.name}
              </a>
            );
          })}
          {/* An internal route, so a <Link> rather than an <a> — it must not
              reload the app. Kept out of socialLinks because that list also
              feeds the hero's icon row, where a resume link does not belong. */}
          <Link className="contact-link" to="/resume">
            <HiOutlineDocumentText /> Resume
          </Link>
        </div>
      </div>
    </section>
  );
}

export default ContactMe;
