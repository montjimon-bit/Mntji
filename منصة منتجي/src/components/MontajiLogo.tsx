import React from 'react';

export type LogoPart = 'circle' | 'house' | 'family' | 'bag' | 'dots';

const MAIN = 'var(--logo-main)';
const GOLD = 'var(--logo-gold)';

/** أجزاء الشعار بترتيب الرسم، وكل جزء يرسم لحاله */
export const LOGO_PARTS: Record<LogoPart, React.ReactNode> = {
  circle: <path d="M617 210A250 238 0 0 0 319 299M298 335A250 238 0 1 0 776 440" stroke={MAIN} strokeWidth="23" />,
  bag: (
    <>
      <path d="M677 230V205a50 50 0 0 1 100 0v25" stroke={MAIN} strokeWidth="25" />
      <path
        fillRule="evenodd"
        d="M638 222H824q14 0 16 14L860 424q1 21-18 21H676V398L602 340 622 236q2-14 16-14ZM677 252a13 13 0 1 0 .1 0ZM780 252a13 13 0 1 0 .1 0ZM696 303q-20 0-20 20v60q0 20 20 20h64q20 0 20-20v-60q0-20-20-20Z"
        fill={MAIN}
      />
      <rect x="697" y="323" width="63" height="60" rx="9" fill={MAIN} />
    </>
  ),
  house: <path d="M349 408V588H652q13 0 13-13V396M331 408 507 266 662 392" stroke={MAIN} strokeWidth="23" strokeLinecap="round" strokeLinejoin="round" />,
  family: (
    <g fill={MAIN}>
      <circle cx="507" cy="412" r="46" />
      <path d="M443 578V536q0-64 64-64t65 64v42Z" />
      <circle cx="412" cy="452" r="34" />
      <path d="M366 578V545q0-48 46-48 9 0 15 2v79Z" />
      <circle cx="603" cy="452" r="34" />
      <path d="M646 578V545q0-48-43-48-9 0-15 2v79Z" />
    </g>
  ),
  dots: (
    <>
      <circle cx="281" cy="301" r="36" stroke={GOLD} strokeWidth="23" />
      <circle cx="508" cy="673" r="34" stroke={MAIN} strokeWidth="23" />
      <circle cx="508" cy="673" r="23" fill={GOLD} />
    </>
  ),
};

export const LogoSvg: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="232 116 630 630" fill="none" aria-hidden="true" {...props} />
);

export const MontajiLogo: React.FC<{ size?: number | string; className?: string }> = ({ size = 48, className = '' }) => (
  <LogoSvg width={size} height={size} className={`shrink-0 ${className}`}>
    {Object.entries(LOGO_PARTS).map(([id, shape]) => (
      <React.Fragment key={id}>{shape}</React.Fragment>
    ))}
  </LogoSvg>
);
