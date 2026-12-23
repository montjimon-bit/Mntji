import type React from 'react';

// يميل العنصر (صنف tilt) نحو المؤشر، والحركة نفسها في index.css
export const tilt = {
  onPointerMove: (e: React.PointerEvent<Element>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget as HTMLElement;
    const box = el.getBoundingClientRect();
    el.style.setProperty('--tx', String((e.clientX - box.left) / box.width - 0.5));
    el.style.setProperty('--ty', String((e.clientY - box.top) / box.height - 0.5));
  },
  onPointerLeave: (e: React.PointerEvent<Element>) => {
    const el = e.currentTarget as HTMLElement;
    el.style.removeProperty('--tx');
    el.style.removeProperty('--ty');
  },
};
