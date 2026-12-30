import { useEffect } from 'react';

let locks = 0;

export default function useScrollLock(active) {
  useEffect(() => {
    if (!active) return undefined;
    const root = document.documentElement;
    if (locks === 0) {
      const gutter = window.innerWidth - root.clientWidth;
      root.style.overflow = 'hidden';
      if (gutter > 0) root.style.paddingRight = `${gutter}px`;
    }
    locks += 1;
    return () => {
      locks -= 1;
      if (locks > 0) return;
      root.style.overflow = '';
      root.style.paddingRight = '';
    };
  }, [active]);
}
