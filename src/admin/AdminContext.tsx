import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { GitHubClient } from './lib/github';
import type { ProcessedImage } from './lib/images';
import { assetUrl } from '../data/media';

/** Photos chosen in this session that are not saved yet, by their future path. */
export type PendingUploads = Map<string, ProcessedImage>;

interface AdminContextValue {
  client: GitHubClient;
  pending: PendingUploads;
  addUpload: (path: string, image: ProcessedImage) => void;
  /** Removes and returns the pending photos used in `paths`. */
  takeUploads: (paths: string[]) => Array<[string, ProcessedImage]>;
  previewUrl: (path: string) => string;
  /** Called after each save so the deploy status can follow it. */
  onSaved: (commitSha: string) => void;
}

const Ctx = createContext<AdminContextValue | null>(null);

export const AdminProvider: React.FC<{
  client: GitHubClient;
  onSaved: (sha: string) => void;
  children: React.ReactNode;
}> = ({ client, onSaved, children }) => {
  const pendingRef = useRef<PendingUploads>(new Map());
  const [, setVersion] = useState(0);

  const addUpload = useCallback((path: string, image: ProcessedImage) => {
    pendingRef.current.set(path, image);
    setVersion((v) => v + 1);
  }, []);

  const takeUploads = useCallback((paths: string[]) => {
    const taken: Array<[string, ProcessedImage]> = [];
    for (const p of new Set(paths)) {
      const img = pendingRef.current.get(p);
      if (img) taken.push([p, img]);
    }
    return taken;
  }, []);

  const previewUrl = useCallback(
    (path: string) => pendingRef.current.get(path)?.dataUrl ?? (path.startsWith('media/') ? assetUrl(path) : path),
    []
  );

  const value = useMemo(
    () => ({ client, pending: pendingRef.current, addUpload, takeUploads, previewUrl, onSaved }),
    [client, addUpload, takeUploads, previewUrl, onSaved]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export function useAdmin(): AdminContextValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider');
  return ctx;
}
