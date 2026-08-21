import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HiOutlineArrowRightOnRectangle,
  HiOutlineArrowTopRightOnSquare,
  HiOutlineUser,
  HiOutlineLink,
  HiOutlineStar,
  HiOutlineSparkles,
  HiOutlineSquares2X2,
  HiOutlineBriefcase,
  HiOutlineWrenchScrewdriver,
  HiOutlinePencilSquare,
} from 'react-icons/hi2';
import { signOutUser } from '../../firebase/auth';
import { useAuth } from '../../contexts/AuthContext';
import { useContent } from '../../contexts/ContentContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { ProfileEditor } from './sections/ProfileEditor';
import { SocialLinksEditor } from './sections/SocialLinksEditor';
import { SkillsEditor } from './sections/SkillsEditor';
import { UsesEditor } from './sections/UsesEditor';
import { ProjectsEditor } from './sections/ProjectsEditor';
import { ExperienceEditor } from './sections/ExperienceEditor';
import { FeaturedSocialsEditor } from './sections/FeaturedSocialsEditor';
import { BlogEditor } from './sections/BlogEditor';
import './admin.css';

const SECTIONS = [
  {
    key: 'profile',
    label: 'Profile',
    icon: HiOutlineUser,
    hint: 'Your name, handle, role, bio lines, location, and contact details.',
  },
  {
    key: 'socialLinks',
    label: 'Social links',
    icon: HiOutlineLink,
    hint: 'The icon buttons under your bio on the home page.',
  },
  {
    key: 'featuredSocials',
    label: 'Featured cards',
    icon: HiOutlineStar,
    hint: 'The two highlighted cards above the icon buttons. Maximum of two.',
  },
  {
    key: 'skills',
    label: 'Skills & tools',
    icon: HiOutlineSparkles,
    hint: 'The two scrolling rows of technologies and tools.',
  },
  {
    key: 'projects',
    label: 'Projects',
    icon: HiOutlineSquares2X2,
    hint: 'Featured projects on the home page, plus the full projects page.',
  },
  {
    key: 'experience',
    label: 'Experience',
    icon: HiOutlineBriefcase,
    hint: 'Your work history entries and their bullet points.',
  },
  {
    key: 'blog',
    label: 'Blog',
    icon: HiOutlinePencilSquare,
    hint: 'Write and publish posts. Unpublished posts stay off /blogs.',
  },
  {
    key: 'uses',
    label: 'Uses',
    icon: HiOutlineWrenchScrewdriver,
    hint: 'The gear and software listed on your /uses page.',
  },
] as const;

type SectionKey = (typeof SECTIONS)[number]['key'];

function renderEditor(key: SectionKey) {
  switch (key) {
    case 'profile':
      return <ProfileEditor />;
    case 'socialLinks':
      return <SocialLinksEditor />;
    case 'featuredSocials':
      return <FeaturedSocialsEditor />;
    case 'skills':
      return <SkillsEditor />;
    case 'projects':
      return <ProjectsEditor />;
    case 'experience':
      return <ExperienceEditor />;
    case 'blog':
      return <BlogEditor />;
    case 'uses':
      return <UsesEditor />;
  }
}

function AdminLayout() {
  usePageMeta('Admin — Musab Moahmed', undefined, true);
  const { user } = useAuth();
  const { loading } = useContent();
  const [active, setActive] = useState<SectionKey>('profile');

  const activeSection = SECTIONS.find((s) => s.key === active);

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <h1 className="admin-brand">Admin</h1>
        <div className="admin-user">
          <span className="admin-user-email">{user?.email}</span>
          <Link className="admin-button" to="/">
            <HiOutlineArrowTopRightOnSquare aria-hidden="true" /> View site
          </Link>
          <button
            type="button"
            className="admin-button"
            onClick={() => {
              signOutUser().catch(() => {
                // Sign-out is best-effort; a network failure here shouldn't surface as an
                // unhandled rejection. The auth listener still clears local state.
              });
            }}
          >
            <HiOutlineArrowRightOnRectangle aria-hidden="true" /> Sign out
          </button>
        </div>
      </header>

      <div className="admin-body">
        <nav className="admin-sidebar" aria-label="Content sections">
          {SECTIONS.map((s) => {
            const Icon = s.icon;
            return (
              <button
                key={s.key}
                type="button"
                className={`admin-nav-item${active === s.key ? ' admin-nav-item-active' : ''}`}
                aria-current={active === s.key ? 'true' : undefined}
                onClick={() => setActive(s.key)}
              >
                <Icon aria-hidden="true" />
                <span>{s.label}</span>
              </button>
            );
          })}
        </nav>

        <main className="admin-content">
          {loading && <p className="admin-notice">Loading current content…</p>}

          <section className="admin-section">
            <h2 className="admin-section-title">{activeSection?.label}</h2>
            <p className="admin-section-hint">{activeSection?.hint}</p>
            {/* Every editor stays mounted and the inactive ones are hidden. Rendering
                only the active one unmounts its sibling on a tab click, which threw
                away any unsaved draft it held with no warning. `hidden` removes the
                subtree from view and from the accessibility tree, so only the active
                editor is reachable. */}
            {SECTIONS.map((s) => (
              <div key={s.key} hidden={active !== s.key}>
                {renderEditor(s.key)}
              </div>
            ))}
          </section>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
