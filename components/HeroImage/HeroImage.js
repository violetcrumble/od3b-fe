import { getImageProps } from 'next/image';
import Link from 'next/link';
import trackEvent from '../../utils/analytics';
import styles from './HeroImage.module.scss';
import cloudinaryImageLoader from '../../image-loader';
import SITE_URL from '../../utils/siteUrl';

const heroes = {
  default: {
    image:
      'https://res.cloudinary.com/onedrinkthreebars/image/upload/v1789734081/homepage_hero_ranch_water_14b5b993b5.jpg',
    alt: 'Ranch Water Cocktail',
    heading: 'Empowering you to create craft cocktails at home',
    cta: {
      key: 'youtube',
      label: 'Watch Our YouTube Videos',
      href: 'https://www.youtube.com/channel/UCicZ2KV8_1cIKPI_82KI_AQ',
      external: true,
    },
  },
  halloween: {
    image:
      'https://res.cloudinary.com/onedrinkthreebars/image/upload/v1789920286/homepage_hero_halloween_01a9bc1af5.jpg',
    alt: 'Halloween rum cocktail in a skull glass',
    heading: 'Halloween cocktails from the basement',
    cta: { key: 'halloween', label: 'Halloween Cocktails', href: '/blog/halloween-cocktails' },
  },
  christmas: {
    image:
      'https://res.cloudinary.com/onedrinkthreebars/image/upload/v1796584777/homepage_hero_christmas_desktop_d903e4a1c2.jpg',
    mobileImage:
      'https://res.cloudinary.com/onedrinkthreebars/image/upload/v1796584778/homepage_hero_christmas_mobile_e0291312e1.jpg',
    alt: 'Christmas martini with a Santa ornament on the basement bar, with a lava lamp and tree lights',
    heading: 'Christmas cocktails from the basement',
    cta: {
      key: 'christmas',
      label: 'Christmas Cocktails',
      href: '/blog/christmas-cocktails',
    },
  },
  newYear: {
    image: '/hero4.jpg',
    alt: "Four sparkling cocktails lined up on the bar for New Year's Eve",
    heading: "New Year's Eve cocktails from the basement",
    cta: { key: 'new_year', label: 'French 75 Recipe', href: '/cocktail-recipes/french-75-cocktail-recipe' },
  },
};

// Set to 'halloween' for October and 'christmas' for December; the entries above stay for next year.
export const activeHero = 'newYear';
const hero = heroes[activeHero];
const heroBanner = hero.image;

// The homepage's social preview uses the same photo, cropped to the 1200x630 card.
export const heroShareImage = heroBanner.startsWith('/')
  ? `${SITE_URL}${heroBanner}`
  : heroBanner.replace('/upload/', '/upload/c_fill,w_1200,h_630,q_auto,f_auto/');

// deviceSizes stops at 1200; the hero is the one image that needs its full 1600.
const heroFull = cloudinaryImageLoader({ src: heroBanner, width: 1600 });

// Phones (below the 900px desktop breakpoint) get the hero's own mobile crop when it has one.
const heroMobileSrcSet = hero.mobileImage
  ? [640, 828, 1080, 1200].map((w) => `${cloudinaryImageLoader({ src: hero.mobileImage, width: w })} ${w}w`).join(', ')
  : null;

export default function HeroImage() {
  const { props: heroProps } = getImageProps({
    src: heroBanner,
    alt: '',
    fill: true,
    loading: 'eager',
    sizes: '100vw',
    className: styles.heroImg,
  });

  return (
    <div className={`${styles.hero} ${styles[activeHero] || ''}`}>
      <picture>
        {heroMobileSrcSet && <source media="(max-width: 899px)" srcSet={heroMobileSrcSet} sizes="100vw" />}
        <img
          {...heroProps}
          fetchpriority="high"
          srcSet={`${heroProps.srcSet}, ${heroFull} 1600w`}
          src={heroFull}
          alt={hero.alt}
        />
      </picture>

      <div className={styles.heroContent}>
        <h1>{hero.heading}</h1>
        <div className={styles['hero-buttons']}>
          <Link
            href="/alcohol-alternatives"
            className={styles['thc-button']}
            onClick={() => trackEvent('hero_cta_click', { cta: 'alcohol_alternatives' })}
          >
            Alcohol Alternatives
          </Link>
          <Link
            href={hero.cta.href}
            {...(hero.cta.external && { target: '_blank', rel: 'noopener noreferrer' })}
            className={styles['youtube-button']}
            onClick={() => trackEvent('hero_cta_click', { cta: hero.cta.key })}
          >
            {hero.cta.label}
          </Link>
        </div>
      </div>
    </div>
  );
}
