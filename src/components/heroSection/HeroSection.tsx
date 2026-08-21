import { useEffect, useState } from 'react';
import {
  HiOutlineQrCode,
  HiOutlineEnvelope,
  HiOutlineMapPin,
  HiOutlineClock,
} from 'react-icons/hi2';
import { useContent } from '../../contexts/ContentContext';
import { userImages } from '../../data/images';
import { resolveIcon } from '../../data/iconRegistry';
import { renderInlineText } from '../../utils/inlineText';
import { tooltips } from '../../data/tooltips';
import Tooltip from '../tooltip/Tooltip';
import FeaturedSocials from '../featuredSocials/FeaturedSocials';
import './HeroSection.css';

function HeroSection() {
  const { profile, socialLinks } = useContent().content;
  const [time, setTime] = useState(new Date());
  const [showQR, setShowQR] = useState(false);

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
      {/* Avatar and identity sit side by side; the bio runs full width beneath
          them both. */}
      <div className="hero-top">
        <div className="hero-avatar-wrap">
          <img
            className="hero-avatar"
            src={showQR ? userImages.profile.qrCode : userImages.profile.avatar}
            alt={showQR ? `QR code linking to ${profile.name}’s GitHub profile` : profile.name}
            width={140}
            height={140}
          />
          <Tooltip text={showQR ? tooltips.showPhoto : tooltips.showQrCode}>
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
            <HiOutlineMapPin aria-hidden="true" />
            {profile.location}
            <span className="hero-meta-sep" aria-hidden="true">
              ·
            </span>
            <HiOutlineClock aria-hidden="true" />
            <span className="hero-clock">{timeString}</span>
          </p>
        </div>
      </div>

      <ul className="hero-bio">
        {/* Index key: bio lines are owner-editable free text, so duplicates are
            possible. Re-rendered from a replaced array with no per-row state. */}
        {profile.bioLines.map((line, i) => (
          <li key={i}>{renderInlineText(line)}</li>
        ))}
      </ul>

      {/* Separates the identity/bio block above from the social cards below. */}
      <div className="hero-divider" aria-hidden="true" />

      <FeaturedSocials />

      <div className="hero-actions">
        <a className="hero-email-btn" href={`mailto:${profile.email}`}>
          <HiOutlineEnvelope /> Email Me
        </a>
        <span className="hero-actions-divider" aria-hidden="true" />
        {/* Excluded by URL scheme, not by name: the dedicated "Email Me" button
            above already covers the mailto: link, and matching on the name would
            grow a duplicate email icon the moment the owner renames that link.
            ContactMe identifies the same link the same way. */}
        {socialLinks.items
          .filter((s) => !s.url.startsWith('mailto:'))
          .map((s, i) => {
            const Icon = resolveIcon(s.icon);
            return (
              <Tooltip key={i} text={s.name}>
                <a
                  className="hero-icon-btn"
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.name}
                >
                  <Icon />
                </a>
              </Tooltip>
            );
          })}
      </div>
    </section>
  );
}

export default HeroSection;
