import { useState, useSyncExternalStore } from 'react';
import Head from 'next/head';
import RecipeListingCard from '../../components/Cards/RecipeListingCard/RecipeListingCard';
import CategoryNavPills from '../../components/CategoryNavPills/CategoryNavPills';
import { GET_ALL_RECIPE_BAR_SUMMARIES, GET_ALL_RECIPE_SUMMARIES } from '../../graphql/queries.js';
import { strapiQueryCached } from '../../utils/strapiQuery';
import ContentWrapper from '../../components/ContentWrapper.js';
import SITE_URL from '../../utils/siteUrl';
import styles from '../../styles/pages/CocktailRecipes.module.scss';
import { listedRecipes, newestRecipesFirst } from '../../utils/recipePhoto';
import { addSearchText, searchRecipes } from '../../utils/recipeSearch';

export async function getStaticProps() {
  const [data, withIngredients] = await Promise.all([
    strapiQueryCached(GET_ALL_RECIPE_SUMMARIES),
    strapiQueryCached(GET_ALL_RECIPE_BAR_SUMMARIES),
  ]);

  return {
    props: {
      recipes: addSearchText(newestRecipesFirst(listedRecipes(data.recipes)), withIngredients.recipes),
    },
  };
}

const subscribeToNothing = () => () => {};
const readAskedSearch = () => new URLSearchParams(window.location.search).get('q') || '';

export default function Recipes({ recipes }) {
  const asked = useSyncExternalStore(subscribeToNothing, readAskedSearch, () => '');
  const [typed, setTyped] = useState(null);
  const searchTerm = typed ?? asked;

  const visibleRecipes = searchRecipes(recipes, searchTerm);

  return (
    <ContentWrapper>
      <Head>
        <title>Cocktail Underground - Cocktail Recipes</title>
        <meta
          name="description"
          content="Craft cocktail recipes tested and filmed at home, organized by spirit, with exact measurements and real technique for every drink."
        />
        <link rel="icon" href="/favicon.ico" />
        <link rel="canonical" href={`${SITE_URL}/cocktail-recipes`} />
        <meta property="og:title" content="Cocktail Underground - Cocktail Recipes" />
        <meta property="og:type" content="website" />
        <meta
          property="og:description"
          content="Craft cocktail recipes tested and filmed at home, organized by spirit, with exact measurements and real technique for every drink."
        />
      </Head>

      <div className="constrained-content">
        <h1 className="text-brand-purple">Cocktail Recipes</h1>

        <CategoryNavPills />

        <div className={styles['recipe-controls']}>
          <input
            type="search"
            placeholder="Search recipes..."
            value={searchTerm}
            onChange={(event) => setTyped(event.target.value)}
            aria-label="Search recipes"
          />
        </div>

        <h2 className="sr-only">Recipes</h2>

        {visibleRecipes.length === 0 && searchTerm && (
          <p role="status">
            No recipes match &ldquo;{searchTerm}&rdquo;. Search looks at drink names, spirits, and ingredients, so try a
            shorter word.
          </p>
        )}

        <div className={`listings-3-col ${styles['recipe-grid']}`}>
          {visibleRecipes.map((recipe, index) => (
            <RecipeListingCard key={recipe.recipeUrlSlug} recipe={recipe} priority={index === 0} />
          ))}
        </div>
      </div>
    </ContentWrapper>
  );
}
