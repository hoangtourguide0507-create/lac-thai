import { existsSync, readFileSync } from 'node:fs';
import { CONTENT_FILES, validateContent } from '../content-schemas';

/**
 * Checks the live content files (the ones /admin edits) on every deploy.
 * Other tests use the frozen copy in src/test-fixtures/content.
 */
const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));

const mediaPaths = (value: unknown): string[] => {
  if (typeof value === 'string') return value.startsWith('media/') ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(mediaPaths);
  if (value && typeof value === 'object') return Object.values(value).flatMap(mediaPaths);
  return [];
};

describe('Live site content (src/content)', () => {
  it.each(CONTENT_FILES.map((spec) => [spec.label, spec] as const))('%s follows its rules', (_label, spec) => {
    const value = read(spec.path);
    const reference = read(spec.path.replace('src/content/', 'src/test-fixtures/content/'));
    expect(validateContent(spec, value, reference)).toEqual([]);
  });

  it('every photo it uses exists in public/', () => {
    const missing = CONTENT_FILES.flatMap((spec) => mediaPaths(read(spec.path))).filter(
      (p) => !existsSync(`public/${decodeURIComponent(p)}`)
    );
    expect(missing).toEqual([]);
  });
});
