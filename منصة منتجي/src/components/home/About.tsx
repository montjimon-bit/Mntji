import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';

const HEADER = 64; // ارتفاع شريط الموقع الثابت

export const About: React.FC<{ onRegister: () => void }> = ({ onRegister }) => {
  const { t, lang, isRtl } = useLanguage();
  const [step, setStep] = useState(0);
  // جهاز الزائر طالب تقليل الحركة: نعرض المشهد ثابتاً ونترك له زر تشغيل
  const [calm, setCalm] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [failed, setFailed] = useState(false); // الجهاز ما يدعم 3D
  const still = calm || failed;
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);

  const lines = [
    t('تمكّن الأسر المنتجة وأصحاب المشاريع المنزلية ورواد الأعمال', 'Helping productive families, home businesses and entrepreneurs'),
    t('من بيع منتجاتهم بسهولة وسرعة وأمان', 'sell their products easily, quickly and safely'),
    t('باستخدام أدوات ذكية وتقنيات الذكاء الاصطناعي', 'with smart tools and artificial intelligence'),
    t('نساعدهم في إدارة منتجاتهم ومتابعة المبيعات وتحليل الأداء', 'We help them manage products, follow sales and analyse performance'),
    t('لتحويل كل مشروع منزلي أو ناشئ إلى قصة نجاح حقيقية يثق بها العملاء', 'turning every home or early-stage business into a success story customers trust'),
  ];
  const full = t(
    'منتجي منصة رقمية مبتكرة تمكّن الأسر المنتجة وأصحاب المشاريع المنزلية ورواد الأعمال من بيع منتجاتهم بسهولة وسرعة وأمان باستخدام أدوات ذكية وتقنيات الذكاء الاصطناعي. نساعدهم في إدارة منتجاتهم ومتابعة المبيعات وتحليل الأداء، لتحويل كل مشروع منزلي أو ناشئ إلى قصة نجاح حقيقية يثق بها العملاء.',
    'Montaji is a digital platform that helps productive families, home businesses and entrepreneurs sell their products easily, quickly and safely with smart tools and artificial intelligence. We help them manage products, follow sales and analyse performance, turning every home or early-stage business into a success story that customers trust.',
  );

  useEffect(() => {
    let gone = false;
    let unmount = () => {};
    // المشهد ثقيل، فلا نحمّله إلا لما يقرب الزائر من القسم
    const near = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        try {
          const { mountMandoos } = await import('./mandoos');
          if (gone) return;
          unmount = mountMandoos({
            track: track.current!,
            stage: stage.current!,
            tag: tag.current!,
            rtl: isRtl,
            still,
            top: HEADER,
            onStep: setStep,
            copy: {
              pottery: t('فخار', 'Pottery'),
              halwa: t('حلوى عُمانية', 'Omani halwa'),
              incense: t('بخور', 'Incense'),
              kumma: t('كمّة', 'Kumma'),
              dallah: t('دلّة قهوة', 'Coffee dallah'),
              frankincense: t('لبان', 'Frankincense'),
              screen: [t('فخار', 'Pottery'), t('حلوى', 'Halwa'), t('بخور', 'Incense'), t('كمّة', 'Kumma')],
              store: t('متجرك', 'Your store'),
              sales: t('المبيعات', 'Sales'),
            },
          });
        } catch {
          if (!gone) setFailed(true);
        }
      },
      { rootMargin: '100% 0px' },
    );
    near.observe(track.current!);
    return () => {
      gone = true;
      near.disconnect();
      unmount();
    };
  }, [lang, still]);

  const register = (
    <button
      type="button"
      onClick={onRegister}
      className="pointer-events-auto h-13 px-7 rounded bg-[#f4efe6] text-[#0b2029] hover:bg-[#dfba83] text-base font-semibold transition-colors cursor-pointer"
    >
      {t('ابدأ مشروعك معنا', 'Start your business with us')}
    </button>
  );

  return (
    <section
      id="about"
      ref={track}
      aria-label={t('من نحن', 'About us')}
      className={`relative scroll-mt-16 ${still ? '' : 'h-[560vh]'}`}
    >
      {!still && <p className="sr-only">{full}</p>}
      <div
        ref={stage}
        className={`mandoos-stage overflow-hidden text-[#f4efe6] h-[calc(100svh-4rem)] min-h-[420px] ${still ? 'relative' : 'sticky top-16'}`}
      >
        <div className="mandoos-say">
          {still ? (
            <div data-on="true">
              <h2 className="!text-4xl">{t('من نحن', 'About us')}</h2>
              <p className="mandoos-full">{full}</p>
              <div className="flex flex-wrap gap-3">
                {register}
                {!failed && (
                  <button
                    type="button"
                    onClick={() => {
                      setStep(0);
                      setCalm(false);
                      track.current!.scrollIntoView();
                    }}
                    className="pointer-events-auto h-13 px-7 rounded border border-[#f4efe6]/50 hover:border-[#f4efe6] text-base font-semibold transition-colors cursor-pointer"
                  >
                    {t('شغّل الحركة', 'Play the animation')}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div data-on={step === 0}>
                <h2>{t('من نحن', 'About us')}</h2>
                <p aria-hidden="true">{t('منتجي منصة رقمية مبتكرة', 'Montaji is a digital platform')}</p>
                <span className="text-base text-[#a9c0c6]">{t('انزل وافتح المندوس', 'Scroll to open the mandoos chest')}</span>
              </div>
              {lines.map((line, i) => (
                <div key={i} data-on={step === i + 1}>
                  <p aria-hidden="true">{line}</p>
                  {i === lines.length - 1 && register}
                </div>
              ))}
            </>
          )}
        </div>
        <div
          ref={tag}
          aria-hidden="true"
          className="absolute left-0 top-0 pointer-events-none whitespace-nowrap font-medium border-b-2 border-[#dfba83] pb-0.5 opacity-0 transition-opacity"
        />
      </div>
    </section>
  );
};
