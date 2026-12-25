import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Download } from 'lucide-react';
import { SECTORS } from '../data/sectors';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { AwniClassificationService } from '../services/awni-classification-service';
import { WHAT_IFS, study, total, type CostItem, type Plan } from '../utils/feasibility';
import { asText, headline, notes, omr, pieces, type T } from '../utils/feasibility-text';
import { savePdf } from '../utils/feasibility-pdf';
import { NumberTicker } from '../components/magicui/number-ticker';
import { BlurFade } from '../components/magicui/blur-fade';
import { CashChart } from '../components/feasibility/CashChart';
import { CostList, SliderField, field } from '../components/feasibility/Fields';
import { MoneyFlow } from '../components/feasibility/MoneyFlow';
import { ReportPreview } from '../components/feasibility/ReportPreview';
import { WaterStage } from '../components/feasibility/WaterStage';

interface AiBusinessIdeaViewProps {
  onNavigate: (view: string) => void;
}

const items = (...rows: [string, number][]): CostItem[] => rows.map(([label, amount], i) => ({ id: `${i}-${label}`, label, amount }));

// أرقام افتراضية للتجربة فقط، والصفحة تقول كذا
const examples = (t: T): Plan[] => [
  {
    name: t('حلوى من البيت', 'Home-made halwa'), note: '', sectorId: 'ecommerce', price: 4.5, cost: 1.9, units: 140,
    start: items([t('قدور ومعدات', 'Pots and equipment'), 380], [t('علب وملصقات', 'Boxes and labels'), 120], [t('ترخيص', 'Licence'), 60]),
    monthly: items([t('غاز وكهرباء', 'Gas and power'), 45], [t('إعلانات', 'Ads'), 40], [t('مساعدة يومين في الأسبوع', 'Helper, two days a week'), 110]),
  },
  {
    name: t('بخور ولبان', 'Incense'), note: '', sectorId: 'crafts', price: 8, cost: 3.2, units: 60,
    start: items([t('مواد أول دفعة', 'First batch of materials'), 250], [t('تغليف وهوية', 'Packaging and branding'), 180], [t('ترخيص', 'Licence'), 60]),
    monthly: items([t('تغليف', 'Packaging'), 35], [t('إعلانات', 'Ads'), 60], [t('مشاركة في سوق شهري', 'Monthly market stall'), 50]),
  },
  {
    name: t('مشغل عبايات', 'Abaya workshop'), note: '', sectorId: 'crafts', price: 38, cost: 17, units: 42,
    start: items([t('مكائن خياطة', 'Sewing machines'), 1400], [t('ديكور المحل', 'Shop fit-out'), 900], [t('أقمشة أول دفعة', 'First fabrics'), 700], [t('ترخيص', 'Licence'), 100]),
    monthly: items([t('إيجار', 'Rent'), 180], [t('راتب خياط', 'Tailor salary'), 220], [t('كهرباء وإنترنت', 'Power and internet'), 45], [t('إعلانات', 'Ads'), 70]),
  },
];

const KEY = 'montaji_feasibility_v1';

const isPlan = (p: any): p is Plan =>
  p && [p.price, p.cost, p.units].every(Number.isFinite) && typeof p.name === 'string' && typeof p.note === 'string' &&
  [p.start, p.monthly].every((list) => Array.isArray(list) && list.every((i: any) => i && typeof i.label === 'string' && Number.isFinite(i.amount)));

// كل حساب له مسودته على هذا الجهاز
const draft = (uid?: string): Plan | null => {
  try {
    const saved = JSON.parse(localStorage.getItem(`${KEY}_${uid}`) || 'null');
    return isPlan(saved) ? saved : null;
  } catch {
    return null;
  }
};

const box = 'rounded-xl border border-line bg-surface/90 p-5 sm:p-7';
const title = 'text-2xl sm:text-3xl text-ink';

