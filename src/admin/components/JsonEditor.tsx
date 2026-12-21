import React, { useRef, useState } from 'react';
import { ImageField } from './ImageField';
import {
  ENUM_OPTIONS,
  HIDDEN_FIELDS,
  WEEKDAY_NAMES,
  isImageField,
  isLongText,
  itemSummary,
  labelFor,
} from '../lib/labels';
import { blankLike } from '../lib/normalize';
import { ImagePreset, processImage, thumbnailPathFor, uploadPath } from '../lib/images';
import { useAdmin } from '../AdminContext';

type Json = any;

export interface EditorOptions {
  preset: ImagePreset;
  /** Fields filled in automatically for this file. */
  derived: string[];
  /** Which list of choices to offer for a `category` field. */
  categoryOptions?: Array<[string, string]>;
}

interface NodeProps {
  name: string;
  value: Json;
  /** Same place in the content shipped with the site: the model for new list items. */
  reference: Json;
  onChange: (next: Json) => void;
  options: EditorOptions;
}

const TextInput: React.FC<{ label: string; value: string; onChange: (v: string) => void }> = ({ label, value, onChange }) => {
  const id = useRef(`f-${Math.random().toString(36).slice(2)}`).current;
  return (
    <label className="adm-field" htmlFor={id}>
      <span className="adm-label">{label}</span>
      <input id={id} className="adm-input" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
};

const TextArea: React.FC<{ label: string; value: string; onChange: (v: string) => void }> = ({ label, value, onChange }) => (
  <label className="adm-field">
    <span className="adm-label">{label}</span>
    <textarea
      className="adm-input min-h-[96px]"
      rows={Math.min(10, Math.max(3, Math.ceil(value.length / 90)))}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </label>
);

const ListEditor: React.FC<NodeProps> = ({ name, value, reference, onChange, options }) => {
  const { addUpload } = useAdmin();
  const items: Json[] = value;
  const template = items[0] ?? (Array.isArray(reference) ? reference[0] : undefined) ?? '';
  const [open, setOpen] = useState<number | null>(null);
  const [busy, setBusy] = useState('');
  const bulkRef = useRef<HTMLInputElement>(null);
  const simple = typeof template !== 'object' || template === null;
  const hasImage = !simple && 'imageUrl' in template;

  const update = (i: number, v: Json) => onChange(items.map((x, j) => (j === i ? v : x)));
  const remove = (i: number) => {
    onChange(items.filter((_, j) => j !== i));
    setOpen(null);
  };
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
    setOpen(open === i ? j : open);
  };
  const add = () => {
    onChange([...items, blankLike(template)]);
    setOpen(items.length);
  };

  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    const added: Json[] = [];
    try {
      for (const [n, file] of Array.from(files).entries()) {
        setBusy(`Đang xử lý ảnh ${n + 1}/${files.length}…`);
        const { main, thumb } = await processImage(file, options.preset);
        const path = uploadPath(file.name);
        addUpload(path, main);
        if (thumb) addUpload(thumbnailPathFor(path), thumb);
        const item = blankLike(template);
        item.imageUrl = path;
        if ('thumbnailUrl' in item) item.thumbnailUrl = thumb ? thumbnailPathFor(path) : path;
        if ('title' in item) item.title = file.name.replace(/\.[^.]+$/, '');
        added.push(item);
      }
      setBusy('');
    } catch (e) {
      setBusy((e as Error).message);
    }
    if (added.length) onChange([...items, ...added]);
    if (bulkRef.current) bulkRef.current.value = '';
  };

  return (
    <fieldset className="adm-group">
      <legend className="adm-legend">
        {labelFor(name)} <span className="font-normal text-stone-500">({items.length})</span>
      </legend>
      <ol className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="rounded-md border border-stone-200 bg-white">
            <div className="flex items-center gap-2 px-3 py-2">
              {simple ? (
                <div className="flex-1">
                  {isLongText(name, String(item)) ? (
                    <TextArea label={`${labelFor(name)} ${i + 1}`} value={String(item)} onChange={(v) => update(i, v)} />
                  ) : (
                    <TextInput label={`${labelFor(name)} ${i + 1}`} value={String(item)} onChange={(v) => update(i, v)} />
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  className="flex-1 text-left text-sm font-medium text-stone-800"
                  aria-expanded={open === i}
                  onClick={() => setOpen(open === i ? null : i)}
                >
                  <span aria-hidden="true" className="mr-2 text-stone-400">{open === i ? '▾' : '▸'}</span>
                  {i + 1}. {itemSummary(item, i)}
                </button>
              )}
              <button type="button" className="adm-icon" aria-label={`Đưa mục ${i + 1} lên`} disabled={i === 0} onClick={() => move(i, -1)}>
                ↑
              </button>
              <button type="button" className="adm-icon" aria-label={`Đưa mục ${i + 1} xuống`} disabled={i === items.length - 1} onClick={() => move(i, 1)}>
                ↓
              </button>
              <button type="button" className="adm-icon text-red-700" aria-label={`Xóa mục ${i + 1}`} onClick={() => remove(i)}>
                ✕
              </button>
            </div>
            {!simple && open === i && (
              <div className="border-t border-stone-100 px-4 py-4">
                <ObjectEditor name={name} value={item} reference={template} onChange={(v) => update(i, v)} options={options} />
              </div>
            )}
          </li>
        ))}
      </ol>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" className="adm-btn" onClick={add}>
          + Thêm {labelFor(name).toLowerCase()}
        </button>
        {hasImage && (
          <>
            <button type="button" className="adm-btn" onClick={() => bulkRef.current?.click()}>
              + Thêm nhiều ảnh cùng lúc
            </button>
            <input
              ref={bulkRef}
              type="file"
              accept="image/*"
              multiple
              aria-label={`Thêm nhiều ảnh vào ${labelFor(name)}`}
              className="hidden"
              onChange={(e) => void addPhotos(e.target.files)}
            />
          </>
        )}
        {busy && <span className="text-xs text-stone-600">{busy}</span>}
      </div>
    </fieldset>
  );
};

