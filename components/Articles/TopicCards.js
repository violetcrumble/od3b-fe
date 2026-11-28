import Image from 'next/image';
import styles from './Articles.module.scss';

// The topic cards on the Articles page. Each one jumps down to its topic's
// section on the same page and borrows the photo from the topic's newest post.
export default function TopicCards({ topics }) {
  return (
    <nav aria-label="Article topics" className={styles['topic-cards']}>
      {topics.map((topic) => (
        <a key={topic.slug} href={`#${topic.slug}`} className={styles['topic-card']}>
          <span className={styles['topic-thumb']}>
            {topic.photo && <Image alt="" fill sizes="(max-width: 599px) 44px, 72px" src={topic.photo} />}
          </span>
          <span className={styles['topic-text']}>
            <span className={styles['topic-name']}>{topic.name}</span>
            <span className={styles['topic-count']}>
              {topic.count} {topic.count === 1 ? 'article' : 'articles'}
            </span>
          </span>
        </a>
      ))}
    </nav>
  );
}
