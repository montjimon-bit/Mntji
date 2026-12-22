import React, { useState, useEffect } from 'react';
import {
  X,
  Star,
  CheckCircle2,
  Users,
  Award,
  ThumbsUp,
  Filter,
} from 'lucide-react';
import {
  ProjectRating,
  ProjectRatingStats,
  EvaluatorRole,
} from '../data/mockProjectRatings';
import { ProjectRatingsService } from '../services/project-ratings-service';
import { useAuth } from '../context/AuthContext';

interface ProjectRatingModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: {
    id: string;
    companyName: string;
    founder: string;
    sector: string;
    governorate: string;
    image?: string;
  };
  onRatingSubmitted?: () => void;
}

export const ProjectRatingModal: React.FC<ProjectRatingModalProps> = ({
  isOpen,
  onClose,
  project,
  onRatingSubmitted,
}) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'submit' | 'list'>('submit');
  const [ratings, setRatings] = useState<ProjectRating[]>([]);
  const [stats, setStats] = useState<ProjectRatingStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterRole, setFilterRole] = useState<'all' | EvaluatorRole>('all');

  // Form states
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [evaluatorRole, setEvaluatorRole] = useState<EvaluatorRole>('investor');
  const [evaluatorName, setEvaluatorName] = useState(user?.displayName || '');
  const [evaluatorOrg, setEvaluatorOrg] = useState('');
  const [investmentScore, setInvestmentScore] = useState<number>(5);
  const [innovationScore, setInnovationScore] = useState<number>(5);
  const [marketScore, setMarketScore] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [recommendToInvestors, setRecommendToInvestors] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmittedSuccess, setIsSubmittedSuccess] = useState(false);

  // Load project ratings & stats
  const loadRatings = async () => {
    try {
      setLoading(true);
      const data = await ProjectRatingsService.getRatingsByProject(project.id);
      setRatings(data);
      const computed = ProjectRatingsService.calculateStats(data);
      setStats(computed);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadRatings();
      setIsSubmittedSuccess(false);
      if (user?.displayName && !evaluatorName) {
        setEvaluatorName(user.displayName);
      }
    }
  }, [isOpen, project.id, user]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evaluatorName.trim() || !comment.trim()) return;

    try {
      setIsSubmitting(true);
      await ProjectRatingsService.submitProjectRating({
        projectId: project.id,
        projectName: project.companyName,
        evaluatorName,
        evaluatorRole,
        evaluatorOrganization: evaluatorOrg,
        rating,
        investmentPotentialScore: investmentScore,
        innovationScore,
        marketReadinessScore: marketScore,
        comment,
        recommendToInvestors,
      });

      setIsSubmittedSuccess(true);
      if (onRatingSubmitted) {
        onRatingSubmitted();
      }
      await loadRatings();

      setTimeout(() => {
        setIsSubmittedSuccess(false);
        setActiveTab('list');
      }, 1600);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleHelpful = async (ratingId: string) => {
    await ProjectRatingsService.toggleHelpful(project.id, ratingId);
    setRatings((prev) =>
      prev.map((r) => (r.id === ratingId ? { ...r, helpfulCount: (r.helpfulCount || 0) + 1 } : r))
    );
  };

  const filteredRatings = ratings.filter((r) => {
    if (filterRole === 'all') return true;
    return r.evaluatorRole === filterRole;
  });

  const getRatingLabel = (val: number) => {
    if (val >= 5) return 'استثنائي وفائق الجدوى (5 نجوم)';
    if (val >= 4) return 'ممتاز جداً واستثماري واعد (4 نجوم)';
    if (val >= 3) return 'جيد ويمتلك إمكانيات واعدة (3 نجوم)';
    if (val >= 2) return 'متوسط ويحتاج لتطوير (نجمتان)';
    return 'غير مجدٍ حالياً (نجمة واحدة)';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-page/70 p-3 sm:p-5 overflow-y-auto">
      <div className="bg-surface rounded-xl max-w-2xl w-full shadow-pop relative border border-line overflow-hidden animate-in fade-in my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="p-5 sm:p-6 text-ink relative bg-surface">
          <button
            type="button"
            onClick={onClose}
            className="absolute end-4 top-4 text-ink hover:text-ink p-2 rounded-full hover:bg-raised transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-xs font-medium text-gold mb-1">
            <Award className="w-4 h-4" />
            <span>تقييم المشاريع</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-semibold text-ink">{project.companyName}</h2>

          <div className="flex flex-wrap items-center gap-3 text-xs text-ink-2 mt-2">
            <span>
              المؤسس: <strong className="text-ink">{project.founder}</strong>
            </span>
            <span>•</span>
            <span className="bg-raised px-2 py-0.5 rounded-md font-medium">{project.sector}</span>
            <span>•</span>
            <span>{project.governorate}</span>
          </div>

          {stats && (
            <div className="mt-4 pt-3 border-t border-line flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-2xl font-semibold text-gold tabular-nums">
                  {stats.averageRating.toFixed(1)}
                </span>
                <div className="flex items-center gap-0.5 text-gold">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        stats.averageRating >= s
                          ? 'fill-gold text-gold'
                          : 'fill-ink text-ink'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-ink font-medium">({stats.totalRatings} تقييم مسجل)</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="bg-raised text-good border border-line px-2.5 py-1 rounded-lg font-medium">
                  {stats.recommendationRate}% يوصون بالاستثمار
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-line bg-raised px-4 pt-2">
          <button
            type="button"
            onClick={() => setActiveTab('submit')}
            className={`py-3 px-4 font-medium text-xs sm:text-sm border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'submit'
                ? 'border-line text-good bg-surface rounded-t-lg font-semibold'
                : 'border-transparent text-ink-3 hover:text-ink'
            }`}
          >
            <Star className="w-4 h-4 fill-gold text-gold" />
            <span>إضافة تقييم مستثمر / زائر</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('list')}
            className={`py-3 px-4 font-medium text-xs sm:text-sm border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'list'
                ? 'border-line text-good bg-surface rounded-t-lg font-semibold'
                : 'border-transparent text-ink-3 hover:text-ink'
            }`}
          >
            <Users className="w-4 h-4 text-ink-2" />
            <span>استعراض كافة التقييمات ({ratings.length})</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 text-start">
          {/* TAB 1: SUBMIT RATING */}
          {activeTab === 'submit' && (
            <div>
              {isSubmittedSuccess ? (
                <div className="text-center py-12 space-y-4 animate-in fade-in">
                  <div className="w-16 h-16 rounded-full bg-raised text-good flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-semibold text-ink">
                    تم استلام تقييمك للمشروع بنجاح
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-2 max-w-md mx-auto">
                    شكراً لك، تقييمك يساعد أصحاب المشاريع والزوار.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Evaluator Role Selector */}
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-ink">
                      صفتك في التقييم: *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { id: 'investor', label: 'مستثمر', desc: 'صناديق ومستثمرون' },
                        { id: 'visitor', label: 'زائر / مهتم', desc: 'مستهلك ومتذوق' },
                        { id: 'business_partner', label: 'شريك أعمال', desc: 'موزعون وتجار' },
                        { id: 'expert', label: 'خبير اقتصادي', desc: 'مستشار وريادة' },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setEvaluatorRole(item.id as EvaluatorRole)}
                          className={`p-2.5 rounded-lg border text-center transition-colors cursor-pointer ${
                            evaluatorRole === item.id
                              ? 'bg-raised border-line text-good font-semibold ring-1 ring-gold'
                              : 'bg-surface border-line text-ink-2 hover:bg-raised'
                          }`}
                        >
                          <div className="text-xs font-medium">{item.label}</div>
                          <div className="text-xs text-ink-3 mt-0.5">{item.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Star Rating Picker */}
                  <div className="bg-raised border border-line rounded-lg p-4 text-center space-y-2">
                    <label className="block text-xs font-semibold text-gold">
                      التقييم العام للمشروع (من 1 إلى 5 نجوم): *
                    </label>
                    <div className="flex items-center justify-center gap-2 py-1" dir="ltr">
                      {[1, 2, 3, 4, 5].map((starVal) => {
                        const activeVal = hoverRating || rating;
                        const isFilled = activeVal >= starVal;
                        return (
                          <button
                            key={starVal}
                            type="button"
                            onMouseEnter={() => setHoverRating(starVal)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setRating(starVal)}
                            className="p-1 cursor-pointer transition-colors focus:outline-none"
                          >
                            <Star
                              className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                                isFilled
                                  ? 'fill-gold text-gold'
                                  : 'fill-ink-2 text-ink-2'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                    <div className="text-xs font-medium text-gold tabular-nums">
                      {getRatingLabel(hoverRating || rating)}
                    </div>
                  </div>

                  {/* Name & Organization */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-ink-2 mb-1">
                        اسمك الكريم: *
                      </label>
                      <input
                        type="text"
                        required
                        value={evaluatorName}
                        onChange={(e) => setEvaluatorName(e.target.value)}
                        placeholder="سالم بن عبدالله الخروصي"
                        className="w-full bg-raised border border-line rounded-lg px-3.5 py-2.5 text-xs focus:ring-2 focus:ring-gold font-sans"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-ink-2 mb-1">
                        الجهة أو المؤسسة (اختياري للمستثمرين):
                      </label>
                      <input
                        type="text"
                        value={evaluatorOrg}
                        onChange={(e) => setEvaluatorOrg(e.target.value)}
                        placeholder="مستثمر ملائكي / صندوق استثماري"
                        className="w-full bg-raised border border-line rounded-lg px-3.5 py-2.5 text-xs focus:ring-2 focus:ring-gold font-sans"
                      />
                    </div>
                  </div>

                  {/* Detailed Criteria Scores */}
                  <div className="space-y-3 bg-raised p-3.5 rounded-lg border border-line">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-ink">
                        معايير التقييم المتخصصة (اختياري للمستثمرين والخبراء):
                      </span>
                      <span className="text-xs text-ink-3 font-medium">1 - 5 درجات</span>
                    </div>

                    {/* Criteria 1 */}
                    <div className="flex items-center justify-between text-xs gap-3">
                      <span className="text-ink-2 font-medium">1. الجدوى الاستثمارية والربحية المتوقعة:</span>
                      <div className="flex items-center gap-1" dir="ltr">
                        {[1, 2, 3, 4, 5].map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => setInvestmentScore(v)}
                            className={`w-6 h-6 rounded-md font-medium text-xs transition-colors cursor-pointer ${
                              investmentScore >= v
                                ? 'bg-gold text-on-gold font-semibold'
                                : 'bg-raised text-ink-3'
                            }`}
                          >
                            {v}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Criteria 2 */}
                    <div className="flex items-center justify-between text-xs gap-3">
                      <span className="text-ink-2 font-medium">2. الابتكار والقيمة المضافة بالسوق:</span>
                      <div className="flex items-center gap-1" dir="ltr">
                        {[1, 2, 3, 4, 5].map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => setInnovationScore(v)}
                            className={`w-6 h-6 rounded-md font-medium text-xs transition-colors cursor-pointer ${
                              innovationScore >= v
                                ? 'bg-gold text-on-gold font-semibold'
                                : 'bg-raised text-ink-3'
                            }`}
                          >
                            {v}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Criteria 3 */}
                    <div className="flex items-center justify-between text-xs gap-3">
                      <span className="text-ink-2 font-medium">3. الجاهزية التشغيلية والتوسع التجاري:</span>
                      <div className="flex items-center gap-1" dir="ltr">
                        {[1, 2, 3, 4, 5].map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => setMarketScore(v)}
                            className={`w-6 h-6 rounded-md font-medium text-xs transition-colors cursor-pointer ${
                              marketScore >= v
                                ? 'bg-gold text-on-gold font-semibold'
                                : 'bg-raised text-ink-3'
                            }`}
                          >
                            {v}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Comment */}
                  <div>
                    <label className="block text-xs font-medium text-ink-2 mb-1">
                      ملاحظات وتوصيات التقييم: *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="شاركنا تحليلك لنقاط قوة المشروع، جودة المنتجات، والفرص الاستثمارية التي تراها في السوق..."
                      className="w-full bg-raised border border-line rounded-lg px-3.5 py-2.5 text-xs focus:ring-2 focus:ring-gold leading-relaxed font-sans"
                    />
                  </div>

                  {/* Recommendation Checkbox */}
                  <label className="flex items-center gap-2 cursor-pointer bg-raised p-3 rounded-lg border border-line text-xs">
                    <input
                      type="checkbox"
                      checked={recommendToInvestors}
                      onChange={(e) => setRecommendToInvestors(e.target.checked)}
                      className="w-4 h-4 rounded text-good focus:ring-gold"
                    />
                    <span className="font-medium text-good">
                      أوصي المستثمرين ورواد الأعمال والجهات التمويلية بدعم هذا المشروع
                    </span>
                  </label>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 font-semibold rounded-lg text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 bg-gold text-on-gold hover:bg-gold-hover"
                  >
                    <Star className="w-4 h-4 fill-ink" />
                    <span>{isSubmitting ? 'جاري إرسال التقييم...' : 'اعتماد ونشر تقييم المشروع'}</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* TAB 2: LIST RATINGS */}
          {activeTab === 'list' && (
            <div className="space-y-5">
              {/* Filter Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                <div className="flex items-center gap-1.5 text-xs text-ink-2 font-medium">
                  <Filter className="w-3.5 h-3.5 text-ink-3" />
                  <span>تصفية التقييمات:</span>
                </div>

                <div className="flex items-center gap-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setFilterRole('all')}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                      filterRole === 'all'
                        ? 'bg-surface text-ink'
                        : 'bg-raised text-ink-2 hover:bg-hover'
                    }`}
                  >
                    الكل ({ratings.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterRole('investor')}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                      filterRole === 'investor'
                        ? 'bg-gold text-on-gold'
                        : 'bg-raised text-ink-2 hover:bg-hover'
                    }`}
                  >
                    المستثمرون
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterRole('visitor')}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                      filterRole === 'visitor'
                        ? 'bg-good text-ink'
                        : 'bg-raised text-ink-2 hover:bg-hover'
                    }`}
                  >
                    الزوار
                  </button>
                </div>
              </div>

              {/* Reviews List */}
              {filteredRatings.length === 0 ? (
                <div className="text-center py-10 space-y-2 bg-raised rounded-lg border border-line">
                  <Star className="w-10 h-10 text-ink-2 mx-auto" />
                  <p className="text-xs text-ink-3 font-medium">لا توجد تقييمات مطابقة لهذا الفلتر بعد.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredRatings.map((item) => (
                    <div
                      key={item.id}
                      className="bg-raised hover:bg-surface rounded-lg p-4 border border-line transition-colors space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-ink text-xs sm:text-sm">
                              {item.evaluatorName}
                            </span>
                            <span
                              className={`text-xs font-medium px-2 py-0.5 rounded-md border ${
                                item.evaluatorRole === 'investor'
                                  ? 'bg-raised text-gold border-line'
                                  : item.evaluatorRole === 'expert'
                                  ? 'bg-raised text-ink-2 border-line'
                                  : item.evaluatorRole === 'business_partner'
                                  ? 'bg-raised text-ink-2 border-line'
                                  : 'bg-raised text-good border-line'
                              }`}
                            >
                              {item.evaluatorRole === 'investor'
                                ? 'مستثمر'
                                : item.evaluatorRole === 'expert'
                                ? 'خبير اقتصادي'
                                : item.evaluatorRole === 'business_partner'
                                ? 'شريك أعمال'
                                : 'زائر المنصة'}
                            </span>
                          </div>
                          {item.evaluatorOrganization && (
                            <div className="text-xs text-ink-3 font-medium mt-0.5">
                              {item.evaluatorOrganization}
                            </div>
                          )}
                        </div>

                        {/* Stars and Date */}
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-0.5 text-gold" dir="ltr">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`w-3.5 h-3.5 ${
                                  item.rating >= s
                                    ? 'fill-gold text-gold'
                                    : 'fill-ink-2 text-ink-2'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-ink-3">
                            {new Date(item.createdAt).toLocaleDateString('ar-OM')}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-ink-2 leading-relaxed font-sans">
                        {item.comment}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line text-xs">
                        <div className="flex items-center gap-2">
                          {item.recommendToInvestors && (
                            <span className="text-good font-medium flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-good" />
                              <span>يوصي بالاستثمار</span>
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleHelpful(item.id)}
                          className="flex items-center gap-1 text-ink-3 hover:text-good font-medium transition-colors cursor-pointer bg-surface border border-line px-2 py-0.5 rounded-md hover:border-line"
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span>مفيد ({item.helpfulCount || 0})</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
