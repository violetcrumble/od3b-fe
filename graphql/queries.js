const GET_ALL_RECIPE_SLUGS = `
  query {
    recipes(pagination: { limit: 1000 }) {
      recipeUrlSlug
      lastUpdated
      videoUploadDate
      createdAt
      PhotoMain {
        url
      }
    }
  }
`;

const GET_ALL_RECIPE_SUMMARIES = `
query {
  recipes(pagination: { limit: 1000 }) {
    title
    recipeUrlSlug
    videoUploadDate
    createdAt
    spirits {
      spirit
    }
    PhotoMain {
      url
      caption
    }
  }
}
`;

// For My Bar and the account home: the summary fields plus the ingredient
// lines, which utils/recipeBarNeeds.js reads at build time. Kept apart from the
// summaries query so listing pages don't carry ingredient text they don't use.
const GET_ALL_RECIPE_BAR_SUMMARIES = `
query {
  recipes(pagination: { limit: 1000 }) {
    title
    recipeUrlSlug
    cocktailIngredients
    spirits {
      spirit
    }
    PhotoMain {
      url
      caption
    }
  }
}
`;

// The My Bar checklist: every bottle and ingredient someone can tick, with the
// words recipes use for it (read at build time by utils/recipeBarNeeds.js).
const barItemsQuery = (extraFields) => `
query {
  barItems(pagination: { limit: 1000 }, sort: ["sortOrder:asc"]) {
    name
    key
    sortOrder
    matchWords
    excludeWords
    ${extraFields}
    barGroup {
      name
      handle
      sortOrder
    }
  }
}
`;

const GET_ALL_BAR_ITEMS_WITH_PRODUCTS = barItemsQuery(`brands
    product {
      AmazonLink
    }`);
const GET_ALL_BAR_ITEMS = barItemsQuery('brands');
const GET_ALL_BAR_ITEMS_WITHOUT_BRANDS = barItemsQuery('');

const GET_ALL_THC_RECIPES = `
query {
  recipes(filters: { spirits: { spirit: { contains: "thc" } } }, pagination: { limit: 1000 }) {
    title
    recipeUrlSlug
    spirits {
      spirit
    }
    PhotoMain {
      url
      caption
    }
  }
}
`;

const GET_LATEST_RECIPES = `
query {
  recipes(pagination: { limit: 100 }, sort: "createdAt:desc") {
    title
    recipeUrlSlug
    createdAt
    spirits {
      spirit
    }
    PhotoMain {
      url
      caption
    }
  }
}
`;

const GET_INDIVIDUAL_RECIPE = `
  query ($recipeUrlSlug: String!) {
    recipes(filters: { recipeUrlSlug: { eq: $recipeUrlSlug } }) {
      title
      keywords
      seoDescription
      searchTitle
      RecipeIntro
      ingredients
      cocktailIngredients
      recipebody
      recipeUrlSlug
      YouTubeLink
      youTubeID
      videoUploadDate
      createdAt
      lastUpdated
      ratingCount
      ratingTotal
      spirits {
        spirit
      }
      PhotoMain {
        url
        caption
        alternativeText
      }
      videoThumbnail {
        url
        caption
        alternativeText
      }
      PhotoPinterest {
        url
        caption
        alternativeText
      }
      PhotoOGSocial {
        url
      }
      PhotoSchemaCrops {
        url
        width
        height
      }
      relatedProducts {
        AmazonLink
        AmazonASIN
        ProductName
        ProductCategory
      }
    }
  }
`;

const GET_AMAZON_PRODUCTS = `
query {
  products(pagination: { limit: 1000 }) {
    documentId
    AmazonLink
    AmazonASIN
    ProductName
    ProductCategory
  }
}
`;

// The "Start here" picks on /home-bar-supplies: products with a FeaturedOrder
// number in Strapi, lowest first. Kept apart from GET_AMAZON_PRODUCTS so the
// other product pages don't depend on the field.
const GET_FEATURED_PRODUCTS = `
query {
  products(filters: { FeaturedOrder: { notNull: true } }, sort: "FeaturedOrder:asc", pagination: { limit: 12 }) {
    documentId
    AmazonLink
    AmazonASIN
    ProductName
    ProductCategory
  }
}
`;

