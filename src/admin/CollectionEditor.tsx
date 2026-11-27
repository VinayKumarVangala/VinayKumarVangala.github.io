import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { validateCollection, validateItem, type CollectionSpec, type Field, type Org } from '@/content/schema';
import { Button } from '@/components/shared/Button';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Checkbox, Select } from '@/components/controls';
import { cn } from '@/lib/utils';
import type { GitHubClient } from './github';
import { describeError, useRepoJson } from './useRepoFile';
import { cleanItem, emptyItem, idKeyOf, moveItem, type Item } from './collection';
import { ErrorList, LinesField, Loading, Panel, SaveNotice, TextArea, TextField, type SaveStatus } from './ui';

interface FieldInputProps {
  field: Field;
  value: unknown;
  orgs: Org[];
  onChange: (value: unknown) => void;
}

const FieldInput = ({ field, value, orgs, onChange }: FieldInputProps) => {
  const text = typeof value === 'string' ? value : '';
  switch (field.kind) {
    case 'textarea':
      return <TextArea label={field.label} value={text} onChange={onChange} help={field.help} required={field.required} />;
    case 'list':
      return <LinesField label={field.label} value={Array.isArray(value) ? value.map(String) : []} onChange={onChange} help={field.help} required={field.required} />;
    case 'checkbox':
      return <Checkbox label={field.label} checked={value === true} onChange={onChange} />;
    case 'select':
      return <Select label={field.label} value={text} onChange={onChange} options={(field.options ?? []).map((o) => ({ value: o, label: o }))} />;
    case 'org':
      return (
        <Select
          label={field.label}
          value={text}
          onChange={onChange}
          options={[{ value: '', label: 'Choose an organisation' }, ...orgs.map((o) => ({ value: o.slug, label: `${o.name} (${o.slug})` }))]}
        />
      );
    default:
      return (
        <TextField
          label={field.label}
          value={text}
          onChange={onChange}
          help={field.help}
          required={field.required}
          type={field.kind === 'url' ? 'url' : 'text'}
          mono={field.kind === 'month' || field.key === 'id' || field.key === 'slug'}
        />
      );
  }
};

interface CollectionEditorProps {
  client: GitHubClient;
  spec: CollectionSpec;
  /** Extra controls for the selected item, such as the logo upload for organisations. */
  renderExtra?: (item: Item) => React.ReactNode;
}

