import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import ContentWrapper from '../../../components/ContentWrapper';
import RecipeListingCard from '../../../components/Cards/RecipeListingCard/RecipeListingCard';
import CategoryNavPills from '../../../components/CategoryNavPills/CategoryNavPills';
import filterRecipesByCategory from '../../../utils/filterRecipesByCategory.js';
import { GET_ALL_RECIPE_BAR_SUMMARIES, GET_ALL_RECIPE_SUMMARIES } from '../../../graphql/queries.js';
import { addSearchText, searchRecipes } from '../../../utils/recipeSearch';
import { strapiQueryCached } from '../../../utils/strapiQuery';
import SITE_URL from '../../../utils/siteUrl';
import styles from '../../../styles/pages/CocktailRecipes.module.scss';
import Breadcrumb from '../../../components/Breadcrumb/Breadcrumb';
import { listedRecipes, newestRecipesFirst } from '../../../utils/recipePhoto';

const CATEGORY_CONTENT = {
  tequila: {
    title: 'Tequila Cocktail Recipes',
    h1: 'Tequila Cocktail Recipes',
    metaDescription:
      'Real tequila cocktail recipes tested and filmed at home: margaritas, Palomas, and more, with exact measurements.',
    intro:
      "Most home bars have a bottle of tequila, and it can do a lot more than a margarita. These are the tequila cocktails we've made on camera, exact measurements included, from classic margaritas and Palomas to Ranch Water and a Tequila Old Fashioned.",
  },
  vodka: {
    title: 'Vodka Cocktail Recipes',
    h1: 'Vodka Cocktail Recipes',
    metaDescription:
      'Real vodka cocktail recipes tested and filmed at home, from the Cosmopolitan and Espresso Martini to Lemon Drops, with exact measurements.',
    intro:
      "Vodka doesn't bring much flavor of its own, which is why it works in everything from a Cosmopolitan to an Espresso Martini. These are the vodka cocktails we've built and filmed, exact measurements included, with a lot of Lemon Drops and a few made with Fruity Pebbles.",
  },
  rum: {
    title: 'Rum Cocktail Recipes',
    h1: 'Rum Cocktail Recipes',
    metaDescription:
      'Real rum cocktail recipes tested and filmed at home, from the Mai Tai and Painkiller to the Daiquiri and Mojito.',
    intro:
      "Rum is the spirit behind most tiki drinks, and it's also what goes in a Daiquiri and a Mojito. These are the rum cocktails we've tested and filmed, exact recipes included, from the Mai Tai, Painkiller and Jungle Bird to a few of our own.",
  },
  whiskey: {
    title: 'Whiskey (Whisky) Cocktail Recipes',
    h1: 'Whiskey Cocktail Recipes',
    metaDescription:
      'Real whiskey and whisky cocktail recipes tested and filmed at home, from the Old Fashioned on up.',
    intro: (
      <>
        Whiskey, or whisky depending on who&apos;s pouring, covers a lot: bourbon, rye, Tennessee, Irish and Canadian.
        This page has all of them, from the Old Fashioned and Whiskey Sour to Lynchburg Lemonades made with Jack
        Daniel&apos;s. If you only want one kind, there are separate pages for{' '}
        <Link href="/cocktail-recipes/category/bourbon">bourbon</Link> and{' '}
        <Link href="/cocktail-recipes/category/rye-whiskey">rye</Link>.
      </>
    ),
  },
  bourbon: {
    title: 'Bourbon Cocktail Recipes',
    h1: 'Bourbon Cocktail Recipes',
    metaDescription:
      'Real bourbon cocktail recipes tested and filmed at home, from a Smoked Old Fashioned and a Mint Julep to bourbon espresso martinis.',
    intro:
      "Bourbon is the sweeter, rounder side of American whiskey, which is why it's the one most people reach for in an Old Fashioned or a Mint Julep. These are the bourbon cocktails we've made on camera, exact measurements included, from the classics to a few espresso martinis and smashes.",
  },
  // The Strapi spirit is "rye whiskey", with a space. `spirit` keeps the space out of the URL.
  'rye-whiskey': {
    spirit: 'rye whiskey',
    title: 'Rye Whiskey Cocktail Recipes',
    h1: 'Rye Whiskey Cocktail Recipes',
    metaDescription:
      'Real rye whiskey cocktail recipes tested and filmed at home: the Manhattan, Sazerac, Vieux Carré and Old Fashioned riffs, with exact measurements.',
    intro:
      "Rye is drier and spicier than bourbon, and it's the whiskey in a Manhattan, a Sazerac and a Vieux Carré. These are the rye cocktails we've made and filmed, exact recipes included, with a few Old Fashioned riffs along the way.",
  },
  gin: {
    title: 'Gin Cocktail Recipes',
    h1: 'Gin Cocktail Recipes',
    metaDescription:
      'Real gin cocktail recipes tested and filmed at home, from the Negroni and French 75 to the Ramos Gin Fizz, with exact measurements.',
    intro:
      "Gin is in more classic cocktails than just about any other spirit: the Negroni, the Martini, the French 75, the Last Word. These are the gin cocktails we've made and filmed, exact recipes included, classics first and then a few stranger ones like a Bloody Ramos Gin Fizz.",
  },
  mezcal: {
    title: 'Mezcal Drinks & Cocktails',
    h1: 'Mezcal Drinks & Cocktails',
    metaDescription:
      'Real mezcal cocktail recipes: smoky, agave-forward drinks tested and filmed at home, with exact measurements.',
    intro:
      "Mezcal and tequila are both distilled from agave, but they're made differently. Tequila can only be made from blue Weber agave, which is usually steamed in brick ovens or autoclaves, so you taste the cooked agave without any smoke. Mezcal can be made from dozens of agave varieties, and it's traditionally roasted in earthen pits over wood fires and hot stones. That's where its smokiness comes from. These are the mezcal drinks we've built and filmed, with the real recipes.",
  },
  cognac: {
    title: 'Cognac Drinks & Cocktails',
    h1: 'Cognac Drinks & Cocktails',
    metaDescription: 'Real cognac cocktail recipes tested and filmed at home, from the Sidecar to the Vieux Carré.',
    intro:
      "Cognac doesn't show up in home bars nearly as often as it should. It's the backbone of genuine classics like the Sidecar and the Vieux Carré, not just a sipping spirit. These are the cognac cocktails we've made and filmed, exact recipes included.",
  },
  cachaça: {
    title: 'Caipirinha & Cachaça Cocktail Recipes',
    h1: 'Caipirinha & Cachaça Cocktails',
    metaDescription:
      "Caipirinha and other cachaça cocktail recipes with Brazil's signature spirit, tested and filmed at home with exact measurements.",
    intro:
      "Cachaça is Brazil's sugarcane spirit. It's distilled from fresh cane juice instead of molasses, so it tastes grassier and funkier than most rum. It's what goes in a Caipirinha, and it's great in a Mai Tai or a Daiquiri too. These are the cachaça drinks we've built and filmed, exact recipes included.",
  },
  'alcohol-free': {
    title: 'Alcohol-Free Drink Recipes',
    h1: 'Alcohol-Free Drink Recipes',
    metaDescription:
      'Alcohol-free drink recipes tested and filmed at home: kava drinks and mocktails, with exact measurements.',
    intro: (
      <>
        Drinks with no alcohol in them, made and filmed the same way as everything else here, exact measurements
        included. For more on kava and other things to drink instead, see{' '}
        <Link href="/alcohol-alternatives">Alcohol Alternatives</Link>.
      </>
    ),
  },
  thc: {
    title: 'THC Cocktail Recipes',
    h1: 'THC Cocktail Recipes',
    metaDescription:
      'THC cocktail recipes made with hemp-derived THC drinks: real recipes, tested and filmed, dosage notes included.',
    intro: (
      <>
        These are cocktails built around hemp-derived THC drinks instead of alcohol, real bartending technique applied
        to a different kind of spirit. Check out our <Link href="/thc-drinks">THC Drinks hub</Link> for reviews and
        dosage guides too.
      </>
    ),
  },
};

