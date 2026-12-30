import test from 'node:test';
import assert from 'node:assert/strict';
import { splitRecipeBody } from '../utils/recipeSteps.js';

test('steps are numbered when there are two or more, and tips come after', () => {
  const body = splitRecipeBody('Shake it.\n\nStrain it.\n\n**Serving it up:** no ice.\n\n**More:** links.');
  assert.deepEqual(body.steps, ['Shake it.', 'Strain it.']);
  assert.equal(body.tips.length, 2);
  assert.equal(body.numbered, true);
});

test('a single paragraph of method is left as it is', () => {
  const body = splitRecipeBody('Shake everything and strain it into a coupe.');
  assert.equal(body.numbered, false);
  assert.deepEqual(body.tips, []);
});

test('a method with a list or heading in it is not renumbered', () => {
  assert.equal(splitRecipeBody('Make the syrup.\n\n- one\n- two').numbered, false);
});