export const CollectionEditor = ({ client, spec, renderExtra }: CollectionEditorProps) => {
  const file = useRepoJson<Item[]>(client, `src/content/${spec.file}`);
  const usesOrgs = spec.fields.some((f) => f.kind === 'org') || spec.file === 'orgs.json';
  const orgFile = useRepoJson<Org[]>(client, 'src/content/orgs.json');
  const [items, setItems] = useState<Item[] | null>(null);
  const [selected, setSelected] = useState(0);
  const [status, setStatus] = useState<SaveStatus>({ kind: 'idle' });
  const [confirmDelete, setConfirmDelete] = useState(false);

  const loaded = file.state.status === 'ready' ? file.state.data : null;
  useEffect(() => {
    if (loaded) setItems(loaded);
  }, [loaded]);

  const orgs = useMemo(() => {
    if (spec.file === 'orgs.json') return (items ?? []) as unknown as Org[];
    return orgFile.state.status === 'ready' ? orgFile.state.data : [];
  }, [spec.file, items, orgFile.state]);

  const cleaned = useMemo(() => (items ?? []).map((item) => cleanItem(spec, item)), [items, spec]);
  const errors = useMemo(() => validateCollection(spec, cleaned, orgs.map((o) => o.slug)), [spec, cleaned, orgs]);
  const dirty = useMemo(() => loaded !== null && JSON.stringify(cleaned) !== JSON.stringify(loaded.map((i) => cleanItem(spec, i))), [cleaned, loaded, spec]);

  if (file.state.status === 'loading' || (usesOrgs && orgFile.state.status === 'loading') || !items) {
    return file.state.status === 'error' ? <ErrorList errors={[file.state.message]} /> : <Loading />;
  }

  const current = items[selected];
  const idKey = idKeyOf(spec);
  const update = (key: string, value: unknown) => setItems(items.map((item, i) => (i === selected ? { ...item, [key]: value } : item)));
  const move = (to: number) => {
    setItems(moveItem(items, selected, to));
    setSelected(to);
  };
  const add = () => {
    setItems([...items, emptyItem(spec)]);
    setSelected(items.length);
    setStatus({ kind: 'idle' });
  };
  const remove = () => {
    setItems(items.filter((_, i) => i !== selected));
    setSelected(Math.max(0, selected - 1));
    setConfirmDelete(false);
  };
  const save = async () => {
    setStatus({ kind: 'saving' });
    try {
      const commitUrl = await file.save(cleaned, `content(${spec.file.replace('.json', '')}): update from admin`);
      setItems(cleaned);
      setStatus({ kind: 'saved', commitUrl });
    } catch (error) {
      setStatus({ kind: 'error', message: describeError(error) });
    }
  };

  const titleOf = (item: Item, index: number) => String(item[spec.titleKey] || '').trim() || `Untitled ${index + 1}`;
  const currentErrors = current ? validateItem(spec, cleanItem(spec, current), orgs.map((o) => o.slug)) : [];

  return (
    <Panel
      title={spec.label}
      actions={
        <>
          {dirty && <span className="font-mono text-[11px] text-warning">Unsaved changes</span>}
          <Button size="sm" variant="ghost" onClick={() => setItems(loaded)} disabled={!dirty}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Discard
          </Button>
          <Button size="sm" variant="primary" onClick={save} disabled={!dirty || errors.length > 0 || status.kind === 'saving'}>
            <Save className="h-4 w-4" aria-hidden="true" /> Save to GitHub
          </Button>
        </>
      }
    >
      <div className="mb-4">
        <SaveNotice status={status} actionsUrl={client.actionsUrl} />
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(220px,300px)_1fr]">
        <div className="flex flex-col gap-2">
          <ol className="flex max-h-[60vh] flex-col overflow-auto rounded-md border border-border" aria-label={`${spec.label} entries`}>
            {items.map((item, index) => {
              const hasErrors = validateItem(spec, cleanItem(spec, item), orgs.map((o) => o.slug)).length > 0;
              return (
                <li key={`${String(item[idKey])}-${index}`} className="border-b border-border last:border-b-0">
                  <button
                    type="button"
                    onClick={() => setSelected(index)}
                    aria-current={index === selected}
                    className={cn('flex w-full flex-col items-start gap-0.5 px-3 py-2 text-left hover:bg-surface-raised', index === selected && 'bg-accent/15')}
                  >
                    <span className={cn('text-sm text-primary-text', hasErrors && 'text-error')}>{titleOf(item, index)}</span>
                    {spec.subtitleKey && <span className="line-clamp-1 text-xs text-muted-text">{String(item[spec.subtitleKey] ?? '')}</span>}
                  </button>
                </li>
              );
            })}
          </ol>
          <Button size="sm" onClick={add}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Add entry
          </Button>
        </div>

        {current ? (
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="ghost" onClick={() => move(selected - 1)} disabled={selected === 0} aria-label="Move up">
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => move(selected + 1)} disabled={selected === items.length - 1} aria-label="Move down">
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </Button>
              <span className="font-mono text-[11px] text-muted-text">
                {selected + 1} of {items.length}. Order here is the order on the site.
              </span>
              <Button size="sm" variant="danger" className="ml-auto" onClick={() => setConfirmDelete(true)}>
                <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete
              </Button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {spec.fields.map((field) => (
                <div key={field.key} className={cn((field.kind === 'list' || field.kind === 'textarea') && 'md:col-span-2')}>
                  <FieldInput field={field} value={current[field.key]} orgs={orgs} onChange={(value) => update(field.key, value)} />
                </div>
              ))}
            </div>
            {renderExtra?.(current)}
            <ErrorList errors={currentErrors} />
          </div>
        ) : (
          <p className="text-sm text-secondary-text">No entries. Add one to start.</p>
        )}
      </div>
      {errors.length > 0 && currentErrors.length === 0 && (
        <p className="mt-4 text-sm text-error">Other entries have problems (shown in red in the list).</p>
      )}
      <ConfirmDialog
        open={confirmDelete}
        title={`Delete "${current ? titleOf(current, selected) : ''}"?`}
        body="It is removed from the list here. Nothing changes on GitHub until you choose Save to GitHub."
        confirmLabel="Delete"
        danger
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      />
    </Panel>
  );
};
