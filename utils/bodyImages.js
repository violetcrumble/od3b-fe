const MARKDOWN_IMAGE = /!\[[^\]]*\]\(([^)\s]+)/g;
const CLOUDINARY_UPLOAD = /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//;
const WIDTH_TRANSFORM = /(\/upload\/(?:[^/]+,)?)w_(\d+)(?=[,/])/;
const SMALLER_WIDTHS = [480, 640];
const LOOKUP_TIMEOUT_MS = 8000;
const YOUTUBE_THUMBNAIL = /^https:\/\/i\.ytimg\.com\/vi\/[^/]+\/(maxresdefault|sddefault|hqdefault|mqdefault)\.jpg$/;
const YOUTUBE_SIZES = {
  maxresdefault: { width: 1280, height: 720 },
  sddefault: { width: 640, height: 480 },
  hqdefault: { width: 480, height: 360 },
  mqdefault: { width: 320, height: 180 },
};

export const BODY_IMAGE_SIZES = '(max-width: 600px) 92vw, 340px';

const lookups = new Map();

async function lookUpSize(url) {
  try {
    const response = await fetch(url.replace('/upload/', '/upload/fl_getinfo/'), {
      signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const { output } = await response.json();
    return output?.width && output?.height ? { width: output.width, height: output.height } : null;
  } catch {
    return null;
  }
}

export function bodyImageUrls(markdown) {
  return [...new Set([...(markdown || '').matchAll(MARKDOWN_IMAGE)].map((match) => match[1]))];
}

export async function bodyImageSizes(markdown) {
  const urls = bodyImageUrls(markdown).filter((url) => CLOUDINARY_UPLOAD.test(url));
  const sizes = await Promise.all(
    urls.map((url) => {
      if (!lookups.has(url)) lookups.set(url, lookUpSize(url));
      return lookups.get(url);
    }),
  );
  const thumbnails = bodyImageUrls(markdown)
    .map((url) => [url, YOUTUBE_SIZES[url.match(YOUTUBE_THUMBNAIL)?.[1]]])
    .filter(([, size]) => size);
  return Object.fromEntries([
    ...urls.map((url, index) => [url, sizes[index]]).filter(([, size]) => size),
    ...thumbnails,
  ]);
}

export function bodyImageSrcSet(url) {
  const match = (url || '').match(WIDTH_TRANSFORM);
  if (!match || !CLOUDINARY_UPLOAD.test(url)) return null;
  const full = Number(match[2]);
  const widths = [...SMALLER_WIDTHS.filter((width) => width < full), full];
  if (widths.length < 2) return null;
  return widths.map((width) => `${url.replace(WIDTH_TRANSFORM, `$1w_${width}`)} ${width}w`).join(', ');
}

export function bodyImageProps(url, sizes) {
  const size = sizes?.[url];
  const srcSet = bodyImageSrcSet(url);
  return {
    ...(size ? { width: size.width, height: size.height } : {}),
    ...(srcSet ? { srcSet, sizes: BODY_IMAGE_SIZES } : {}),
  };
}
