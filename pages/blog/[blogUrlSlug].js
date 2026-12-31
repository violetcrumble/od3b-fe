import Head from 'next/head';
import {
  GET_ALL_BLOG_SLUGS,
  GET_BLOG_POST,
  GET_ALL_AFFILIATE_PARTNERS,
  GET_GLOSSARY_TERMS,
  GET_ALL_RECIPE_SUMMARIES,
  GET_ARTICLES_PAGE_POSTS,
} from '../../graphql/queries';
import { strapiQuery, strapiQueryCached } from '../../utils/strapiQuery';
import { AmazonTagProvider } from '../../components/AmazonTag/AmazonTag';
import ContentWrapper from '../../components/ContentWrapper';
import { blogQuoteTag } from '../../components/Callout/quotes';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import styles from '../../styles/pages/BlogPost.module.scss';
import NewsletterSignup from '../../components/NewsletterSignup/NewsletterSignup';
import ThcAffiliateCTAs from '../../components/ThcAffiliateCTAs/ThcAffiliateCTAs';
import AmazonListingCard from '../../components/Cards/AmazonListingCard/AmazonListingCard';
import Byline from '../../components/Byline/Byline';
import { stripMarkdown } from '../../utils/recipeSteps';
import { bodyImageProps, bodyImageSizes } from '../../utils/bodyImages';
import { keepGoingForPost } from '../../utils/keepGoing';
import KeepGoing from '../../components/KeepGoing/KeepGoing';
import SITE_URL from '../../utils/siteUrl';
import cloudinaryOptimize from '../../utils/cloudinaryOptimize';
import { guideLinkComponents } from '../../utils/markdownLinkComponents';
import PickCard from '../../components/Roundup/PickCard';
import QuickPicks from '../../components/Roundup/QuickPicks';
import GiftCallout from '../../components/Roundup/GiftCallout';
import SponsorCallout from '../../components/Roundup/SponsorCallout';
import RecipeStrip from '../../components/RecipeStrip/RecipeStrip';
import { hasProductsMarker, splitProductsBody, stripProductsMarker } from '../../utils/productsMarker';
import { splitRoundupBody, stripRoundupMarkers } from '../../utils/roundup';
import { splitGiftBody, stripGiftMarkers } from '../../utils/giftCallout';
import { splitSponsorBody, stripSponsorMarkers } from '../../utils/sponsorCallout';
import { recipeStripSlugs, splitRecipesBody, stripRecipesMarkers } from '../../utils/recipeStrip';
import {
  PARTNER_CATEGORIES,
  blogPartnerCategory,
  blogSidebarPartners,
  drinkingNowPartners,
} from '../../utils/partnerCategory';
import DrinkingNowBox from '../../components/DrinkingNowBox/DrinkingNowBox';
import Glossary from '../../components/Glossary/Glossary';
import { getGlossaryJsonLd, glossaryHandle, splitGlossaryBody, stripGlossaryMarker } from '../../utils/glossary';
import NegroniFamilyTree, {
  NEGRONI_FAMILY_TREE_SRC_PATTERN,
} from '../../components/NegroniFamilyTree/NegroniFamilyTree';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import authorSchema from '../../utils/authorSchema';
import { hasPhoto } from '../../utils/recipePhoto';

// The family tree PNG in the post body becomes the clickable SVG; every other image renders as-is.
// Tables get a scroll wrapper so wide comparisons don't break the phone layout.
// Blog posts have no hero, so the first body image is often the mobile LCP element and must not lazy-load.
// "First" is read from the markdown source rather than counted during render, which keeps server and client in sync.
const FIRST_MARKDOWN_IMAGE = /!\[[^\]]*\]\(([^)\s]+)/;

function createBlogMarkdownComponents(firstImageSrc, imageSizes) {
  return {
    ...guideLinkComponents,
    table: ({ node, ...props }) => (
      <div className={styles['table-scroll']} tabIndex={0} role="region" aria-label="Table">
        <table {...props} />
      </div>
    ),
    img: ({ node, ...props }) => {
      if (NEGRONI_FAMILY_TREE_SRC_PATTERN.test(props.src || '')) {
        return <NegroniFamilyTree fallbackSrc={props.src} alt={props.alt} />;
      }
      const sized = { ...props, ...bodyImageProps(props.src, imageSizes) };
      return props.src === firstImageSrc ? (
        <img {...sized} alt={props.alt || ''} fetchpriority="high" decoding="async" />
      ) : (
        <img {...sized} alt={props.alt || ''} loading="lazy" decoding="async" />
      );
    },
  };
}

