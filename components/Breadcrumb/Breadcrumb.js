import Head from 'next/head';
import Link from 'next/link';
import getBreadcrumbJsonLd from '../../utils/breadcrumbJsonLd';
import styles from './Breadcrumb.module.scss';

// items is the trail in order: [{ name, url }, ..., { name }]. The last item is
// the current page and isn't a link; a long one is cut to one line with an
// ellipsis. The same list also goes out as BreadcrumbList structured data, so
// a page states its trail once.
export default function Breadcrumb({ items }) {
  return (
    <>
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={getBreadcrumbJsonLd(items)}
          key="breadcrumb-jsonld"
        />
      </Head>
      {/* "breadcrumb" is the global class: it sets the top margin and hides the trail in print. */}
      <nav className={`breadcrumb ${styles.breadcrumb}`} aria-label="Breadcrumb">
        <ol>
          {items.map((item, index) => {
            const isCurrent = index === items.length - 1;
            return (
              <li key={`${item.name}-${index}`} aria-current={isCurrent ? 'page' : undefined}>
                {item.url && !isCurrent ? (
                  <Link href={item.url}>{item.name}</Link>
                ) : (
                  <span className={styles.label}>{item.name}</span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
