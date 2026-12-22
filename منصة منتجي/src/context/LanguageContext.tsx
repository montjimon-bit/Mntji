import React, { createContext, useContext, useEffect, useState } from 'react';

export type AppLang = 'ar' | 'en';

interface LanguageContextType {
  lang: AppLang;
  toggleLanguage: () => void;
  t: (ar: string, en: string) => string;
  isRtl: boolean;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: 'ar',
  toggleLanguage: () => {},
  t: (ar) => ar,
  isRtl: true,
});

// ترجمة النصوص المكتوبة بالعربية مباشرة في الصفحات
const FULL_PLATFORM_DICTIONARY: Record<string, string> = {
  'منصة منتجي': 'Montaji Platform',
  'منصة مُنتجي': 'Montaji Platform',
  'مُنتجي': 'Montaji',
  'عُمان': 'Oman',
  'رؤية عُمان 2040': 'Oman Vision 2040',
  'الرئيسية': 'Home',
  'الواجهة الرئيسية': 'Home',
  'سوق المنتجات': 'Marketplace',
  'سوق المنتجات العُمانية': 'Omani Products Marketplace',
  'سوق المنتجات العمانية': 'Omani Products Marketplace',
  'الدورات التدريبية': 'Training Courses',
  'الدورات': 'Courses',
  'الدورات والورش': 'Courses & Workshops',
  'الدورات والورش التدريبية': 'Training Courses & Workshops',
  'دراسة الجدوى': 'Feasibility Study',
  'دراسات الجدوى': 'Feasibility Studies',
  'إعداد دراسة جدوى': 'Feasibility Study',
  'المستشار عوني': 'Advisor Awni',
  'المستشار الاقتصادي "عوني"': 'Economic Advisor "Awni"',
  'مستشارك الذكي في منصة مُنتَجي': 'Your Smart Omani Advisor',
  'عوني': 'Awni',
  'متجري الخاص': 'My Private Store',
  'متجري': 'My Store',
  'لوحة الإدارة': 'Admin Dashboard',
  'لوحة تحكم الإدارة': 'Admin Dashboard',
  'تسجيل الدخول': 'Sign in',
  'إنشاء حساب': 'Create Account',
  'تسجيل الخروج': 'Logout',
  'خروج': 'Logout',
  'حسابي': 'My Account',
  'السلة': 'Cart',
  'سلة التسوق': 'Shopping Cart',
  'سلة المشتريات': 'Shopping Cart',
  'المزيد': 'More',
  'تواصل معنا': 'Contact Us',
  'سلطنة عُمان': 'Sultanate of Oman',
  'قائمة المفضلة': 'My Wishlist',
  'قصص نجاح رواد الأعمال': 'Success Stories',
  'تقييم المشاريع': 'Project ratings',
  'لبان حوجري ظفاري ملكي نقي قطفة أولى': 'Royal First-Harvest Dhofari Hojari Frankincense',
  'لبان حوجري نادر طبيعي 100% مستخرج من جبال سمحان بمحافظة ظفار، ذو جودة طبية وعطرية فائقة برائحة ليمونية زكية.': '100% pure rare Hojari frankincense harvested from Jabal Samhan in Dhofar, offering therapeutic and aromatic quality with a crisp citrus scent.',
  'مؤسسة كنوز اللبان العمانية': 'Omani Frankincense Treasures Est.',
  'اللبان الظفاري والبخور الملكي': 'Dhofari Frankincense & Royal Incense',
  'عسل سدر عماني جبلي أصلي (موسم الجبل الأخضر)': 'Authentic Omani Mountain Sidr Honey (Jabal Akhdar)',
  'عسل نحل بري نقي مفحوص مخبرياً من أزهار السدر البري في جبال الجبل الأخضر، خالٍ تماماً من أي إضافات أو تغذية سكرية.': 'Lab-tested pure wild Sidr honey harvested from Jabal Akhdar mountains, 100% free from additives or sugar feeding.',
  'مناحل الجبل الأخضر الحديثة': 'Modern Jabal Akhdar Apiaries',
  'عسل عماني مفحوص': 'Lab-Tested Omani Honey',
  'حلوى عمانية سلطانية زعفرانية بالمكسرات والسمن البقري': 'Royal Saffron Omani Halwa with Nuts & Local Ghee',
  'حلوى عمانية مطبوخة على الحطب بالطريقة العمانية الأصيلة باستخدام السمن البقري المحلي، والزعفران الإيراني الفاخر والهيل والمكسرات.': 'Traditional wood-fired Omani Halwa crafted with local cow ghee, premium saffron, cardamom, and roasted nuts.',
  'مصنع بركاء للحلوى العمانية': 'Barka Omani Halwa Factory',
  'الحلوى العمانية التقليدية': 'Traditional Omani Halwa',
  'طقم دلال وفناجين قهوة تراثية بصياغة فضية': 'Heritage Silver-Crafted Arabic Dallah & Coffee Cups Set',
  'طقم تقديم قهوة عمانية أصيل مكسو بالنقوش الفضية الدقيقة المستوحاة من قلاع وحصون عُمان، يضم دلة رسلان وستة فناجين منقوشة.': 'Authentic Omani coffee serving set engraved with intricate silver motifs inspired by Omani forts, including a Dallah and six cups.',
  'فضيات مطرح العريقة': 'Heritage Muttrah Silversmiths',
  'الفضيات وأدوات الضيافة': 'Silverware & Hospitality',
  'طقم فخار بهلاوي أصيل مطلي يدوياً بالنقوش التراثية': 'Authentic Hand-Painted Bahla Pottery Set',
  'إبداع حرفي من واحة بهلاء التاريخية، مصنوع من طين الواحة الطبيعي ومحروق في الأفران التقليدية لحفظ برودة الماء الطبيعية.': 'Artisanal pottery from historic Bahla Oasis, crafted from natural clay and kiln-fired to naturally keep water cool.',
  'فخاريات الواحة القديمة': 'Old Oasis Pottery',
  'فخاريات بهلاء': 'Bahla Pottery',
  'خنجر عماني صوري أصلي فضة خالصة (صياغة يدوية)': 'Authentic Handcrafted Suri Pure Silver Omani Khanjar',
  'خنجر عماني بنصل فولاذي مقبض من الخشب الفاخر المطعم بالفضة الخالصة، وحزام منسوج بنقوش عمانية أصيلة مع غمد محفور بدقة.': 'Traditional Omani Khanjar with steel blade, pure silver-inlaid hilt, embroidered belt, and finely engraved scabbard.',
  'دار الصياغة العمانية التراثية': 'Omani Heritage Silversmith House',
  'الخناجر والفضيات العمانية': 'Omani Khanjars & Silverware',
  'إدارة وتوسيع المشاريع الناشئة وفق رؤية عُمان 2040': 'Managing & Scaling Startups under Oman Vision 2040',
  'إدارة الأعمال والاستثمار': 'Business & Investment',
  'د. سالم بن ناصر الحارثي': 'Dr. Salim Nasser Al Harthi',
  '4 أسابيع (16 ساعة)': '4 Weeks (16 Hours)',
  'تحديد القيمة المحلية المضافة (ICV) للمشروع': 'Defining In-Country Value (ICV) for your project',
  'بناء نموذج العمل التجاري وتوليد الإيرادات': 'Building a sustainable business model & revenue streams',
  'إدارة التدفقات النقدية وهوامش الأرباح بالريال العماني': 'Managing cash flows & profit margins in OMR',
  'التسويق الرقمي وبناء الهوية التجارية للمنتجات الوطنية': 'Digital Marketing & Branding for National Products',
  'التسويق الرقمي والمبيعات': 'Digital Marketing & Sales',
  'أ. مريم بنت عبدالله البلوشية': 'Ms. Maryam Abdullah Al Balushi',
  '3 أسابيع (12 ساعة)': '3 Weeks (12 Hours)',
  'إدارة الحملات الإعلانية الموجهة للسوق المحلي والخليجي': 'Running targeted ad campaigns for Oman & GCC markets',
  'تصوير وإبراز المنتجات باحترافية على منصات التجارة': 'Professional product photography for e-commerce',
  'صياغة المحتوى التسويقي الجذاب عبر منصة مُنتجي': 'Crafting compelling marketing copy on Montaji',
  'أتمتة خدمة العملاء واستقبال الطلبات عبر واتساب': 'Automating customer support & WhatsApp orders',
  'دراسات الجدوى الاقتصادية وحساب نقطة التعادل': 'Economic Feasibility Studies & Break-Even Analysis',
  'م. خالد بن راشد المعمري': 'Eng. Khalid Rashid Al Maamari',
  'أسبوعان (8 ساعات)': '2 Weeks (8 Hours)',
  'حساب التكاليف الثابتة والمتغيرة بدقة': 'Accurately calculating fixed and variable costs',
  'تحديد سعر بيع الوحدة وهامش المساهمة الربحي': 'Setting unit selling price and contribution margin',
  'حساب نقطة التعادل النقدية ومعدل العائد الاستثماري (ROI)': 'Calculating cash break-even point and ROI',
  'تطبيق خطط التوسع المالي باستخدام الذكاء الاصطناعي': 'Applying financial expansion plans using AI',
  'تقنيات النخلة الذكية': 'Smart Palm Technologies',
  'أحمد بن حمد الشبيبي': 'Ahmed Hamad Al Shukaili',
  'الابتكار والتقنية الزراعية': 'AgriTech & Innovation',
  'بدأ المشروع كمجسم ابتكاري ونموذج أولي لفحص النخيل ومكافحة سوسة النخيل الحمراء بواسطة الذكاء الاصطناعي، ثم تحول عبر منصة مُنتجي إلى شركة ناشئة تخدم مزارع السلطنة.': 'Started as an AI prototype to inspect date palms and combat red palm weevil, evolving through Montaji into a startup serving farms across Oman.',
  'تقطير اللبان العضوي الفاخر': 'Luxury Organic Frankincense Distillation',
  'فاطمة بنت سالم الحبسية': 'Fatma Salim Al Habsi',
  'الصناعات العطرية والتحويلية': 'Aromatic & Manufacturing Industries',
  'كل المحافظات (عُمان)': 'All Governorates (Oman)',
  'كل التصنيفات الفرعية': 'All Subcategories',
  'الترتيب: المميز': 'Sort: Featured',
  'السعر: تصاعدي': 'Price: Low to High',
  'السعر: تنازلي': 'Price: High to Low',
  'الأعلى تقييماً': 'Top rated',
  'الكل': 'All',
  'منتجات عطرية وتراثية': 'Fragrances & Heritage',
  'أغذية ومنتجات طبيعية': 'Natural Foods & Honey',
  'حرف وفنون يدوية': 'Handicrafts & Pottery',
  'مشغولات يدوية وفخار': 'Handicrafts & Pottery',
  'تقنية وابتكار': 'Tech & Innovation',
  'حاملو بطاقة ريادة فقط': 'Riyada Card Holders Only',
  'تم العثور على': 'Found',
  'منتج': 'products',
  'أضف للسلة': 'Add to Cart',
  'إضافة للسلة': 'Add to Cart',
  'بطاقة ريادة': 'Riyada Card',
  'ريادة': 'Riyada',
  'ر.ع.': 'OMR',
  'ر.ع': 'OMR',
  'قيّم طلبك': 'Rate Order',
  'اكتب مراجعة': 'Write Review',
  'محافظة مسقط': 'Muscat Governorate',
  'محافظة ظفار': 'Dhofar Governorate',
  'محافظة الداخلية': 'Ad Dakhiliyah Governorate',
  'محافظة شمال الباطنة': 'North Al Batinah',
  'محافظة جنوب الباطنة': 'South Al Batinah',
  'محافظة جنوب الشرقية': 'South Ash Sharqiyah',
  'محافظة شمال الشرقية': 'North Ash Sharqiyah',
  'محافظة الظاهرة': 'Ad Dhahirah',
  'محافظة البريمي': 'Al Buraimi',
  'محافظة مسندم': 'Musandam',
  'محافظة الوسطى': 'Al Wusta',
  'المجال:': 'Field:',
  'المستوى:': 'Level:',
  'جميع المستويات': 'All Levels',
  'مبتدئ': 'Beginner',
  'متوسط': 'Intermediate',
  'متقدم': 'Advanced',
  'التشريعات والتراخيص الحكومية': 'Licensing & Regulations',
  'الإدارة والمالية': 'Finance & Management',
  'التسويق والتجارة الإلكترونية': 'E-Commerce & Marketing',
  'المحاضر:': 'Instructor:',
  'أبرز المحاور التدريبية:': 'Key Course Modules:',
  'التسجيل بالدورة': 'Enroll Now',
  'أقسام المنصة': 'Platform Sections',
  'شروط الاستخدام': 'Terms of Use',
  'سياسة الخصوصية': 'Privacy Policy',
  'لديك': 'You have',
  'منتجات في قائمة الأمنيات': 'items in your wishlist',
  'القيمة التقديرية:': 'Estimated value:',
  'إضافة الكل إلى السلة': 'Add All to Cart',
  'إفراغ القائمة': 'Clear Wishlist',
  'تمت إضافة جميع منتجات قائمة أمنياتك إلى سلة التسوق بنجاح': 'All wishlist items were added to your cart',
  'الانتقال للسلة': 'Go to Cart',
  'قائمة أمنياتك فارغة حالياً': 'Your wishlist is empty',
  'تصفح سوق المنتجات العمانية الآن': 'Browse the Omani Marketplace',
  'إزالة من قائمة الأمنيات': 'Remove from wishlist',
  'متوفر (': 'In stock (',
  'السعر': 'Price',
  'التاجر / الأسرة المنتجة:': 'Seller:',
  'السعر شامل الضريبة': 'Price incl. VAT',
  'أضف إلى السلة': 'Add to Cart',
  'تم الاستلام': 'Received',
  'قيد التجهيز': 'Preparing',
  'قيد التوصيل': 'Out for Delivery',
  'تم التسليم': 'Delivered',
  'طلباتي وتتبع الشحنات': 'My Orders & Tracking',
  'تابع حالة طلبياتك المباشرة وفواتير المشتريات من رواد الأعمال العمانيين': 'Track your orders and invoices from Omani entrepreneurs',
  'لا توجد طلبات مسجلة': 'No orders yet',
  'لم تسجل أي طلبات بهذه الحالة بعد. تصفح منتجات رواد الأعمال وأضف ما يعجبك': 'You have no orders with this status yet. Browse the marketplace and add what you like',
  'تصفح السوق العماني': 'Browse the Marketplace',
  'تاريخ الطلب:': 'Order date:',
  'إجمالي الطلب': 'Order total',
  'المنتجات (': 'Products (',
  'عنوان التوصيل:': 'Delivery address:',
  'تفاصيل السداد:': 'Payment details:',
  'وسيلة الدفع:': 'Payment method:',
  'بطاقة بنك مسقط / عُمان نت': 'Bank Muscat card / OmanNet',
  'محفظة ثواني': 'Thawani wallet',
  'بطاقة ائتمانية': 'Credit card',
  'الدفع عند الاستلام': 'Cash on delivery',
  'الدفع عند الاستلام (COD)': 'Cash on delivery (COD)',
  'بوابة ثواني الإلكترونية (Thawani Pay)': 'Thawani Pay',
  'المجموع الفرعي:': 'Subtotal:',
  'التوصيل:': 'Delivery:',
  'مجاني': 'Free',
  'لا يوجد طلب حالي لعرضه': 'No current order to show',
  'يمكنك استعراض تاريخ طلباتك السابقة أو التسوق من منصة منتجي.': 'You can review your past orders or continue shopping on Montaji.',
  'تصفح سوق المنتجات': 'Browse the Marketplace',
  'تم إرسال تفاصيل الطلبية تلقائياً إلى بريد التاجر لتأكيدها': 'Order details were emailed to the seller for confirmation',
  'شكراً لك تم استلام طلبك بنجاح': 'Thank you! Your order has been received',
  'تم إرسال إشعار فوري لبريد التاجر وظهرت الطلبية في لوحة المتجر لتأكيدها وتجهيزها لك.': 'The seller has been notified and will confirm and prepare your order.',
  'رقم الطلب:': 'Order number:',
  'مراحل الشحن والتجهيز المباشر:': 'Order progress:',
  'تفاصيل الفاتورة والشحن': 'Invoice & Shipping Details',
  'طباعة الفاتورة': 'Print Invoice',
  'بيانات العميل وعنوان التوصيل:': 'Customer & delivery address:',
  'طريقة الدفع والشحن:': 'Payment & shipping:',
  'طريقة الدفع:': 'Payment method:',
  'الشحن: توصيل سريع وموثوق إلى باب المنزل': 'Shipping: delivery to your door',
  'المنتجات المطلوبة:': 'Ordered products:',
  'الكمية:': 'Quantity:',
  'الخصم المطبق:': 'Discount applied:',
  'رسوم الشحن:': 'Shipping fee:',
  'ضريبة القيمة المضافة (5%):': 'VAT (5%):',
  'المجموع المدفوع:': 'Total:',
  'عرض سجل طلباتي بالكامل': 'View All My Orders',
  'إرسال تفاصيل الطلبية عبر WhatsApp للتاجر': 'Send Order Details to Seller on WhatsApp',
  'متابعة التسوق في السوق العماني': 'Continue Shopping',
  'التقنية والابتكار': 'Technology & Innovation',
  'تصفية الدورات التدريبية حسب: "': 'Courses filtered by: "',
  'دورة': 'courses',
  'إلغاء التصفية': 'Clear Filter',
  'لا توجد دورات تدريبية مطابقة لبحثك': 'No courses match your search',
  'جرب البحث بمصطلحات أخرى أو إزالة التصفية.': 'Try other words or clear the filter.',
  'عرض كافة الدورات': 'View All Courses',
  'مستوى:': 'Level:',
  'المقاعد المتبقية:': 'Seats left:',
  'تم تسجيلك بنجاح في الدورة': 'You are enrolled in the course',
  'تم إرسال تفاصيل الحضور ورابط القاعة الافتراضية إلى رقم هاتفك وبريدك الإلكتروني.': 'Attendance details and the online room link were sent to your phone and email.',
  '• المدة:': '• Duration:',
  'الاسم الثلاثي والقبيلة:': 'Full name:',
  'سالم بن خميس البلوشي': 'e.g., Salim Al Balushi',
  'الرقم المدني (Civil ID):': 'Civil ID:',
  'رقم الهاتف النقال:': 'Mobile number:',
  'البريد الإلكتروني:': 'Email:',
  'أحمل بطاقة ريادة للمؤسسات الصغيرة والمتوسطة (إعفاء من الرسوم إن وجدت)': 'I hold a Riyada SME card (fees waived where applicable)',
  'تأكيد التسجيل وحجز المقعد': 'Confirm Enrollment',
  'شارك قصة نجاح مشروعك': 'Share Your Success Story',
  'تصفح المشاريع:': 'Browse projects:',
  'الصناعات التحويلية والطبية': 'Manufacturing & Medical',
  'الحرف والتراث': 'Crafts & Heritage',
  'عدد المشاريع المعروضة:': 'Projects shown:',
  'تصفية قصص النجاح حسب: "': 'Stories filtered by: "',
  'قصة': 'stories',
  'لا توجد قصص نجاح مطابقة لبحثك': 'No stories match your search',
  'جرب البحث بكلمات مختلفة أو استعراض كافة القصص.': 'Try different words or view all stories.',
  'عرض جميع قصص النجاح': 'View All Stories',
  'المؤسس:': 'Founder:',
  '• سنة التأسيس:': '• Founded:',
  'أبرز المحطات والإنجازات:': 'Key milestones:',
  'فحص أكثر من 15,000 نخلة في مختلف ولايات الداخلية': 'Inspected over 15,000 palms across Ad Dakhiliyah',
  'الحصول على شهادة اعتماد من ريادة ودعم الابتكار الوطني': 'Received Riyada certification and national innovation support',
  'تحقيق نمو في المبيعات بنسبة تفوق 140% خلال عام واحد': 'Grew sales by more than 140% in one year',
  'استطاعت فاطمة تحويل استخلاص زيوت اللبان العماني الحوجري من عمل منزلي بسيط إلى خط إنتاج مسجل يصدّر لعدة دول خليجية بجودة ومواصفات عالمية.': 'Fatma turned Hojari frankincense oil extraction from a small home business into a registered production line exporting to several Gulf countries.',
  'إنتاج 6 مستحضرات طبيعية معتمدة من وزارة التجارة والصناعة': 'Produced 6 natural preparations approved by the Ministry of Commerce and Industry',
  'توزيع المنتجات عبر أكثر من 30 متجراً محلياً ومنصة مُنتجي': 'Sold through more than 30 local stores and Montaji',
  'تحقيق مبيعات شهرية منتظمة تغطي تكاليف التوسع وتوظيف كادر عماني': 'Reached steady monthly sales that cover expansion and Omani staff',
  'تقييم المشروع أو قراءة آراء المستثمرين (': 'Rate the project or read investor reviews (',
  'استكشف منتجات مشابهة في السوق': 'Explore Similar Products',
  'شكراً لك تم استلام قصة نجاحك': 'Thank you! We received your story',
  'سيقوم فريق التحرير بمراجعة التفاصيل ونشرها في المنصة لإلهام مجتمع رواد الأعمال العمانيين.': 'Our team will review the details before publishing the story.',
  'قصتك تلهم آلاف الشباب والشابات في سلطنة عمان لبدء مشاريعهم': 'Your story can inspire young Omanis to start their own business',
  'اسم الشركة / المشروع:': 'Company / project name:',
  'مثال: مصنع بهلاء للخزف...': 'e.g., Bahla Ceramics Factory...',
  'اسم المؤسس / رائد الأعمال:': 'Founder name:',
  'سالم بن أحمد المعمري': 'e.g., Salim Al Maamari',
  'المحافظة:': 'Governorate:',
  'محافظة مسقط، ظفار، الداخلية...': 'Muscat, Dhofar, Ad Dakhiliyah...',
  'ملخص قصة النجاح وأهم التحديات التي تجاوزتها:': 'Your story and the main challenges you overcame:',
  'كيف بدأت الفكرة، الدعم الذي تلقيته من ريادة أو بنك التنمية، وحجم نموك الحالي...': 'How the idea started, the support you received, and how you have grown...',
  'إرسال القصة للمراجعة': 'Submit Story for Review',
  'تقييم ممتاز': 'Excellent',
  'متوسط تقييم المستثمرين والزوار': 'Average investor and visitor rating',
  'تقييم مسجل)': 'ratings)',
  'تقييم)': 'ratings)',
  'تقييم المشروع': 'Rate Project',
  'تقييم مستثمر وشركاء': 'investor and partner ratings',
  'تقييم زائر': 'visitor ratings',
  '% يوصون بالاستثمار': '% recommend investing',
  'إضافة تقييم مستثمر / زائر': 'Add a Rating',
  'استعراض كافة التقييمات (': 'View All Ratings (',
  'تم استلام تقييمك للمشروع بنجاح': 'Your rating was received',
  'صفتك في التقييم: *': 'You are rating as: *',
  'مستثمر': 'Investor',
  'صناديق ومستثمرون': 'Funds & investors',
  'زائر / مهتم': 'Visitor',
  'مستهلك ومتذوق': 'Consumer',
  'شريك أعمال': 'Business Partner',
  'موزعون وتجار': 'Distributors & traders',
  'خبير اقتصادي': 'Economic Expert',
  'مستشار وريادة': 'Consultant',
  'التقييم العام للمشروع (من 1 إلى 5 نجوم): *': 'Overall rating (1 to 5 stars): *',
  'استثنائي وفائق الجدوى (5 نجوم)': 'Exceptional (5 stars)',
  'ممتاز جداً واستثماري واعد (4 نجوم)': 'Very promising (4 stars)',
  'جيد ويمتلك إمكانيات واعدة (3 نجوم)': 'Good potential (3 stars)',
  'متوسط ويحتاج لتطوير (نجمتان)': 'Needs development (2 stars)',
  'غير مجدٍ حالياً (نجمة واحدة)': 'Not viable yet (1 star)',
  'اسمك الكريم: *': 'Your name: *',
  'سالم بن عبدالله الخروصي': 'e.g., Salim Al Kharusi',
  'الجهة أو المؤسسة (اختياري للمستثمرين):': 'Organization (optional):',
  'مستثمر ملائكي / صندوق استثماري': 'Angel investor / investment fund',
  'معايير التقييم المتخصصة (اختياري للمستثمرين والخبراء):': 'Detailed criteria (optional):',
  '1 - 5 درجات': '1 - 5 points',
  '1. الجدوى الاستثمارية والربحية المتوقعة:': '1. Investment viability and expected profit:',
  '2. الابتكار والقيمة المضافة بالسوق:': '2. Innovation and market value:',
  '3. الجاهزية التشغيلية والتوسع التجاري:': '3. Operational readiness and scale:',
  'ملاحظات وتوصيات التقييم: *': 'Comments: *',
  'شاركنا تحليلك لنقاط قوة المشروع، جودة المنتجات، والفرص الاستثمارية التي تراها في السوق...': 'Share your view of the project\'s strengths, product quality and market opportunity...',
  'أوصي المستثمرين ورواد الأعمال والجهات التمويلية بدعم هذا المشروع': 'I recommend supporting this project',
  'جاري إرسال التقييم...': 'Sending...',
  'اعتماد ونشر تقييم المشروع': 'Publish Rating',
  'تصفية التقييمات:': 'Filter ratings:',
  'الكل (': 'All (',
  'المستثمرون': 'Investors',
  'الزوار': 'Visitors',
  'لا توجد تقييمات مطابقة لهذا الفلتر بعد.': 'No ratings match this filter yet.',
  'زائر المنصة': 'Visitor',
  'يوصي بالاستثمار': 'Recommends investing',
  'مفيد (': 'Helpful (',
  'تقييمات وتجارب المشترين': 'Customer Reviews',
  'تقييم': 'reviews',
  'إغلاق نموذج التقييم': 'Close Review Form',
  'أضف تقييمك وتجربتك': 'Write a Review',
  'بناءً على': 'Based on',
  '% يوصون بالشراء': '% recommend it',
  'شاركنا تجربتك وتقييمك للمنتج': 'Share your experience with this product',
  'مشاركتك تدعم رواد الأعمال العمانيين وتساعد المشترين الآخرين في اتخاذ القرار': 'Your review supports Omani entrepreneurs and helps other buyers decide',
  'تقييمك الإجمالي للمنتج': 'Your overall rating',
  'ممتاز جداً': 'Excellent',
  'جيد جداً': 'Very good',
  'جيد': 'Good',
  'مقبول': 'Fair',
  'يحتاج تحسين': 'Needs improvement',
  'اسم المراجع / كنية التقييم': 'Your name',
  'المحافظة (السلطنة)': 'Governorate',
  'اختر وسوماً تعبر عن تجربتك (اختياري)': 'Pick tags that describe your experience (optional)',
  'نص التقييم والملاحظات': 'Your review',
  '/ 1000 حرف': '/ 1000 characters',
  'اكتب ملاحظاتك عن جودة المنتج، دقة الوصف، التغليف، أو طريقة استخدامه...': 'Tell us about the quality, description accuracy, packaging or how you use it...',
  'إلغاء': 'Cancel',
  'جارٍ النشر...': 'Publishing...',
  'نشر التقييم الآن': 'Publish Review',
  'جميع التقييمات (': 'All reviews (',
  'ترتيب حسب:': 'Sort by:',
  'الأحدث تاريخاً': 'Newest',
  'الأكثر إفادة': 'Most Helpful',
  'لا توجد تقييمات مطابقة لهذا الفلتر': 'No reviews match this filter',
  'كن أول من يقيّم هذا المنتج العماني وشارك المشترين رأيك في جودته وأصالته.': 'Be the first to review this product.',
  'كتابة أول تقييم الآن': 'Write the First Review',
  'مشتري معتمد': 'Verified Buyer',
  'حذف التقييم': 'Delete review',
  'هل كانت هذه التجربة مفيدة لك؟': 'Was this review helpful?',
  'مفيد': 'Helpful',
  'مؤخراً': 'Recently',
  'يرجى كتابة نص التقييم لمشاركة تجربتك مع المشترين.': 'Please write your review first.',
  'يرجى كتابة تقييم أكثر وضوحاً (10 أحرف على الأقل).': 'Please write at least 10 characters.',
  'شكراً لك تم نشر تقييمك ومشاركته مع مجتمع منصة مُنتجي': 'Thank you! Your review is published',
  'تم حفظ تقييمك محلياً بنجاح شكراً لمشاركتك.': 'Your review was saved on this device. Thank you',
  'جودة عالية': 'High quality',
  'منتج أصلي': 'Authentic',
  'تغليف ممتاز': 'Great packaging',
  'توصيل سريع': 'Fast delivery',
  'رائحة زكية': 'Lovely scent',
  'دعم للمنتج العماني': 'Supporting Omani products',
  'سعر مناسب': 'Fair price',
  'خدمة راقية': 'Great service',
  'مناسب للإهداء': 'Good as a gift',
  'موصى به بشدة': 'Highly recommended',
  'جودة فائقة': 'Superb quality',
  'تغليف راقٍ': 'Elegant packaging',
  'رائحة تدوم': 'Long-lasting scent',
  'التجارة والتسوق': 'Shopping',
  'المستشار الذكي "عوني"': 'Advisor "Awni"',
  'ريادة الأعمال': 'Entrepreneurship',
  'دراسات الجدوى الاستثمارية': 'Feasibility Studies',
  'التمكين والتدريب': 'Training',
  'قصص النجاح العمانية': 'Omani Success Stories',
  'إنهاء الطلب والدفع': 'Checkout',
  'متابعة الطلبات والشحنات': 'My Orders',
  'تأكيد استلام الطلب': 'Order Confirmation',
  'تسجيل رائد أعمال / منتج': 'Entrepreneur Registration',
  'الحساب': 'Account',
  'قاعدة بيانات مُنتجي السحابية': 'Montaji Database',
  'الإدارة والبيانات': 'Administration',
  'لوحة تحكم المشرف (Admin)': 'Admin Dashboard',
  'الإدارة': 'Administration',
  'الشروط والأحكام': 'Terms & Conditions',
  'اللوائح والسياسات': 'Policies',
  'العودة للرئيسية': 'Back to Home',
  'دراسة جدوى': 'Feasibility Study',
  'محادثة عوني': 'Chat with Awni',
  'ثواني': 'Thawani',
  'مجاناً': 'Free',
  'ما كتبه الناس عن هذا المنتج': 'What people wrote about this product',
  'مثال: سالم العماني': 'e.g., Salim',
  'مشروع مسجّل': 'Listed project',
  'شكراً لك، تقييمك يساعد أصحاب المشاريع والزوار.': 'Thank you, your rating helps founders and visitors.',
  'حامل بطاقة ريادة': 'Riyada card holder',
  'تحصل على شهادة حضور بعد إكمال الدورة.': 'You receive an attendance certificate after finishing the course.',
  'حسابك في منتجي': 'Your Montaji account',
  'الحساب المجاني': 'Free account',
  'ماذا يعطيك الحساب': 'What your account gives you',
  'دراسات جدوى أولية وحساب نقطة التعادل لمشروعك.': 'First feasibility studies and break-even figures for your business.',
  'التسجيل يتم عبر Google أو بريدك الإلكتروني.': 'Sign up with Google or your email.',
  'لوحة متجرك': 'Your store dashboard',
  'الشراء من السوق': 'Shopping in the market',
  'حساب بائع': 'Seller account',
  'حساب عميل': 'Customer account',
  'تصفّح السوق': 'Browse the market',
  'التسوق': 'Shopping',
  'كل المشاريع': 'All projects',
  'الاستفادة من برامج التمويل المتاحة': 'Using the financing programmes available',
  'القائمة': 'Menu',
  'دورات لأصحاب المشاريع': 'Courses for business owners',
  'التراخيص والمحاسبة والتسويق، بخطوات تطبقها على مشروعك': 'Licensing, accounting and marketing, in steps you can apply to your business',
  'قصص النجاح': 'Success stories',
  'مشاريع عُمانية بدأت صغيرة، ويحكي أصحابها كيف كبرت': 'Omani businesses that started small, and how they grew',
  'المفضلة': 'Wishlist',
  'منتجات حفظتها لترجع لها لاحقاً': 'Products you saved for later',
  'مثال: سالم الحارثي': 'e.g., Salim Al Harthi',
  'قيّم المشروع أو اقرأ الآراء': 'Rate the project or read reviews',
  'نمو المبيعات': 'Sales growth',
  'سنة التأسيس:': 'Founded:',
  'تصفّح السوق واضغط على القلب لحفظ المنتجات هنا.': 'Browse the market and tap the heart to save products here.',
};

