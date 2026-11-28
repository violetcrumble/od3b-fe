import Image from 'next/image';
import Link from 'next/link';
import styles from './Shop.module.scss';

// The category cards at the top of the Shop page. Each card borrows a product
// photo from its category until there are real category photos.
export default function CategoryCards({ categories, totalCount }) {
  return (
    <nav aria-label="Shop categories" className={styles['category-cards']}>
      {categories.map((category) => (
        <Link key={category.slug} href={`/home-bar-supplies/${category.slug}`} className={styles['category-card']}>
          <span className={styles['category-thumb']}>
            {category.photo && <Image alt="" fill sizes="(max-width: 599px) 36px, 96px" src={category.photo} />}
          </span>
          <span className={styles['category-text']}>
            <span className={styles['category-name']}>{category.name}</span>
            <span className={styles['category-count']}>{category.count} items</span>
          </span>
        </Link>
      ))}

      <Link href="/home-bar-supplies/all" className={`${styles['category-card']} ${styles['all-card']}`}>
        <span className={styles['category-text']}>
          <span className={styles['category-name']}>All Supplies</span>
          <span className={styles['category-count']}>{totalCount} items</span>
        </span>
      </Link>
    </nav>
  );
}