// The "Just Added" row on the Shop page: the most recently created products.
const GET_NEWEST_PRODUCTS = `
query {
  products(sort: "createdAt:desc", pagination: { limit: 8 }) {
    documentId
    AmazonLink
    AmazonASIN
    ProductName
    ProductCategory
  }
}
`;

const GET_ALL_BLOG_SLUGS = `
  query {
    blogPosts(pagination: { limit: 1000 }) {
      urlSlug
      Date
      lastUpdated
    }
  }
`;

const GET_ALL_BLOG_POSTS = `{
  blogPosts(pagination: { limit: 1000 }) {
    urlSlug
    Title
    Date
    TextPreviewSnippet
    ListingCardImage {
      url
      caption
    }
    blog_authors {
      AuthorName
    }
  }
}`;

// The Articles page: every post with its topic and Start Here number. Kept
// apart from GET_ALL_BLOG_POSTS so the other pages that list posts don't
// depend on these two fields.
const GET_ARTICLES_PAGE_POSTS = `{
  blogPosts(pagination: { limit: 1000 }) {
    urlSlug
    Title
    Date
    topic
    FeaturedOrder
    TextPreviewSnippet
    ListingCardImage {
      url
      caption
    }
    blog_authors {
      AuthorName
    }
  }
}`;

const GET_RECIPE_HUB_POSTS = `{
  blogPosts(pagination: { limit: 1000 }) {
    urlSlug
    Title
    topic
    TextPreviewSnippet
    ListingCardImage {
      url
    }
    BlogPostBody
  }
}`;

const GET_SEARCH_GLOSSARY_TERMS = `
  query {
    glossaryTerms(pagination: { limit: 1000 }) {
      term
      anchor
      glossary {
        handle
        name
      }
    }
  }
`;

// The glossaries that have at least one term, for the Articles page's
// "Look It Up" band. A glossary only gets a page once it has a term.
const GET_GLOSSARY_LINKS = `
  query {
    glossaryTerms(pagination: { limit: 1000 }) {
      glossary {
        handle
        name
        title
      }
    }
  }
`;

const GET_BLOG_POST = `
  query ($urlSlug: String!) {
    blogPosts(filters: { urlSlug: { eq: $urlSlug } }) {
      Title
      Date
      lastUpdated
      updatedAt
      seoKeywords
      seoDescription
      ogImage {
        url
        caption
      }
      urlSlug
      topic
      TextPreviewSnippet
      ListingCardImage {
        url
        caption
      }
      blog_authors {
        AuthorName
      }
      BlogPostBody
      # Strapi returns 10 related items unless a limit is given; roundups can have more.
      relatedProducts(pagination: { limit: 50 }) {
        AmazonLink
        AmazonASIN
        ProductName
        ProductCategory
      }
      roundupPicks(pagination: { limit: 50 }) {
        name
        label
        priceNote
        photo {
          url
          alternativeText
        }
        photoUrl
        photoAlt
        link
        review {
          reviewUrlSlug
          category
        }
        writeUp
      }
    }
  }
`;

const GET_ALL_REVIEW_SLUGS = `
  query {
    reviews(pagination: { limit: 1000 }) {
      reviewUrlSlug
      category
      reviewDate
      lastUpdated
    }
  }
`;

const GET_ALL_REVIEWS = `{
  reviews(pagination: { limit: 1000 }) {
    reviewUrlSlug
    category
    title
    productName
    reviewDate
    previewSnippet
    rating
    listingCardImage {
      url
      caption
    }
    review_authors {
      AuthorName
    }
  }
}`;

const GET_REVIEW = `
  query ($reviewUrlSlug: String!) {
    reviews(filters: { reviewUrlSlug: { eq: $reviewUrlSlug } }) {
      title
      productName
      reviewUrlSlug
      category
      reviewDate
      lastUpdated
      updatedAt
      reviewBody
      previewSnippet
      verdict
      disclaimer
      rating
      pros
      cons
      price
      buyUrl
      seoKeywords
      seoDescription
      listingCardImage {
        url
        caption
        alternativeText
      }
      ogImage {
        url
        caption
      }
      review_authors {
        AuthorName
      }
      relatedProducts {
        AmazonLink
        AmazonASIN
        ProductName
        ProductCategory
      }
    }
  }
`;