const SORTED_DICTIONARY_KEYS = Object.keys(FULL_PLATFORM_DICTIONARY).sort(
  (a, b) => b.length - a.length
);

// لكل عنصر نحفظ النص العربي الأصلي مع آخر ترجمة كتبناها. إذا تغيّر النص بعدها فـ React هو من حدّثه،
// ونعتمد القيمة الجديدة بدل إرجاع نص قديم.
type TranslationRecord = { source: string; written: string };
const textRecords = new WeakMap<Text, TranslationRecord>();
const placeholderRecords = new WeakMap<Element, TranslationRecord>();
const titleRecords = new WeakMap<Element, TranslationRecord>();

const ARABIC_LETTER = '\\u0621-\\u065F\\u0670-\\u06D3';
const HAS_ARABIC = new RegExp(`[${ARABIC_LETTER}]`);

// يطابق العبارة ككلمة كاملة فقط، حتى لا تتحول "منتجات" إلى "productsات"
const DICTIONARY_PATTERNS = Object.keys(FULL_PLATFORM_DICTIONARY)
  .sort((a, b) => b.length - a.length)
  .map((key) => ({
    key,
    pattern: new RegExp(
      `(^|[^${ARABIC_LETTER}])${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![${ARABIC_LETTER}])`,
      'g'
    ),
  }));

