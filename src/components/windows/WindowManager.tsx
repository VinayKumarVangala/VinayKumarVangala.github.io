import { useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useWindowStore } from '@/stores/windowStore';
import { currentViewport } from '@/lib/windowGeometry';
import { Window } from './Window';

export const WindowManager = () => {
  const openWindowIds = useWindowStore(
    useShallow((s) => s.windows.filter((w) => w.isOpen).map((w) => w.windowId)),
  );

  useEffect(() => {
    const onResize = () => useWindowStore.getState().clampAll(currentViewport());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-40 [&>*]:pointer-events-auto">
      {openWindowIds.map((windowId) => (
        <Window key={windowId} windowId={windowId} />
      ))}
    </div>
  );
};
