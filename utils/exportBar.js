import { hasSizes, kindLabel } from '../data/barShelf';

const cell = (value) => {
  const text = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export function barCsv({ products, tickGroups, bar }) {
  const rows = [['Name', 'Kind', 'Group', 'Status', 'Percent full', 'Size (ml)', 'Location']];
  products.forEach((product) => {
    product.bottles.forEach((bottle) => {
      rows.push([
        bottle.name,
        kindLabel(product.kind),
        product.kind.groupTitle,
        bottle.sealed ? 'Sealed' : 'Open',
        bottle.sealed ? 100 : bottle.fill,
        hasSizes(product.kind) ? bottle.size : '',
        bottle.location || '',
      ]);
    });
  });
  tickGroups.forEach((group) => {
    group.items
      .filter((item) => bar[item.key] !== undefined)
      .forEach((item) => rows.push([item.name, 'Also on hand', group.title, '', '', '', '']));
  });
  return rows.map((row) => row.map(cell).join(',')).join('\r\n');
}

export function downloadBarCsv(data) {
  const blob = new Blob([`\uFEFF${barCsv(data)}\r\n`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `my-bar-${new Date().toLocaleDateString('en-CA')}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
