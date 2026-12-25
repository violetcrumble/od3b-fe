import { useState } from 'react';
import Link from 'next/link';
import RecipeListingCard from '../../Cards/RecipeListingCard/RecipeListingCard';
import { kindGroups } from '../../../utils/barShelf';
import { kindLabel } from '../../../data/barShelf';
import styles from './BarRecipes.module.scss';

const RECIPE_PREVIEW = 6;

const madeWith =
  (kindKey) =>
  ({ recipe }) =>
    recipe.barNeeds.some((keys) => keys.includes(kindKey));

export default function BarRecipes({ matches, kinds, ownedKeys, headingRef }) {
  const [showAll, setShowAll] = useState(false);
  const [chosenKind, setChosenKind] = useState('all');

  const recipeKinds = kinds.filter((kind) => ownedKeys.includes(kind.key) && matches.some(madeWith(kind.key)));
  const recipeKind = recipeKinds.some((kind) => kind.key === chosenKind) ? chosenKind : 'all';
  const shown = recipeKind === 'all' ? matches : matches.filter(madeWith(recipeKind));

  return (
    <>
      <h2 id="recipes" ref={headingRef} className={styles.heading}>
        Recipes for your bar{matches.length > 0 && ` (${matches.length})`}
      </h2>
      {matches.length === 0 ? (
        <p>
          Add the bottles you have and the recipes you can make show up here. Or{' '}
          <Link href="/cocktail-recipes">browse all cocktail recipes</Link>.
        </p>
      ) : (
        <>
          <p>
            You have the spirits and liqueurs these call for. The ones that need the least else come first. Check off
            what you keep under Also on hand and it drops off these lists. Garnishes aren&apos;t counted, and a bitters
            My Bar doesn&apos;t track shows under Also needs.
          </p>
          {recipeKinds.length > 1 && (
            <label className={styles['recipe-filter']}>
              Made with
              <select value={recipeKind} onChange={(event) => setChosenKind(event.target.value)}>
                <option value="all">Anything on my shelf ({matches.length})</option>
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
          <div className="listings-3-col">
            {(showAll ? shown : shown.slice(0, RECIPE_PREVIEW)).map(({ recipe, needed }) => (
              <RecipeListingCard
                key={recipe.recipeUrlSlug}
                recipe={recipe}
                note={needed.length === 0 ? 'You have everything' : `Also needs: ${needed.join(', ')}`}
              />
            ))}
          </div>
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
