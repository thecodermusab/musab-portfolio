import { useEffect, useState } from 'react';
import { FaLinkedin, FaMedium } from 'react-icons/fa6';
import { HiOutlineQrCode, HiOutlineEnvelope } from 'react-icons/hi2';
import { useContent } from '../../contexts/ContentContext';
import { userImages } from '../../data/images';
import { resolveIcon } from '../../data/iconRegistry';
import { getTodaysDecoration } from '../../utils/ImageDecoration';
import { renderInlineText } from '../../utils/inlineText';
import Tooltip from '../tooltip/Tooltip';
import './HeroSection.css';

function HeroSection() {
  const { profile, socialLinks } = useContent().content;
  const [time, setTime] = useState(new Date());
  const [showQR, setShowQR] = useState(false);
  const Decoration = getTodaysDecoration();

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const timeString = time.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <section className="hero-section container">
      <div className="hero-avatar-wrap">
        <img
          className="hero-avatar"
          src={showQR ? userImages.profile.qrCode : userImages.profile.avatar}
          alt={showQR ? `QR code linking to ${profile.name}’s GitHub profile` : profile.name}
          width={140}
          height={140}
        />
        <span className="hero-decoration">
          <Decoration />
        </span>
        <Tooltip text={showQR ? 'Show photo' : 'Show QR code'}>
          <button
            className="hero-qr-toggle"
            onClick={() => setShowQR((v) => !v)}
            aria-label="Toggle QR code"
            aria-pressed={showQR}
          >
            <HiOutlineQrCode />
          </button>
        </Tooltip>
      </div>

      <div className="hero-identity">
        <h1 className="hero-name">{profile.name}</h1>
        <p className="hero-handle">{profile.handle}</p>
        <p className="hero-status">{profile.status.text}</p>
        <p className="hero-meta">
          {profile.location} · <span className="hero-clock">{timeString}</span>
        </p>
      </div>

      <ul className="hero-bio">
        {/* Index key: bio lines are owner-editable free text, so duplicates are
            possible. Re-rendered from a replaced array with no per-row state. */}
        {profile.bioLines.map((line, i) => (
          <li key={i}>{renderInlineText(line)}</li>
        ))}
      </ul>

      <div className="hero-actions">
        <a className="hero-email-btn" href={`mailto:${profile.email}`}>
          <HiOutlineEnvelope /> Email Me
        </a>
        {/* Excluded by URL scheme, not by name: the dedicated "Email Me" button
            above already covers the mailto: link, and matching on the name would
            grow a duplicate email icon the moment the owner renames that link.
            ContactMe identifies the same link the same way. */}
        {socialLinks.items
          .filter((s) => !s.url.startsWith('mailto:'))
          .map((s, i) => {
            const Icon = resolveIcon(s.icon);
            return (
              <a
                key={i}
                className="hero-icon-btn"
                href={s.url}
                target="_blank"
                rel="noreferrer"
                aria-label={s.name}
              >
                <Icon />
              </a>
            );
          })}
        <FaLinkedin
          className="hero-icon-inactive"
          title="LinkedIn — coming soon"
          aria-hidden="true"
        />
        <FaMedium className="hero-icon-inactive" title="Medium — coming soon" aria-hidden="true" />
      </div>
    </section>
  );
}

export default HeroSection;
