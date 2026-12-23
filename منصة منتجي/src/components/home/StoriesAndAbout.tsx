import React from 'react';
import { SUCCESS_STORIES_DATA } from '../../data/mockData';
import { PLATFORM_CONFIG } from '../../config/platformConfig';
import { useLanguage } from '../../context/LanguageContext';

const wrap = 'scroll-mt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20';

export const Stories: React.FC = () => {
  const { t } = useLanguage();
  const message = encodeURIComponent('السلام عليكم، عندي مشروع وأبغى أشارك قصته في منتجي.');

  return (
    <section id="stories" className={wrap}>
      <h2 className="text-3xl sm:text-4xl text-ink mb-6">{t('قصص النجاح', 'Success stories')}</h2>
      {SUCCESS_STORIES_DATA.length > 0 ? (
        <ul className="grid md:grid-cols-2 gap-8">
          {SUCCESS_STORIES_DATA.map((story) => (
            <li key={story.id} className="space-y-3">
              <img src={story.image} alt="" loading="lazy" className="w-full aspect-[3/2] object-cover rounded-xl" />
              <h3 className="text-xl text-ink">{story.companyName}</h3>
              <p className="text-xs text-ink-3">{story.founder}، {story.governorate}</p>
              <p className="text-sm text-ink-2 leading-relaxed">{story.story}</p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="border-y border-line py-8 flex flex-wrap items-center justify-between gap-6">
          <p className="text-base text-ink-2 leading-relaxed max-w-xl">
            {t(
              'هذا المكان لأصحاب المشاريع أنفسهم: كيف بدأوا، وإيش واجههم، ووين وصلوا. إذا عندك قصة، خلها أول قصة هنا.',
              'This space belongs to business owners: how they started, what they faced and where they got to. Yours could be the first.'
            )}
          </p>
          <a
            href={`https://wa.me/${PLATFORM_CONFIG.supportWhatsapp}?text=${message}`}
            target="_blank"
            rel="noopener noreferrer"
            className="h-11 px-5 rounded-lg border border-line text-sm text-ink hover:border-gold hover:text-gold transition-colors inline-flex items-center"
          >
            {t('أرسل قصتك واتساب', 'Send your story on WhatsApp')}
          </a>
        </div>
      )}
    </section>
  );
};

export const About: React.FC<{ onRegister: () => void }> = ({ onRegister }) => {
  const { t } = useLanguage();
  const roles = [
    {
      title: t('العميل', 'Customers'),
      text: t('يتسوق منتجات وخدمات ودورات من بائعين عُمانيين، ويتابع طلبه لين يوصله.', 'Shop products, services and courses from Omani sellers and follow the order to the door.'),
    },
    {
      title: t('البائع', 'Sellers'),
      text: t('يفتح متجره، ويعرض اللي يبيعه أو يقدمه، وتوصله الطلبات في صفحة متجره.', 'Open a store, list what they make or do, and receive orders on their store page.'),
    },
    {
      title: t('المندوب', 'Drivers'),
      text: t('يستلم الطلبات القريبة منه من البائع ويوصلها للعميل، وأجرة التوصيل كلها له.', 'Pick up nearby orders, deliver them, and keep the whole delivery fee.'),
    },
  ];

  return (
    <section id="about" className={wrap}>
      <div className="grid lg:grid-cols-[1fr_1.4fr] gap-x-16 gap-y-10">
        <div className="space-y-5">
          <h2 className="text-3xl sm:text-4xl text-ink">{t('من نحن', 'About us')}</h2>
          <p className="text-base text-ink-2 leading-relaxed">
            {t(
              'منتجي منصة عُمانية تجمع صاحب المشروع والعميل والمندوب في مكان واحد، عشان يوصل شغل أهل البلد لكل محافظة.',
              'Montaji is an Omani platform that brings the business owner, the customer and the driver together, so local work reaches every governorate.'
            )}
          </p>
          <button
            type="button"
            onClick={onRegister}
            className="h-11 px-5 rounded-lg bg-gold text-on-gold hover:bg-gold-hover text-sm font-medium transition-colors cursor-pointer"
          >
            {t('انضم لمنتجي', 'Join Montaji')}
          </button>
        </div>
        <dl className="divide-y divide-line border-y border-line">
          {roles.map((role) => (
            <div key={role.title} className="py-5 grid sm:grid-cols-[7rem_1fr] gap-x-6 gap-y-1">
              <dt className="text-lg text-ink">{role.title}</dt>
              <dd className="text-sm text-ink-2 leading-relaxed">{role.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
