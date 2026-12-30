import { useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/router';
import RecipeListingCard from '../Cards/RecipeListingCard/RecipeListingCard';
import { PAGE_SIZE, browseQuery, browseRecipes, readBrowseState } from '../../utils/recipeBrowse';
import RECIPE_CATEGORIES, { recipeCategoryPath } from '../../utils/recipeCategories';
import styles from './RecipeBrowser.module.scss';

const subscribeToNothing = () => () => {};
const readSearch = () => window.location.search;

export default function RecipeBrowser({ recipes, searchOnlyRecipes, category = '' }) {
  const router = useRouter();
  const search = useSyncExternalStore(subscribeToNothing, readSearch, () => '');
  const [changes, setChanges] = useState({});
  const [more, setMore] = useState({ key: '', pages: 1 });
  const state = { ...readBrowseState(search), ...changes };
  const key = browseQuery(state);
  const pages = more.key === key ? more.pages : 1;

  const change = (patch) => {
    const next = { ...state, ...patch };
    setChanges(next);
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${browseQuery(next)}`);
  };

  const found = browseRecipes(recipes, searchOnlyRecipes, state);
  const shown = found.slice(0, pages * PAGE_SIZE);
  const left = found.length - shown.length;
  const narrowed = state.term.trim() !== '';

  return (
    <>
      <div className={styles.controls}>
        <input
          type="search"
          placeholder="Search recipes..."
          value={state.term}
          onChange={(event) => change({ term: event.target.value })}
          aria-label="Search recipes"
        />
        <label className={styles.sort}>
          <span>Spirit</span>
          <select
            value={category}
            onChange={(event) =>
              router.push(`${recipeCategoryPath(event.target.value)}${browseQuery({ ...state, term: '' })}`)
            }
          >
            {RECIPE_CATEGORIES.map((entry) => (
              <option key={entry.slug} value={entry.slug}>
                {entry.name}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.sort}>
          <span>Sort</span>
          <select value={state.sort} onChange={(event) => change({ sort: event.target.value })}>
            <option value="new">Newest first</option>
            <option value="az">A to Z</option>
          </select>
        </label>
      </div>

      <h2 className="sr-only">Recipes</h2>

      <p className={styles.count} role="status">
        {found.length === 0
          ? 'No recipes match. Search looks at drink names, spirits, and ingredients, so try a shorter word.'
          : narrowed
            ? `${found.length} ${found.length === 1 ? 'recipe' : 'recipes'}`
            : `${found.length} recipes`}
      </p>

      <div className={`listings-3-col ${styles.grid}`}>
        {shown.map((recipe, index) => (
          <RecipeListingCard
            key={recipe.recipeUrlSlug}
            recipe={recipe}
            priority={index === 0}
            sizes="(max-width: 599px) 40vw, (max-width: 899px) 39vw, (max-width: 1599px) 24vw, 378px"
          />
        ))}
      </div>

      {left > 0 && (
        <p className={styles.more}>
          <button type="button" className="button-primary" onClick={() => setMore({ key, pages: pages + 1 })}>
            Show {Math.min(left, PAGE_SIZE)} more
          </button>
          <span>
            Showing {shown.length} of {found.length}
          </span>
        </p>
      )}
    </>
  );
}
