import { otherRepositories } from './projectModel';

const formatUpdated = (iso: string) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

/** Other repositories I own (never forks or other people's projects). Hidden until the sync finds some. */
export const MoreRepositories = () => {
  if (!otherRepositories.length) return null;
  return (
    <section aria-labelledby="more-repos-title" className="px-5 pb-6">
      <h3 id="more-repos-title" className="meta-label mb-2">
        More repositories
      </h3>
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-border font-mono text-[11px] uppercase tracking-[0.06em] text-muted-text">
            <th scope="col" className="py-2 pr-4 font-normal">Name</th>
            <th scope="col" className="py-2 pr-4 font-normal">Language</th>
            <th scope="col" className="py-2 font-normal">Updated</th>
          </tr>
        </thead>
        <tbody>
          {otherRepositories.map((repo) => (
            <tr key={repo.id} className="border-b border-border/60">
              <td className="py-2 pr-4">
                <a href={repo.repoUrl} target="_blank" rel="noopener noreferrer" className="text-primary-text hover:text-accent">
                  {repo.id}
                </a>
              </td>
              <td className="py-2 pr-4 text-secondary-text">{repo.language ?? ''}</td>
              <td className="py-2 font-mono text-xs tabular-nums text-muted-text">{formatUpdated(repo.updatedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
};
