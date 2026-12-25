import Head from 'next/head';
import Link from 'next/link';
import ContentWrapper from '../components/ContentWrapper';
import NewsletterSignup from '../components/NewsletterSignup/NewsletterSignup';
import Breadcrumb from '../components/Breadcrumb/Breadcrumb';
import RecipeBand from '../components/RecipeBand/RecipeBand';
import filterRecipesByCategory from '../utils/filterRecipesByCategory';
import { GET_ALL_RECIPE_SUMMARIES } from '../graphql/queries';
import { strapiQueryCached } from '../utils/strapiQuery';
import SITE_URL from '../utils/siteUrl';
import thcStyles from '../styles/pages/THC.module.scss';
import { listedRecipes } from '../utils/recipePhoto';

const PAGE_TITLE = 'Alcohol Alternatives: Kava, Functional Drinks and NA Picks | Cocktail Underground';
const PAGE_DESCRIPTION =
  'What to drink when you are not drinking alcohol: kava drinks, functional drinks, NA beer and wine, recipes and discount codes from Cocktail Underground.';

const LINKS = [
  {
    href: '/blog/thc-drink-alternatives',
    title: 'What to Drink Instead of THC Drinks',
    text: 'The drinks I\u2019m trying now that hemp THC drinks are banned, plus the NA beers and wines I already buy.',
  },
  {
    href: '/blog/kava-drinks',
    title: 'Kava Drinks',
    text: 'What kava tastes like, what it feels like, and how I mix it.',
  },
  {
    href: '/glossary/functional-beverages',
    title: 'Functional Drinks Glossary',
    text: 'Kava, kanna, ashwagandha and the rest: what each one is and what to know before you try it.',
  },
  {
    href: '/home-bar-supplies#partners',
    title: 'Shop My Partners',
    text: 'Links and codes for the alcohol-free drink brands and bar gear shops we work with.',
  },
  {
    href: '/thc-drinks',
    title: 'THC Drinks',
    text: 'Reviews, recipes and guides from before the ban, and where THC drinks are still legal.',
  },
];

export async function getStaticProps() {
  const data = await strapiQueryCached(GET_ALL_RECIPE_SUMMARIES);

  return {
    props: {
      recipes: filterRecipesByCategory('alcohol-free', listedRecipes(data.recipes)),
    },
  };
}

export default function AlcoholAlternatives({ recipes }) {
  return (
    <ContentWrapper>
      <Head>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={PAGE_DESCRIPTION} />
        <link rel="icon" href="/favicon.ico" />
        <link rel="canonical" href={`${SITE_URL}/alcohol-alternatives`} />
        <meta property="og:title" content={PAGE_TITLE} />
        <meta property="og:description" content={PAGE_DESCRIPTION} />
        <meta property="og:url" content={`${SITE_URL}/alcohol-alternatives`} />
      </Head>
      <div className={`${thcStyles['thc-page']} constrained-content`}>
        <Breadcrumb items={[{ name: 'Home', url: '/' }, { name: 'Alcohol Alternatives' }]} />

        <h1 className="text-brand-purple">Alcohol Alternatives</h1>

        <p>
          Most hemp THC drinks stopped shipping when the federal ban took effect on December 11, 2026, so this is where
          we&apos;re keeping everything about what to drink now: kava, functional drinks, and NA beer and wine.
          We&apos;ll add to it as we try more.
        </p>
      </div>

      <RecipeBand
        id="alcohol-free-recipes"
        heading="Alcohol-Free Recipes"
        text="Drinks I've made on camera with no alcohol in them."
        recipes={recipes}
        moreHref="/cocktail-recipes/category/alcohol-free"
        moreLabel="See all alcohol-free recipes"
      />

      <div className={`${thcStyles['thc-page']} constrained-content`}>
        {LINKS.map((link) => (
          <div key={link.href}>
            <h2>
              <Link href={link.href}>{link.title}</Link>
            </h2>
            <p>{link.text}</p>
          </div>
        ))}

        <NewsletterSignup />
      </div>
    </ContentWrapper>
  );
}
