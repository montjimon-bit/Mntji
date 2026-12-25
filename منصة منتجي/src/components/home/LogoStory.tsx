import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { MontajiLogo, type LogoPart } from '../MontajiLogo';

const PARTS: { id: LogoPart; name: [string, string]; why: [string, string] }[] = [
  {
    id: 'house',
    name: ['البيت', 'The house'],
    why: ['أغلب المشاريع تبدأ من هنا: مطبخ، أو غرفة خياطة، أو زاوية في المجلس.', 'Most projects start here: a kitchen, a sewing room, a corner of the majlis.'],
  },
  {
    id: 'family',
    name: ['العائلة', 'The family'],
    why: ['المشروع المنزلي ما يشتغل فيه واحد بس. وراه أسرة تساعد وتجرّب وتغلّف.', 'A home project is never one person. A family helps, tastes and packs.'],
  },
  {
    id: 'bag',
    name: ['كيس التسوق', 'The shopping bag'],
    why: ['طالع من البيت، لأن هدفنا إن المنتج يوصل للزبون وما يبقى بين الأهل والجيران.', 'It comes out of the house, because the product should reach customers beyond family and neighbours.'],
  },
  {
    id: 'circle',
    name: ['الدائرة', 'The circle'],
    why: ['هي المنصة: تجمع البيت والسوق في مكان واحد.', 'This is the platform: it holds the home and the market in one place.'],
  },
  {
    id: 'dots',
    name: ['النقطتان الذهبيتان', 'The two gold dots'],
    why: ['صاحب المشروع والزبون، وبينهم طريق واحد يوصلهم ببعض.', 'The business owner and the customer, joined by one path.'],
  },
];

/** ليش هذا الشعار: كل جزء له سبب، والاختيار من الرسمة أو من القائمة */
export const LogoStory: React.FC = () => {
  const { t } = useLanguage();
  const [active, setActive] = useState<LogoPart>('house');

  return (
    <section id="logo" className="scroll-mt-16 border-t border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid md:grid-cols-2 gap-10 lg:gap-20 items-center">
        <div className="w-full max-w-72 md:max-w-md mx-auto [--logo-cut:var(--m-page)]">
          <MontajiLogo size="100%" active={active} onPick={setActive} className="block h-auto" />
        </div>
        <div className="space-y-6">
          <h2 className="text-3xl sm:text-4xl text-ink">{t('ليش هذا الشعار؟', 'Why this logo?')}</h2>
          <p className="text-base text-ink-2 leading-relaxed">
            {t('بيت، وعائلة، وكيس تسوق. هذي قصة أي مشروع منزلي في عُمان.', 'A house, a family and a shopping bag. That is the story of every home business in Oman.')}
          </p>
          <ul className="divide-y divide-line border-y border-line">
            {PARTS.map((part) => {
              const open = part.id === active;
              return (
                <li key={part.id}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setActive(part.id)}
                    className="w-full py-4 text-start cursor-pointer group"
                  >
                    <span className={`block text-xl transition-colors ${open ? 'text-gold' : 'text-ink group-hover:text-gold'}`}>{t(part.name[0], part.name[1])}</span>
                    <span className={`grid transition-[grid-template-rows] duration-300 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                      <span className="overflow-hidden text-base text-ink-2 leading-relaxed" aria-hidden={!open}>
                        <span className="block pt-2">{t(part.why[0], part.why[1])}</span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};
