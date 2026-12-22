import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  CheckCircle2,
  X,
  Search,
} from 'lucide-react';
import { TRAINING_COURSES_DATA, TrainingCourse } from '../data/mockData';
import { PageHeader } from '../components/PageHeader';

export const TrainingCoursesView: React.FC = () => {
  const [selectedCourse, setSelectedCourse] = useState<TrainingCourse | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [selectedLevel, setSelectedLevel] = useState('الكل');
  const [searchQuery, setSearchQuery] = useState(() => {
    return sessionStorage.getItem('montaji_course_search') || '';
  });
  const [regSuccess, setRegSuccess] = useState(false);

  // Sync with Navbar search
  useEffect(() => {
    const initialQuery = sessionStorage.getItem('montaji_course_search');
    if (initialQuery) {
      setSearchQuery(initialQuery);
      sessionStorage.removeItem('montaji_course_search');
    }

    const handleCourseSearch = (e: any) => {
      if (e.detail?.query !== undefined) {
        setSearchQuery(e.detail.query);
      }
      if (e.detail?.courseId) {
        const found = TRAINING_COURSES_DATA.find((c) => c.id === e.detail.courseId);
        if (found) {
          setSelectedCourse(found);
        }
      }
    };

    window.addEventListener('montaji-course-search', handleCourseSearch);
    return () => window.removeEventListener('montaji-course-search', handleCourseSearch);
  }, []);

  // Form states
  const [fullName, setFullName] = useState('');
  const [civilId, setCivilId] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [hasRiyadaCard, setHasRiyadaCard] = useState(false);

  const categories = [
    'الكل',
    'التشريعات والتراخيص الحكومية',
    'الإدارة والمالية',
    'التسويق والتجارة الإلكترونية',
    'التقنية والابتكار',
  ];

  const filteredCourses = TRAINING_COURSES_DATA.filter((course) => {
    const matchCat = selectedCategory === 'الكل' || course.category === selectedCategory;
    const matchLevel = selectedLevel === 'الكل' || course.level === selectedLevel;
    const matchSearch =
      !searchQuery.trim() ||
      course.title.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      course.category.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      course.instructor.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      course.syllabus.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase().trim()));
    return matchCat && matchLevel && matchSearch;
  });

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone) return;
    setRegSuccess(true);
    setTimeout(() => {
      setRegSuccess(false);
      setSelectedCourse(null);
      setFullName('');
      setCivilId('');
      setPhone('');
      setEmail('');
    }, 2800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <PageHeader
        title="دورات لأصحاب المشاريع"
        text="التراخيص والمحاسبة والتسويق، بخطوات تطبقها على مشروعك"
      />

      {/* Filters Bar */}
      <div className="border-b border-line pb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-ink-3 me-2">المجال:</span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-raised text-gold border border-line'
                  : 'bg-raised text-ink-2 hover:bg-hover'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-ink-3">المستوى:</span>
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="bg-raised border border-line rounded-lg px-3 py-1.5 text-xs font-medium text-ink-2 cursor-pointer"
          >
            <option value="الكل">جميع المستويات</option>
            <option value="مبتدئ">مبتدئ</option>
            <option value="متوسط">متوسط</option>
            <option value="متقدم">متقدم</option>
          </select>
        </div>
      </div>

      {/* Active Search Indicator if searching */}
      {searchQuery && (
        <div className="flex items-center justify-between bg-raised border border-line px-4 py-2.5 rounded-lg text-xs">
          <div className="flex items-center gap-2 text-good font-medium">
            <Search className="w-4 h-4 text-good" />
            <span>تصفية الدورات التدريبية حسب: "{searchQuery}"</span>
            <span className="text-xs bg-raised px-2 py-0.5 rounded-md">
              {filteredCourses.length} دورة
            </span>
          </div>
          <button
            onClick={() => setSearchQuery('')}
            className="text-good hover:text-good font-medium cursor-pointer"
          >
            إلغاء التصفية
          </button>
        </div>
      )}

      {/* Courses Grid */}
      {filteredCourses.length === 0 ? (
        <div className="text-center py-12 bg-surface rounded-xl border border-line p-8 space-y-3">
          <BookOpen className="w-12 h-12 text-ink-2 mx-auto" />
          <h3 className="font-medium text-ink text-base">لا توجد دورات تدريبية مطابقة لبحثك</h3>
          <p className="text-xs text-ink-3">جرب البحث بمصطلحات أخرى أو إزالة التصفية.</p>
          <button
            onClick={() => setSearchQuery('')}
            className="px-4 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
          >
            عرض كافة الدورات
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {filteredCourses.map((course) => (
            <li key={course.id} className="py-8 first:pt-0 grid md:grid-cols-[1fr_1fr_auto] gap-x-10 gap-y-5 items-start">
              <div className="space-y-2">
                <h2 className="text-xl sm:text-2xl text-ink">{course.title}</h2>
                <p className="text-sm text-ink-2">{course.instructor}</p>
                <p className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-3">
                  <span>{course.duration}</span>
                  <span>مستوى: {course.level}</span>
                  <span>المقاعد المتبقية: {course.seatsAvailable}</span>
                </p>
              </div>
              <ul className="text-sm text-ink-2 space-y-1.5">
                {course.syllabus.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div className="flex md:flex-col md:items-end items-center justify-between gap-3">
                <span className="text-base font-medium text-gold tabular-nums">
                  {typeof course.price === 'number' ? `${course.price.toFixed(3)} ر.ع.` : course.price}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedCourse(course)}
                  className="h-10 px-4 rounded-lg border border-line text-sm font-medium text-ink hover:border-gold hover:text-gold transition-colors cursor-pointer whitespace-nowrap"
                >
                  التسجيل بالدورة
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Registration Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-page/70 p-4 overflow-y-auto">
          <div className="bg-surface rounded-xl max-w-lg w-full p-6 sm:p-8 shadow-pop relative border border-line animate-in fade-in my-8">
            <button
              onClick={() => setSelectedCourse(null)}
              className="absolute end-6 top-6 text-ink-3 hover:text-ink-2 p-1.5 rounded-full hover:bg-raised cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {regSuccess ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-16 h-16 rounded-full bg-raised text-good flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-semibold text-ink">
                  تم تسجيلك بنجاح في الدورة
                </h3>
                <p className="text-sm text-ink-2 max-w-xs mx-auto">
                  تم إرسال تفاصيل الحضور ورابط القاعة الافتراضية إلى رقم هاتفك وبريدك الإلكتروني.
                </p>
                <div className="p-3 bg-raised border border-line rounded-lg text-xs text-good font-medium">
                  تحصل على شهادة حضور بعد إكمال الدورة.
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-start">
                <div className="border-b border-line pb-3">
                  <span className="text-xs bg-raised text-good font-medium px-2 py-0.5 rounded">
                    {selectedCourse.category}
                  </span>
                  <h2 className="text-lg font-semibold text-ink mt-2">
                    {selectedCourse.title}
                  </h2>
                  <p className="text-xs text-ink-3 mt-1">
                    المحاضر: {selectedCourse.instructor} • المدة: {selectedCourse.duration}
                  </p>
                </div>

                <form onSubmit={handleRegisterSubmit} className="space-y-3 pt-1">
                  <div>
                    <label className="block text-xs font-medium text-ink-2 mb-1">
                      الاسم الثلاثي والقبيلة:
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="سالم بن خميس البلوشي"
                      className="w-full bg-raised border border-line rounded-lg px-3.5 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-gold"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-ink-2 mb-1">
                        الرقم المدني (Civil ID):
                      </label>
                      <input
                        type="text"
                        value={civilId}
                        onChange={(e) => setCivilId(e.target.value)}
                        placeholder="12345678"
                        className="w-full bg-raised border border-line rounded-lg px-3.5 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-gold tabular-nums"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-ink-2 mb-1">
                        رقم الهاتف النقال:
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+968 9XXXXXXX"
                        className="w-full bg-raised border border-line rounded-lg px-3.5 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-gold tabular-nums"
                        dir="ltr"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-ink-2 mb-1">
                      البريد الإلكتروني:
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.om"
                      className="w-full bg-raised border border-line rounded-lg px-3.5 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-gold text-end tabular-nums"
                      dir="ltr"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs font-medium text-ink-2 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={hasRiyadaCard}
                      onChange={(e) => setHasRiyadaCard(e.target.checked)}
                      className="w-4 h-4 rounded text-good focus:ring-gold border-line"
                    />
                    <span>أحمل بطاقة ريادة للمؤسسات الصغيرة والمتوسطة (إعفاء من الرسوم إن وجدت)</span>
                  </label>

                  <div className="pt-3">
                    <button
                      type="submit"
                      className="w-full py-3 font-medium rounded-lg text-sm transition-colors cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
                    >
                      تأكيد التسجيل وحجز المقعد
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
