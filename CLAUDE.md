# od3b-fe, the Cocktail Underground frontend

The site at www.cocktailunderground.com. This file covers only the code in this repo.

## Stack

- Next.js 16, Pages Router, plain JavaScript (no TypeScript), React via Next.
- Sass: CSS modules beside each component, shared partials in `styles/`.
- Content comes from Strapi 5 over GraphQL. Markdown bodies render with react-markdown, remark-gfm and rehype-slug.
- Supabase for visitor accounts.
- Deployed on Vercel. No test suite.

## Commands

- `npm run dev`: dev server on 3000, reads production Strapi.
- `npm run dev:drafts`: same, but shows Strapi drafts with a placeholder photo and author.
- `npm run dev:local`: reads Strapi at `http://localhost:1337`.
- `npm run build`, `npm run start`, `npm run lint` (eslint-config-next core-web-vitals), `npm run format`.
- Next allows one dev server per folder. Stop the running one before starting another script.
- Husky runs `pretty-quick --staged` on commit. Prettier: single quotes, 120 columns.

Env vars are listed in `.env.example`. The site builds without the Supabase ones; the account features just don't render.

## How pages get built

Every page is static. `getStaticProps` and `getStaticPaths` run at build time with `fallback: false` and no `revalidate`, so a Strapi change, or an edit to a file in `data/`, only reaches the site on the next Vercel build. The one exception is `pages/sitemap.xml.js`, which is server rendered on each request.

Anything that has to change without a rebuild, like the THC ban countdown (`components/ThcNoticeBar`), is worked out in the browser from a fixed date in the code. It uses `useSyncExternalStore` with an empty server snapshot so hydration never mismatches. Follow that pattern for anything time or visitor dependent. The bar also asks `pages/api/region.js` for the visitor's US state (Vercel geo headers), on THC pages only, to show the message in `data/thcShippingPartner.js`; `?preview_state=TX` previews it.

## Reading from Strapi

- `utils/strapiQuery.js` is the only way pages read Strapi: a POST to `${STRAPIBASEURL}/graphql`, no token. `strapiQueryCached` memoizes a query for the length of a build; use it for lists every page of a type needs (all partners, all recipe summaries).
- Every query lives in `graphql/queries.js`. List queries carry an explicit `pagination: { limit: 300 }` (1000 for glossary terms). Strapi's default page size is small, so a new list query needs a limit too.
- Draft preview rewrites `recipes(`, `blogPosts(` and `glossaryTerms(` to ask for drafts. Other types aren't covered.
- The only write to Strapi is `pages/api/rate.js` (recipe star ratings), over REST with `STRAPI_API_TOKEN`. Individual votes are rows in Supabase; after each vote the route recounts the recipe and writes the whole total to Strapi, never an increment.

## Routes

| Path                                                                                                                                                 | Source                                             |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `/`                                                                                                                                                  | `pages/index.js`, `components/HomePage`            |
| `/cocktail-recipes`, `/cocktail-recipes/[recipeUrlSlug]`, `/cocktail-recipes/category/[categorySlug]`                                                | recipes; category is a spirit                      |
| `/blog`, `/blog/[blogUrlSlug]`                                                                                                                       | the Articles page and posts                        |
| `/reviews`, `/reviews/[reviewUrlSlug]`                                                                                                               | gear and non-THC drink reviews                     |
| `/thc-drinks` and `/recipes`, `/reviews`, `/reviews/[reviewUrlSlug]`, `/guides`, `/discounts`, `/legal-states`, `/legal-states/[stateSlug]` under it | the THC section                                    |
| `/glossary/[handle]`                                                                                                                                 | one page per Strapi glossary with a published term |
| `/home-bar-supplies`, `/all`, `/[categorySlug]`                                                                                                      | Amazon product shop                                |
| `/friends`, `/newsletter`, `/privacy`, `404`                                                                                                         | one-off pages                                      |
| `/account`, `/account/callback`, `/account/favorites`, `/account/my-bar`                                                                             | visitor accounts                                   |
| `/bar/[handle]`                                                                                                                                      | a shared bar; a rewrite to `pages/bar/shared.js`   |
| `/api/subscribe`, `/api/rate`, `/api/account/delete`                                                                                                 | Beehiiv signup, recipe rating, account deletion    |

