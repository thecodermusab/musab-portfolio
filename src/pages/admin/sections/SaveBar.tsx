import type { SectionStatus } from './useSectionEditor';

export function SaveBar({ status, onSave }: { status: SectionStatus; onSave: () => void }) {
  return (
    <div className="admin-actions">
      <button
        type="button"
        className="admin-button"
        onClick={onSave}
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
