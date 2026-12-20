import { PLATFORM } from '../../shared/config';
import { Container } from '../components/ui';
import { useLang } from '../lib/i18n';

const AR = [
  ['عن منتجي', 'منتجي سوق إلكتروني يربط الأسر المنتجة وأصحاب المشاريع المنزلية في سلطنة عُمان بالمشترين. البائع مسؤول عن منتجه وجودته ووصفه وتوصيله، ومنتجي يوفّر المتجر والطلب والدفع.'],
  ['الطلبات والدفع', `الأسعار بالريال العُماني وتشمل ضريبة القيمة المضافة 5% حيث تنطبق. التوصيل مجاني لطلبات المتجر الواحد من ${PLATFORM.freeShippingFrom} ر.ع.، وغير ذلك ${PLATFORM.shippingFee} ر.ع. الدفع بالبطاقة يتم على صفحة ثواني الآمنة، ومنتجي لا يرى ولا يخزن بيانات البطاقة.`],
  ['الإلغاء والاسترجاع', 'يمكن للبائع إلغاء الطلب قبل الشحن، وفي حال الدفع بالبطاقة يُعاد المبلغ عبر ثواني. المنتجات الغذائية والمصنوعة حسب الطلب لا تُسترجع إلا إذا وصلت تالفة أو مخالفة للوصف، ويُبلّغ عن ذلك خلال 48 ساعة من الاستلام.'],
  ['التزامات البائع', 'يلتزم البائع بعرض منتجات مسموحة قانوناً، وبصور ووصف صادق، وبالحصول على أي ترخيص يتطلبه نشاطه. يحق لمنتجي إيقاف أي متجر يخالف ذلك.'],
  ['الخصوصية', 'نجمع فقط ما نحتاجه لتنفيذ الطلب: الاسم، رقم الهاتف، العنوان، والبريد عند التسجيل. تُشارك بيانات التوصيل مع البائع المعني فقط، ولا نبيع بياناتك لأي طرف. لطلب حذف حسابك تواصل معنا على واتساب.'],
];
const EN = [
  ['About Montaji', 'Montaji is an online market connecting home-based producers in Oman with buyers. Sellers are responsible for their products, descriptions and delivery; Montaji provides the storefront, ordering and payment.'],
  ['Orders & payment', `Prices are in Omani rials and include 5% VAT where applicable. Delivery is free for single-store orders from ${PLATFORM.freeShippingFrom} OMR, otherwise ${PLATFORM.shippingFee} OMR. Card payments happen on Thawani's secure page; Montaji never sees or stores card details.`],
  ['Cancellations & returns', 'Sellers may cancel before shipping; card payments are refunded through Thawani. Food and made-to-order items are returnable only if damaged or not as described, reported within 48 hours of delivery.'],
  ['Seller obligations', 'Sellers must list lawful products with honest photos and descriptions and hold any licence their activity requires. Montaji may suspend stores that do not.'],
  ['Privacy', 'We collect only what an order needs: name, phone, address, and email at sign-up. Delivery details go only to the relevant seller, and we never sell your data. To delete your account, contact us on WhatsApp.'],
];

export default function Legal() {
  const { lang, tr } = useLang();
  return (
    <Container className="max-w-3xl py-12">
      <h1 className="mb-8 font-display text-4xl text-petrol">{tr('الشروط والخصوصية', 'Terms & privacy')}</h1>
      {(lang === 'ar' ? AR : EN).map(([h, p]) => (
        <section key={h} className="mb-8">
          <h2 className="mb-2 text-xl font-semibold text-petrol">{h}</h2>
          <p className="text-ink">{p}</p>
        </section>
      ))}
    </Container>
  );
}
