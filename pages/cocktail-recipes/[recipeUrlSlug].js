import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import {
  GET_ALL_RECIPE_SLUGS,
  GET_ALL_RECIPE_SUMMARIES,
  GET_RECIPE_HUB_POSTS,
  GET_INDIVIDUAL_RECIPE,
  GET_ALL_AFFILIATE_PARTNERS,
} from '../../graphql/queries';
import { strapiQuery, strapiQueryCached } from '../../utils/strapiQuery';
import ContentWrapper from '../../components/ContentWrapper';
import Markdown from 'react-markdown';
import AmazonListingCard from '../../components/Cards/AmazonListingCard/AmazonListingCard';
import RecipeListingCard from '../../components/Cards/RecipeListingCard/RecipeListingCard';
import markdownLinkComponents from '../../utils/markdownLinkComponents';
import {
  linkifyAffiliateIngredients,
  matchRecipeAffiliates,
  selectRecipeAffiliates,
} from '../../utils/affiliateIngredients';
import { PARTNER_CATEGORIES, partnersInCategory, partnersOrDrinks } from '../../utils/partnerCategory';
import getArticle from '../../utils/getArticle';
import { getRecipeSteps, splitRecipeBody, stripMarkdown } from '../../utils/recipeSteps';
import KeepScreenOn from '../../components/KeepScreenOn/KeepScreenOn';
import { isAmazonLink } from '../../utils/buyLink';
import formatDate from '../../utils/formatDate';
import { getFaqJsonLd, getRecipeFaqs } from '../../utils/recipeFaq';
import { BONNIE } from '../../utils/authorSchema';
import cloudinaryOptimize, { cloudinarySocialImage, cloudinarySchemaCrop43 } from '../../utils/cloudinaryOptimize';
import getRelatedRecipes from '../../utils/getRelatedRecipes';
import { DEFAULT_RECIPE_PHOTO, hasPhoto, listedRecipes, newestRecipesFirst } from '../../utils/recipePhoto';
import spiritCategory from '../../utils/spiritCategory';
import { hubForRecipe, hubsByRecipe } from '../../utils/recipeHubs';
import HubCard from '../../components/HubCard/HubCard';
import NewsletterSignup from '../../components/NewsletterSignup/NewsletterSignup';
import ThcAffiliateCTAs from '../../components/ThcAffiliateCTAs/ThcAffiliateCTAs';
import RecipeRating from '../../components/RecipeRating/RecipeRating';
import trackEvent from '../../utils/analytics';
import SITE_URL from '../../utils/siteUrl';
import styles from '../../styles/pages/Recipe.module.scss';
import printIcon from '../../public/icons/printer.svg';
import ShareMenu from '../../components/ShareMenu/ShareMenu';
import FavoriteButton from '../../components/FavoriteButton/FavoriteButton';
import { accountsEnabled } from '../../utils/accountStore';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';

