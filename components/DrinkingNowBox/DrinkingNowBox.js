import Link from 'next/link';
import affiliateLink from '../../utils/affiliateLink';
import styles from './DrinkingNowBox.module.scss';

const LINKS = [
  { href: '/blog/thc-drink-alternatives', label: "What to drink instead of THC drinks: the ones I'm trying now" },
  { href: '/blog/kava-drinks', label: 'Kava drinks: what it tastes like and how I mix it' },
  { href: '/glossary/functional-beverages', label: 'Functional beverage glossary: adaptogens, nootropics, kanna' },
];

export default function DrinkingNowBox({ partners = [], campaign }) {
  const kava = partners.find((partner) => /kava haven/i.test(partner.name));
  const tempters = partners.find((partner) => /tempter/i.test(partner.name));

  return (
    <aside className={styles.box} aria-label="What I'm drinking now">
      <p className={styles.headline}>What I&apos;m drinking now</p>
      {tempters && (
        <p>
          If you&apos;re in Texas, Georgia, or North Carolina,{' '}
          <a
            className="affiliate-link"
            href={affiliateLink(tempters.baseUrl, {
              medium: 'drinking_now_box',
              campaign,
              content: 'tempters',
            })}
            target="_blank"
            rel="sponsored noopener noreferrer"
          >
            Tempter&apos;s
          </a>{' '}
          is the one THC drink I can still point you to. It was shipping within those three states the last time I
          checked.
        </p>
      )}
      <p>
        Most THC brands stopped shipping when the federal ban hit on December 11, so I&apos;ve been trying other stuff
        that takes the edge off without alcohol.{' '}
        {kava ? (
          <a
            className="affiliate-link"
            href={affiliateLink(kava.baseUrl, {
              medium: 'drinking_now_box',
              campaign,
              content: 'kava_haven',
            })}
            target="_blank"
            rel="sponsored noopener noreferrer"
          >
            Kava
          </a>
        ) : (
          'Kava'
        )}
        &apos;s been my favorite so far. Here&apos;s where I&apos;d start:
      </p>
      <ul>
        {LINKS.map((link) => (
          <li key={link.href}>
            <Link href={link.href}>{link.label}</Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
