// Portfolio images come from two places:
// - Etsy's CDN, which serves the same photo at several sizes chosen by a token in
//   the filename (il_1588xN -> il_570xN), so we can ask for a smaller copy.
// - The app's own file storage, which has no resize endpoint, so studio uploads
//   are resized and re-compressed by a caching image proxy.

const ETSY_SIZE_RE = /\/il_(?:fullxfull|\d+x(?:\d+|N))(?=[._])/;
const PROXY_BASE = 'https://images.weserv.nl/';

export const PORTFOLIO_IMAGE_SIZES =
  '(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 90vw';

export function isEtsyImage(url) {
  return typeof url === 'string' && url.includes('etsystatic.com');
}

export function isStudioImage(url) {
  return typeof url === 'string' && url.includes('base44.app/api/apps/');
}

export function optimizedImageUrl(url, width = 570) {
  if (typeof url !== 'string' || !url) return url;

  if (isEtsyImage(url)) {
    const token = width <= 570 ? 'il_570xN' : 'il_794xN';
    return url.replace(ETSY_SIZE_RE, `/${token}`);
  }

  if (isStudioImage(url)) {
    const target = Math.min(1200, Math.max(240, Math.round(width)));
    const source = encodeURIComponent(url.replace(/^https?:\/\//, ''));
    return `${PROXY_BASE}?url=${source}&w=${target}&output=webp&q=78&we`;
  }

  return url;
}

export function imageSrcSet(url) {
  if (isEtsyImage(url)) {
    return `${optimizedImageUrl(url, 570)} 570w, ${optimizedImageUrl(url, 794)} 794w`;
  }
  if (isStudioImage(url)) {
    return [340, 570, 800]
      .map((width) => `${optimizedImageUrl(url, width)} ${width}w`)
      .join(', ');
  }
  return undefined;
}