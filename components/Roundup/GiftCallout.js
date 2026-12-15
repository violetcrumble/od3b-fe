import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import markdownLinkComponents from '../../utils/markdownLinkComponents';
import { activeHero } from '../HeroImage/HeroImage';
import styles from './Roundup.module.scss';

function SantaHat() {
  return (
    <svg className={styles['gift-hat']} viewBox="0 0 64 56" width="64" height="56" aria-hidden="true" focusable="false">
      <path className={styles['gift-hat-cone']} d="M9 40 C11 20 25 6 40 8 C51 10 57 19 55 30 C50 21 44 22 43 40 Z" />
      <rect className={styles['gift-hat-trim']} x="4" y="36" width="44" height="13" rx="6.5" />
      <circle className={styles['gift-hat-trim']} cx="55" cy="32" r="6.5" />
    </svg>
  );
}

export default function GiftCallout({ text }) {
  const festive = activeHero === 'christmas';
  return (
    <aside className={`${styles['gift-callout']} ${festive ? styles['gift-festive'] : ''}`}>
      {festive && <SantaHat />}
      <Markdown components={markdownLinkComponents} remarkPlugins={[remarkGfm]}>
        {text}
      </Markdown>
    </aside>
  );
}
