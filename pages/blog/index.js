import Head from 'next/head';
import Link from 'next/link';
import ContentWrapper from '../../components/ContentWrapper';
import ListingCard from '../../components/Cards/ListingCard/ListingCard';
import StartHereArticles from '../../components/Articles/StartHereArticles';
import TopicCards from '../../components/Articles/TopicCards';
import LookItUp from '../../components/Articles/LookItUp';
import { GET_ALL_BLOG_POSTS, GET_ARTICLES_PAGE_POSTS, GET_GLOSSARY_LINKS } from '../../graphql/queries';
import { strapiQueryCached } from '../../utils/strapiQuery';
import { featuredPosts, groupPostsByTopic, newestFirst } from '../../utils/articleTopics';
import SITE_URL from '../../utils/siteUrl';
import getBreadcrumbJsonLd from '../../utils/breadcrumbJsonLd';
import REDIRECTED_BLOG_SLUGS from '../../utils/redirectedBlogSlugs';
import styles from '../../components/Articles/Articles.module.scss';

const PAGE_URL = `${SITE_URL}/blog`;
const PAGE_TITLE = 'Cocktail Underground - Cocktail Blog Posts and Cocktail Articles';
const PAGE_DESCRIPTION =
  'Cocktail articles from Cocktail Underground: drink guides, alcohol alternatives, THC drink news and laws, product picks, and stories from the home bar.';

// The page has no visible breadcrumb, but search engines still get its trail.
const BREADCRUMB_JSON_LD = getBreadcrumbJsonLd([{ name: 'Home', url: '/' }, { name: 'Articles' }]);

// The state-by-state post goes in the "Look It Up" band next to the glossaries.
const LEGAL_STATES_SLUG = 'where-thc-drinks-are-still-legal-after-december-11';

export async function getStaticProps() {
  // topic and FeaturedOrder are new blog post fields. If Strapi doesn't have
  // them yet, fall back to the plain list so the page still builds: it shows
  // one "All Articles" section until the fields are there.
  let blogPosts;
  let hasTopics = true;
  try {
    blogPosts = (await strapiQueryCached(GET_ARTICLES_PAGE_POSTS)).blogPosts;
  } catch {
    blogPosts = (await strapiQueryCached(GET_ALL_BLOG_POSTS)).blogPosts;
    hasTopics = false;
  }
  blogPosts = blogPosts.filter((post) => !REDIRECTED_BLOG_SLUGS.has(post.urlSlug));

  const glossaryData = await strapiQueryCached(GET_GLOSSARY_LINKS).catch(() => ({ glossaryTerms: [] }));
  const glossaries = new Map();
  glossaryData.glossaryTerms.forEach(({ glossary }) => {
    if (glossary?.handle) glossaries.set(glossary.handle, glossary);
  });

  const referenceLinks = [...glossaries.values()].map((glossary) => ({
    href: `/glossary/${glossary.handle}`,
    // The glossary's page title up to the colon, e.g. "Functional Beverage Glossary".
    title: (glossary.title || glossary.name).split(':')[0],
    note: 'Plain-English definitions, with sources.',
  }));
  if (blogPosts.some((post) => post.urlSlug === LEGAL_STATES_SLUG)) {
    referenceLinks.push({
      href: `/blog/${LEGAL_STATES_SLUG}`,
      title: 'Where THC Drinks Are Still Legal',
      note: 'The state-by-state list, updated when a state changes.',
    });
  }

  const topics = hasTopics
    ? groupPostsByTopic(blogPosts)
    : [{ slug: 'all-articles', name: 'All Articles', posts: [...blogPosts].sort(newestFirst) }];

  return {
    props: {
      topics,
      featured: hasTopics ? featuredPosts(blogPosts) : [],
      referenceLinks,
    },
  };
}

export default function BlogListing({ topics, featured, referenceLinks }) {
  // One card per topic, with a count and the newest post's photo.
  const topicCards = topics.map((topic) => ({
    slug: topic.slug,
    name: topic.name,
    count: topic.posts.length,
    photo: topic.posts.find((post) => post.ListingCardImage?.url)?.ListingCardImage.url || null,
  }));

  return (
    <ContentWrapper>
      <Head>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={PAGE_DESCRIPTION} />
        <link rel="icon" href="/favicon.ico" />
        <link rel="canonical" href={PAGE_URL} />
        <meta property="og:title" content={PAGE_TITLE} />
        <meta property="og:type" content="website" />
        <meta property="og:description" content={PAGE_DESCRIPTION} />
        <meta property="og:url" content={PAGE_URL} />
        <meta property="og:site_name" content="Cocktail Underground" />
        <script type="application/ld+json" dangerouslySetInnerHTML={BREADCRUMB_JSON_LD} key="breadcrumb-jsonld" />
      </Head>

      <div className="constrained-content">
        <div className={styles.hero}>
          <h1 className="text-brand-purple">Articles</h1>
        </div>
      </div>

      {/* The bands sit outside the page column so they run edge to edge.
          variant is the color: orange, purple, seafoam, white, pale-purple,
          pale-seafoam or night. */}
      <StartHereArticles posts={featured} variant="night" />

      {topicCards.length > 1 && (
        <div className="constrained-content">
          <section className={styles.topics}>
            <h2 className="text-brand-purple">Browse by Topic</h2>
            <TopicCards topics={topicCards} />
          </section>
        </div>
      )}

      <LookItUp links={referenceLinks} variant="night" />

      {topics.map((topic) => (
        <div className="constrained-content" key={topic.slug}>
          <section id={topic.slug} className={styles['topic-section']}>
            <h2 className="text-brand-purple">{topic.name}</h2>
            <div className="listings-3-col">
              {topic.posts.map((blogPost) => (
                <Link className="listing-card" key={blogPost.urlSlug} href={`/blog/${blogPost.urlSlug}`}>
                  <ListingCard
                    title={blogPost.Title}
                    authorName={blogPost.blog_authors[0]?.AuthorName}
                    date={blogPost.Date}
                    imageUrl={blogPost.ListingCardImage?.url}
                    imageCaption={blogPost.ListingCardImage?.caption}
                    snippet={blogPost.TextPreviewSnippet}
                  />
                </Link>
              ))}
            </div>
          </section>
        </div>
      ))}
    </ContentWrapper>
  );
}