// Excludes discountsPageOnly partners (extra discount cards for a brand's
// other product lines, e.g. Grind seltzers) so sidebars show one box per
// brand. The or/null form keeps entries saved before the flag existed.
// Returns every category; pages pick theirs with partnersInCategory().
const GET_ALL_AFFILIATE_PARTNERS = `
  query {
    affiliatePartners(
      sort: "displayOrder:asc"
      pagination: { limit: 50 }
      filters: { or: [{ discountsPageOnly: { eq: false } }, { discountsPageOnly: { null: true } }] }
    ) {
      name
      category {
        handle
      }
      blurb
      baseUrl
      cta
      photoUrl
      discountCode
      discountDetails
    }
  }
`;

// Kept separate from GET_ALL_AFFILIATE_PARTNERS so recipe/blog/review builds
// don't depend on the discount fields existing in Strapi.
const GET_AFFILIATE_DISCOUNTS = `
  query {
    affiliatePartners(sort: "displayOrder:asc", pagination: { limit: 50 }) {
      name
      category {
        handle
      }
      blurb
      baseUrl
      cta
      photoUrl
      discountCode
      discountDetails
      reviewUrl
    }
  }
`;

// The published terms of one glossary, for a blog post whose body has
// [[glossary its-handle]]. Only that post's build runs this, so other pages
// never depend on it.
const GET_GLOSSARY_TERMS = `
  query ($handle: String!) {
    glossaryTerms(
      sort: "term:asc"
      pagination: { limit: 500 }
      filters: { glossary: { handle: { eq: $handle } } }
    ) {
      term
      anchor
      definition
      details {
        label
        text
      }
      sources {
        label
        url
      }
      lastReviewed
      glossary {
        name
      }
    }
  }
`;

// Every published term with its glossary's handle: which glossary pages exist
// (a glossary needs a published term to get a page) and the hand-set dates
// the sitemap reads to say when each last changed.
const GET_GLOSSARY_HANDLES = `
  query {
    glossaryTerms(pagination: { limit: 1000 }) {
      lastReviewed
      glossary {
        handle
        datePublished
        lastUpdated
      }
    }
  }
`;

// One glossary page: the glossary's own text, then its terms.
const GET_GLOSSARY_PAGE = `
  query ($handle: String!) {
    glossaries(filters: { handle: { eq: $handle } }) {
      name
      handle
      title
      author {
        AuthorName
      }
      datePublished
      lastUpdated
      intro
      closing
      seoDescription
      shareImage {
        url
      }
    }
    glossaryTerms(
      sort: "term:asc"
      pagination: { limit: 500 }
      filters: { glossary: { handle: { eq: $handle } } }
    ) {
      term
      anchor
      definition
      details {
        label
        text
      }
      sources {
        label
        url
      }
      lastReviewed
      glossary {
        name
      }
    }
  }
`;

export {
  GET_ALL_RECIPE_SLUGS,
  GET_ALL_RECIPE_SUMMARIES,
  GET_ALL_RECIPE_BAR_SUMMARIES,
  GET_ALL_BAR_ITEMS_WITH_PRODUCTS,
  GET_ALL_BAR_ITEMS,
  GET_ALL_BAR_ITEMS_WITHOUT_BRANDS,
  GET_ALL_THC_RECIPES,
  GET_LATEST_RECIPES,
  GET_INDIVIDUAL_RECIPE,
  GET_AMAZON_PRODUCTS,
  GET_FEATURED_PRODUCTS,
  GET_NEWEST_PRODUCTS,
  GET_ALL_BLOG_SLUGS,
  GET_ALL_BLOG_POSTS,
  GET_ARTICLES_PAGE_POSTS,
  GET_RECIPE_HUB_POSTS,
  GET_SEARCH_GLOSSARY_TERMS,
  GET_GLOSSARY_LINKS,
  GET_BLOG_POST,
  GET_ALL_REVIEW_SLUGS,
  GET_ALL_REVIEWS,
  GET_REVIEW,
  GET_ALL_AFFILIATE_PARTNERS,
  GET_AFFILIATE_DISCOUNTS,
  GET_GLOSSARY_TERMS,
  GET_GLOSSARY_HANDLES,
  GET_GLOSSARY_PAGE,
};