export default function BlogPost({
  blogPost,
  affiliates,
  boxPartners,
  glossaryTerms,
  stripRecipes,
  imageSizes,
  keepGoing,
}) {
  const blogMarkdownComponents = createBlogMarkdownComponents(
    blogPost.BlogPostBody?.match(FIRST_MARKDOWN_IMAGE)?.[1],
    imageSizes,
  );
  const canonicalUrl = `${SITE_URL}/blog/${blogPost.urlSlug}`;
  const metaDescription = blogPost.seoDescription || blogPost.TextPreviewSnippet;

  const productsInBody = hasProductsMarker(blogPost.BlogPostBody);

  function productCards(className) {
    if (!blogPost.relatedProducts?.length) return null;
    return (
      <div key={className} className={styles[className]}>
        {blogPost.relatedProducts.map((product) => (
          <AmazonListingCard
            key={product.AmazonASIN || product.ProductName}
            productName={product.ProductName}
            amazonLink={product.AmazonLink}
            amazonPhotoURL={product.AmazonPhotoURL}
          />
        ))}
      </div>
    );
  }

  function addBlogJsonLd() {
    const jsonLd = {
      '@context': 'https://schema.org/',
      '@type': 'BlogPosting',
      headline: blogPost.Title,
      image: [cloudinaryOptimize(blogPost.ListingCardImage?.url, 1200) || `${SITE_URL}/pic-not-available.gif`],
      articleBody: stripMarkdown(
        stripRecipesMarkers(
          stripProductsMarker(
            stripGlossaryMarker(stripGiftMarkers(stripSponsorMarkers(stripRoundupMarkers(blogPost.BlogPostBody)))),
          ),
        ),
      )
        .replace(/\[\]\([^)]*\)/g, '')
        .replace(/\n{3,}/g, '\n\n'),
      keywords: blogPost.seoKeywords,
      description: metaDescription,
      datePublished: blogPost.Date,
      dateCreated: blogPost.Date,
      // lastUpdated is set by hand in Strapi for genuine content revisions. Strapi's own
      // updatedAt is deliberately not used here: it bumps on any save, including migrations
      // and image swaps, which would overstate freshness to Google.
      dateModified: blogPost.lastUpdated || blogPost.Date,
      author: authorSchema(blogPost.blog_authors[0]?.AuthorName),
      publisher: {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Cocktail Underground',
        url: SITE_URL,
        logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.svg` },
      },
    };
    return { __html: JSON.stringify(jsonLd) };
  }
  return (
    <AmazonTagProvider path={`/blog/${blogPost.urlSlug}`}>
      <ContentWrapper showCallout quoteTag={blogQuoteTag(blogPost.urlSlug)}>
        <Head>
          <title>{blogPost.Title}</title>
          <meta name="description" content={metaDescription} />
          <link rel="canonical" href={canonicalUrl} />
          <meta property="og:title" content={blogPost.Title} />
          <meta property="og:type" content="article" />
          <meta property="og:description" content={metaDescription} />
          {/* Same fallback chain the review template uses: explicit ogImage, else the listing card image. */}
          <meta
            property="og:image"
            content={
              cloudinaryOptimize(blogPost.ogImage?.url || blogPost.ListingCardImage?.url, 1200) ||
              `${SITE_URL}/pic-not-available.gif`
            }
          />

          <meta property="og:url" content={canonicalUrl} />
          <script type="application/ld+json" dangerouslySetInnerHTML={addBlogJsonLd()} key="blogpost-jsonld" />
          {glossaryTerms?.length > 0 && (
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={getGlossaryJsonLd(glossaryTerms, canonicalUrl, blogPost.Title)}
              key="glossary-jsonld"
            />
          )}
        </Head>

        <div className={`${styles['blog-post-page']} constrained-content`}>
          <div className={`${styles['blog-post-content']}`}>
            <Breadcrumb
              items={[{ name: 'Home', url: '/' }, { name: 'Articles', url: '/blog' }, { name: blogPost.Title }]}
            />
            <h1 className="text-brand-purple">{blogPost.Title}</h1>
            <Byline
              authorName={blogPost.blog_authors[0]?.AuthorName}
              date={blogPost.Date}
              updatedDate={blogPost.lastUpdated}
            />
            {blogPartnerCategory(blogPost) === PARTNER_CATEGORIES.thc && (
              <DrinkingNowBox partners={boxPartners} campaign={blogPost.urlSlug} />
            )}
            {/* rehype-slug gives every heading an id so posts can carry in-page jump links. */}
            {/* Roundup posts split the body at [[pick N]] markers; other posts come back as one markdown chunk. */}
            {/* A glossary post's [[glossary handle]] marker becomes that glossary's terms from Strapi. */}
            {splitRoundupBody(blogPost.BlogPostBody, blogPost.roundupPicks)
              .flatMap((part) => (part.type === 'markdown' ? splitGlossaryBody(part.text) : part))
              .flatMap((part) => (part.type === 'markdown' ? splitProductsBody(part.text) : part))
              .flatMap((part) => (part.type === 'markdown' ? splitGiftBody(part.text) : part))
              .flatMap((part) => (part.type === 'markdown' ? splitSponsorBody(part.text) : part))
              .flatMap((part) => (part.type === 'markdown' ? splitRecipesBody(part.text) : part))
              .map((part, i) => {
                if (part.type === 'products') return productCards('inline-products');
                if (part.type === 'gift') return <GiftCallout key="gift" text={part.text} />;
                if (part.type === 'sponsored') return <SponsorCallout key="sponsored" text={part.text} />;
                if (part.type === 'recipes')
                  return <RecipeStrip key={`recipes-${i}`} slugs={part.slugs} recipes={stripRecipes} />;
                if (part.type === 'glossary') return <Glossary key="glossary" terms={glossaryTerms} />;
                if (part.type === 'quickPicks') return <QuickPicks key="quick-picks" picks={blogPost.roundupPicks} />;
                if (part.type === 'pick')
                  return <PickCard key={`pick-${part.number}`} number={part.number} pick={part.pick} />;
                return (
                  <Markdown
                    key={`markdown-${i}`}
                    components={blogMarkdownComponents}
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeSlug]}
                  >
                    {part.text}
                  </Markdown>
                );
              })}
            <KeepGoing items={keepGoing} />
          </div>

          <div className={`${styles['sidebar']}`}>
            <p className={styles.disclaimer}>
              Links marked with a cart icon and the product links {productsInBody ? 'on this page' : 'in the sidebar'}{' '}
              are affiliate links. We may earn a commission if you buy through one, at no extra cost to you. As an
              Amazon Associate, Cocktail Underground earns from qualifying purchases.
            </p>
            {blogPost.relatedProducts?.length && !productsInBody ? (
              productCards('sidebar-products')
            ) : (
              <ThcAffiliateCTAs affiliates={affiliates} campaign={blogPost.urlSlug} />
            )}
            <NewsletterSignup />
          </div>
        </div>
      </ContentWrapper>
    </AmazonTagProvider>
  );
}

export async function getStaticPaths() {
  const data = await strapiQuery(GET_ALL_BLOG_SLUGS);

  const paths = data.blogPosts.map((blogPost) => {
    return { params: { blogUrlSlug: blogPost.urlSlug } };
  });

  return {
    paths,
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const [data, affiliatesData] = await Promise.all([
    strapiQuery(GET_BLOG_POST, { urlSlug: params.blogUrlSlug }),
    strapiQueryCached(GET_ALL_AFFILIATE_PARTNERS),
  ]);

  const attrs = data.blogPosts[0];
  // Only a post with a [[glossary handle]] marker asks Strapi for terms.
  const handle = glossaryHandle(attrs.BlogPostBody);
  const glossaryTerms = handle ? (await strapiQuery(GET_GLOSSARY_TERMS, { handle })).glossaryTerms : null;
  // Posts show the drink partners; the ones with the THC Drinks topic show the THC partners.
  const affiliates = blogSidebarPartners(affiliatesData.affiliatePartners, attrs);
  const stripSlugs = recipeStripSlugs(attrs.BlogPostBody);
  const stripRecipes = stripSlugs.length
    ? (await strapiQueryCached(GET_ALL_RECIPE_SUMMARIES)).recipes
        .filter((recipe) => hasPhoto(recipe) && stripSlugs.includes(recipe.recipeUrlSlug))
        .map(({ title, recipeUrlSlug, PhotoMain }) => ({ title, recipeUrlSlug, PhotoMain }))
    : null;

  return {
    props: {
      blogPost: attrs,
      affiliates,
      boxPartners: drinkingNowPartners(affiliatesData.affiliatePartners),
      glossaryTerms,
      stripRecipes,
      imageSizes: await bodyImageSizes(attrs.BlogPostBody),
      keepGoing: keepGoingForPost(attrs, (await strapiQueryCached(GET_ARTICLES_PAGE_POSTS)).blogPosts),
    },
  };
}
