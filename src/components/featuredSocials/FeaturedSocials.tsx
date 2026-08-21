import { GoVerified } from 'react-icons/go';
import { useContent } from '../../contexts/ContentContext';
import { resolveIcon } from '../../data/iconRegistry';
import { resolveFeaturedSocial } from '../../data/featuredSocials';
import './FeaturedSocials.css';

/** Two cards fit side by side at the container's 700px and stack cleanly below
 *  it. A third would either shrink each below a readable width or wrap into a
 *  lopsided second row, so the list is capped rather than made responsive to an
 *  arbitrary count. The admin editor enforces the same cap. */
const MAX_CARDS = 2;

function FeaturedSocials() {
  const { featuredSocials } = useContent().content;
  const items = featuredSocials.items.slice(0, MAX_CARDS);

  // The owner can delete both; the section should then take up no space at all
  // rather than leaving an empty bordered strip.
  if (items.length === 0) return null;

  return (
    <div className="featured-socials">
      {items.map((raw, i) => {
        // Brand colours are applied here, not stored per entry.
        const item = resolveFeaturedSocial(raw);
        const Icon = resolveIcon(item.icon);
        return (
          <div className="featured-social" key={i}>
            <span
              className="featured-social-icon"
              style={{ background: item.iconBackground, color: item.iconColor }}
              aria-hidden="true"
            >
              <Icon />
            </span>

            <div className="featured-social-text">
              <p className="featured-social-title">
                <span className="featured-social-name">{item.title}</span>
                {item.verified && (
                  <GoVerified className="featured-social-check" aria-label="Verified account" />
                )}
              </p>
              <p className="featured-social-subtitle">
                {item.statusDot && (
                  <span
                    className="featured-social-dot"
                    style={{ background: item.statusDot }}
                    aria-hidden="true"
                  />
                )}
                {item.subtitle}
              </p>
            </div>

            <a
              className="featured-social-btn"
              href={item.buttonUrl}
              target="_blank"
              rel="noreferrer"
              /* The label alone ("Follow", "Join :)") does not say what is being
                 followed once it is out of visual context. */
              aria-label={`${item.buttonLabel} — ${item.title}`}
              style={
                item.buttonColor
                  ? {
                      background: item.buttonColor,
                      borderColor: 'transparent',
                      color: item.buttonTextColor || undefined,
                    }
                  : undefined
              }
            >
              {item.buttonLabel}
            </a>
          </div>
        );
      })}
    </div>
  );
}

export default FeaturedSocials;