export function translateArabicToEnglish(rawText: string): string {
  const trimmed = rawText.trim();
  if (!HAS_ARABIC.test(trimmed)) return rawText;

  if (FULL_PLATFORM_DICTIONARY[trimmed]) {
    return rawText.replace(trimmed, () => FULL_PLATFORM_DICTIONARY[trimmed]);
  }

  let result = rawText;

  // ترجمة الأنماط الديناميكية
  result = result.replace(/المقاعد المتبقية:\s*(\d+)/g, 'Seats left: $1');
  result = result.replace(/مستوى:\s*مبتدئ/g, 'Level: Beginner');
  result = result.replace(/مستوى:\s*متوسط/g, 'Level: Intermediate');
  result = result.replace(/مستوى:\s*متقدم/g, 'Level: Advanced');
  result = result.replace(/(\d+)\s*مراجعات/g, '$1 reviews');
  result = result.replace(/عرض السلة\s*\((\d+)\s*عناصر\)/g, 'View Cart ($1 items)');
  result = result.replace(/استعراض كافة المنتجات\s*\((\d+)\)/g, 'View All Products ($1)');
  result = result.replace(/قصة نجاح ملهمة من\s*/g, 'Inspiring Success Story from ');
  result = result.replace(/المؤسس:\s*/g, 'Founder: ');
  result = result.replace(/^تمت إضافة "(.+)" إلى قائمة أمنياتك/, 'Added "$1" to your wishlist');
  result = result.replace(/^تم حذف "(.+)" من قائمة أمنياتك/, 'Removed "$1" from your wishlist');
  result = result.replace(/•\s*تأسست عام\s*(\d+)/g, '• Est. $1');

  for (const { key, pattern } of DICTIONARY_PATTERNS) {
    if (result.includes(key)) {
      result = result.replace(pattern, (_match, before: string) => before + FULL_PLATFORM_DICTIONARY[key]);
    }
  }

  // نص عربي سليم أفضل من جملة نصفها عربي ونصفها إنجليزي
  return HAS_ARABIC.test(result) ? rawText : result;
}

