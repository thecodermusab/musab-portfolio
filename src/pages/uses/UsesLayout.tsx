import { Link } from 'react-router-dom';
import {
  HiOutlineArrowTopRightOnSquare,
  HiOutlineArrowLeft,
  HiOutlineArrowRight,
} from 'react-icons/hi2';
import { usePageMeta } from '../../hooks/usePageMeta';
import SectionTitle from '../../components/sectionTitle/SectionTitle';
import { useContent } from '../../contexts/ContentContext';
import './Uses.css';

function UsesLayout() {
  usePageMeta('Uses — Musab Moahmed');
  const { uses } = useContent().content;

  return (
    <main className="uses-page container">
      <SectionTitle as="h1">/uses</SectionTitle>
      <p className="uses-intro">Tools, software, and gear I use on a daily basis.</p>

      {/* Index keys: category and item names are owner-editable and start empty
          on a new entry, so neither is unique. These lists are re-rendered from
          a replaced array and hold no per-row state. */}
      {uses.categories.map((category, ci) => (
        <section className="uses-category" key={ci}>
          <h2 className="uses-category-title">{category.category}</h2>

          <ul className="uses-table">
            {category.items.map((item, ii) => (
              <li className="uses-row" key={ii}>
                <span className="uses-label">{item.label}</span>
                {/* Decorative: the label and name are already separate cells, so
                    the rule is visual punctuation, not content. */}
                <span className="uses-dash" aria-hidden="true" />
                <span className="uses-name">{item.name}</span>
                {item.link ? (
                  <a
                    className="uses-link"
                    href={item.link}
                    target="_blank"
                    rel="noreferrer"
                    /* The icon carries no text, and "link" alone would not say
                       which of eleven rows it belongs to. */
                    aria-label={`${item.name} (opens in a new tab)`}
                  >
                    <HiOutlineArrowTopRightOnSquare aria-hidden="true" />
                  </a>
                ) : (
                  /* Holds the column so rows without a link keep their name
                     aligned with the rows that have one. */
                  <span className="uses-link-placeholder" aria-hidden="true" />
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}

      <nav className="uses-footer-nav" aria-label="Page navigation">
        <Link className="uses-nav-btn" to="/">
          <HiOutlineArrowLeft aria-hidden="true" /> Back to Home
        </Link>
        <Link className="uses-nav-btn" to="/projects">
          View Projects <HiOutlineArrowRight aria-hidden="true" />
        </Link>
      </nav>
    </main>
  );
}

export default UsesLayout;
