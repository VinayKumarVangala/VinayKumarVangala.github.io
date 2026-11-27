import { useCallback, useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import { fileToBase64, type DirEntry, type GitHubClient } from './github';
import { describeError } from './useRepoFile';
import { SaveNotice, type SaveStatus } from './ui';

const LOGO_DIR = 'public/media/orgs';
const ACCEPTED = ['png', 'jpg', 'jpeg', 'webp', 'svg'];
const MAX_BYTES = 512 * 1024;

const stem = (name: string) => name.replace(/\.[^.]+$/, '');

/** Shows the organisation's current logo and replaces it with an uploaded file in one or two commits. */
export const OrgLogoUpload = ({ client, slug }: { client: GitHubClient; slug: string }) => {
  const [files, setFiles] = useState<DirEntry[] | null>(null);
  const [status, setStatus] = useState<SaveStatus>({ kind: 'idle' });

  const refresh = useCallback(async () => {
    try {
      setFiles(await client.listDir(LOGO_DIR));
    } catch (error) {
      setStatus({ kind: 'error', message: describeError(error) });
    }
  }, [client]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const existing = (files ?? []).filter((f) => f.type === 'file' && stem(f.name) === slug);

  const upload = async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!ACCEPTED.includes(ext)) return setStatus({ kind: 'error', message: `Use one of: ${ACCEPTED.join(', ')}` });
    if (file.size > MAX_BYTES) return setStatus({ kind: 'error', message: 'Keep logos under 512 KB; a 256 px square is enough.' });
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return setStatus({ kind: 'error', message: 'Set a valid slug and save the organisation first.' });
    setStatus({ kind: 'saving' });
    try {
      const target = `${slug}.${ext === 'jpeg' ? 'jpg' : ext}`;
      const same = existing.find((f) => f.name === target);
      const { commitUrl } = await client.putFile(`${LOGO_DIR}/${target}`, { base64: await fileToBase64(file) }, `content(orgs): logo for ${slug}`, same?.sha);
      // The build prefers svg > webp > png > jpg, so an older file in another format would win; remove it.
      for (const old of existing.filter((f) => f.name !== target)) await client.deleteFile(old.path, old.sha, `content(orgs): remove old logo ${old.name}`);
      setStatus({ kind: 'saved', commitUrl });
      await refresh();
    } catch (error) {
      setStatus({ kind: 'error', message: describeError(error) });
    }
  };

  const preview = existing[0]?.download_url;

  return (
    <div className="flex flex-col gap-3 rounded-md border border-border p-4">
      <p className="text-[13px] font-medium text-primary-text">Logo</p>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-md bg-[var(--logo-tile)] p-1.5">
          {preview ? <img src={preview} alt="" className="h-full w-full object-contain" /> : <span className="font-mono text-[11px] text-black/60">none</span>}
        </div>
        <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border px-3 text-[13px] font-medium text-primary-text hover:bg-surface-raised focus-within:outline focus-within:outline-2 focus-within:outline-accent">
          <Upload className="h-4 w-4" aria-hidden="true" />
          {preview ? 'Replace logo' : 'Upload logo'}
          <input
            type="file"
            accept={ACCEPTED.map((e) => `.${e}`).join(',')}
            className="sr-only"
            onChange={(e) => {
              const picked = e.target.files?.[0];
              e.target.value = '';
              if (picked) void upload(picked);
            }}
          />
        </label>
        <p className="font-mono text-[11px] text-muted-text">Square PNG, SVG or WebP, under 512 KB. Commits immediately.</p>
      </div>
      <SaveNotice status={status} actionsUrl={client.actionsUrl} />
    </div>
  );
};
