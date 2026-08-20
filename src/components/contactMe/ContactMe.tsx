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
          {socialLinks.items.map((link) => {
            const isExternal = !link.url.startsWith('mailto:');
            const Icon = resolveIcon(link.icon);
            return (
              <a
                key={link.name}
                href={link.url}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noreferrer' : undefined}
                className="contact-link"
              >
                <Icon /> {link.name}
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default ContactMe;
