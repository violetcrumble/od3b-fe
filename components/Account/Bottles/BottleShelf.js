import { bottleLiquid, bottleShape } from '../../../data/barShelf';
import { isLow, kindHeading, kindTag } from '../../../utils/barShelf';
import styles from './Bottles.module.scss';

const SHAPE_BOTTOM = 156;

function labelSize(name, width) {
  const longest = Math.max(...name.split(/[\s-]+/).map((word) => word.length));
  return Math.max(3.8, Math.min(6.5, (width - 3) / (longest * 0.68)));
}

function shelfUnits(products) {
  return products.flatMap((product) => {
    const open = product.bottles.filter((bottle) => !bottle.sealed);
    const sealed = product.bottles.filter((bottle) => bottle.sealed);
    if (open.length > 0) {
      return open.map((bottle, index) => ({ bottle, product, behind: index === 0 ? sealed.length : 0, stack: 1 }));
    }
    return [{ bottle: sealed[0], product, behind: 0, stack: sealed.length }];
  });
}

function ShelfBottle({ unit, run, selected, onSelect, plain }) {
  const { bottle, product, behind, stack } = unit;
  const shape = bottleShape(product.kind);
  const percent = bottle.sealed ? 100 : bottle.fill;
  const top = SHAPE_BOTTOM - ((SHAPE_BOTTOM - shape.full) * percent) / 100;
  const [neckX, neckWidth, neckTop] = shape.neck;
  const [labelY, labelWidth, labelHeight] = shape.label;
  const clipId = `bottle-clip-${bottle.id}`;
  const sealedText = stack > 1 ? `${stack} sealed` : 'Sealed';
  const heading = kindHeading(product.kind);
  const spoken = bottle.sealed
    ? sealedText.toLowerCase()
    : `open, ${bottle.fill}% full${behind ? `, plus ${behind} sealed` : ''}`;

  const Bottle = onSelect ? 'button' : 'span';
  const controls = onSelect
    ? {
        type: 'button',
        'aria-label': `${bottle.name}, ${kindTag(product.kind, bottle.name)}, ${spoken}`,
        'aria-pressed': selected,
        'data-product': product.id,
        onClick: (event) => onSelect(product.id, event.currentTarget),
      }
    : {};

  return (
    <Bottle
      className={`${styles['shelf-bottle']} ${selected ? styles.on : ''}`}
      data-jump={run?.start ? heading.id : undefined}
      {...controls}
    >
      {run && (
        <span
          className={`${styles.kind} ${run.start ? styles['kind-start'] : ''} ${run.end ? styles['kind-end'] : ''}`}
          aria-hidden="true"
        >
          {run.start && heading.title !== product.kind.groupTitle && heading.title}
        </span>
      )}
      {behind > 0 && (
        <span
          className={styles.stack}
          style={{ top: `calc(var(--head) + var(--bottle-height) * ${(neckTop - 12) / 160} - 1.7em)` }}
        >
          +{behind} sealed
        </span>
      )}
      <svg viewBox="0 0 60 160" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={clipId}>
            <path d={shape.d} />
          </clipPath>
        </defs>
        {behind > 0 && (
          <g transform="translate(7 -5)">
            <path d={shape.d} fill={bottleLiquid(product.kind)} opacity="0.45" />
            <path d={shape.d} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
            <rect
              x={neckX - 1.5}
              y={neckTop - 7}
              width={neckWidth + 3}
              height="8"
              rx="2"
              className={styles['cap-sealed']}
            />
          </g>
        )}
        {behind > 0 && <path d={shape.d} className={styles.backing} />}
        <path d={shape.d} fill="rgba(255,255,255,0.14)" />
        <rect
          x="0"
          y={top}
          width="60"
          height={160 - top}
          fill={bottleLiquid(product.kind)}
          clipPath={`url(#${clipId})`}
        />
        <path d={shape.d} fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="1.5" />
        {bottle.sealed && (
          <rect
            x={neckX - 0.5}
            y={neckTop}
            width={neckWidth + 1}
            height={Math.min(14, shape.full - neckTop)}
            className={styles.foil}
          />
        )}
        <rect
          x={neckX - 1.5}
          y={neckTop - 7}
          width={neckWidth + 3}
          height="8"
          rx="2"
          className={bottle.sealed ? styles['cap-sealed'] : styles.cap}
        />
        <foreignObject x={(60 - labelWidth) / 2} y={labelY} width={labelWidth} height={labelHeight}>
          <div className={styles.label} style={{ fontSize: `${labelSize(bottle.name, labelWidth)}px` }}>
            <span>{bottle.name}</span>
          </div>
        </foreignObject>
      </svg>
      <span className={`${styles.caption} ${isLow(bottle) ? styles['caption-low'] : ''}`}>
        {!plain && (bottle.sealed ? sealedText : `${bottle.fill}%`)}
      </span>
    </Bottle>
  );
}

export default function BottleShelf({ products, grouped, selectedId, onSelect, attached, capped, shelfRef, plain }) {
  const units = shelfUnits(products);
  const kindOf = (unit) => unit && kindHeading(unit.product.kind).id;
  const renderUnit = (unit, run) => (
    <ShelfBottle
      key={unit.bottle.id}
      unit={unit}
      run={run}
      selected={unit.product.id === selectedId}
      onSelect={onSelect}
      plain={plain}
    />
  );

  let cells;
  if (grouped) {
    const groups = [];
    units.forEach((unit) => {
      const last = groups[groups.length - 1];
      if (last && last.id === unit.product.kind.groupId) last.units.push(unit);
      else groups.push({ id: unit.product.kind.groupId, title: unit.product.kind.groupTitle, units: [unit] });
    });
    cells = groups.flatMap((group) => {
      const [first, ...rest] = group.units.map((unit, index) =>
        renderUnit(unit, {
          start: kindOf(group.units[index - 1]) !== kindOf(unit),
          end: kindOf(group.units[index + 1]) !== kindOf(unit),
        }),
      );
      return [
        <span key={`start-${group.id}`} className={styles['shelf-start']}>
          <span className={styles['shelf-divider']}>
            <span>{group.title}</span>
          </span>
          {first}
        </span>,
        ...rest,
      ];
    });
  } else {
    cells = units.map((unit) => renderUnit(unit));
  }

  return (
    <div
      ref={shelfRef}
      className={`${styles.shelf} ${attached ? styles.attached : ''} ${capped ? styles.capped : ''} ${grouped ? styles.labeled : ''}`}
    >
      {cells}
    </div>
  );
}
