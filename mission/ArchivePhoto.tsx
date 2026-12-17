'use client';

import { useEffect, useRef } from 'react';

export function ArchivePhoto() {
  const image = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const element = image.current;
    const motion = matchMedia('(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    if (!element || !motion.matches || !('IntersectionObserver' in window)) return;

    const clear = () => element.removeAttribute('data-reveal');
    const view = new IntersectionObserver(([entry]) => {
      if (!entry || entry.intersectionRatio < 0.15) return;
      view.disconnect();
      if (motion.matches && element.naturalWidth > 0) element.dataset.reveal = '';
    }, { threshold: 0.15 });
    view.observe(element);
    element.addEventListener('animationend', clear);
    element.addEventListener('animationcancel', clear);
    return () => {
      view.disconnect();
      element.removeEventListener('animationend', clear);
      element.removeEventListener('animationcancel', clear);
      clear();
    };
  }, []);

  return <img ref={image} src="/mission/gallery-1.webp" width="1100" height="730" alt="Participants at an earlier HackNSUT edition" loading="lazy" decoding="async" />;
}
