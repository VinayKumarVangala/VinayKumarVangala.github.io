import { useLayoutEffect, useState, type RefObject } from 'react';

/**
 * Border-box width of an element, kept current with a ResizeObserver.
 * Border-box (not content-box) so that padding which itself depends on the width
 * cannot push the value back and forth across a breakpoint.
 */
export const useElementWidth = (ref: RefObject<HTMLElement>) => {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(Math.round(el.getBoundingClientRect().width));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return width;
};