// Multiple recipes often share one video at different timestamps (?t=137 or ?t=183s).
function getYouTubeStartSeconds(youTubeLink) {
  if (!youTubeLink) return null;
  const match = youTubeLink.match(/[?&]t=(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

function recipePageTitle(title, searchTitle) {
  if (searchTitle?.trim()) return searchTitle.trim();
  if (/recipe/i.test(title)) return title;
  if (/\b(cocktail|mocktail|drink)\b/i.test(title)) return `${title} recipe`;
  return `${title} cocktail recipe`;
}

export default function Recipe({ recipe, relatedRecipes, affiliates, isThcRecipe, hub }) {
  const category = spiritCategory(recipe);
  const pageTitle = recipePageTitle(recipe.title, recipe.searchTitle);
  const faqs = getRecipeFaqs(recipe.RecipeIntro);
  const photographed = hasPhoto(recipe);
  const mainPhotoUrl = photographed ? recipe.PhotoMain[0].url : `${SITE_URL}/icon-512.png`;
  // Related Products is Amazon-only: THC partner products are promoted via the
  // affiliate CTA boxes and ingredient links instead, not listed twice.
  const amazonProducts = recipe.relatedProducts.filter((product) => isAmazonLink(product.AmazonLink));

  const youTubeStartSeconds = getYouTubeStartSeconds(recipe.YouTubeLink);
  const youTubeEmbedUrl = recipe.youTubeID
    ? `https://www.youtube-nocookie.com/embed/${recipe.youTubeID}?enablejsapi=1${
        youTubeStartSeconds ? `&start=${youTubeStartSeconds}` : ''
      }`
    : null;

  const plainBody = stripMarkdown(recipe.recipebody);
  const fallbackDescription = `How to make ${getArticle(recipe.title)}${recipe.title} cocktail at home`;
  const description = recipe.seoDescription || fallbackDescription;

  function addRecipeJsonLd() {
    const schemaCrops = recipe.PhotoSchemaCrops || [];
    const has43Crop = schemaCrops.some((photo) => Math.abs(photo.width / photo.height - 4 / 3) < 0.02);
    const jsonLd = {
      '@context': 'https://schema.org/',
      '@type': 'Recipe',
      name: recipe.title,
      image: [
        cloudinaryOptimize(mainPhotoUrl),
        ...schemaCrops.map((photo) => cloudinaryOptimize(photo.url)),
        ...(has43Crop ? [] : [cloudinarySchemaCrop43(mainPhotoUrl)]),
      ],
      recipeIngredient: recipe.cocktailIngredients.ingredients,
      recipeYield: '1 cocktail',
      description,
      recipeInstructions: getRecipeSteps(recipe.recipebody),
      prepTime: 'PT5M',
      cookTime: 'PT0M',
      totalTime: 'PT5M',
      keywords: recipe.keywords
        ? recipe.keywords
        : 'cocktail recipes, easy cocktails to make at home, alcoholic drink recipes',
      recipeCategory: 'Cocktail',
      datePublished: recipe.videoUploadDate || recipe.createdAt,
      ...(recipe.lastUpdated && { dateModified: recipe.lastUpdated }),
      video: recipe.YouTubeLink
        ? {
            '@type': 'VideoObject',
            name: `How to make ${getArticle(recipe.title)}${recipe.title}`,
            description: plainBody,
            contentUrl: recipe.YouTubeLink,
            ...(youTubeEmbedUrl && { embedUrl: youTubeEmbedUrl }),
            ...(recipe.videoUploadDate && {
              uploadDate: recipe.videoUploadDate,
            }),
            thumbnailUrl: cloudinaryOptimize(recipe.videoThumbnail ? recipe.videoThumbnail.url : mainPhotoUrl),
          }
        : undefined,
      author: BONNIE,
      ...(recipe.ratingCount > 0 && {
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: Number((recipe.ratingTotal / recipe.ratingCount).toFixed(1)),
          ratingCount: recipe.ratingCount,
          bestRating: 5,
          worstRating: 1,
        },
      }),
    };
    return { __html: JSON.stringify(jsonLd) };
  }
  const body = splitRecipeBody(recipe.recipebody);

  return (
    <ContentWrapper thcPage={isThcRecipe} showCallout>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`${SITE_URL}/cocktail-recipes/${recipe.recipeUrlSlug}`} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:type" content="article" />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={`${SITE_URL}/cocktail-recipes/${recipe.recipeUrlSlug}`} />
        <meta property="og:image" content={cloudinarySocialImage(recipe.PhotoOGSocial?.url || mainPhotoUrl)} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:site_name" content="Cocktail Underground" />
        <meta name="twitter:card" content="summary_large_image" />
        {!photographed && <meta name="robots" content="noindex" />}
        {photographed && (
          <script type="application/ld+json" dangerouslySetInnerHTML={addRecipeJsonLd()} key="recipe-jsonld" />
        )}
        {photographed && faqs.length > 0 && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(getFaqJsonLd(faqs)) }}
            key="faq-jsonld"
          />
        )}
      </Head>

      <div className={`${styles['recipe-page']} constrained-content`}>
        <Breadcrumb
          items={[
            { name: 'Home', url: '/' },
            { name: 'Cocktail Recipes', url: '/cocktail-recipes' },
            ...(category ? [{ name: category.name, url: category.url }] : []),
            { name: recipe.title },
          ]}
        />

        <div className={`${styles['recipe-header']}`}>
          <h1 className="text-brand-purple">{recipe.title} Recipe</h1>
          <div className={`${styles['recipe-share-buttons']}`}>
            <FavoriteButton slug={recipe.recipeUrlSlug} />
            <button
              type="button"
              className={`${styles['print-button']}`}
              onClick={() => {
                trackEvent('recipe_print', { recipe_slug: recipe.recipeUrlSlug });
                window.print();
              }}
            >
              <Image src={printIcon} alt="" height={24} width={24} unoptimized />
              print
            </button>
            <ShareMenu
              url={`${SITE_URL}/cocktail-recipes/${recipe.recipeUrlSlug}`}
              title={pageTitle}
              image={cloudinaryOptimize(recipe.PhotoPinterest?.url || mainPhotoUrl)}
              showPinterest={!isThcRecipe}
            />
          </div>
        </div>
        {/* end recipe header */}

        {/* The key gives each recipe its own widget. Without it, clicking through
            to a related recipe kept the last recipe's stars, count and
            "Thanks for rating" lock, because the page component is reused. */}
        <RecipeRating
          key={recipe.recipeUrlSlug}
          slug={recipe.recipeUrlSlug}
          initialCount={recipe.ratingCount || 0}
          initialTotal={recipe.ratingTotal || 0}
        />

        {recipe.lastUpdated && (
          <p className={styles['updated-date']}>
            Updated <time dateTime={recipe.lastUpdated}>{formatDate(recipe.lastUpdated)}</time>
          </p>
        )}

        <div className={`${styles['recipe-page-col-container']}`}>
          {recipe.PhotoMain?.[0]?.url && (
            <div className={styles['recipe-main-photo']}>
              <Image
                src={recipe.PhotoMain[0].url}
                alt={recipe.PhotoMain[0].alternativeText ? recipe.PhotoMain[0].alternativeText : recipe.title}
                width="487"
                height="487"
                style={{ objectFit: 'contain', width: '100%', height: 'auto' }}
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1600px) 500px, (min-width: 768px) 35vw, 90vw"
              />
            </div>
          )}
          {!photographed && (
            <div className={styles['recipe-main-photo']}>
              <Image
                src={DEFAULT_RECIPE_PHOTO}
                alt=""
                width="487"
                height="487"
                style={{ objectFit: 'contain', width: '100%', height: 'auto' }}
                unoptimized
              />
              <p className={styles['photo-note']}>
                This is the classic recipe. I haven&apos;t photographed this one yet.
              </p>
            </div>
          )}
          <div className={`${styles['recipe-page-col-1']}`}>
            <h2 className={styles['recipe-ingredients-heading']}>{recipe.title} Ingredients</h2>
            <div className={styles['recipe-ingredients']}>
              <Markdown components={markdownLinkComponents}>
                {affiliates?.length
                  ? linkifyAffiliateIngredients(recipe.ingredients, affiliates, recipe.recipeUrlSlug)
                  : recipe.ingredients}
              </Markdown>
            </div>
            <KeepScreenOn key={`awake-${recipe.recipeUrlSlug}`} />
            {youTubeEmbedUrl && (
              <p className={styles['jump-to-steps']}>
                <a href="#how-to-make">Jump to the steps</a>
              </p>
            )}

            {accountsEnabled && !isThcRecipe && (
              <p className={styles['my-bar-prompt']}>
                Got a few bottles at home?{' '}
                <Link href={`/account/my-bar?from=${recipe.recipeUrlSlug}`} prefetch={false}>
                  See what else you can make with My Bar
                </Link>
                .
              </p>
            )}

            {/* real embedded player, not a link-out — required for Google video indexing */}
            {youTubeEmbedUrl && (
              <div className={`${styles['video-embed-container']}`}>
                <iframe
                  src={youTubeEmbedUrl}
                  title={`How to make ${getArticle(recipe.title)}${recipe.title}`}
                  width="560"
                  height="315"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            )}

            {youTubeEmbedUrl && (
              <div className={styles['made-on-camera']}>
                <Image src="/bonnie-mellott-about.jpg" alt="" width={40} height={40} unoptimized />
                <p>
                  Made on camera by <Link href="/about">Bonnie Mellott</Link>
                </p>
                <a
                  href="https://www.youtube.com/@CocktailUnderground?sub_confirmation=1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles['subscribe-button']}
                  aria-label="Subscribe on YouTube"
                >
                  <svg viewBox="0 0 28 20" width="22" height="16" aria-hidden="true">
                    <rect width="28" height="20" rx="5" fill="#fff" />
                    <path d="M11 5.5v9l8-4.5z" fill="#cc0000" />
                  </svg>
                  Subscribe
                </a>
              </div>
            )}

            <h2 id="how-to-make" className={`${styles['recipe-body-heading']} text-brand-teal`}>
              How to make {getArticle(recipe.title)}
              {recipe.title}
            </h2>
            <div className={`${styles['recipe-body']}`}>
              {body.numbered ? (
                <ol className={styles.steps}>
                  {body.steps.map((step, index) => (
                    <li key={index}>
                      <Markdown components={markdownLinkComponents}>{step}</Markdown>
                    </li>
                  ))}
                </ol>
              ) : (
                <Markdown components={markdownLinkComponents}>{body.steps.join('\n\n')}</Markdown>
              )}
              {body.tips.length > 0 && (
                <div className={styles.tips}>
                  <h3>Tips</h3>
                  <Markdown components={markdownLinkComponents}>{body.tips.join('\n\n')}</Markdown>
                </div>
              )}
            </div>

            {recipe.RecipeIntro && (
              <div className="recipe-intro">
                <Markdown components={markdownLinkComponents}>{recipe.RecipeIntro}</Markdown>
              </div>
            )}
          </div>
          {/* end column 1 */}

          <div className={`${styles['recipe-page-col-2']}`}>
            {recipe.PhotoMain?.[1]?.url && (
              <Image
                src={recipe.PhotoMain[1].url}
                alt={recipe.PhotoMain[1].alternativeText ? recipe.PhotoMain[1].alternativeText : recipe.title}
                width="487"
                height="487"
                style={{ objectFit: 'contain', width: '100%', height: 'auto' }}
                sizes="(min-width: 1600px) 500px, 35vw"
              />
            )}

            <p className={styles.disclaimer}>
              Links marked with a cart icon and the product links in the sidebar are affiliate links. We may earn a
              commission if you buy through one, at no extra cost to you. As an Amazon Associate, Cocktail Underground
              earns from qualifying purchases.
            </p>

            <ThcAffiliateCTAs affiliates={affiliates} campaign={recipe.recipeUrlSlug} />

            {amazonProducts.length ? (
              <div>
                <h2>Related Products</h2>

                <div className={`${styles['related-product-cards']}`}>
                  {amazonProducts.map((product) => (
                    <AmazonListingCard
                      key={product.AmazonASIN || product.ProductName}
                      productName={product.ProductName}
                      amazonLink={product.AmazonLink}
                      amazonPhotoURL={product.AmazonPhotoURL}
                    />
                  ))}
                </div>
              </div>
            ) : (
              ''
            )}

            <div className={styles['newsletter-wide']}>
              <NewsletterSignup />
            </div>

            {recipe.PhotoPinterest?.url && (
              <Image
                src={recipe.PhotoPinterest.url}
                alt={recipe.PhotoPinterest.alternativeText || pageTitle}
                width="256"
                height="370"
                style={{
                  objectFit: 'contain',
                  width: '100%',
                  maxWidth: '256px',
                  height: 'auto',
                  marginLeft: 'auto',
                  marginRight: 'auto',
                }}
                sizes="256px"
              />
            )}
          </div>
          {/* end column 2 */}
        </div>
        {/* end col container */}

        <HubCard hub={hub} />

        {relatedRecipes.length > 0 && (
          <div className={`${styles['related-recipes']}`}>
            <h2 className="text-brand-teal">You Might Also Like</h2>
            <div className="listings-3-col">
              {relatedRecipes.map((related) => (
                <RecipeListingCard key={related.recipeUrlSlug} recipe={related} />
              ))}
            </div>
            <p className={styles['see-all']}>
              <Link href={category ? category.url : '/cocktail-recipes'}>
                See all {category ? category.all : 'cocktail recipes'}
              </Link>
            </p>
          </div>
        )}

        <div className={styles['newsletter-narrow']}>
          <NewsletterSignup />
        </div>
      </div>
    </ContentWrapper>
  );
}

