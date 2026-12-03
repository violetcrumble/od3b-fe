import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import ContentWrapper from '../../../components/ContentWrapper';
import RecipeListingCard from '../../../components/Cards/RecipeListingCard/RecipeListingCard';
import CategoryNavPills from '../../../components/CategoryNavPills/CategoryNavPills';
import filterRecipesByCategory from '../../../utils/filterRecipesByCategory.js';
import { GET_ALL_RECIPE_SUMMARIES } from '../../../graphql/queries.js';
import { strapiQueryCached } from '../../../utils/strapiQuery';
import SITE_URL from '../../../utils/siteUrl';
import styles from '../../../styles/pages/CocktailRecipes.module.scss';
import Breadcrumb from '../../../components/Breadcrumb/Breadcrumb';

const CATEGORY_CONTENT = {
  tequila: {
    title: 'Tequila Cocktail Recipes',
    h1: 'Tequila Cocktail Recipes',
    metaDescription:
      'Real tequila cocktail recipes tested and filmed at home: margaritas, palomas, and more, with exact measurements.',
    intro:
      "Tequila's the one spirit almost every home bar already has, and it's capable of a lot more than a margarita. These are the tequila cocktails we've actually made on camera, exact measurements included, from classic margaritas and palomas to a few weirder ones worth trying.",
  },
  vodka: {
    title: 'Vodka Cocktail Recipes',
    h1: 'Vodka Cocktail Recipes',
    metaDescription: 'Real vodka cocktail recipes tested and filmed at home, with exact measurements.',
    intro:
      'Vodka gets a bad rap as the "flavorless" spirit, but that\'s exactly what makes it a blank canvas: it lets whatever else is in the glass do the talking. These are the vodka cocktails we\'ve built and filmed, real recipes with real measurements.',
  },
  rum: {
    title: 'Rum Cocktail Recipes',
    h1: 'Rum Cocktail Recipes',
    metaDescription: 'Real rum cocktail recipes tested and filmed at home, from tiki classics to simple highballs.',
    intro:
      "From tiki classics to a simple rum and coke done right, rum covers more ground than almost any other spirit on this list. These are the rum cocktails we've actually tested and filmed, exact recipes included.",
  },
  whiskey: {
    title: 'Whiskey (Whisky) Cocktail Recipes',
    h1: 'Whiskey Cocktail Recipes',
    metaDescription:
      'Real whiskey and whisky cocktail recipes tested and filmed at home, from the Old Fashioned on up.',
    intro:
      "Whiskey, or whisky depending who's pouring, is the backbone of some of the most iconic cocktails ever made, the Old Fashioned chief among them. These are the whiskey cocktails we've built on camera, with real measurements, not guesses.",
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
      "Rye is drier and spicier than bourbon, and it's what the Manhattan, the Sazerac and the Vieux Carré were built on. These are the rye cocktails we've made and filmed, exact recipes included, with a few Old Fashioned riffs along the way.",
  },
  gin: {
    title: 'Gin Cocktail Recipes',
    h1: 'Gin Cocktail Recipes',
    metaDescription: 'Real gin cocktail recipes tested and filmed at home, with exact measurements.',
    intro:
      "Gin's botanical, herbal edge makes it one of the most versatile spirits behind the bar, equally at home in a classic martini or something a lot weirder. These are the gin cocktails we've actually made and filmed, exact recipes included.",
  },
  mezcal: {
    title: 'Mezcal Drinks & Cocktails',
    h1: 'Mezcal Drinks & Cocktails',
    metaDescription:
      'Real mezcal cocktail recipes: smoky, agave-forward drinks tested and filmed at home, with exact measurements.',
    intro:
      "Mezcal and tequila are both distilled from agave, but they're made differently. Tequila can only come from blue Weber agave, cooked in industrial ovens for a clean, sweet base. Mezcal can be made from dozens of agave varieties and is traditionally roasted in earthen pits lined with lava rock, which is where its signature smokiness comes from. These are the mezcal drinks we've built and filmed, real recipes included.",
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
      "Cachaça is Brazil's answer to rum, and its signature cocktail, the caipirinha, deserves way more attention outside Brazil than it gets. These are the cachaça drinks we've built and filmed, caipirinhas included.",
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
  const data = await strapiQueryCached(GET_ALL_RECIPE_SUMMARIES);

  const recipes = filterRecipesByCategory(
    CATEGORY_CONTENT[params.categorySlug].spirit || params.categorySlug,
    data.recipes,
  );

  return {
    props: {
      categorySlug: params.categorySlug,
      recipes,
    },
  };
}

export default function CategoryRecipes({ categorySlug, recipes }) {
  const [searchTerm, setSearchTerm] = useState('');
  const content = CATEGORY_CONTENT[categorySlug];

  const visibleRecipes = recipes.filter((recipe) => recipe.title.toLowerCase().includes(searchTerm.toLowerCase()));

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

        <div className="listings-3-col">
          {visibleRecipes.map((recipe, index) => (
            <Link
              className="listing-card"
              key={recipe.recipeUrlSlug}
              href={`/cocktail-recipes/${recipe.recipeUrlSlug}`}
            >
              <RecipeListingCard recipe={recipe} priority={index === 0} />
            </Link>
          ))}
        </div>
      </div>
    </ContentWrapper>
  );
}