Both review routes render `components/Review/ReviewPage`. `utils/reviewSections.js` decides which section a review belongs to from its Strapi `category`; always build review links with `reviewHref(review)`.

A new static path has to be added to `STATIC_PATHS` in `pages/sitemap.xml.js` by hand. Recipes, posts, reviews and glossaries are picked up from Strapi.

`next.config.js` holds the redirects (old onedrinkthreebars.com hosts, `/en/*`, two blog posts that became reviews, `/discounts` to the Shop page's `#partners` section, which renders `components/PartnerCards`, and the removed `/home-bar-supplies/filming-equipment` page to the Shop page) and the security headers. A blog slug that redirects must also go in `utils/redirectedBlogSlugs.js`, which keeps it out of the sitemap and `/blog`.

## Lists in code that content depends on

Publishing in Strapi isn't always enough. These hand-kept lists decide where things show up:

- `utils/thcGuideSlugs.js`: blog posts that make up the THC guides section.
- `utils/thcPath.js`: which URLs are THC pages (ban bar, THC quotes). `/thc-drinks/*` plus listed blog slugs. A THC page elsewhere passes `thcPage` to `ContentWrapper`.
- `utils/partnerCategory.js`: partner category handles (`thc`, `gear`, `drinks`). Blog sidebars (`blogSidebarPartners`): THC Drinks posts show THC partners, or drink partners when none are published; other posts show gear partners then drink partners, except the alcohol-free slugs in `ALCOHOL_FREE_BLOG_SLUGS`, which show drink partners only. THC recipes fall back to drink partners the same way; other recipes show any drinks or gear partner whose name appears in the recipe. Nothing counts as THC by default: a review or partner with no category is treated as non-THC.
- `utils/articleTopics.js`: topic sections on `/blog`, matched to the Strapi `topic` field.
- `utils/productCategories.js`: shop categories, their slugs, intros and the Strapi `ProductCategory` values they cover.
- `utils/affiliateIngredients.js`: brand keywords that link a recipe to a partner (a stopgap until Strapi has a recipe to partner relation).
- `components/Callout/quotes.js`: the quote callout, tagged `alcohol`, `thc` or `na`.
- `data/thcStateLegality.js` and `data/thcStateGuides.js`: the legal states pages. This content lives in the repo, not Strapi; each entry has its own `lastReviewed` or `updated` date.
- `data/barIngredientRules.js`: the general rules for reading a recipe's ingredient lines into My Bar bottles (lines to skip, THC products, flavored spirits, the whiskey rule, a catch-all for alcohol no Bar Item claims). Which wording means which bottle is each Bar Item's `matchWords` in Strapi, not this file.

## Blog body markers

A blog body is split into chunks before it reaches react-markdown (`pages/blog/[blogUrlSlug].js`):

- `[[pick 1]]`, `[[pick 2]]`, `[[quick picks]]` place a roundup post's Picks (`utils/roundup.js`). Unplaced picks are appended; the quick picks box goes on top if it has no marker.
- `[[glossary some-handle]]` drops a glossary's terms into the post (`utils/glossary.js`).
- Markers are stripped from the JSON-LD `articleBody`.
- The first image in the body loads eagerly because it's often the mobile LCP; the rest lazy-load. Tables get a scroll wrapper.

## Affiliate links and analytics

- Build partner URLs with `affiliateLink(baseUrl, { medium, campaign, content })` from `utils/affiliateLink.js`. It adds UTMs, or `clickref` for Awin links, which don't pass UTMs through.
- `AFFILIATE_LINK_PATTERN` in the same file is how markdown links are recognised as affiliate links (`utils/markdownLinkComponents.js` then adds `rel="sponsored"`, a new tab and the `affiliate-link` class). A partner on a new tracking domain needs adding to the pattern.
- `utils/trackAffiliateClicks.js` listens for clicks on any `a[rel~="sponsored"]` and pushes an `affiliate_click` event. So every affiliate link needs `rel="sponsored"` or it won't be counted. Awin links can name their placement with `data-affiliate-placement` and `data-affiliate-campaign`.
- `trackEvent` in `utils/analytics.js` pushes to the GTM dataLayer. Page views come from the direct GA4 tag in `pages/_app.js`, not GTM; don't remove it.
- Account events: `sign_in_open` (with `sign_in_trigger`: nav, favorite, my_bar_notice, account_home, favorites_page, share_bar, retry, or other) fires when the sign-in popup opens, so pass `openSignIn({ trigger: '...' })` from any new button. `sign_up` and `login` fire on `/account/callback` with `method`, `sign_in_trigger` and `start_path` (the page sign-in started on). Those two ride across the redirect in localStorage (`cu-sign-in-origin`), so they're empty when the email link is opened in another browser. Also `recipe_favorite`, `bar_item`, `bar_claim`, `recipe_rating`, `account_delete`. Each event name needs a trigger in GTM or it never reaches GA4.

## Images

- A published recipe with no main photo is a real page with limits (`utils/recipePhoto.js`): it shows `public/recipe-photo-coming-soon.svg` and a "haven't photographed this one yet" line, is `noindex` with no Recipe JSON-LD, and is left out of the sitemap, the recipe listings, category pages, the homepage, related recipes, and blog recipe strips. It still shows in My Bar, favorites, and at its own address. Adding a photo in Strapi makes it a normal recipe at the next build.

- `next/image` uses the custom loader in `image-loader.js`, which serves sizes straight from Cloudinary (and Amazon) so Vercel's optimizer isn't billed. It chains its transform after any already in the URL.
- A Cloudinary URL used outside `next/image` (og:image, JSON-LD) goes through `utils/cloudinaryOptimize.js`; `cloudinarySocialImage` crops square recipe photos to 1200x630.
- New remote image hosts need a `remotePatterns` entry in `next.config.js`.

## SEO conventions

- Each page sets its own `<title>`, description, canonical (from `utils/siteUrl.js`) and Open Graph tags in `next/head`, plus JSON-LD: Recipe, BlogPosting, Review/Product, DefinedTermSet for glossaries, and breadcrumbs through `utils/breadcrumbJsonLd.js`.
- `dateModified` uses the hand-set `lastUpdated` field, never Strapi's `updatedAt`, which bumps on any save.
- Account pages are `noindex`.

## Visitor accounts (Supabase)

- `utils/accountStore.js` is the single store for sign-in state, favorites and My Bar, read with `useAccount()`. It lazy-loads `utils/supabaseClient.js` only when a saved session exists, the visitor opens sign-in, or they land on `/account/callback`, so signed-out visitors never download the Supabase library. Don't import `supabaseClient` anywhere else.
- `accountsEnabled` is false without the two public env vars; gate account UI on it.
- Sign-in is email link or Google, implicit flow on purpose (a link opened on another device still works). Both return to `/account/callback?next=...`, and `utils/safeNextPath.js` guards the redirect. `next` is the account home (`/account`) unless sign-in was opened with `openSignIn({ returnHere: true })` (a heart tap) or from an account page, which return to the page they were on.
- `supabase/schema.sql` defines `favorites` (by recipe slug) and `bar_items` (by Bar Item key from Strapi) with row level security, so the browser talks to Supabase directly with the anon key. Run it by hand in the Supabase SQL editor.
- `pages/api/account/delete.js` is the only place the service role key is used. It deletes the account the caller's token belongs to and nothing else.
- My Bar: the checklist is the `bar-item` type in Strapi (name, key, sortOrder, matchWords, excludeWords, brands, and an optional `product` for the shopping list), each under a `bar-group` (name, handle, sortOrder) that supplies the heading. The `spirits` and `bitters` group handles are used by the matching (`data/barIngredientRules.js`) and must not be renamed. Supabase saves only the `key`, so never change a key; renaming an item is safe. `utils/recipeBarNeeds.js` reads each recipe's `cocktailIngredients` lines at build time into the item keys it needs, and `utils/matchRecipesToBar.js` shows a recipe only when every one is ticked (`bottleUnlockRecipes` lists what one more bottle would add). Alcohol only for now: items with no `matchWords` (syrups, juices, mixers) aren't checked. Recipes built on a flavored bottle never match. A THC recipe needs the `thc-spirit` or `thc-drink-mix` kind (decided per line by `THC_DRINK_MIX` in `data/barIngredientRules.js`, not by match words); a canned THC drink line still blocks, and so does any THC line while those two kinds aren't in Strapi. My Bar also works signed out: the ticks are kept in the browser (`cu-local-bar` in localStorage, a list of keys) and `state.bar` holds them in the same shape, so the page and the matching don't care which it is. At sign-in `loadBar` adds them to the account's `bar_items` and clears the browser copy; signing in never unticks anything. The nav shows a top-level My Bar link for everyone; signed in it's also in the account menu, and between 1000 and 1279px wide the top-level one is hidden for signed-in visitors because "Hi Name" doesn't leave room for six items.
- Bottles: since the `my-bar-enhancements` work, spirits, liqueurs, vermouth, and bitters are tracked as bottles, one row each in `bar_bottles` (item key, name, sealed, fill percent, size in ml, optional location), capped at 1,000 per account by a trigger in `supabase/schema.sql`. Recipe matching runs off the kinds of bottles on the shelf (`utils/barShelf.js`, `components/Account/Bottles/`); `bar_items` now only holds the plain ticks (syrups, juices, mixers), and old spirit ticks there are ignored. Bottle ids are made in the browser (`newBottleId` in `utils/accountStore.js`), signed out as well (`cu-local-bottles` in localStorage), so the sign-in merge is an upsert that can't duplicate. A failed load sets `bottlesError` (retry with `reloadBottles`); a failed level save rolls back to the last saved value. Brand suggestions come from each Bar Item's `brands` field in Strapi. Events: `bar_bottle_add`, `bar_bottle_remove`, `bar_bottle_claim`. Each recipe also carries `extras`, its non-alcohol lines read at build time (`EXTRA_WORDS` and `GARNISH_LINE` in `data/barIngredientRules.js` map wording to the plain-tick keys; anything else keeps its own words). My Bar shows them as "Also needs" on each recipe card, minus what's ticked under Also on hand, and sorts recipes with the fewest first. Extras never stop a recipe from matching. `utils/exportBar.js` builds the "Download my bar as a spreadsheet" CSV in the browser (bottles and ticks, signed in or out); nothing is sent anywhere.
- My Bar shopping list: `components/Account/ShoppingList` is a yellow legal pad in a drawer that slides out from the right edge of My Bar (it replaced the old One bottle away block). A fixed "Shopping list" tab opens and closes it, Escape closes it unless a Modal is open, and the pad is `inert` while closed. It's closed on every page load. Under 600px the tab is a short horizontal label near the top right, hidden while the drawer is open. "One bottle away" ranks bottle kinds by recipes unlocked (`bottleUnlockRecipes`), leaving the THC kinds (`THC_KEYS`) out unless the shelf already has a THC bottle; "For recipes you can already make" ranks the plain-tick items those recipes still need (`pantryShoppingList`), and its tick box calls `setBarItem`, so crossing an item off checks it under Also on hand. A "Get it on Amazon" button shows for a Bar Item whose `product` relation in Strapi points at a published product; the link is that product's `AmazonLink`. `utils/loadBarItems.js` asks for the relation first and falls back to the older queries, so the site builds against a CMS that doesn't have the field. The pad's handwriting font is Caveat through `next/font`, loaded by that component only. Every line is 44px tall so text sits on the ruled background, which scrolls with the list; don't rotate the pad, it breaks the ruled lines.
- My Bar first steps: `components/Account/FirstSteps` shows a welcome block above the shelf while it has fewer than `STEP_BOTTLES` (5) bottles: the free line, a button styled as a search field that opens Add a bottle, starter kinds (`STARTER_KEYS` in `data/barShelf.js`, each opening Add a bottle on that kind), the match count, three steps (first bottle, five bottles, one Also on hand tick), and a link to `DEMO_BAR_PATH`. `/account/my-bar?from=<recipe slug>` (the recipe page's nudge sends it) adds a "Start with the X" box listing that recipe's bottle needs; `?seen=<count>` (the shared bar's "What does yours make?" link) changes the headline. `StaplesPrompt` lists the plain ticks the matched recipes need most until three are ticked. The signed-out "saved on this device" line waits until there's a bottle or a tick. In Add a bottle, typing a syrup, juice, or mixer (by `EXTRA_WORDS` or the item's name) offers an "Also on hand. Check it off" row, and results rank whole-name starts, then word starts, then the rest.
- My Bar badges: `utils/barBadges.js` lists them (`BADGES`: bottle counts of 1, 5, 10, 25, 50, and 100, and matched-recipe counts of 10, 25, 50, and 100) and `badgeProgress` works them out on the page from the shelf and the match count, so nothing is saved to the account and a badge goes away if the count drops. `components/Account/Badges` has the row above the shelf (from `STEP_BOTTLES` bottles up: the top badge of each kind, a count, the next one, and "See all badges"), the overlay list in the shared Modal, and the new-badge toast. The ids already shown are kept per browser in `cu-bar-badges`; a browser with no list starts with whatever is earned, so an existing bar gets no toasts for old badges. A new badge shows for 10 seconds, inside Add a bottle's toast while that form is open and as a floating bar otherwise. No analytics event yet.
- Signing in with bottles on the device: an empty account takes them all without asking. If the account already has bottles, nothing is merged; `state.deviceMerge` (`count`, and `same` for names the account already has) makes My Bar open `components/Account/Bottles/DeviceMerge`, and `resolveDeviceMerge('all' | 'new' | 'none')` does what the person picks. Closing the dialog leaves the bottles on the device and a "Decide now" line on the page. `state.bottlesLeftOut` counts bottles a full account couldn't take. Event: `bar_bottle_merge` with `merge_choice`.
- A heart tapped while the saved session is still loading is held (`heartWhileLoading` in the store) and applied once favorites load; sign-in only opens if the session turns out to be gone.
- Errors: `reportError(where, error)` in `utils/analytics.js` pushes an `app_error` event (`error_where`, `error_code`, `error_message`, `page_path`). The store's `setState` reports whenever `barError`, `bottlesError`, or `favoritesError` turns on, and `components/ErrorBoundary` (wrapped around every page in `_app.js`) reports `page_crash` and shows a reload screen. It needs a GTM trigger like any other event.
- Email sign-in by code: with `NEXT_PUBLIC_SIGN_IN_CODE=1` the "Check your inbox" screen also takes the code from the email (`signInWithCode`, which fires `login` or `sign_up` with method `email_code`). Only turn it on once the Supabase email templates include `{{ .Token }}`. The wrong-browser warning and "Use a different email" show either way.
- My Bar recipe counts: `rankBarMatches` in `utils/matchRecipesToBar.js` orders matches by fewest extras, then recipes with a photo first, for My Bar and the shared page. "You can make N" counts only recipes with nothing left under Also needs; the rest are "more with a few extras". The recipe list has an All and Ready now switch when both kinds exist, and each card's note is a green "You have everything" or a purple "Also needs" line. The cards are `components/Account/BarRecipes/BarRecipeCard`, a compact style for My Bar and the shared page only: thumbnail rows under 900px (two columns from 600px), four across with the photo on top from 900px, eight shown before "Show all".
- My Bar undo: removing a bottle shows a floating "Removed X. Undo" bar for 12 seconds, except while the shelf's bottle panel is open, when the same line shows inside the panel (`undo` on `ProductCard`) so it never covers it. Name and Kind are behind the panel's "Edit name or kind" link.
- My Bar keyboard: `styles.page` on the My Bar wrapper gives every control a 3px purple `:focus-visible` ring (shelf bottles get a pale teal one). Escape closes the shelf's bottle panel and returns focus to its bottle. `UndoButton` takes focus when it appears, so Undo is reachable by keyboard inside its 12 seconds.
- My Bar at size: the search row (`BarToolbar`: search, a "Jump to" picker, and Filter) sticks to the top while the shelf section is on screen. Jump targets carry `data-jump` with a kind heading id (the first bottle of each kind on the shelf, each kind heading in the list) and only exist when sorting by kind. The Shelf or List choice, the sort, and the filters (kind, place, status) are remembered per browser in localStorage (`cu-bar-view`); search is not. Until someone picks a view, My Bar opens in List under 600px wide and Shelf above that. Kind headings in the list stick under the search row (`top: 62px`, the row's height). The list is two columns from 900px, and an open row spans both.
- Sharing a bar: a row in `bar_shares` (handle, optional title, `show_levels`) turns on a public, read-only page at `/bar/<handle>`; deleting the row turns it off. `next.config.js` rewrites `/bar/:handle` to the one static page `pages/bar/shared.js`, which reads the handle from the address in the browser and calls the `shared_bar` Postgres function with a plain `fetch` and the anon key (`utils/sharedBar.js`), so visitors never download the Supabase library. Nobody can read another person's rows directly: `shared_bar` is the only way in, and it returns bottle names and kinds, the plain ticks, and the title, never locations, ids, or emails. With `show_levels` off it returns one entry per bottle name with no counts or fill levels, and leaves empties out. The page is `noindex`. The Share button and its panel are `components/Account/ShareBar`, in the My Bar shelf heading right beside Add a bottle once there's a bottle (icon only on phones, filled teal while sharing is on; its form opens in the shared Modal); signed out, the panel asks for sign-in with the `share_bar` trigger; `loadShare`, `saveShare`, and `stopShare` are in `utils/accountStore.js`. Reserved handles are listed in both `utils/sharedBar.js` and the table's check in `supabase/schema.sql`. Event: `bar_share` with `share_action` (on, off, copy).
- Ratings: `recipe_votes` and `recipe_rating_baselines` have no browser access at all; only `pages/api/rate.js` reads and writes them, with the service role key. Signed-in votes are one per recipe per account. Signed-out votes are one per recipe per visitor per day, keyed by a daily hash of the IP. The browser keeps each signed-out vote's id in localStorage, and at sign-in `claimStoredRatings` sends them to `/api/rate` (`{ claim: [...] }`), which moves those votes onto the account without changing any totals. Only a vote with its id can be claimed; nothing is matched on the IP hash alone. Rows carry a `source` (the Strapi host), so votes cast under `npm run dev:local` never count toward production. If Supabase isn't set up (the service role key is missing, or `schema.sql` hasn't been run), `/api/rate` still counts a vote by adding it to the recipe's total in Strapi; that vote has no row, so the widget gets no `voteId` back and doesn't offer a change. If Supabase is set up but unreachable, the vote fails instead, because a vote counted that way would be dropped at the next recount. The store exposes `rateRecipe`, `loadMyRating` and `loadRatedRecipes` (every rating a person has given, from `GET /api/rate` with no slug; the account home's "Your top rated" row uses it).

## Layout and styles

- Pages wrap their content in `components/ContentWrapper.js`: ban bar, header, `<main>`, optional quote callout (`showCallout`, `quoteTag`), footer.
- Small forms open in `components/Modal/Modal.js`, never inline: a native `<dialog>` with a title, an X, Escape and backdrop click to close, an optional `doneLabel` footer button, and `wide`. It's a centered box at every width (Bonnie didn't want a bottom sheet on phones). Mount it only while it's open (`{open && <Modal …>}`); it returns focus to whatever opened it. On desktop it focuses the first `[data-autofocus]` field, otherwise its title. My Bar uses it for Add a bottle, Share, Edit name or kind, Also on hand, and Edit locations.
- My Bar bottle names: `utils/bottleNames.js` compares a typed name with the known ones (each kind's `brands`, plus the person's own bottles in the add form). The same name ignoring capitals, accents, and punctuation is saved in the known spelling without asking. A near miss (a letter or two off, or an extra word like the kind's name) shows a "Did you mean" line with Use that and Keep mine, in Add a bottle and in Edit name or kind. Names whose numbers differ are never offered, and two equally close names offer nothing.
- Components live in `components/<Name>/<Name>.js` with `<Name>.module.scss` beside them. Page-level styles are in `styles/pages/`.
- Colors come from `styles/colors.scss` (brand purple `#8a13a4`, brand teal `#155e65`, each with a 100 to 900 scale); pull them in with `@use`. Global utilities such as `constrained-content`, `text-brand-purple` and `grid-2-4` are in `styles/globals.scss`, `colorUtilities.scss` and `grids.scss`. Font is Montserrat via `next/font`.
- Every `z-index` uses a variable from `styles/zindices.scss` (`raised`, `toast`, `below-sticky`, `sticky`, `floating`, `popup`, `nav`, `logo`, `drawer`, lowest to highest); never a bare number. Add a new layer there.
- `styles/print.scss` handles printing recipes.

## Working in this repo

- Write new code without comments. The code should read clearly without them; explain anything non-obvious in the chat reply instead. Leave existing comments alone unless asked.
- Notes, drafts and one-off scripts don't belong in this repo.
