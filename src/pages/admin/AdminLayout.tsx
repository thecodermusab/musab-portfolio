import { useState } from 'react';
import { HiOutlineArrowRightOnRectangle } from 'react-icons/hi2';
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
import './admin.css';

const SECTIONS = [
  { key: 'profile', label: 'Profile' },
  { key: 'socialLinks', label: 'Social links' },
  { key: 'skills', label: 'Skills & tools' },
  { key: 'projects', label: 'Projects' },
  { key: 'experience', label: 'Experience' },
  { key: 'uses', label: 'Uses' },
] as const;

type SectionKey = (typeof SECTIONS)[number]['key'];

function renderEditor(key: SectionKey) {
  switch (key) {
    case 'profile':
      return <ProfileEditor />;
    case 'socialLinks':
      return <SocialLinksEditor />;
    case 'skills':
      return <SkillsEditor />;
    case 'projects':
      return <ProjectsEditor />;
    case 'experience':
      return <ExperienceEditor />;
    case 'uses':
      return <UsesEditor />;
  }
}

function AdminLayout() {
  usePageMeta('Admin — Musab Moahmed', undefined, true);
  const { user } = useAuth();
  const { loading } = useContent();
  const [active, setActive] = useState<SectionKey>('profile');

  return (
    <main className="admin-shell container">
      <div className="admin-header">
        <h1 className="admin-title">Admin</h1>
        <div className="admin-user">
          <span>{user?.email}</span>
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
      </div>

      {loading && <p className="admin-notice">Loading current content…</p>}

      <nav className="admin-tabs" aria-label="Content sections">
        {SECTIONS.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`admin-tab${active === s.key ? ' admin-tab-active' : ''}`}
            aria-current={active === s.key ? 'true' : undefined}
            onClick={() => setActive(s.key)}
          >
            {s.label}
          </button>
        ))}
      </nav>

      <section className="admin-section">
        <h2 className="admin-section-title">{SECTIONS.find((s) => s.key === active)?.label}</h2>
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
  );
}

export default AdminLayout;