export async function getStaticPaths() {
  return {
    paths: Object.keys(CATEGORY_CONTENT).map((categorySlug) => ({ params: { categorySlug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const [data, withIngredients] = await Promise.all([
    strapiQueryCached(GET_ALL_RECIPE_SUMMARIES),
    strapiQueryCached(GET_ALL_RECIPE_BAR_SUMMARIES),
  ]);

  const recipes = newestRecipesFirst(
    filterRecipesByCategory(
      CATEGORY_CONTENT[params.categorySlug].spirit || params.categorySlug,
      listedRecipes(data.recipes),
    ),
  );

  return {
    props: {
      categorySlug: params.categorySlug,
      recipes: addSearchText(recipes, withIngredients.recipes),
    },
  };
}

export default function CategoryRecipes({ categorySlug, recipes }) {
  const [searchTerm, setSearchTerm] = useState('');
  const content = CATEGORY_CONTENT[categorySlug];

  const visibleRecipes = searchRecipes(recipes, searchTerm);

  const canonicalUrl = `${SITE_URL}/cocktail-recipes/category/${encodeURIComponent(categorySlug)}`;

  return (
    <ContentWrapper thcPage={categorySlug === 'thc'}>
      <Head>
        <title>{`Cocktail Underground - ${content.title}`}</title>
        <meta name="description" content={content.metaDescription} />
        <link rel="icon" href="/favicon.ico" />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={`Cocktail Underground - ${content.title}`} />
        <meta property="og:type" content="website" />
        <meta property="og:description" content={content.metaDescription} />
        <meta property="og:url" content={canonicalUrl} />
      </Head>

      <div className={`${styles['category-page']} constrained-content`}>
        <Breadcrumb
          items={[
            { name: 'Home', url: '/' },
            { name: 'Cocktail Recipes', url: '/cocktail-recipes' },
            { name: content.h1 },
          ]}
        />

        <h1 className="text-brand-purple">{content.h1}</h1>
        <p>{content.intro}</p>

        <CategoryNavPills activeCategory={categorySlug} />

        <div className={styles['recipe-controls']}>
          <input
            type="search"
            placeholder="Search recipes..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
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
