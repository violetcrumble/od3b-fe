import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import markdownLinkComponents from '../../utils/markdownLinkComponents';
import styles from './Roundup.module.scss';

export default function SponsorCallout({ text }) {
  return (
    <aside className={styles['sponsor-callout']}>
      <span className={styles['sponsor-label']}>Sponsored</span>
      <Markdown components={markdownLinkComponents} remarkPlugins={[remarkGfm]}>
        {text}
      </Markdown>
    </aside>
  );
}
