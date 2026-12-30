import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import ContentWrapper from '../../components/ContentWrapper';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import Seo from '../../components/Seo/Seo';
import {
  GET_ALL_BLOG_POSTS,
  GET_ALL_RECIPE_BAR_SUMMARIES,
  GET_ALL_RECIPE_SUMMARIES,
  GET_ALL_REVIEWS,
  GET_AMAZON_PRODUCTS,
  GET_SEARCH_GLOSSARY_TERMS,
} from '../../graphql/queries';
import { strapiQueryCached } from '../../utils/strapiQuery';
import { buildSiteIndex, searchSite } from '../../utils/siteSearch';
import styles from '../../styles/pages/Search.module.scss';

const SHOWN_PER_GROUP = 12;

export async function getStaticProps() {
  const [recipes, withIngredients, posts, reviews, glossary, products] = await Promise.all([
    strapiQueryCached(GET_ALL_RECIPE_SUMMARIES),
    strapiQueryCached(GET_ALL_RECIPE_BAR_SUMMARIES),
    strapiQueryCached(GET_ALL_BLOG_POSTS),
    strapiQueryCached(GET_ALL_REVIEWS),
    strapiQueryCached(GET_SEARCH_GLOSSARY_TERMS),
    strapiQueryCached(GET_AMAZON_PRODUCTS),
  ]);

  return {
    props: {
      index: buildSiteIndex({
        recipes: recipes.recipes,
        recipesWithIngredients: withIngredients.recipes,
        posts: posts.blogPosts,
        reviews: reviews.reviews,
        glossaryTerms: glossary.glossaryTerms,
        products: products.products,
      }),
    },
  };
}

const subscribeToNothing = () => () => {};
const readAsked = () => new URLSearchParams(window.location.search).get('q') || '';

export default function Search({ index }) {
  const asked = useSyncExternalStore(subscribeToNothing, readAsked, () => '');
  const [typed, setTyped] = useState(null);
  const [opened, setOpened] = useState({ term: '', types: [] });
  const term = typed ?? asked;
  const groups = searchSite(index, term);
  const total = groups.reduce((sum, group) => sum + group.results.length, 0);
  const openTypes = opened.term === term ? opened.types : [];

  const change = (value) => {
    setTyped(value);
    const query = value.trim() ? `?q=${encodeURIComponent(value.trim())}` : '';
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${query}`);
  };

  return (
    <ContentWrapper>
      <Seo
        title="Cocktail Underground - Search"
        description="Search every cocktail recipe, article, review, glossary term, and home bar product on Cocktail Underground."
        path="/search"
      >
        <meta name="robots" content="noindex" />
      </Seo>

      <div className={`${styles.search} constrained-content tall-page`}>
        <Breadcrumb items={[{ name: 'Home', url: '/' }, { name: 'Search' }]} />
        <h1 className="text-brand-purple">Search</h1>

        <form role="search" onSubmit={(event) => event.preventDefault()}>
          <input
            type="search"
            name="q"
            value={term}
            onChange={(event) => change(event.target.value)}
            placeholder="Search recipes, articles, reviews, and the shop..."
            aria-label="Search the site"
            autoComplete="off"
          />
        </form>

        <p className={styles.count} role="status">
          {term.trim() === ''
            ? 'Type a drink, a spirit, an ingredient, or a piece of bar gear.'
            : total === 0
              ? `Nothing matches "${term.trim()}". Try a shorter word.`
              : `${total} ${total === 1 ? 'result' : 'results'}`}
        </p>

        {groups.map((group) => {
          const open = openTypes.includes(group.type);
          const shown = open ? group.results : group.results.slice(0, SHOWN_PER_GROUP);
          return (
            <section key={group.type} className={styles.group}>
              <h2 className="text-brand-teal">
                {group.name} <span className={styles.tally}>({group.results.length})</span>
              </h2>
              <ul>
                {shown.map((result, position) => (
                  <li key={`${result.href}-${position}`}>
                    <Link href={result.href}>{result.title}</Link>
                    {result.note && <span className={styles.where}> in {result.note}</span>}
                  </li>
                ))}
              </ul>
              {!open && group.results.length > shown.length && (
                <button
                  type="button"
                  className="button-primary"
                  onClick={() => setOpened({ term, types: [...openTypes, group.type] })}
                >
                  Show all {group.results.length}
                </button>
              )}
            </section>
          );
        })}
      </div>
    </ContentWrapper>
  );
}
