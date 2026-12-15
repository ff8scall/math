import { useEffect } from 'react';

// Keeps the page still while a finger drags an element marked with data-drag.
// touch-action has no effect on shapes inside an svg, and React's own touch
// listeners are passive, so the listener is added by hand.
export const useTouchDrag = (ref) => {
    useEffect(() => {
        const element = ref.current;
        const onTouchStart = (event) => {
            if (event.target.closest('[data-drag]')) event.preventDefault();
        };
        element.addEventListener('touchstart', onTouchStart, { passive: false });
        return () => element.removeEventListener('touchstart', onTouchStart);
    }, [ref]);
};
