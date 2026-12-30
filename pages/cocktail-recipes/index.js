import Head from 'next/head';
import RecipeBrowser from '../../components/RecipeBrowser/RecipeBrowser';
import { GET_ALL_RECIPE_BAR_SUMMARIES, GET_ALL_RECIPE_SUMMARIES } from '../../graphql/queries.js';
import { strapiQueryCached } from '../../utils/strapiQuery';
import ContentWrapper from '../../components/ContentWrapper.js';
import SITE_URL from '../../utils/siteUrl';
import { hasPhoto, listedRecipes, newestRecipesFirst } from '../../utils/recipePhoto';
import { addSearchText } from '../../utils/recipeSearch';

export async function getStaticProps() {
  const [data, withIngredients] = await Promise.all([
    strapiQueryCached(GET_ALL_RECIPE_SUMMARIES),
    strapiQueryCached(GET_ALL_RECIPE_BAR_SUMMARIES),
  ]);

  return {
    props: {
      recipes: addSearchText(newestRecipesFirst(listedRecipes(data.recipes)), withIngredients.recipes),
      searchOnlyRecipes: addSearchText(
        data.recipes.filter((recipe) => !hasPhoto(recipe)),
        withIngredients.recipes,
      ),
    },
  };
}

export default function Recipes({ recipes, searchOnlyRecipes }) {
  return (
    <ContentWrapper>
      <Head>
        <title>Cocktail Underground - Cocktail Recipes</title>
        <meta
          name="description"
          content="Craft cocktail recipes tested and filmed at home, organized by spirit, with exact measurements and real technique for every drink."
        />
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

        <RecipeBrowser recipes={recipes} searchOnlyRecipes={searchOnlyRecipes} />
      </div>
    </ContentWrapper>
  );
}
