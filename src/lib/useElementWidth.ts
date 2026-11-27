import { useLayoutEffect, useState, type RefObject } from 'react';

/** Content-box width of an element, kept current with a ResizeObserver. */
export const useElementWidth = (ref: RefObject<HTMLElement>) => {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return width;
};
