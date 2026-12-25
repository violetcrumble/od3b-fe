import { bottleLiquid, bottleShape } from '../../../data/barShelf';
import { isLow } from '../../../utils/barShelf';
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

function ShelfBottle({ unit, selected, onSelect }) {
  const { bottle, product, behind, stack } = unit;
  const shape = bottleShape(product.kind);
  const percent = bottle.sealed ? 100 : bottle.fill;
  const top = SHAPE_BOTTOM - ((SHAPE_BOTTOM - shape.full) * percent) / 100;
  const [neckX, neckWidth, neckTop] = shape.neck;
  const [labelY, labelWidth, labelHeight] = shape.label;
  const clipId = `bottle-clip-${bottle.id}`;
  const sealedText = stack > 1 ? `${stack} sealed` : 'Sealed';
  const spoken = bottle.sealed
    ? sealedText.toLowerCase()
    : `open, ${bottle.fill}% full${behind ? `, plus ${behind} sealed` : ''}`;

  const Bottle = onSelect ? 'button' : 'span';
  const controls = onSelect
    ? {
        type: 'button',
        'aria-label': `${bottle.name}, ${product.kind.name}, ${spoken}`,
        'aria-pressed': selected,
        'data-product': product.id,
        onClick: (event) => onSelect(product.id, event.currentTarget),
      }
    : {};

  return (
    <Bottle className={`${styles['shelf-bottle']} ${selected ? styles.on : ''}`} {...controls}>
      {behind > 0 && <span className={styles.stack}>+{behind} sealed</span>}
      <svg viewBox="0 0 60 160" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={clipId}>
            <path d={shape.d} />
          </clipPath>
        </defs>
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
            fill="#d4af37"
          />
        )}
        <rect
          x={neckX - 1.5}
          y={neckTop - 7}
          width={neckWidth + 3}
          height="8"
          rx="2"
          fill={bottle.sealed ? '#e6c65a' : '#2b1a10'}
        />
        <foreignObject x={(60 - labelWidth) / 2} y={labelY} width={labelWidth} height={labelHeight}>
          <div className={styles.label} style={{ fontSize: `${labelSize(bottle.name, labelWidth)}px` }}>
            <span>{bottle.name}</span>
          </div>
        </foreignObject>
      </svg>
      <span className={`${styles.caption} ${isLow(bottle) ? styles['caption-low'] : ''}`}>
        {bottle.sealed ? sealedText : `${bottle.fill}%`}
      </span>
    </Bottle>
  );
}

export default function BottleShelf({ products, grouped, selectedId, onSelect, attached, capped, shelfRef }) {
  const units = shelfUnits(products);
  const renderUnit = (unit) => (
    <ShelfBottle key={unit.bottle.id} unit={unit} selected={unit.product.id === selectedId} onSelect={onSelect} />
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
      const [first, ...rest] = group.units;
      return [
        <span key={`start-${group.id}`} className={styles['shelf-start']}>
          <span className={styles['shelf-divider']}>
            <span>{group.title}</span>
          </span>
          {renderUnit(first)}
        </span>,
        ...rest.map(renderUnit),
      ];
    });
  } else {
    cells = units.map(renderUnit);
  }

  return (
    <div ref={shelfRef} className={`${styles.shelf} ${attached ? styles.attached : ''} ${capped ? styles.capped : ''}`}>
      {cells}
    </div>
  );
}
