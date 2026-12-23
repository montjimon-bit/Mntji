import React, { useState, useEffect } from 'react';
import {
  Award,
  CheckCircle2,
  Share2,
  X,
  Search,
  Star,
} from 'lucide-react';
import { SUCCESS_STORIES_DATA, SuccessStory } from '../data/mockData';
import { ProjectRatingBadge } from '../components/ProjectRatingBadge';
import { ProjectRatingModal } from '../components/ProjectRatingModal';
import { ProjectRatingsService } from '../services/project-ratings-service';
import { ProjectRatingStats } from '../data/mockProjectRatings';
import { PLATFORM_CONFIG } from '../config/platformConfig';
import { PageHeader } from '../components/PageHeader';

interface SuccessStoriesViewProps {
  onNavigate: (view: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const SuccessStoriesView: React.FC<SuccessStoriesViewProps> = ({
  onNavigate,
  onOpenAuth,
}) => {
  const [selectedStory, setSelectedStory] = useState<SuccessStory | null>(null);
  const [evaluatingProject, setEvaluatingProject] = useState<SuccessStory | null>(null);
  const [ratingsMap, setRatingsMap] = useState<Record<string, ProjectRatingStats>>({});
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'top_rated' | string>('all');
  const [searchQuery, setSearchQuery] = useState(() => {
    return sessionStorage.getItem('montaji_story_search') || '';
  });

  // Load ratings for all registered projects
  const refreshProjectRatings = async () => {
    const newMap: Record<string, ProjectRatingStats> = {};
    for (const story of SUCCESS_STORIES_DATA) {
      try {
        const stats = await ProjectRatingsService.getProjectStats(story.id);
        newMap[story.id] = stats;
      } catch (e) {
        newMap[story.id] = ProjectRatingsService.calculateStats([]);
      }
    }
    setRatingsMap(newMap);
  };

  useEffect(() => {
    refreshProjectRatings();

    const handleRatingUpdate = () => {
      refreshProjectRatings();
    };

    window.addEventListener('montaji-project-rated', handleRatingUpdate);
    return () => window.removeEventListener('montaji-project-rated', handleRatingUpdate);
  }, []);

  // Sync with Navbar search
  useEffect(() => {
    const initialQuery = sessionStorage.getItem('montaji_story_search');
    if (initialQuery) {
      setSearchQuery(initialQuery);
      sessionStorage.removeItem('montaji_story_search');
    }

    const handleStorySearch = (e: any) => {
      if (e.detail?.query !== undefined) {
        setSearchQuery(e.detail.query);
      }
      if (e.detail?.storyId) {
        const found = SUCCESS_STORIES_DATA.find((s) => s.id === e.detail.storyId);
        if (found) {
          setSelectedStory(found);
        }
      }
    };

    window.addEventListener('montaji-story-search', handleStorySearch);
    return () => window.removeEventListener('montaji-story-search', handleStorySearch);
  }, []);

  let filteredStories = SUCCESS_STORIES_DATA.filter((story) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      story.companyName.toLowerCase().includes(q) ||
      story.founder.toLowerCase().includes(q) ||
      story.sector.toLowerCase().includes(q) ||
      story.governorate.toLowerCase().includes(q) ||
      story.story.toLowerCase().includes(q)
    );
  });

  if (activeFilter === 'top_rated') {
    filteredStories = [...filteredStories].sort((a, b) => {
      const ratingA = ratingsMap[a.id]?.averageRating || 0;
      const ratingB = ratingsMap[b.id]?.averageRating || 0;
      return ratingB - ratingA;
    });
  } else if (activeFilter !== 'all') {
    filteredStories = filteredStories.filter((s) => s.sector.includes(activeFilter));
  }

  // Form for submission
  const [companyName, setCompanyName] = useState('');
  const [founderName, setFounderName] = useState('');
  const [governorate, setGovernorate] = useState('محافظة مسقط');
  const [storyText, setStoryText] = useState('');

