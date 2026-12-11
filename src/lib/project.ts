export const projectGroups = [
  { category: 'Independent product', label: 'Independent products' },
  { category: 'Platform work', label: 'Platform work' },
  { category: 'Open source', label: 'Open source' },
] as const;

export type ProjectCategory = (typeof projectGroups)[number]['category'];

/** Stable CSS key for a project category. Labels may contain spaces. */
export function projectCategoryKey(category: string): 'independent' | 'open-source' | 'platform' {
  if (category === 'Open source') return 'open-source';
  if (category === 'Platform work') return 'platform';
  return 'independent';
}
