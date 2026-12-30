import Head from 'next/head';
import SITE_URL from '../../utils/siteUrl';
import { heroShareImage } from '../HeroImage/HeroImage';

export const SITE_NAME = 'Cocktail Underground';

export default function Seo({ title, description, path, image = heroShareImage, type = 'website', children }) {
  const url = `${SITE_URL}${path}`;

  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={title} />
      <meta property="og:type" content={type} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content={SITE_NAME} />
      {image && <meta property="og:image" content={image} />}
      {children}
    </Head>
  );
}
