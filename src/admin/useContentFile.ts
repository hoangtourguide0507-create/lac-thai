import { useCallback, useEffect, useState } from 'react';
import { useAdmin } from './AdminContext';
import { ContentFileSpec, validateContent } from '../content/content-schemas';
import { normalizeContent } from './lib/normalize';
import { thumbnailPathFor } from './lib/images';
import { REFERENCE_CONTENT } from './referenceContent';
import type { FileChange } from './lib/github';

type Json = any;

export const mediaPathsIn = (value: unknown): string[] => {
  if (typeof value === 'string') return value.startsWith('media/') ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(mediaPathsIn);
  if (value && typeof value === 'object') return Object.values(value).flatMap(mediaPathsIn);
  return [];
};

export type LoadState = 'loading' | 'ready' | 'error';

/**
 * Loads one content file from GitHub (always the latest saved version) and saves
 * it back as one commit together with the new photos it uses.
 */
export function useContentFile(spec: ContentFileSpec) {
  const { client, takeUploads, onSaved } = useAdmin();
  const [state, setState] = useState<LoadState>('loading');
  const [value, setValueRaw] = useState<Json>(null);
  const [sha, setSha] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [issues, setIssues] = useState<string[]>([]);
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  const load = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      const file = await client.readFile(spec.path);
      setValueRaw(JSON.parse(file.text));
      setSha(file.sha);
      setDirty(false);
      setIssues([]);
      setState('ready');
    } catch (e) {
      setError((e as Error).message);
      setState('error');
    }
  }, [client, spec.path]);

  useEffect(() => {
    void load();
  }, [load]);

  const setValue = useCallback((next: Json) => {
    setValueRaw(next);
    setDirty(true);
    setSavedAt(null);
  }, []);

  /** Returns true when saved. `override` saves that value instead of the current one. */
  const save = useCallback(
    async (message: string, override?: Json): Promise<boolean> => {
      const normalized = normalizeContent(spec.key, override ?? value);
      const found = validateContent(spec, normalized, REFERENCE_CONTENT[spec.key]);
      setIssues(found);
      if (found.length > 0) return false;

      setSaving(true);
      setError('');
      try {
        const used = mediaPathsIn(normalized);
        const uploads = takeUploads([...used, ...used.map(thumbnailPathFor)]);
        const changes: FileChange[] = [
          { path: spec.path, content: `${JSON.stringify(normalized, null, 2)}\n` },
          ...uploads.map(([path, img]) => ({ path: `public/${decodeURIComponent(path)}`, content: img.base64, encoding: 'base64' as const })),
        ];
        const commitSha = await client.commit(`${message}\n\nĐã lưu từ trang quản trị /admin`, changes, { [spec.path]: sha });
        const fresh = await client.readFile(spec.path);
        setValueRaw(JSON.parse(fresh.text));
        setSha(fresh.sha);
        setDirty(false);
        setSavedAt(new Date());
        onSaved(commitSha);
        return true;
      } catch (e) {
        setError((e as Error).message);
        return false;
      } finally {
        setSaving(false);
      }
    },
    [client, onSaved, sha, spec, takeUploads, value]
  );

  return { state, value, setValue, dirty, saving, error, issues, savedAt, save, reload: load };
}