export const AiBusinessIdeaView: React.FC<AiBusinessIdeaViewProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  const rtl = lang === 'ar';
  // أرقام صاحب المشروع، وقبل ما يكتب شي نعرض مثال
  const [own, setOwn] = useState<Plan | null>(() => draft(user?.uid));
  const [example, setExample] = useState(0);
  const samples = useMemo(() => examples(t), [lang]);
  const plan = own ?? samples[example];
  const [active, setActive] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const edit = (change: Partial<Plan>) => setOwn((now) => ({ ...(now ?? samples[example]), ...change }));

  useEffect(() => {
    const key = `${KEY}_${user?.uid}`;
    try {
      if (own) localStorage.setItem(key, JSON.stringify(own));
      else localStorage.removeItem(key);
    } catch {
      // التخزين ممتلئ أو مقفل: الصفحة تشتغل بدون حفظ المسودة
    }
  }, [own, user?.uid]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  const s = study(plan, active);
  const sector = SECTORS.find((x) => x.id === plan.sectorId) || SECTORS[0];
  const lost = s.margin <= 0;
  const fill = lost ? 0 : s.breakEven ? s.units / s.breakEven : s.units ? 1.6 : 0;
  const unit = t('ر.ع.', 'OMR');

  const download = async () => {
    setSaving(true);
    try {
      await savePdf(plan, rtl, t);
      setMessage(t('نزل الملف على جهازك', 'The file is on your device'));
    } catch (err) {
      console.error(err);
      setMessage(t('ما قدرنا نجهز الملف. جرّب مرة ثانية.', 'We could not prepare the file. Try again.'));
    } finally {
      setSaving(false);
    }
  };

  const archive = async () => {
    const now = new Date().toISOString();
    const name = plan.name.trim() || t('مشروعي', 'My project');
    try {
      // الحفظ على الجهاز يتم أولاً، والنسخة السحابية ما تعلّق الصفحة إذا الشبكة ضعيفة
      const save = AwniClassificationService.saveConversation(
        {
          id: `conv-${crypto.randomUUID()}`,
          userId: user?.uid,
          title: `${t('دراسة جدوى', 'Feasibility')}: ${name}`,
          category: 'feasibility',
          summary: headline(plan, [], t),
          tags: ['دراسة_جدوى'],
          messages: [{ id: `model-${now}`, role: 'model', text: asText(plan, t), timestamp: now }],
          starred: true,
          createdAt: now,
          updatedAt: now,
        },
        user?.uid
      );
      await Promise.race([save, new Promise((done) => setTimeout(done, 1500))]);
      setMessage(t('انحفظت في أرشيف عوني', 'Saved in Awni’s archive'));
    } catch (err) {
      console.error(err);
      setMessage(t('ما انحفظت. جرّب مرة ثانية.', 'Not saved. Try again.'));
    }
  };

  const pdfButton = (
    <button
      type="button"
      onClick={download}
      disabled={saving}
      className="h-12 px-6 rounded-lg bg-gold text-on-gold hover:bg-gold-hover text-sm font-medium transition-colors cursor-pointer disabled:opacity-60 inline-flex items-center gap-2"
    >
      <Download className="w-4 h-4" />
      {saving ? t('نجهز الملف...', 'Preparing...') : t('احفظها PDF', 'Save as PDF')}
    </button>
  );

  return (
    <div>
      {/* المشهد: الماء يرتفع مع المبيعات، والخط المنقط مصاريف الشهر */}
      <section className="relative overflow-hidden mt-6 border-y border-line bg-page">
        <WaterStage fill={fill} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 sm:pt-32 sm:pb-16 min-h-[38rem] flex flex-col justify-between gap-10">
          <div className="space-y-3 max-w-3xl">
            <p className="text-base text-ink-2">{t('دراسة جدوى', 'Feasibility')}{plan.name.trim() && `: ${plan.name}`}</p>
            <h1 className="text-4xl sm:text-6xl text-ink">
              {lost || s.profit === 0 ? (
                headline(plan, active, t)
              ) : (
                <>
                  <span className={s.profit < 0 ? 'text-bad' : ''}>{s.profit < 0 ? t('تخسر', 'You lose') : t('تربح', 'You make')}</span>{' '}
                  <span className={s.profit < 0 ? 'text-bad' : 'text-gold'}>
                    <NumberTicker value={s.profit} format={omr} />
                  </span>{' '}
                  <span className="text-2xl sm:text-3xl">{t('ر.ع. في الشهر', 'OMR a month')}</span>
                </>
              )}
            </h1>
          </div>

          <p className="absolute inset-x-4 sm:inset-x-6 lg:inset-x-8 top-1/2 -translate-y-full pb-1 text-xs text-gold text-end pointer-events-none">
            {s.breakEven === null ? t('خط المصاريف', 'Costs line') : `${t('هنا تغطي مصاريفك:', 'Costs covered here:')} ${pieces(s.breakEven)} ${t('قطعة', 'pieces')}`}
          </p>

          <div className={`${box} max-w-xl w-full space-y-4`}>
            <SliderField label={t('كم قطعة تبيع في الشهر؟', 'How many do you sell a month?')} unit={t('قطعة', 'pcs')} value={plan.units} onChange={(units) => edit({ units })} least={50} whole />
            <p className="text-sm text-ink-2">
              {!own
                ? t('هذي أرقام مثال للتجربة. غيّرها بأرقامك وتنحفظ على جهازك.', 'These are example numbers. Replace them with yours; they stay on your device.')
                : t('حرّك الشريط وشوف الماء وين يوصل', 'Move the slider and watch the water')}
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid lg:grid-cols-2 gap-6 lg:gap-8 items-start">
        <BlurFade inView className={`${box} space-y-8 min-w-0`}>
          <div className="space-y-4">
            <h2 className={title}>{t('أرقام مشروعك', 'Your numbers')}</h2>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-ink-2">{t('جرّب مثال:', 'Try an example:')}</span>
              {samples.map((sample, i) => (
                <button
                  key={sample.name}
                  type="button"
                  aria-pressed={!own && i === example}
                  onClick={() => {
                    if (own && !window.confirm(t('المثال بيمسح أرقامك الحالية. تكمل؟', 'The example will replace your numbers. Continue?'))) return;
                    setOwn(null);
                    setExample(i);
                    setActive([]);
                  }}
                  className="h-10 px-3 rounded-lg border border-line text-ink-2 hover:border-gold aria-pressed:border-gold aria-pressed:text-gold transition-colors cursor-pointer"
                >
                  {sample.name}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-2">
            <span className="block text-base text-ink">{t('اسم المشروع', 'Project name')}</span>
            <input value={plan.name} maxLength={80} onChange={(e) => edit({ name: e.target.value })} className={field} />
          </label>

          <SliderField label={t('بكم تبيع القطعة؟', 'What do you sell one for?')} unit={unit} value={plan.price} onChange={(price) => edit({ price })} least={10} />
          <SliderField label={t('كم تكلفك القطعة؟', 'What does one cost you?')} unit={unit} value={plan.cost} onChange={(cost) => edit({ cost })} least={10} />

          <CostList title={t('مصاريف البداية', 'Start-up costs')} hint={t('تدفعها مرة واحدة', 'Paid once')} items={plan.start} sum={total(plan.start)} onChange={(start) => edit({ start })} t={t} />
          <CostList title={t('المصاريف الشهرية', 'Monthly costs')} hint={t('تدفعها حتى لو ما بعت شي', 'Paid even if you sell nothing')} items={plan.monthly} sum={total(plan.monthly)} onChange={(monthly) => edit({ monthly })} t={t} />
        </BlurFade>

        <div className="space-y-6 lg:space-y-8 min-w-0 lg:sticky lg:top-24">
          <BlurFade inView className={`${box} space-y-6`}>
            <h2 className={title}>{t('وين تروح فلوس المبيعات', 'Where the sales money goes')}</h2>
            <MoneyFlow s={s} rtl={rtl} t={t} />
          </BlurFade>

          <BlurFade inView className={`${box} space-y-6`}>
            <h2 className={title}>
              {s.payback === null
                ? t('بهالأرقام رأس المال ما يرجع', 'With these numbers the start-up money never comes back')
                : s.payback === 0
                  ? t('ما عليك رأس مال ترجعه', 'You have no start-up money to recover')
                  : `${t('رأس مالك يرجع في الشهر', 'Your start-up money is back in month')} ${pieces(s.payback)}`}
            </h2>
            <CashChart s={s} rtl={rtl} t={t} />
          </BlurFade>

          <BlurFade inView className={`${box} space-y-4`}>
            <h2 className={title}>{t('لو تغيرت الظروف؟', 'What if things change?')}</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {WHAT_IFS.map((w) => {
                const on = active.includes(w.id);
                const after = study(plan, [w.id]).profit;
                return (
                  <button
                    key={w.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setActive(on ? active.filter((id) => id !== w.id) : [...active, w.id])}
                    className="p-4 rounded-lg border border-line text-start hover:border-gold aria-pressed:border-gold aria-pressed:bg-raised transition-colors cursor-pointer"
                  >
                    <span className="block text-base text-ink">{t(w.ar, w.en)}</span>
                    <span className={`block text-sm ${after < 0 ? 'text-bad' : 'text-ink-2'}`}>
                      {after < 0 ? t('تخسر', 'Lose') : t('يبقى لك', 'Keep')} <bdi className="tabular-nums">{omr(after)}</bdi> {unit}
                    </span>
                  </button>
                );
              })}
            </div>
            {active.length > 0 && (
              <button type="button" onClick={() => setActive([])} className="h-11 text-sm text-ink-2 underline decoration-line underline-offset-8 hover:text-gold cursor-pointer">
                {t('ارجع لأرقامي', 'Back to my numbers')}
              </button>
            )}
          </BlurFade>
        </div>
      </div>

      <section className="border-t border-line bg-surface/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid md:grid-cols-[1.5fr_1fr] gap-12 items-center">
          <div className="space-y-6 min-w-0">
            <h2 className="text-3xl sm:text-4xl text-ink">{t('خذها معك PDF', 'Take it with you as a PDF')}</h2>
            <ul className="space-y-3">
              {notes(plan, t).map((note) => (
                <li key={note} className="ps-4 border-s-2 border-gold text-base text-ink-2 leading-relaxed">{note}</li>
              ))}
            </ul>
            <label className="block space-y-2">
              <span className="block text-base text-ink">{t('اكتب عن مشروعك، ويطلع في أول الملف', 'Describe your project; it opens the file')}</span>
              <textarea rows={3} maxLength={500} value={plan.note} onChange={(e) => edit({ note: e.target.value })} className={`${field} h-auto py-3 leading-relaxed`} />
            </label>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              {pdfButton}
              <button type="button" onClick={archive} className="h-12 text-sm text-ink-2 underline decoration-line underline-offset-8 hover:text-gold cursor-pointer">
                {t('احفظها في أرشيف عوني', 'Save in Awni’s archive')}
              </button>
              <button type="button" onClick={() => onNavigate('ai-platform.html')} className="h-12 text-sm text-ink-2 underline decoration-line underline-offset-8 hover:text-gold cursor-pointer">
                {t('اسأل عوني عنها', 'Ask Awni about it')}
              </button>
            </div>
            <p role="status" className="min-h-6 text-sm text-good">{message}</p>
          </div>
          <ReportPreview plan={plan} rtl={rtl} t={t} />
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <details className={`${box} group`}>
          <summary className="flex items-center justify-between gap-4 cursor-pointer list-none">
            <h2 className={title}>{t('بعدك تدور فكرة؟', 'Still looking for an idea?')}</h2>
            <ChevronDown className="w-5 h-5 text-gold group-open:rotate-180 transition-transform" />
          </summary>
          <div className="pt-6 space-y-5">
            <label className="block space-y-2 max-w-md">
              <span className="block text-sm text-ink-2">{t('القطاع', 'Sector')}</span>
              <select value={sector.id} onChange={(e) => edit({ sectorId: e.target.value })} className={`${field} cursor-pointer`}>
                {SECTORS.map((x) => (
                  <option key={x.id} value={x.id}>{x.name}</option>
                ))}
              </select>
            </label>
            <ul className="divide-y divide-line border-y border-line">
              {sector.ideas.map((idea) => (
                <li key={idea.title}>
                  <button
                    type="button"
                    onClick={() => {
                      edit({ name: idea.title, note: idea.desc });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="group/idea w-full py-4 text-start space-y-1 cursor-pointer"
                  >
                    <span className="block text-base text-ink group-hover/idea:text-gold transition-colors">{idea.title}</span>
                    <span className="block text-sm text-ink-2">{idea.desc} ({idea.gov})</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="text-sm text-ink-2">
              {t('للترخيص اسأل', 'For licences, ask')}: {sector.license}. {t('تأكد منهم من المتطلبات قبل تبدأ.', 'Confirm the requirements with them before you start.')}
            </p>
          </div>
        </details>
      </section>
    </div>
  );
};
