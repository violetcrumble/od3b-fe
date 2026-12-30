import Link from 'next/link';
import styles from './FirstSteps.module.scss';

export const STEP_BOTTLES = 5;
export const DEMO_BAR_PATH = '/bar/bonnie';
const plural = (count, one, many) => (count === 1 ? one : many);

function FromRecipe({ recipe, onPickKind }) {
  const ready = recipe.rows.every((row) => row.have);
  return (
    <div className={styles.from}>
      <h3>Start with the {recipe.title}</h3>
      <p>
        It takes {recipe.rows.length === 1 ? 'one bottle' : `${recipe.rows.length} bottles`}. Tap the ones you have.
      </p>
      <ul>
        {recipe.rows.map((row) => (
          <li key={row.id} className={row.have ? styles.have : undefined}>
            <span>
              {row.have && (
                <span aria-hidden="true" className={styles.check}>
                  ✓{' '}
                </span>
              )}
              {row.name}
              {row.have && <span className="sr-only"> (on your shelf)</span>}
            </span>
            {!row.have && (
              <button type="button" aria-haspopup="dialog" onClick={() => onPickKind(row.kindKey)}>
                I have this
              </button>
            )}
          </li>
        ))}
      </ul>
      {ready && (
        <p className={styles.made}>
          You can make the {recipe.title}. <Link href={`/cocktail-recipes/${recipe.slug}`}>Back to the recipe</Link>
        </p>
      )}
    </div>
  );
}

export default function FirstSteps({
  bottleCount,
  onHandCount,
  matchCount,
  readyCount,
  starters,
  ownedKeys,
  fromRecipe,
  seenCount,
  onFind,
  onPickKind,
}) {
  const steps = [
    { title: 'Add your first bottle', note: 'Search for it or tap a kind.', done: bottleCount >= 1 },
    {
      title: `Add ${STEP_BOTTLES === 5 ? 'five' : STEP_BOTTLES} bottles`,
      note: bottleCount >= STEP_BOTTLES ? 'Done.' : `${bottleCount} of ${STEP_BOTTLES} so far.`,
      done: bottleCount >= STEP_BOTTLES,
    },
    { title: 'Check off what else you keep around', note: 'Citrus, syrups, and mixers.', done: onHandCount >= 1 },
  ];

  return (
    <section className={styles.welcome} aria-labelledby="first-steps-heading">
      <div>
        <h2 id="first-steps-heading" className={styles.headline}>
          {seenCount
            ? `That bar makes ${seenCount} ${plural(seenCount, 'drink', 'drinks')}. What does yours make?`
            : 'What can you make with the bottles you have?'}
        </h2>
        <p className={styles.lede}>
          Add your bottles and My Bar shows every recipe here you can make, and what one more bottle would open up.
        </p>
        <p className={styles.free}>Free. No ads, nothing locked, and no account needed.</p>

        {fromRecipe && <FromRecipe recipe={fromRecipe} onPickKind={onPickKind} />}

        <p className={styles.label} id="first-steps-find">
          Find your bottle
        </p>
        <button
          type="button"
          className={styles.find}
          aria-describedby="first-steps-find"
          aria-haspopup="dialog"
          onClick={onFind}
        >
          Start typing a brand or a kind
        </button>

        {starters.length > 0 && (
          <>
            <p className={styles.label}>Or tap what you have</p>
            <ul className={styles.chips}>
              {starters.map((kind) => {
                const have = ownedKeys.includes(kind.key);
                return (
                  <li key={kind.key}>
                    <button
                      type="button"
                      className={have ? styles.owned : undefined}
                      aria-haspopup="dialog"
                      onClick={() => onPickKind(kind.key)}
                    >
                      {have && <span aria-hidden="true">✓ </span>}
                      {kind.name}
                      {have && <span className="sr-only"> (on your shelf, add another)</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      <div className={styles.side}>
        <p className={styles.count} role="status">
          <strong>{matchCount}</strong>
          <span>{plural(matchCount, 'recipe matches', 'recipes match')} your bottles</span>
          <small>
            {bottleCount === 0
              ? 'Add a bottle and watch this climb.'
              : `${readyCount} ${plural(readyCount, 'needs', 'need')} nothing else. The rest need a lime, a syrup, or a mixer.`}
          </small>
        </p>
        <ol className={styles.steps}>
          {steps.map((step, index) => (
            <li key={step.title} className={step.done ? styles.done : undefined}>
              <span className={styles.dot} aria-hidden="true">
                {step.done ? '✓' : index + 1}
              </span>
              <span>
                <strong>
                  {step.title}
                  {step.done && <span className="sr-only"> (done)</span>}
                </strong>
                <span>{step.note}</span>
              </span>
            </li>
          ))}
        </ol>
        {!seenCount && (
          <Link href={DEMO_BAR_PATH} prefetch={false} className={styles.demo}>
            <span className={styles.mini} aria-hidden="true">
              {[26, 34, 22, 38, 30, 24, 36].map((height, index) => (
                <i key={index} style={{ height }} />
              ))}
            </span>
            <span>
              <strong>See what a full bar looks like</strong>
              <span>Bonnie&apos;s bar</span>
            </span>
          </Link>
        )}
      </div>
    </section>
  );
}

export function StaplesPrompt({ items, matchCount, readyCount, onTick }) {
  return (
    <section className={styles.staples} aria-label="Check off what you keep around">
      <p>
        {readyCount} of your {matchCount} {plural(matchCount, 'recipe needs', 'recipes need')} nothing else. Check off
        what you keep around and more will be ready:
      </p>
      <ul className={styles.chips}>
        {items.map((item) => (
          <li key={item.key}>
            <button type="button" onClick={() => onTick(item.key)}>
              {item.name} ({item.inRecipes})<span className="sr-only"> recipes, check it off</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