const ObjectEditor: React.FC<NodeProps> = ({ value, reference, onChange, options }) => {
  const obj = value as Record<string, Json>;
  const ref = (reference && typeof reference === 'object' ? reference : {}) as Record<string, Json>;
  const set = (key: string, v: Json) => onChange({ ...obj, [key]: v });
  return (
    <div className="space-y-4">
      {Object.entries(obj).map(([key, v]) => {
        if (HIDDEN_FIELDS.has(key) || options.derived.includes(key)) return null;
        if (key === 'thumbnailUrl' && 'imageUrl' in obj) return null;
        return (
          <Node
            key={key}
            name={key}
            value={v}
            reference={ref[key]}
            options={options}
            onChange={(next: Json) => set(key, next)}
            onImage={(path, thumb) =>
              onChange({ ...obj, [key]: path, ...(key === 'imageUrl' && 'thumbnailUrl' in obj ? { thumbnailUrl: thumb ?? path } : {}) })
            }
          />
        );
      })}
    </div>
  );
};

const Node: React.FC<NodeProps & { onImage?: (path: string, thumb?: string) => void }> = (props) => {
  const { name, value, onChange, options, onImage } = props;
  const label = labelFor(name);

  if (Array.isArray(value)) {
    if (name === 'weekdays') {
      return (
        <div className="adm-field">
          <span className="adm-label">{label}</span>
          <div className="flex flex-wrap gap-3">
            {WEEKDAY_NAMES.map((day, d) => (
              <label key={day} className="flex items-center gap-1 text-sm">
                <input
                  type="checkbox"
                  checked={value.includes(d)}
                  onChange={(e) => onChange(e.target.checked ? [...value, d].sort() : value.filter((x: number) => x !== d))}
                />
                {day}
              </label>
            ))}
          </div>
        </div>
      );
    }
    if (name === 'sections') {
      return (
        <div className="adm-field">
          <span className="adm-label">{label}</span>
          <div className="flex flex-wrap gap-3">
            {ENUM_OPTIONS.section.map(([v, text]) => (
              <label key={v} className="flex items-center gap-1 text-sm">
                <input
                  type="checkbox"
                  checked={value.includes(v)}
                  onChange={(e) => onChange(e.target.checked ? [...value, v] : value.filter((x: string) => x !== v))}
                />
                {text}
              </label>
            ))}
          </div>
        </div>
      );
    }
    return <ListEditor {...props} />;
  }
  if (value && typeof value === 'object') {
    return (
      <fieldset className="adm-group">
        <legend className="adm-legend">{label}</legend>
        <ObjectEditor {...props} />
      </fieldset>
    );
  }
  if (typeof value === 'boolean') {
    return (
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
        {label}
      </label>
    );
  }
  if (typeof value === 'number') {
    return (
      <label className="adm-field">
        <span className="adm-label">{label}</span>
        <input
          type="number"
          className="adm-input max-w-[200px]"
          value={Number.isFinite(value) ? value : 0}
          onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
        />
      </label>
    );
  }
  const text = typeof value === 'string' ? value : '';
  const enumOptions = name === 'section' ? ENUM_OPTIONS.section : name === 'category' ? options.categoryOptions : undefined;
  if (enumOptions) {
    return (
      <label className="adm-field">
        <span className="adm-label">{label}</span>
        <select className="adm-input max-w-sm" value={text} onChange={(e) => onChange(e.target.value)}>
          {enumOptions.map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
      </label>
    );
  }
  if (isImageField(name)) {
    return <ImageField label={label} value={text} preset={options.preset} onChange={(path, thumb) => (onImage ? onImage(path, thumb) : onChange(path))} />;
  }
  return isLongText(name, text) ? (
    <TextArea label={label} value={text} onChange={onChange} />
  ) : (
    <TextInput label={label} value={text} onChange={onChange} />
  );
};

/** Form for any content file: fields, lists, photos. */
export const JsonEditor: React.FC<{ name: string; value: Json; reference: Json; onChange: (v: Json) => void; options: EditorOptions }> = ({
  name,
  value,
  reference,
  onChange,
  options,
}) =>
  Array.isArray(value) ? (
    <ListEditor name={name} value={value} reference={reference} onChange={onChange} options={options} />
  ) : (
    <ObjectEditor name="" value={value} reference={reference} onChange={onChange} options={options} />
  );
