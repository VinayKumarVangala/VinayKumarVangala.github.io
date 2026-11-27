import type { CollectionSpec } from '@/content/schema';

export type Item = Record<string, unknown>;

/** Trims strings, drops blank list lines, and removes empty optional fields so the JSON stays tidy. */
export const cleanItem = (spec: CollectionSpec, item: Item): Item => {
  const clean: Item = {};
  for (const field of spec.fields) {
    const value = item[field.key];
    if (field.kind === 'list') {
      const lines = Array.isArray(value) ? value.map((v) => String(v).trim()).filter(Boolean) : [];
      if (lines.length || field.required) clean[field.key] = lines;
    } else if (field.kind === 'checkbox') {
      if (value === true) clean[field.key] = true;
    } else {
      const text = typeof value === 'string' ? value.trim() : '';
      if (text || field.required) clean[field.key] = text;
    }
  }
  return clean;
};

export const emptyItem = (spec: CollectionSpec): Item =>
  Object.fromEntries(spec.fields.map((f) => [f.key, f.kind === 'list' ? [] : f.kind === 'checkbox' ? false : f.kind === 'select' ? (f.options?.[0] ?? '') : '']));

export const idKeyOf = (spec: CollectionSpec) => (spec.fields.some((f) => f.key === 'slug') ? 'slug' : 'id');

export const moveItem = <T>(items: T[], from: number, to: number) => {
  if (to < 0 || to >= items.length) return items;
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
};
