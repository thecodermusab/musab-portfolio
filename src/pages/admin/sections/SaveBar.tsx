import type { SectionStatus } from './useSectionEditor';

export function SaveBar({ status, onSave }: { status: SectionStatus; onSave: () => void }) {
  return (
    <div className="admin-actions">
      {/* onSave is wrapped rather than passed straight to onClick: React hands
          click handlers a SyntheticMouseEvent, so `onClick={onSave}` would feed
          that event to any parameter the supplied function happens to accept. */}
      <button
        type="button"
        className="admin-button admin-button-primary"
        onClick={() => onSave()}
        disabled={status === 'saving'}
      >
        {status === 'saving' ? 'Saving…' : 'Save'}
      </button>
      <span className="admin-status" role="status">
        {status === 'saved' && <span className="admin-status-ok">Saved.</span>}
        {status === 'error' && (
          <span className="admin-error">Save failed. Check your rules and connection.</span>
        )}
      </span>
    </div>
  );
}
