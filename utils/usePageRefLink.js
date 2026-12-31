import { useRouter } from 'next/router';
import { pageRefLink } from './affiliateLink';

export default function usePageRefLink(placement = 'body') {
  const { asPath } = useRouter();
  const slug = asPath.split(/[?#]/)[0].split('/').filter(Boolean).pop() || 'home';
  return (href) => pageRefLink(href, `${placement}_${slug}`);
}
