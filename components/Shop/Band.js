import styles from './Band.module.scss';

export const BAND_VARIANTS = ['orange', 'purple', 'seafoam', 'white', 'pale-purple', 'pale-seafoam', 'night'];

// A color band that runs the full width of the browser, like the quote
// callout, with its content lined up to the page column. Place it outside
// "constrained-content". variant picks the colors (same names as the callout).
export default function Band({ variant = 'orange', id, children }) {
  const variantClass = styles[variant] || styles.orange;

  return (
    <section id={id} className={`${styles.band} ${variantClass}`}>
      <div className="constrained-content">{children}</div>
    </section>
  );
}
