import React from 'react';
import { ContentFileSpec } from '../../content/content-schemas';
import { useContentFile } from '../useContentFile';
import { JsonEditor } from './JsonEditor';
import { SaveBar } from './SaveBar';
import { DERIVED_FIELDS } from '../lib/normalize';
import { IMAGE_PRESETS } from '../lib/images';
import { ENUM_OPTIONS } from '../lib/labels';
import { REFERENCE_CONTENT } from '../referenceContent';

/** Editor page for one content file (everything except the journal). */
export const ContentEditor: React.FC<{ spec: ContentFileSpec }> = ({ spec }) => {
  const file = useContentFile(spec);

  if (file.state === 'loading') return <p className="text-stone-600">Đang tải nội dung…</p>;
  if (file.state === 'error') {
    return (
      <div role="alert" className="rounded-md bg-red-50 p-4 text-red-800">
        <p>{file.error}</p>
        <button type="button" className="adm-btn mt-3" onClick={() => void file.reload()}>
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-stone-900">{spec.label}</h1>
        <p className="mt-1 text-sm text-stone-600">{spec.description}</p>
      </header>
      <JsonEditor
        name={spec.key}
        value={file.value}
        reference={REFERENCE_CONTENT[spec.key]}
        onChange={file.setValue}
        options={{
          preset: spec.key === 'branch-menus' ? IMAGE_PRESETS.menu : IMAGE_PRESETS.photo,
          derived: DERIVED_FIELDS[spec.key] ?? [],
          categoryOptions: spec.key === 'featured-menu' ? ENUM_OPTIONS.featuredCategory : ENUM_OPTIONS.galleryCategory,
        }}
      />
      <SaveBar
        dirty={file.dirty}
        saving={file.saving}
        error={file.error}
        issues={file.issues}
        savedAt={file.savedAt}
        onSave={() => void file.save(`Cập nhật ${spec.label.toLowerCase()}`)}
        onDiscard={() => void file.reload()}
      />
    </div>
  );
};
