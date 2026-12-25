import React, { useEffect, useRef } from 'react';
import { drawReport } from '../../utils/feasibility-pdf';
import type { Plan } from '../../utils/feasibility';
import type { T } from '../../utils/feasibility-text';
import { tilt } from '../../utils/tilt';

/** أول صفحة من ملف PDF نفسه، تتحدث مع كل تغيير */
export const ReportPreview: React.FC<{ plan: Plan; rtl: boolean; t: T }> = ({ plan, rtl, t }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let stale = false;
    const timer = setTimeout(async () => {
      const [first] = await drawReport(plan, rtl, t, 1);
      const canvas = ref.current;
      if (stale || !canvas) return;
      canvas.width = first.width;
      canvas.height = first.height;
      canvas.getContext('2d')!.drawImage(first, 0, 0);
    }, 250);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [plan, rtl]); // t تتغير مع اللغة فقط

  return (
    <div className="tilt relative w-full max-w-72 mx-auto aspect-[794/1123] bg-white rounded-sm shadow-pop overflow-hidden" {...tilt}>
      <canvas ref={ref} className="block w-full h-full" role="img" aria-label={t('معاينة الصفحة الأولى من الملف', 'Preview of the first page')} />
    </div>
  );
};
