import Seo from '../../components/Seo/Seo';
import RecipeBrowser from '../../components/RecipeBrowser/RecipeBrowser';
import { GET_ALL_RECIPE_BAR_SUMMARIES, GET_ALL_RECIPE_SUMMARIES } from '../../graphql/queries.js';
import { strapiQueryCached } from '../../utils/strapiQuery';
import ContentWrapper from '../../components/ContentWrapper.js';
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
      <Seo
        title="Cocktail Underground - Cocktail Recipes"
        description="Craft cocktail recipes tested and filmed at home, organized by spirit, with exact measurements and real technique for every drink."
        path="/cocktail-recipes"
      />

      <div className="constrained-content">
        <h1 className="text-brand-purple">Cocktail Recipes</h1>

        <RecipeBrowser recipes={recipes} searchOnlyRecipes={searchOnlyRecipes} />
      </div>
    </ContentWrapper>
  );
}
