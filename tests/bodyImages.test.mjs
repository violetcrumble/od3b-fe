import test from 'node:test';
import assert from 'node:assert/strict';
import { bodyImageUrls, bodyImageSizes, bodyImageSrcSet, bodyImageProps } from '../utils/bodyImages.js';

const BASE = 'https://res.cloudinary.com/onedrinkthreebars/image/upload';

test('finds each image once', () => {
  const body = `![a](${BASE}/w_900,q_auto,f_auto/v1/a.jpg) text ![b](${BASE}/v1/b.jpg)\n![a](${BASE}/w_900,q_auto,f_auto/v1/a.jpg)`;
  assert.deepEqual(bodyImageUrls(body), [`${BASE}/w_900,q_auto,f_auto/v1/a.jpg`, `${BASE}/v1/b.jpg`]);
});

test('offers smaller widths and keeps the original', () => {
  assert.equal(
    bodyImageSrcSet(`${BASE}/w_900,q_auto,f_auto/v1/a.jpg`),
    `${BASE}/w_480,q_auto,f_auto/v1/a.jpg 480w, ${BASE}/w_640,q_auto,f_auto/v1/a.jpg 640w, ${BASE}/w_900,q_auto,f_auto/v1/a.jpg 900w`,
  );
});

test('keeps a crop when it changes the width', () => {
  assert.equal(
    bodyImageSrcSet(`${BASE}/c_fill,ar_1:1,w_600,q_auto,f_auto/v1/a.jpg`),
    `${BASE}/c_fill,ar_1:1,w_480,q_auto,f_auto/v1/a.jpg 480w, ${BASE}/c_fill,ar_1:1,w_600,q_auto,f_auto/v1/a.jpg 600w`,
  );
});

test('leaves small, unsized, and outside images alone', () => {
  assert.equal(bodyImageSrcSet(`${BASE}/c_fill,ar_1:1,w_400,q_auto,f_auto/v1/a.jpg`), null);
  assert.equal(bodyImageSrcSet(`${BASE}/q_auto,f_auto/v1/a.jpg`), null);
  assert.equal(bodyImageSrcSet('https://i.ytimg.com/vi/x/w_900/maxresdefault.jpg'), null);
  assert.equal(bodyImageSrcSet(`${BASE}/v1/w_900/a.jpg`), null);
});

test('adds dimensions only when they are known', () => {
  const url = `${BASE}/q_auto,f_auto/v1/a.jpg`;
  assert.deepEqual(bodyImageProps(url, { [url]: { width: 800, height: 520 } }), { width: 800, height: 520 });
  assert.deepEqual(bodyImageProps(url, {}), {});
  assert.deepEqual(bodyImageProps(url, undefined), {});
});

test('a YouTube thumbnail gets its known size without a lookup', async () => {
  const url = 'https://i.ytimg.com/vi/abc123/maxresdefault.jpg';
  assert.deepEqual(await bodyImageSizes(`![video](${url})`), { [url]: { width: 1280, height: 720 } });
});
