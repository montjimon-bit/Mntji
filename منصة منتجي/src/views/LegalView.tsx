import React, { useState } from 'react';
import { ShieldCheck, FileText, Lock, ChevronLeft, ArrowRight } from 'lucide-react';

interface LegalViewProps {
  initialTab?: 'terms' | 'privacy';
  onNavigate: (view: string) => void;
}

export const LegalView: React.FC<LegalViewProps> = ({ initialTab = 'terms', onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy'>(initialTab);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-line pb-5">
        <button
          onClick={() => onNavigate('home')}
          className="text-xs text-ink-3 hover:text-ink flex items-center gap-1 mb-2 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للرئيسية</span>
        </button>
        <h1 className="text-3xl sm:text-4xl text-ink">
          السياسات القانونية واللوائح التنظيمية
        </h1>
        <p className="text-xs text-ink-3 mt-1">
          منصة "مُنتجي" تعمل وفق القوانين والتشريعات الصادرة في سلطنة عُمان
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-line text-sm font-medium">
        <button
          onClick={() => setActiveTab('terms')}
          className={`pb-3 px-4 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'terms'
              ? 'border-gold text-gold'
              : 'border-transparent text-ink-3 hover:text-ink'
          }`}
        >
          الشروط والأحكام العامة (Terms & Conditions)
        </button>
        <button
          onClick={() => setActiveTab('privacy')}
          className={`pb-3 px-4 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'privacy'
              ? 'border-gold text-gold'
              : 'border-transparent text-ink-3 hover:text-ink'
          }`}
        >
          سياسة الخصوصية وحماية البيانات (Privacy Policy)
        </button>
      </div>

      {/* Content Box */}
      <div className="max-w-3xl leading-relaxed text-sm text-ink-2 space-y-6 text-start">
        {activeTab === 'terms' ? (
          <>
            <div className="flex items-center gap-2 text-good font-medium text-xs bg-raised p-3 rounded-lg border border-line">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>
                آخر تحديث: سبتمبر 2026 - متوافق مع لائحة حماية المستهلك وقانون التجارة الإلكترونية العماني.
              </span>
            </div>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink">1. القبول والتعريفات</h2>
              <p className="text-ink-2">
                تسري هذه الشروط والأحكام على كافة مستخدمي منصة "مُنتجي" من رواد أعمال، ومستهلكين، ومستثمرين في سلطنة عُمان. يعتبر استخدامك أو تسجيلك في المنصة موافقة صريحة وكاملة على الالتزام بجميع البنود المذكورة.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink">2. أهلية رواد الأعمال والمتاجر</h2>
              <p className="text-ink-2">
                يشترط لرواد الأعمال الراغبين في إدراج منتجاتهم أو خدماتهم في سوق المنصة أن يكونوا مسجلين وفق الأنظمة التجارية العمانية لدى وزارة التجارة والصناعة وترويج الاستثمار أو حاصلين على بطاقة ريادة للمؤسسات الصغيرة والمتوسطة.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink">3. خدمات الاستشارات ودراسات الجدوى</h2>
              <p className="text-ink-2">
                المستشار "عوني" ونماذج دراسات الجدوى الاقتصادية تقدم تحليلات استرشادية استراتيجية لدعم اتخاذ القرار وتوجيه رواد الأعمال. لا تُعد المخرجات مستنداً قانونياً أو تمويلياً نهائياً ملزماً لأي جهة حكومية أو مصرفية، ويُنصح دائماً بالرجوع إلى الجهات المعنية للتثبت من اللوائح المتجددة.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink">4. الأسعار والمدفوعات بالريال العماني (OMR)</h2>
              <p className="text-ink-2">
                تُعرض جميع أسعار المنتجات والخدمات في المنصة بالريال العماني (ر.ع.)، شاملة أو مضافاً إليها ضريبة القيمة المضافة المعمول بها في السلطنة (VAT 5%) حسب نوع النشاط. وتتم عمليات الدفع الإلكتروني عبر بوابات مصرفية معتمدة ومرخصة من البنك المركزي العماني (بنك مسقط، ثواني، عُمان نت).
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink">5. الشحن والاسترجاع</h2>
              <p className="text-ink-2">
                يلتزم البائعون بشحن المنتجات وفق المدد المحددة إلى كافة محافظات السلطنة. ويحق للمستهلك استبدال أو استرجاع المنتج غير المطابق للمواصفات أو المعيب وفقاً لأحكام قانون حماية المستهلك العماني ولائحته التنفيذية.
              </p>
            </section>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 text-ink-2 font-medium text-xs bg-raised p-3 rounded-lg border border-line">
              <Lock className="w-4 h-4 shrink-0" />
              <span>
                التزام صارم بحماية البيانات الشخصية وفق قانون حماية البيانات الشخصية الصادر بالمرسوم السلطاني رقم 6/2022.
              </span>
            </div>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink">1. البيانات التي نجمعها</h2>
              <p className="text-ink-2">
                نقوم بجمع البيانات الضرورية فقط لتقديم وتسهيل الخدمات، وتشمل: الاسم، ورقم الهاتف النقال، والبريد الإلكتروني، وعنوان الشحن والتوصيل، والرقم المدني أو السجل التجاري لرواد الأعمال، وتفاصيل الطلبات والدورات التدريبية.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink">2. أمان المعاملات المالية</h2>
              <p className="text-ink-2">
                لا تحتفظ المنصة ببيانات البطاقات الائتمانية أو الحسابات المصرفية السرية. تتم كافة العمليات المالية من خلال مشفري بوابات الدفع الرسمية المعتمدة وفق معايير PCI-DSS وأعلى بروتوكولات الأمان الإلكتروني.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink">3. سرية دراسات الجدوى وأفكار المشاريع</h2>
              <p className="text-ink-2">
                تعتبر جميع المدخلات والأفكار التجارية واستفسارات دراسات الجدوى التي يدخلها المستخدمون في المنصة سرية تماماً، ولا يتم مشاركتها مع أطراف ثالثة أو استغلالها خارج إطار تقديم الخدمة الاستشارية للمستخدم نفسه.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink">4. حقوق المستخدمين</h2>
              <p className="text-ink-2">
                يحق لأي مستخدم في أي وقت طلب مراجعة بياناته المسجلة، أو تعديلها، أو حذف حسابه من قاعدة بيانات المنصة من خلال التواصل مع فريق الدعم الفني على <span className="tabular-nums text-good">support@montaji.om</span>.
              </p>
            </section>
          </>
        )}
      </div>
    </div>
  );
};
