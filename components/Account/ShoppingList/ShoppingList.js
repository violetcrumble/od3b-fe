import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Caveat } from 'next/font/google';
import styles from './ShoppingList.module.scss';

const caveat = Caveat({ subsets: ['latin'], weight: ['500', '700'] });
const PREVIEW = 5;
const plural = (count) => (count === 1 ? 'recipe' : 'recipes');

function Recipes({ id, recipes }) {
  return (
    <ul id={id} className={`${styles.recipes} ${caveat.className}`}>
      {recipes.map((recipe) => (
        <li key={recipe.recipeUrlSlug}>
          <Link href={`/cocktail-recipes/${recipe.recipeUrlSlug}`}>{recipe.title}</Link>
        </li>
      ))}
    </ul>
  );
}

function GetIt({ href, name }) {
  if (!href) return null;
  return (
    <a
      className={styles.buy}
      href={href}
      target="_blank"
      rel="sponsored noopener"
      data-affiliate-placement="my_bar_shopping_list"
    >
      Get it<span className={styles.wide}> on Amazon</span>
      <span className={styles.hidden}>: {name}</span>
    </a>
  );
}

function Row({ id, name, count, done, tick, aside, children, recipes }) {
  const [open, setOpen] = useState(false);
  const listId = `shopping-${id}`;
  return (
    <li className={`${styles.row} ${done ? styles.done : ''}`}>
      {tick}
      <div className={styles.top}>
        <span className={`${styles.name} ${caveat.className}`}>{name}</span>
        {aside}
        <span className={styles.count}>{count}</span>
      </div>
      <div className={styles.acts}>
        {children}
        {!done && recipes.length > 0 && (
          <button
            type="button"
            className={styles.text}
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen(!open)}
          >
            See the recipes <span aria-hidden="true">{open ? '▴' : '▾'}</span>
          </button>
        )}
      </div>
      {!done && open && <Recipes id={listId} recipes={recipes} />}
    </li>
  );
}

function More({ shown, total, label, onClick }) {
  if (shown >= total) return null;
  return (
    <p>
      <button type="button" className={styles.text} onClick={onClick}>
        {label}
      </button>
    </p>
  );
}

export default function ShoppingList({ summary, bottles, pantry, links, onAddBottle, onTick }) {
  const [open, setOpen] = useState(false);
  const [allBottles, setAllBottles] = useState(false);
  const [allPantry, setAllPantry] = useState(false);
  const shownBottles = allBottles ? bottles : bottles.slice(0, PREVIEW);
  const shownPantry = allPantry ? pantry : pantry.slice(0, PREVIEW);
  const hasLink = [...shownBottles, ...shownPantry].some((item) => links[item.key] && !item.done);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className={`${styles.drawer} ${open ? styles.open : ''}`}>
      <button
        type="button"
        className={`${styles.tab} ${caveat.className}`}
        aria-expanded={open}
        aria-controls="shopping-list"
        onClick={() => setOpen(!open)}
      >
        Shopping list
      </button>
      <section
        id="shopping-list"
        className={styles.pad}
        aria-labelledby="shopping-list-heading"
        inert={open ? undefined : ''}
      >
        <div className={styles.binding} />
        <div className={styles.sheet}>
          <div className={styles.title}>
            <h2 id="shopping-list-heading" className={caveat.className}>
              Shopping list
            </h2>
            <button type="button" className={styles.text} onClick={() => setOpen(false)}>
              Close
            </button>
          </div>
          <p>{summary}</p>

          {bottles.length > 0 && (
            <>
              <h3>One bottle away</h3>
              <ol>
                {shownBottles.map((item) => (
                  <Row
                    key={item.key}
                    id={item.key}
                    name={item.name}
                    count={`+${item.recipes.length} ${plural(item.recipes.length)}`}
                    recipes={item.recipes}
                  >
                    <button
                      type="button"
                      className={styles.add}
                      aria-label={`Add ${item.name} to your shelf`}
                      onClick={() => onAddBottle(item.key)}
                    >
                      Add to shelf
                    </button>
                    <GetIt href={links[item.key]} name={item.name} />
                  </Row>
                ))}
              </ol>
              <More
                shown={shownBottles.length}
                total={bottles.length}
                label="Show more bottles"
                onClick={() => setAllBottles(true)}
              />
            </>
          )}

          {pantry.length > 0 && (
            <>
              <h3>For recipes you can already make</h3>
              <ol>
                {shownPantry.map((item) => (
                  <Row
                    key={item.key}
                    id={item.key}
                    name={item.name}
                    count={item.finishes.length > 0 ? `finishes ${item.finishes.length}` : `in ${item.inRecipes}`}
                    done={item.done}
                    aside={!item.done && <GetIt href={links[item.key]} name={item.name} />}
                    recipes={item.finishes}
                    tick={
                      <button
                        type="button"
                        className={styles.tick}
                        role="checkbox"
                        aria-checked={item.done}
                        aria-label={`I have ${item.name}`}
                        onClick={() => onTick(item.key, !item.done)}
                      >
                        <span aria-hidden="true">{item.done ? '✓' : ''}</span>
                      </button>
                    }
                  >
                    {item.done && <span>Got it. Checked off under Also on hand.</span>}
                  </Row>
                ))}
              </ol>
              <More
                shown={shownPantry.length}
                total={pantry.length}
                label="Show more"
                onClick={() => setAllPantry(true)}
              />
            </>
          )}

          {hasLink && (
            <p className={styles.disclose}>
              &ldquo;Get it&rdquo; opens Amazon. As an Amazon Associate I earn from qualifying purchases.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