function syncTranslation<K extends object>(
  records: WeakMap<K, TranslationRecord>,
  key: K,
  current: string,
  targetLang: AppLang,
  write: (value: string) => void
) {
  const record = records.get(key);
  const source = record && record.written === current ? record.source : current;

  if (targetLang === 'ar') {
    if (source !== current) write(source);
    records.delete(key);
    return;
  }

  const translated = translateArabicToEnglish(source);
  if (translated !== source) records.set(key, { source, written: translated });
  if (translated !== current) write(translated);
}

function translateEntirePage(targetLang: AppLang) {
  if (typeof document === 'undefined' || !document.body) return;

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  let currentNode: Node | null;

  while ((currentNode = walker.nextNode())) {
    const textNode = currentNode as Text;
    const parentTag = textNode.parentElement?.tagName;
    if (parentTag === 'SCRIPT' || parentTag === 'STYLE' || parentTag === 'NOSCRIPT') continue;

    const currentVal = textNode.nodeValue || '';
    if (!currentVal.trim()) continue;
    syncTranslation(textRecords, textNode, currentVal, targetLang, (v) => { textNode.nodeValue = v; });
  }

  document.querySelectorAll('[placeholder], [title]').forEach((el) => {
    const ph = el.getAttribute('placeholder');
    if (ph) syncTranslation(placeholderRecords, el, ph, targetLang, (v) => el.setAttribute('placeholder', v));

    const title = el.getAttribute('title');
    if (title) syncTranslation(titleRecords, el, title, targetLang, (v) => el.setAttribute('title', v));
  });
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<AppLang>(() => {
    return (localStorage.getItem('montaji_lang') as AppLang) || 'ar';
  });

  useEffect(() => {
    localStorage.setItem('montaji_lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    translateEntirePage(lang);

    let frameId: number | null = null;
    const observer = new MutationObserver(() => {
      if (lang === 'en') {
        if (frameId) cancelAnimationFrame(frameId);
        frameId = requestAnimationFrame(() => {
          translateEntirePage('en');
        });
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, [lang]);

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  };

  const t = (ar: string, en: string) => (lang === 'ar' ? ar : en);

  return (
    <LanguageContext.Provider value={{ lang, toggleLanguage, t, isRtl: lang === 'ar' }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);