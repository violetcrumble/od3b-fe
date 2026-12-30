import { normalizeSearch, searchRecipes } from './recipeSearch.js';

export const PAGE_SIZE = 48;
export function readBrowseState(search) {
  const params = new URLSearchParams(search || '');
  return { term: params.get('q') || '', sort: params.get('sort') === 'az' ? 'az' : 'new' };
}

export function browseQuery({ term, sort }) {
  const params = new URLSearchParams();
  if (term.trim()) params.set('q', term.trim());
  if (sort === 'az') params.set('sort', 'az');
  const query = params.toString();
  return query ? `?${query}` : '';
}

const byName = (a, b) => normalizeSearch(a.title).localeCompare(normalizeSearch(b.title));

export function browseRecipes(recipes, searchOnlyRecipes, { term, sort }) {
  const searching = normalizeSearch(term) !== '';
  const pool = searching ? [...recipes, ...(searchOnlyRecipes || [])] : recipes;
  const found = searchRecipes(pool, term);
  return sort === 'az' ? [...found].sort(byName) : found;
}
