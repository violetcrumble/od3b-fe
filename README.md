# 💀🍸 Cocktail Underground

The code behind [cocktailunderground.com](https://www.cocktailunderground.com), the companion site to the [Cocktail Underground](https://www.youtube.com/@CocktailUnderground) YouTube channel.

Recipes from the videos, buying guides, gear reviews, a state-by-state guide to THC drink laws, and **My Bar**, a free tool that tracks the bottles on your shelf and tells you what you can make with them.

Built and run by one person, [Bonnie Mellott](https://www.cocktailunderground.com/about), mostly between shoots.

## What's on the menu

|                                                                        |                                                                                       |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 🥃 **[Recipes](https://www.cocktailunderground.com/cocktail-recipes)** | Every drink from the channel, with the video, a printable card, and star ratings      |
| 🍾 **[My Bar](https://www.cocktailunderground.com/account/my-bar)**    | Add your bottles, see what you can make tonight and what one more bottle would unlock |
| 📝 **[Articles](https://www.cocktailunderground.com/blog)**            | Buying guides, roundups, and deep dives                                               |
| 🔧 **[Reviews](https://www.cocktailunderground.com/reviews)**          | Bar gear and drinks, tested on camera                                                 |
| 🌿 **[THC drinks](https://www.cocktailunderground.com/thc-drinks)**    | Recipes, reviews, and where they're legal                                             |
| 🛒 **[Shop](https://www.cocktailunderground.com/home-bar-supplies)**   | The home bar gear used in the videos                                                  |

## My Bar, the fun part

My Bar is the feature this repo has been growing around lately. It's free, with no paid tier and nothing locked.

- **A drawn shelf.** Every bottle is an SVG with its own shape and liquid color, filled to the level you set. Sealed backups stack behind the open one.
- **Exact bottles.** Brand, size, how full, sealed or open, and where in the house it lives.
- **Recipes that know your bar.** Each recipe's ingredient lines are read at build time into the kinds of bottles it needs. "2 oz rye" needs rye. "2 oz whiskey" takes any of them. An aged rum and a dark rum cover for each other.
- **"Also needs."** Limes, simple syrup, and the rest show up on each recipe card, fewest extras first.
- **Works signed out.** Your bar lives in the browser until you sign in, then it moves to your account without duplicating anything.
- **Yours to take.** One button downloads the whole bar as a spreadsheet.

The matching rules are in [`data/barIngredientRules.js`](data/barIngredientRules.js), which is the one heavily commented file in the repo, on purpose. Start there if you're curious how "Buffalo Trace rye" ends up as rye and not bourbon.

## The stack

| Layer      | What                                                                                |
| ---------- | ----------------------------------------------------------------------------------- |
| Framework  | [Next.js 16](https://nextjs.org/), Pages Router, plain JavaScript                   |
| Styles     | Sass modules, one beside each component                                             |
| Content    | [Strapi 5](https://strapi.io/) over GraphQL, markdown bodies through react-markdown |
| Accounts   | [Supabase](https://supabase.com/): email link or Google sign-in, row level security |
| Images     | Cloudinary, through a custom `next/image` loader                                    |
| Newsletter | Beehiiv                                                                             |
| Hosting    | Vercel                                                                              |

Every page is static. A content change reaches the site at the next build, and there's no test suite, just a careful owner and a preview deploy.

## Run it

You'll need Node 24 and a Strapi instance to read from.

```bash
npm install
```

```bash
cp .env.example .env
```

Fill in `.env` (the Supabase variables are optional; without them the site builds and the account features stay hidden), then:

```bash
npm run dev
```

| Script               | What it does                                          |
| -------------------- | ----------------------------------------------------- |
| `npm run dev`        | Dev server on port 3000                               |
| `npm run dev:drafts` | Same, but shows Strapi drafts with placeholder photos |
| `npm run dev:local`  | Reads a local Strapi at `localhost:1337`              |
| `npm run build`      | Production build                                      |
| `npm run lint`       | ESLint                                                |
| `npm run format`     | Prettier, also run on commit by Husky                 |

The account tables are in [`supabase/schema.sql`](supabase/schema.sql). Run it by hand in the Supabase SQL editor.

## Find your way around

```
pages/        routes, each with its own getStaticProps
components/   one folder per component, styles alongside
graphql/      every Strapi query, in one file
utils/        the account store, recipe matching, affiliate links, SEO helpers
data/         content that lives in code: THC state laws, My Bar rules, bottle shapes
styles/       colors, globals, and page-level Sass
supabase/     the database schema
```

[`CLAUDE.md`](CLAUDE.md) is the long version: how pages get built, the lists in code that content depends on, and the conventions.

## Say hi

[YouTube](https://www.youtube.com/@CocktailUnderground) · [Instagram](https://www.instagram.com/cocktail_underground/) · [TikTok](https://www.tiktok.com/@cocktailunderground) · [Newsletter](https://www.cocktailunderground.com/newsletter)

Some links on the site are affiliate links. The full story is on the [disclosure page](https://www.cocktailunderground.com/disclosure).

Cheers. 🥂
