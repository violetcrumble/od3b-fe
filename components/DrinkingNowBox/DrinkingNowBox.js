import { Fragment } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import affiliateLink from '../../utils/affiliateLink';
import styles from './DrinkingNowBox.module.scss';
import { SPONSORED_REL } from '../../utils/buyLink';

const MEDIUM = 'drinking_now_box';
const ROUNDUP_SLUG = 'thc-drink-alternatives';
const NEXT_ON_MY_LIST = ['Hiyo', 'Recess', 'Sensori', 'Curious Elixirs'];
function headlineFor(campaign = '') {
  if (campaign.includes('willies-remedy')) return "Can't get Willie's anymore? Here's what I'd try.";
  return "Can't find THC drinks in your state? Here's what I'd try.";
}

function contentKey(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
}

function separator(index, total) {
  if (index === 0) return '';
  if (total === 2) return ' and ';
  return index === total - 1 ? ', and ' : ', ';
}

function PartnerLink({ partner, campaign, className, children }) {
  return (
    <a
      className={className}
      href={affiliateLink(partner.baseUrl, { medium: MEDIUM, campaign, content: contentKey(partner.name) })}
      target="_blank"
      rel={SPONSORED_REL}
      data-affiliate-placement={MEDIUM}
      data-affiliate-campaign={campaign}
    >
      {children}
    </a>
  );
}

export default function DrinkingNowBox({ partners = [], campaign }) {
  const kava = partners.find((partner) => /kava haven/i.test(partner.name));
  const tempters = partners.find((partner) => /tempter/i.test(partner.name));
  const next = NEXT_ON_MY_LIST.map((name) => partners.find((partner) => partner.name === name)).filter(Boolean);
  const headline = headlineFor(campaign);

  return (
    <aside className={styles.box} aria-label={headline}>
      <p className={styles.headline}>{headline}</p>
      {tempters && (
        <p>
          If you&apos;re in Texas, Georgia, or North Carolina,{' '}
          <PartnerLink partner={tempters} campaign={campaign} className="affiliate-link">
            Tempter&apos;s
          </PartnerLink>{' '}
          is the one THC drink I can still point you to. It was shipping within those three states the last time I
          checked.
        </p>
      )}
      {kava ? (
        <>
          <div className={styles.lead}>
            {kava.photoUrl && (
              <div className={styles.photo}>
                <Image src={kava.photoUrl} alt="Kava Haven bottle" fill sizes="78px" />
              </div>
            )}
            <div>
              <p className={styles.name}>Kava Haven</p>
              <p className={styles.what}>Kava spirit for mixing. No alcohol, no THC.</p>
              <p className={styles.note}>
                Tastes like strong ginger, lemon, and a little earth. I get an easy, relaxed feeling in my body, nothing
                in my head. It&apos;s not as strong as THC, and I liked it.
              </p>
            </div>
          </div>
          {kava.discountCode && (
            <p className={styles.code}>
              <span>{kava.discountDetails ? `${kava.discountDetails} with code` : 'Use code'}</span>
              <strong>{kava.discountCode}</strong>
            </p>
          )}
          <PartnerLink partner={kava} campaign={campaign} className="button-buy button-block">
            {kava.cta}
          </PartnerLink>
        </>
      ) : (
        <p>
          Most THC brands stopped shipping when the federal ban hit on December 11, so I&apos;ve been trying other stuff
          that takes the edge off without alcohol.
        </p>
      )}
      {next.length > 0 && (
        <p className={styles.next}>
          Next on my list:{' '}
          {next.map((partner, index) => (
            <Fragment key={partner.name}>
              {separator(index, next.length)}
              <PartnerLink partner={partner} campaign={campaign} className="affiliate-link">
                {partner.name}
              </PartnerLink>
            </Fragment>
          ))}
          .
        </p>
      )}
      {campaign !== ROUNDUP_SLUG && (
        <Link className="button-primary button-block" href={`/blog/${ROUNDUP_SLUG}`}>
          See all five, with prices
        </Link>
      )}
      <p className={styles.fine}>Affiliate links.{kava && ' I bought the Kava Haven myself.'}</p>
    </aside>
  );
}