  const handleShareSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShareSuccess(true);
    setTimeout(() => {
      setShareSuccess(false);
      setShowShareModal(false);
      setCompanyName('');
      setFounderName('');
      setStoryText('');
    }, 2500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <PageHeader title="قصص النجاح" text="مشاريع عُمانية بدأت صغيرة، ويحكي أصحابها كيف كبرت">
        <button
          onClick={() => setShowShareModal(true)}
          className="px-5 py-2.5 font-medium rounded-lg text-xs transition-colors flex items-center gap-2 cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
        >
          <Share2 className="w-4 h-4" />
          <span>شارك قصة نجاح مشروعك</span>
        </button>
        {PLATFORM_CONFIG.showRatings && (<button
          onClick={() => setActiveFilter(activeFilter === 'top_rated' ? 'all' : 'top_rated')}
          className={`px-4 py-2.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer border ${
            activeFilter === 'top_rated'
              ? 'bg-gold text-on-gold border-line font-semibold'
              : 'bg-raised hover:bg-hover text-gold border-line'
          }`}
        >
          <Star className="w-4 h-4 fill-gold text-gold" />
          <span>الأعلى تقييماً</span>
        </button>)}
      </PageHeader>

      {/* Filter and Category Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
          <span className="text-ink-3 me-1">تصفح المشاريع:</span>
          {[
            { id: 'all', label: 'كل المشاريع' },
            ...(PLATFORM_CONFIG.showRatings ? [{ id: 'top_rated', label: 'الأعلى تقييماً' }] : []),
            { id: 'التقنية والابتكار', label: 'التقنية والابتكار' },
            { id: 'الصناعات التحويلية', label: 'الصناعات التحويلية والطبية' },
            { id: 'الحرف', label: 'الحرف والتراث' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveFilter(cat.id)}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                activeFilter === cat.id
                  ? 'bg-raised text-ink font-semibold'
                  : 'bg-raised text-ink-2 hover:bg-hover'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="text-xs text-ink-3 font-medium">
          عدد المشاريع المعروضة: <strong className="text-ink tabular-nums">{filteredStories.length}</strong>
        </div>
      </div>

      {/* Active Search Indicator if searching */}
      {searchQuery && (
        <div className="flex items-center justify-between bg-raised border border-line px-4 py-2.5 rounded-lg text-xs">
          <div className="flex items-center gap-2 text-good font-medium">
            <Search className="w-4 h-4 text-good" />
            <span>تصفية قصص النجاح حسب: "{searchQuery}"</span>
            <span className="text-xs bg-raised px-2 py-0.5 rounded-md">
              {filteredStories.length} قصة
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

      {/* Stories Grid */}
      <div className="space-y-8">
        {filteredStories.length === 0 ? (
          <div className="text-center py-12 bg-surface rounded-xl border border-line p-8 space-y-3">
            <Award className="w-12 h-12 text-ink-2 mx-auto" />
            <h3 className="font-medium text-ink text-base">لا توجد قصص نجاح مطابقة لبحثك</h3>
            <p className="text-xs text-ink-3">جرب البحث بكلمات مختلفة أو استعراض كافة القصص.</p>
            <button
              onClick={() => setSearchQuery('')}
              className="px-4 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
            >
              عرض جميع قصص النجاح
            </button>
          </div>
        ) : (
          filteredStories.map((story) => (
            <article key={story.id} className="grid lg:grid-cols-[1fr_2fr] gap-x-12 gap-y-6 border-b border-line pb-12 last:border-b-0">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl text-ink">{story.companyName}</h2>
                <p className="text-sm text-ink-2">{story.founder}</p>
                <p className="text-xs text-ink-3">سنة التأسيس: <span className="tabular-nums">{story.yearEstablished}</span></p>
                <p className="text-xs text-ink-3">{story.governorate}</p>
                <p className="text-xs text-ink-3">{story.sector}</p>
                <p className="pt-3 text-3xl font-medium text-gold tabular-nums">
                  <bdi dir="ltr">{story.growthRate}</bdi>
                </p>
                <p className="text-xs text-ink-3">نمو المبيعات</p>
              </div>

              <div className="space-y-5 min-w-0">
                <p className="text-base text-ink-2 leading-loose">{story.story}</p>
                <ul className="divide-y divide-line border-y border-line text-sm text-ink">
                  {story.achievements.map((achievement) => (
                    <li key={achievement} className="py-3">{achievement}</li>
                  ))}
                </ul>
                {PLATFORM_CONFIG.showRatings && ratingsMap[story.id] && (
                  <ProjectRatingBadge stats={ratingsMap[story.id]} onOpenRateModal={() => setEvaluatingProject(story)} />
                )}
              </div>
            </article>
          ))
        )}
      </div>

      {/* Project Rating & Evaluation Modal */}
      {evaluatingProject && (
        <ProjectRatingModal
          isOpen={!!evaluatingProject}
          onClose={() => setEvaluatingProject(null)}
          project={evaluatingProject}
          onRatingSubmitted={() => refreshProjectRatings()}
        />
      )}

      {/* Share Story Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-page/70 p-4 overflow-y-auto">
          <div className="bg-surface rounded-xl max-w-lg w-full p-6 sm:p-8 shadow-pop relative border border-line animate-in fade-in my-8">
            <button
              onClick={() => setShowShareModal(false)}
              className="absolute end-6 top-6 text-ink-3 hover:text-ink-2 p-1.5 rounded-full hover:bg-raised cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {shareSuccess ? (
              <div className="text-center py-8 space-y-3">
                <div className="w-16 h-16 rounded-full bg-raised text-good flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-semibold text-ink">
                  شكراً لك تم استلام قصة نجاحك
                </h3>
                <p className="text-xs text-ink-3 max-w-xs mx-auto">
                  سيقوم فريق التحرير بمراجعة التفاصيل ونشرها في المنصة لإلهام مجتمع رواد الأعمال العمانيين.
                </p>
              </div>
            ) : (
              <form onSubmit={handleShareSubmit} className="space-y-4 text-start">
                <div className="border-b border-line pb-3">
                  <h3 className="text-lg font-semibold text-ink">
                    شارك قصة نجاح مشروعك
                  </h3>
                  <p className="text-xs text-ink-3">
                    قصتك تلهم آلاف الشباب والشابات في سلطنة عمان لبدء مشاريعهم
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-2 mb-1">
                    اسم الشركة / المشروع:
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="مثال: مصنع بهلاء للخزف..."
                    className="w-full bg-raised border border-line rounded-lg px-3.5 py-2 text-sm focus:ring-2 focus:ring-gold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-2 mb-1">
                    اسم المؤسس / رائد الأعمال:
                  </label>
                  <input
                    type="text"
                    required
                    value={founderName}
                    onChange={(e) => setFounderName(e.target.value)}
                    placeholder="سالم بن أحمد المعمري"
                    className="w-full bg-raised border border-line rounded-lg px-3.5 py-2 text-sm focus:ring-2 focus:ring-gold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-2 mb-1">
                    المحافظة:
                  </label>
                  <input
                    type="text"
                    value={governorate}
                    onChange={(e) => setGovernorate(e.target.value)}
                    placeholder="محافظة مسقط، ظفار، الداخلية..."
                    className="w-full bg-raised border border-line rounded-lg px-3.5 py-2 text-sm focus:ring-2 focus:ring-gold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-2 mb-1">
                    ملخص قصة النجاح وأهم التحديات التي تجاوزتها:
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={storyText}
                    onChange={(e) => setStoryText(e.target.value)}
                    placeholder="كيف بدأت الفكرة، الدعم الذي تلقيته من ريادة أو بنك التنمية، وحجم نموك الحالي..."
                    className="w-full bg-raised border border-line rounded-lg px-3.5 py-2 text-sm focus:ring-2 focus:ring-gold text-start leading-relaxed"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3 font-medium rounded-lg text-sm transition-colors cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
                  >
                    إرسال القصة للمراجعة
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