export async function getStaticPaths() {
  const data = await strapiQuery(GET_ALL_RECIPE_SLUGS);

  const paths = data.recipes.map((recipe) => {
    return { params: { recipeUrlSlug: recipe.recipeUrlSlug } };
  });

  return {
    paths,
    fallback: false,
  };
}

let hubIndex;
function loadHubIndex() {
  hubIndex ||= strapiQueryCached(GET_RECIPE_HUB_POSTS).then((data) => hubsByRecipe(data.blogPosts));
  return hubIndex;
}

export async function getStaticProps({ params }) {
  const data = await strapiQuery(GET_INDIVIDUAL_RECIPE, { recipeUrlSlug: params.recipeUrlSlug });

  const attrs = data.recipes[0];

  const allRecipesData = await strapiQueryCached(GET_ALL_RECIPE_SUMMARIES);

  const listed = listedRecipes(allRecipesData.recipes);
  const sameSpirit = getRelatedRecipes(attrs, listed);
  const relatedRecipes = sameSpirit.length
    ? sameSpirit
    : newestRecipesFirst(listed)
        .filter((other) => other.recipeUrlSlug !== attrs.recipeUrlSlug)
        .slice(0, 3);

  // THC recipes get affiliate CTA boxes in the sidebar. Each shows only the
  // partner whose product it actually uses; if no partner matches (e.g. a
  // Willie's Remedy recipe, where we have no affiliate program), show all.
  // Any other recipe gets a box only for a drinks partner whose product it uses.
  const isThcRecipe = attrs.spirits.some((spirit) => spirit.spirit === 'thc');
  const affiliatesData = await strapiQueryCached(GET_ALL_AFFILIATE_PARTNERS);
  const affiliates = isThcRecipe
    ? selectRecipeAffiliates(attrs, partnersOrDrinks(affiliatesData.affiliatePartners, PARTNER_CATEGORIES.thc))
    : matchRecipeAffiliates(attrs, [
        ...partnersInCategory(affiliatesData.affiliatePartners, PARTNER_CATEGORIES.drinks),
        ...partnersInCategory(affiliatesData.affiliatePartners, PARTNER_CATEGORIES.gear),
      ]);

  return {
    props: {
      recipe: attrs,
      relatedRecipes,
      hub: hubForRecipe(attrs, await loadHubIndex()),
      affiliates,
      isThcRecipe,
    },
  };
}
