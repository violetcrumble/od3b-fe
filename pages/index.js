import Head from 'next/head';
import ContentWrapper from '../components/ContentWrapper';
import HomePage from '../components/HomePage/Home';
import { heroShareImage } from '../components/HeroImage/HeroImage';
import { GET_ALL_RECIPE_SUMMARIES, GET_LATEST_RECIPES } from '../graphql/queries';
import { strapiQuery, strapiQueryCached } from '../utils/strapiQuery';
import SITE_URL from '../utils/siteUrl';
import { hasPhoto } from '../utils/recipePhoto';

const ALTERNATIVE_RECIPE_SLUGS = ['cranberry-yuzu-kava-cocktail', 'corona-sunrise-mocktail', 'softcore-martini'];
const POPULAR_RECIPE_SLUGS = [
  'mexican-water-hazard',
  'jack-daniels-blackberry-old-fashioned',
  'passion-fruit-margarita-chinola',
  'root-beer-rye-old-fashioned',
];

export async function getStaticProps(context) {
  const [data, latestData] = await Promise.all([
    strapiQueryCached(GET_ALL_RECIPE_SUMMARIES),
    strapiQuery(GET_LATEST_RECIPES),
  ]);

  const pickRecipes = (slugs) =>
    slugs.map((slug) => data.recipes.find((recipe) => recipe.recipeUrlSlug === slug)).filter(hasPhoto);
  const alternativeRecipes = pickRecipes(ALTERNATIVE_RECIPE_SLUGS);
  const popularRecipes = pickRecipes(POPULAR_RECIPE_SLUGS);
  const latestRecipe = latestData.recipes.find(
    (recipe) =>
      hasPhoto(recipe) &&
      !ALTERNATIVE_RECIPE_SLUGS.includes(recipe.recipeUrlSlug) &&
      !POPULAR_RECIPE_SLUGS.includes(recipe.recipeUrlSlug) &&
      !recipe.spirits?.some((entry) => entry.spirit === 'thc'),
  );

  return {
    props: {
      alternativeRecipes,
      popularRecipes,
      latestRecipe: latestRecipe || null,
    },
  };
}

const PAGE_TITLE = 'Cocktail Underground: Craft Cocktail Recipes to Make at Home';
const PAGE_DESCRIPTION =
  'Craft cocktail recipes tested and filmed at home: classic drinks, alcohol-free cocktails, honest product reviews, and home bar tips from Cocktail Underground.';

// Tells search engines and AI answer engines who runs the site and that the
// YouTube channel and socials are the same brand (sameAs).
const SITE_JSON_LD = {
  __html: JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Cocktail Underground',
        url: SITE_URL,
        logo: `${SITE_URL}/logo.svg`,
        founder: { '@type': 'Person', name: 'Bonnie Mellott' },
        sameAs: [
          'https://www.youtube.com/@CocktailUnderground',
          'https://www.instagram.com/cocktail_underground/',
          'https://www.tiktok.com/@cocktailunderground',
          'https://www.facebook.com/cocktailunderground/',
          'https://www.pinterest.com/cocktailunderground',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: 'Cocktail Underground',
        url: SITE_URL,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
    ],
  }),
};

export default function Home({ recipes, alternativeRecipes, popularRecipes, latestRecipe }) {
  return (
    <ContentWrapper showCallout quoteTag="alcohol">
      <Head>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={PAGE_DESCRIPTION} />
        <link rel="icon" href="/favicon.ico" />
        <link rel="canonical" href={SITE_URL} />
        <meta property="og:title" content={PAGE_TITLE} />
        <meta property="og:type" content="website" />
        <meta property="og:description" content={PAGE_DESCRIPTION} />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:image" content={heroShareImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:site_name" content="Cocktail Underground" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json" dangerouslySetInnerHTML={SITE_JSON_LD} key="site-jsonld" />
      </Head>

      <HomePage
        recipes={recipes}
        alternativeRecipes={alternativeRecipes}
        popularRecipes={popularRecipes}
        latestRecipe={latestRecipe}
      />
    </ContentWrapper>
  );
}
