import { useState } from 'react';
import {
  HiOutlineArrowDown,
  HiOutlineArrowUp,
  HiOutlineDocumentDuplicate,
  HiOutlineTrash,
} from 'react-icons/hi2';
import { getBlock } from './registry';
import './blog-blocks.css';
import type { AnyBlock } from './types';

/**
 * One block in the editor: its form, and a live preview of how it will look.
 *
 * The preview renders the block's real View component with the block's real
 * data, so what is shown here is what the published article shows — not an
 * approximation that can drift from it.
 */
export function BlockEditorRow({
  block,
  index,
  total,
  onChange,
  onMove,
  onDuplicate,
  onRemove,
}: {
  block: AnyBlock;
  index: number;
  total: number;
  onChange: (next: AnyBlock) => void;
  onMove: (delta: number) => void;
  onDuplicate: () => void;
  onRemove: () => void;
}) {
  const [showPreview, setShowPreview] = useState(true);
  const def = getBlock(block.type);

  if (!def) {
    // A block whose type is no longer registered. Showing it plainly beats
    // rendering an empty box: the author can see what it was and delete it,
    // and its content is not silently dropped on the next save.
    return (
      <div className="admin-list-item">
        <div className="admin-list-item-header">
          <span className="admin-list-item-label">Unknown block: {block.type}</span>
          <div className="admin-list-item-actions">
            <button
              type="button"
              className="admin-icon-button admin-icon-button-danger"
              onClick={onRemove}
              aria-label={`Remove unknown ${block.type} block`}
            >
              <HiOutlineTrash aria-hidden="true" />
            </button>
          </div>
        </div>
        <p className="admin-field-hint">
          This block type is not available in this version of the editor.
        </p>
      </div>
    );
  }

  const { meta, Editor, View } = def;

  return (
    <div className="admin-list-item block-row">
      <div className="admin-list-item-header">
        <span className="admin-list-item-label">{meta.label}</span>
        <div className="admin-list-item-actions">
          <button
            type="button"
            className="admin-icon-button block-toggle-preview"
            onClick={() => setShowPreview((v) => !v)}
            aria-pressed={showPreview}
            aria-label={`${showPreview ? 'Hide' : 'Show'} preview of this ${meta.label} block`}
          >
            {showPreview ? 'Hide' : 'Show'}
          </button>
          <button
            type="button"
            className="admin-icon-button"
            onClick={onDuplicate}
            aria-label={`Duplicate this ${meta.label} block`}
          >
            <HiOutlineDocumentDuplicate aria-hidden="true" />
          </button>
          <button
            type="button"
            className="admin-icon-button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            aria-label={`Move this ${meta.label} block up`}
          >
            <HiOutlineArrowUp aria-hidden="true" />
          </button>
          <button
            type="button"
            className="admin-icon-button"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            aria-label={`Move this ${meta.label} block down`}
          >
            <HiOutlineArrowDown aria-hidden="true" />
          </button>
          <button
            type="button"
            className="admin-icon-button admin-icon-button-danger"
            onClick={onRemove}
            aria-label={`Remove this ${meta.label} block`}
          >
            <HiOutlineTrash aria-hidden="true" />
          </button>
        </div>
      </div>

      <Editor
        data={block.data as never}
        settings={block.settings as never}
        onChange={({ data, settings }) =>
          onChange({
            ...block,
            data: data as Record<string, unknown>,
            settings: settings as Record<string, unknown>,
          })
        }
      />

      {showPreview && (
        <div className="block-preview">
          <p className="block-preview-label">Preview</p>
          <div className="blog-body">
            <View data={block.data as never} settings={block.settings as never} />
          </div>
        </div>
      )}
    </div>
  );
}
