import { useState } from 'react';
import Link from 'next/link';
import BarRecipeCard from './BarRecipeCard';
import { kindGroups } from '../../../utils/barShelf';
import { kindLabel } from '../../../data/barShelf';
import styles from './BarRecipes.module.scss';

const RECIPE_PREVIEW = 8;

const madeWith =
  (kindKey) =>
  ({ recipe }) =>
    recipe.barNeeds.some((keys) => keys.includes(kindKey));

export default function BarRecipes({ matches, kinds, ownedKeys, headingRef, shared }) {
  const [showAll, setShowAll] = useState(false);
  const [chosenKind, setChosenKind] = useState('all');
  const [readyOnly, setReadyOnly] = useState(false);

  const recipeKinds = kinds.filter((kind) => ownedKeys.includes(kind.key) && matches.some(madeWith(kind.key)));
  const recipeKind = recipeKinds.some((kind) => kind.key === chosenKind) ? chosenKind : 'all';
  const ofKind = recipeKind === 'all' ? matches : matches.filter(madeWith(recipeKind));
  const ready = ofKind.filter(({ needed }) => needed.length === 0);
  const splits = ready.length > 0 && ready.length < ofKind.length;
  const shown = readyOnly && splits ? ready : ofKind;

  return (
    <>
      <h2 id="recipes" ref={headingRef} tabIndex={-1} className={styles.heading}>
        {shared ? 'Recipes from this bar' : 'Recipes for your bar'}
        {matches.length > 0 && ` (${matches.length})`}
      </h2>
      {matches.length === 0 && shared && (
        <p>
          Nothing on the site matches these bottles yet.{' '}
          <Link href="/cocktail-recipes">Browse all cocktail recipes</Link>.
        </p>
      )}
      {matches.length === 0 && !shared && (
        <p>
          Add the bottles you have and the recipes you can make show up here. Or{' '}
          <Link href="/cocktail-recipes">browse all cocktail recipes</Link>.
        </p>
      )}
      {matches.length > 0 && (
        <>
          {shared ? (
            <p>
              This bar has the spirits and liqueurs these call for. The ones that need the least else come first.
              Garnishes aren&apos;t counted.
            </p>
          ) : (
            <p>
              You have the spirits and liqueurs these call for. The ones that need the least else come first. Check off
              what you keep under Also on hand and it drops off these lists. Garnishes aren&apos;t counted, and a
              bitters My Bar doesn&apos;t track shows under Also needs.
            </p>
          )}
          {recipeKinds.length > 1 && (
            <label className={styles['recipe-filter']}>
              Made with
              <select value={recipeKind} onChange={(event) => setChosenKind(event.target.value)}>
                <option value="all">
                  {shared ? 'Anything on this shelf' : 'Anything on my shelf'} ({matches.length})
                </option>
                {kindGroups(recipeKinds).map((group) => (
                  <optgroup key={group.title} label={group.title}>
                    {group.kinds.map((kind) => (
                      <option key={kind.key} value={kind.key}>
                        {kindLabel(kind)} ({matches.filter(madeWith(kind.key)).length})
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
          )}
          {splits && (
            <div className={styles.ready} role="group" aria-label="Which recipes to show">
              <button
                type="button"
                className="button-toggle"
                aria-pressed={!readyOnly}
                onClick={() => setReadyOnly(false)}
              >
                All ({ofKind.length})
              </button>
              <button
                type="button"
                className="button-toggle"
                aria-pressed={readyOnly}
                onClick={() => setReadyOnly(true)}
              >
                Ready now ({ready.length})
              </button>
            </div>
          )}
          <ul className={styles.cards}>
            {(showAll ? shown : shown.slice(0, RECIPE_PREVIEW)).map(({ recipe, needed }) => (
              <BarRecipeCard
                key={recipe.recipeUrlSlug}
                recipe={recipe}
                ready={needed.length === 0}
                note={
                  needed.length === 0
                    ? shared
                      ? 'Everything is here'
                      : 'You have everything'
                    : `Also needs: ${needed.join(', ')}`
                }
              />
            ))}
          </ul>
          {!showAll && shown.length > RECIPE_PREVIEW && (
            <p className={styles['more-recipes']}>
              <button type="button" onClick={() => setShowAll(true)}>
                Show all {shown.length} recipes
              </button>
            </p>
          )}
        </>
      )}
    </>
  );
}
