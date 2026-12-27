import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tidyName } from '../utils/bottleNames.js';

test('a name typed with no capitals is saved in title case', () => {
  assert.equal(tidyName('yoshi matcha liqueur'), 'Yoshi Matcha Liqueur');
  assert.equal(tidyName('  new   riff bourbon '), 'New Riff Bourbon');
  assert.equal(tidyName('crème de violette'), 'Crème de Violette');
  assert.equal(tidyName('st-germain'), 'St-Germain');
  assert.equal(tidyName('the botanist'), 'The Botanist');
  assert.equal(tidyName('élixir 12 year'), 'Élixir 12 Year');
});

test('a name typed with any capital is left as typed', () => {
  assert.equal(tidyName('el Jimador'), 'el Jimador');
  assert.equal(tidyName('KI NO BI'), 'KI NO BI');
  assert.equal(tidyName('Yoshi matcha liqueur'), 'Yoshi matcha liqueur');
});
