import Link from 'next/link';
import PRODUCT_CATEGORIES from '../../utils/productCategories';
import styles from '../CategoryNavPills/CategoryNavPills.module.scss';

export default function ProductCategoryPills({ activeCategory = '' }) {
  return (
    <div className={`${styles['category-nav-pills']} ${styles['single-row']}`}>
      <Link href="/home-bar-supplies/all" className={activeCategory === 'all' ? styles.active : undefined}>
        All Supplies
      </Link>
      {PRODUCT_CATEGORIES.map((category) => (
        <Link
          key={category.slug}
          href={`/home-bar-supplies/${category.slug}`}
          className={activeCategory === category.slug ? styles.active : undefined}
        >
          {category.name}
        </Link>
      ))}
    </div>
  );
}
