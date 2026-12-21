import React, { useEffect, useState } from 'react';
import type { DeployRun, GitHubClient } from '../lib/github';

/**
 * Shows whether the last save is live yet. Checks every 15 seconds while a deploy
 * is running, and once when the page opens.
 */
export const DeployStatus: React.FC<{ client: GitHubClient; lastSaveSha: string | null; intervalMs?: number }> = ({
  client,
  lastSaveSha,
  intervalMs = 15000,
}) => {
  const [run, setRun] = useState<DeployRun | null>(null);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const check = async () => {
      const latest = await client.latestDeploy();
      if (stopped) return;
      setRun(latest);
      const waitingForSave = lastSaveSha && (!latest || latest.headSha !== lastSaveSha);
      if (waitingForSave || (latest && latest.status !== 'completed')) {
        timer = setTimeout(() => void check(), intervalMs);
      }
    };
    void check();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [client, lastSaveSha, intervalMs]);

  let text = 'Website: chưa rõ trạng thái';
  let tone = 'bg-stone-100 text-stone-700';
  if (lastSaveSha && (!run || run.headSha !== lastSaveSha)) {
    text = 'Đang chờ cập nhật website…';
    tone = 'bg-amber-100 text-amber-900';
  } else if (run && run.status !== 'completed') {
    text = 'Đang cập nhật website…';
    tone = 'bg-amber-100 text-amber-900';
  } else if (run?.conclusion === 'success') {
    text = 'Website đã cập nhật';
    tone = 'bg-emerald-100 text-emerald-900';
  } else if (run) {
    text = 'Cập nhật website lỗi – xem chi tiết';
    tone = 'bg-red-100 text-red-800';
  }

  return run ? (
    <a href={run.htmlUrl} target="_blank" rel="noreferrer" className={`rounded-full px-3 py-1 text-xs font-medium ${tone}`} aria-live="polite">
      {text}
    </a>
  ) : (
    <span className={`rounded-full px-3 py-1 text-xs font-medium ${tone}`} aria-live="polite">
      {text}
    </span>
  );
};
