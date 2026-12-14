// One entry per Amazon product category. slug is the URL segment
// (/home-bar-supplies/<slug>), dbValue matches Strapi's ProductCategory field.
const PRODUCT_CATEGORIES = [
  {
    slug: 'bar-tools',
    dbValues: ['bar_tools'],
    name: 'Bar Tools',
    metaDescription:
      'The shakers, jiggers, strainers, and mixing glasses I actually use on camera. Tested bar tools for building a home cocktail setup that lasts.',
    intro:
      'A good shaker and an accurate jigger will do more for your cocktails than any exotic bottle. These are the tools I reach for in every video.',
    guideHeading: 'The tools I use in almost every drink',
    guide: `If you're starting from nothing, get a shaker set and a jigger. Those two are in more of my recipes than everything else here combined.

- **The Japanese-style double jigger** is what I measure with in pretty much every video. The lines inside are easy to read, so you can hit a quarter or three quarter ounce without guessing.
- **The Boston shaker set** is two tins that seal tight, and it's what I use for anything with juice, egg white or cream, like the [Pink Lady](/cocktail-recipes/pink-lady) or an [espresso martini](/cocktail-recipes/espresso-martini-recipe).
- **A fine mesh strainer** catches the little ice chips and pulp when you double strain a shaken drink into a coupe, like a [Gimlet](/cocktail-recipes/gimlet) or an [Aviation](/cocktail-recipes/aviation-cocktail).
- **A mixing glass and bar spoon** are for stirred drinks, like a [negroni](/cocktail-recipes/negroni-cocktail-recipe) or an [old fashioned](/cocktail-recipes/root-beer-old-fashioned).
- **A muddler** is for mint and fruit, like in a [mint julep](/cocktail-recipes/mint-julep) or a [bourbon blackberry smash](/cocktail-recipes/bourbon-blackberry-smash).
- **A peeler with a channel knife** makes the citrus twists and peels on top of a drink like the [Sazerac](/cocktail-recipes/sazerac-cocktail-recipe).

After that it's the fun stuff. The skull smoker is the one I use for [smoked old fashioneds](/cocktail-recipes/smoked-old-fashioned), and there's a full [review](/reviews/skull-cocktail-smoker-kit-review) plus a [roundup of smoker kits](/blog/best-cocktail-smoker-kits). The [Flavour Blaster](/reviews/flavour-blaster-mini-review) makes the smoke bubbles on top of fruity drinks, and a Lewis bag and mallet is how I crush ice for juleps and the [Painkiller](/cocktail-recipes/thc-painkiller).`,
  },
  {
    slug: 'glassware',
    dbValues: ['glassware'],
    name: 'Glassware',
    metaDescription:
      'Coupes, rocks glasses, and highballs that make home cocktails feel like bar cocktails. The glassware you see in Cocktail Underground videos.',
    intro:
      'The right glass changes how a drink feels in your hand. These are the coupes, rocks glasses, and highballs you see in my videos.',
    guideHeading: 'Which glasses to get first',
    guide: `You don't need a glass for every drink. Three or four kinds will cover almost everything, and the [types of bar glasses](/blog/types-of-bar-glasses) guide goes through all of them.

- **Coupes** are the glass I use the most by far. Anything shaken and served up goes in one, like a [Naked and Famous](/cocktail-recipes/naked-and-famous-cocktail) or a [Pink Lady](/cocktail-recipes/pink-lady).
- **Rocks glasses** are for anything over a big cube, like an [old fashioned](/cocktail-recipes/root-beer-old-fashioned).
- **Tall glasses** like the Libbey Pisa are for highballs and anything topped with soda, like a [John Daly](/cocktail-recipes/john-daly-cocktail) or the [Azalea](/cocktail-recipes/azalea-masters-cocktail).
- **Martini glasses** are for a [gin martini](/cocktail-recipes/gin-martini), a [cosmo](/cocktail-recipes/cosmopolitan-cocktail-recipe) or a [pornstar martini](/cocktail-recipes/pornstar-martini).

After that it's the fun stuff. Julep cups get their own [roundup](/blog/mint-julep-cups), the skull glass comes out for the [black margarita](/cocktail-recipes/black-margarita-squid-ink) and the rest of my [Halloween cocktails](/blog/halloween-cocktails), and the flight board is how I did the [Lynchburg Lemonade](/cocktail-recipes/lynchburg-lemonade) flight with four different Jack Daniel's.

A lot of my favorite glasses are thrifted, so check the thrift store before you buy a whole set.`,
  },
  {
    slug: 'ice-molds',
    dbValues: ['ice_molds'],
    name: 'Ice Molds',
    metaDescription:
      'Large cube and sphere ice molds for slow-melting, bar-quality cocktail ice at home. The molds I use for old fashioneds and stirred drinks.',
    intro:
      'Big, slow-melting ice is the cheapest upgrade a home bar can make. These molds turn out the cubes and spheres in my stirred drinks.',
    guideHeading: 'How I pick ice molds',
    guide: `The big thing is size. A 2 inch cube or a big sphere melts a lot slower than regular freezer ice, so a stirred drink like an [old fashioned](/cocktail-recipes/dr-pepper-old-fashioned) or a [negroni](/cocktail-recipes/coffee-negroni) stays cold without getting watered down halfway through.

The Clear Ice Ball Maker is the one I use the most. It's in almost every old fashioned and negroni on the site, including the [I'm Just Ken Old Fashioned](/cocktail-recipes/im-just-ken-old-fashioned) and the [Purple Negroni](/cocktail-recipes/purple-negroni). If you'd rather have cubes, the ClearlyFrozen tray makes ten 2 inch clear cubes at a time, and it's what I used for the [Irish Maid](/cocktail-recipes/irish-maid).

Clear ice isn't just for looks. It's clear because the air and impurities get pushed out as it freezes, so it melts more evenly too. Most clear ice molds freeze from the top down in an insulated box, so give them about a full day in the freezer.

And then there are the fun ones. The golf ball mold is how I made the [Water Hazard](/cocktail-recipes/water-hazard-cocktail) for the Masters, and I use the skull mold all year.`,
  },
  {
    slug: 'bitters',
    dbValues: ['bitters'],
    name: 'Bitters',
    metaDescription:
      'Cocktail bitters worth owning, from the essentials to the fun stuff. What I keep in rotation for old fashioneds, Manhattans, and experiments.',
    intro:
      'Bitters are the spice rack of the bar. Start with the classics, then branch out. This is what stays in my rotation.',
    guideHeading: 'Where to start with bitters',
    guide: `If you're only going to buy one bottle, get Angostura. It's in more of my recipes than any other bitters, from a [whiskey sour](/cocktail-recipes/whiskey-sour-recipe) to a [Sidecar](/cocktail-recipes/sidecar-cocktail) to the [Vieux Carré](/cocktail-recipes/vieux-carre-cocktail).

Orange bitters are the second bottle I'd get. They're what goes in a [gin martini](/cocktail-recipes/gin-martini), and they work in most old fashioneds too. The Angostura two-pack gets you both for about the price of one.

Peychaud's is the third. You need it for a [Sazerac](/cocktail-recipes/sazerac-cocktail-recipe), and it's in the Vieux Carré too.

After that it's the fun stuff:

- **Tiki bitters:** Bittermens Elemakule goes in my tiki drinks, like the [Hibiscus Daiquiri](/cocktail-recipes/hibiscus-daiquiri) and the drinks in my [mai tai variations](/blog/mai-tai-variations) post.
- **Lavender bitters:** for the [Lavender Gin Sour](/cocktail-recipes/lavender-gin-sour).
- **Jack Daniel's bitters:** for the [Jack Daniel's Blackberry Old Fashioned](/cocktail-recipes/jack-daniels-blackberry-old-fashioned).

A bottle of bitters lasts a really long time, since you only use a couple of dashes per drink.`,
  },
  {
    slug: 'syrups',
    dbValues: ['syrups'],
    name: 'Syrups',
    metaDescription:
      'Ready-made cocktail syrups that taste like you made them yourself: orgeat, demerara, and more. My picks for when there is no time to simmer.',
    intro: 'I make syrups when I can, but the store-bought ones here have earned a place on my shelf for busy nights.',
    guideHeading: 'When I buy syrups instead of making them',
    guide: `Some syrups are a lot of work to make, and the store-bought ones are just as good, so these stay on my shelf.

- **Orgeat** is the big one. Making it from scratch means blanching and grinding almonds, and the Liber & Co. one is in almost every [mai tai](/cocktail-recipes/how-to-make-a-mai-tai) variation I've made.
- **Agave nectar** goes in the margaritas on the site, like the [spicy margarita](/cocktail-recipes/spicy-margarita-cocktail-recipe) and the [Chinola passion fruit margarita](/cocktail-recipes/passion-fruit-margarita-chinola).
- **Grenadine** should be pomegranate, not red corn syrup. The Liber & Co. one is real pomegranate, and it's what I use in a [Singapore Sling](/cocktail-recipes/singapore-sling) or a [Hurricane](/cocktail-recipes/hurricane-cocktail).
- **Ginger syrup** gives you a strong ginger kick without watering the drink down, like in the [THC Penicillin](/cocktail-recipes/thc-penicillin).
- **Vanilla** is my shortcut for [Ramos Gin Fizz](/cocktail-recipes/ramos-gin-fizz) riffs and [pornstar martinis](/cocktail-recipes/mango-pornstar-martini).
- **Cream of coconut** is a must for a Painkiller or a piña colada.`,
  },
  {
    slug: 'garnishes',
    dbValues: ['garnishes'],
    name: 'Garnishes',
    metaDescription:
      'Cocktail cherries, dehydrated citrus, and other garnishes that finish a drink properly. The jars I keep stocked for home bartending.',
    intro: 'A garnish is the first thing you taste with your eyes. These are the cherries and citrus I keep stocked.',
    guideHeading: 'The garnishes I actually use',
    guide: `A garnish doesn't have to be fancy, but a few are worth buying instead of making do.

- **Luxardo cherries** are the one I'd buy first. They're nothing like the bright red cherries from the grocery store, and they go in old fashioneds, Manhattans and anything else that calls for a cherry, like the [New Riff malted rye Manhattan](/cocktail-recipes/new-riff-malted-rye-manhattan) and the [Root Beer Old Fashioned](/cocktail-recipes/root-beer-old-fashioned). Just use the cherry, not a spoonful of the syrup, unless the recipe asks for it.
- **Tajín** goes on the rim of my spicy margaritas, like the [Ancho Reyes spicy margarita](/cocktail-recipes/ancho-reyes-spicy-margarita) and the [mango jalapeño margarita](/cocktail-recipes/mango-jalapeno-margarita).
- **Good cocktail picks** make a garnish look finished. I use the gold ones on my [Lynchburg Lemonades](/cocktail-recipes/jack-daniels-honey-lemonade), and the golf ball picks and stirrers on the [Water Hazard](/cocktail-recipes/water-hazard-cocktail) and the [John Daly](/cocktail-recipes/john-daly-cocktail).
- **Fruity Pebbles** are on here because they work as a rim and as an infusion, like in the [cereal negroni](/cocktail-recipes/cereal-negroni) and the [Fruity Pebbles pornstar martini](/cocktail-recipes/fruity-pebbles-pornstar-martini).
- **Toothache plant flowers**, also called buzz buttons, make your mouth tingle and go numb for a minute. I grow mine from seed, and they're in the [Buzz Button mojito](/cocktail-recipes/buzz-button-toothache-plant-mojito).

The rest are for holidays, like the Halloween straws and umbrellas in my [Halloween cocktails](/blog/halloween-cocktails), and the edible glitter for anything that needs to sparkle.`,
  },
  {
    slug: 'appliances',
    dbValues: ['appliances'],
    name: 'Appliances',
    metaDescription:
      'The juicers, ice makers, and small appliances that earn their counter space in a home bar. Gear I use for cocktail prep, tested honestly.',
    intro:
      'Counter space is precious, so an appliance has to earn its spot. These are the ones that pull their weight in my prep.',
    guideHeading: 'What earns counter space',
    guide: `I only keep an appliance out if I use it for more than one drink.

The nugget ice maker is the one I'd buy again first. Crushed and nugget ice is what makes tiki drinks, juleps and mojitos work, and I use my GE Profile Opal for everything from a [Mai Tai](/cocktail-recipes/how-to-make-a-mai-tai) to a [Jungle Bird](/cocktail-recipes/jungle-bird) to the [Jack Daniel's Honey Lynchburg Lemonade](/cocktail-recipes/jack-daniels-honey-lemonade). I also tested the ecozy Mistalo Drop Core next to it, and the full comparison is in my [ecozy Mistalo review](/reviews/ecozy-mistalo-nugget-ice-maker-review).

The espresso machine is the other one that gets used constantly, mostly for espresso martinis. Freshly brewed espresso makes the best crema on top, and it's in every version on the site, from the [classic espresso martini](/cocktail-recipes/espresso-martini-recipe) to the [Waffle House](/cocktail-recipes/waffle-house-espresso-martini) one.

The Brita pitcher is for better tasting ice, and so I'm not putting hard water into my ice makers.`,
  },
  {
    slug: 'cocktail-books',
    dbValues: ['cocktail_books'],
    name: 'Cocktail Books',
    metaDescription:
      'The cocktail books I actually cook from: recipes, technique, and history worth shelf space. Where my own drink ideas get their start.',
    intro:
      'Most of what I know about drinks started in one of these books. Recipes, technique, and enough history to argue about.',
    guideHeading: 'What each book is good for',
    guide: `**Cocktail Codex** breaks cocktails down into six basic templates, so it's the one for understanding why drinks work and making up your own.

**Death & Co** and **The PDT Cocktail Book** are recipe books from two of the best-known cocktail bars in New York.

For tiki, there's **Smuggler's Cove**. It's where my [Suffering Bastard](/cocktail-recipes/suffering-bastard-tiki-drink) comes from, and it's all over my [mai tai variations](/blog/mai-tai-variations) post along with **Liquid Vacation** from Frankie's Tiki Room in Las Vegas.

**Liquid Intelligence** is the science one, with clear ice, clarifying and carbonating. **Meehan's Bartender Manual** covers how a bar actually runs, plus a lot of recipes.`,
  },
  {
    // Combined bucket: covers both the juices and teas values in Strapi.
    slug: 'mixers',
    dbValues: ['juices', 'teas'],
    name: 'Mixers',
    metaDescription:
      'Juices, teas, and other mixers that hold up in cocktails when fresh is not an option. What I keep on hand between grocery runs.',
    intro:
      'The non-boozy half of the drink matters just as much. Juices that hold up when the fruit bowl is empty, and teas for hot cocktails, syrups, and infusions.',
    guideHeading: "What's worth buying instead of making",
    guide: `Fresh juice is always best, but a few of these are hard to find fresh, and some are things you'd never make yourself anyway.

- **Liquid egg whites** are the one I use the most. A carton means no cracking and separating eggs, and it's in every sour and fizz on the site, like the [whiskey sour](/cocktail-recipes/whiskey-sour-recipe), the [Pink Lady](/cocktail-recipes/pink-lady) and the [matcha Ramos Gin Fizz](/cocktail-recipes/matcha-ramos-gin-fizz-recipe).
- **Yuzu juice** is close to impossible to find fresh in the US, so the bottled one is the way to go. It's in the [matcha yuzu whiskey sour](/cocktail-recipes/matcha-yuzu-whiskey-sour) and the [pineapple mezcal margarita](/cocktail-recipes/pineapple-mezcal-margarita).
- **Pineapple juice** in little cans means you're not opening a big carton for one drink. It's in the [Chartreuse Swizzle](/cocktail-recipes/chartreuse-swizzle) and the [pineapple habanero Ranch Water](/cocktail-recipes/pineapple-habanero-ranch-water).
- **Tart cherry and pomegranate juice** add color and a sour edge, like in the [Blood of My Enemies whiskey mule](/cocktail-recipes/blood-of-my-enemies-whiskey-mule) and the [pomegranate margarita](/cocktail-recipes/pomegranate-margarita).
- **Sparkling orange sodas** like San Pellegrino Aranciata are what make the [Bitter Bianco negroni spritz](/cocktail-recipes/bitter-bianco-negroni-spritz) work.

The teas are for more than hot drinks. The matcha goes in the [Matcha Man](/cocktail-recipes/matcha-man), and the smoky Lapsang Souchong is in the [THC Penicillin](/cocktail-recipes/thc-penicillin).`,
  },
];

export default PRODUCT_CATEGORIES;
